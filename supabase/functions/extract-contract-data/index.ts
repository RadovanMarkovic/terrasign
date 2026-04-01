import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { contractText } = await req.json();
    if (!contractText || typeof contractText !== "string" || contractText.trim().length < 20) {
      return new Response(JSON.stringify({ error: "Contract text is too short or missing" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const systemPrompt = `You are a legal document data extraction assistant specializing in Serbian real estate purchase contracts (Ugovor o kupoprodaji nepokretnosti).

Extract the following structured data from the contract text. Return ONLY the tool call with the extracted data. If a field is not found, use null.

For clausula_intabulandi detection, look for these Serbian phrases:
- "clausula intabulandi" or "klauzula intabulandi"
- "može upisati u katastar" or "može se upisati"
- "bez daljeg prisustva" or "bez daljeg pitanja"
- "neopozivo dozvoljava" or "neopozivo ovlašćuje"
- "dozvola za uknjižbu" or "uknjižba"
- "saglasnost za upis" or "bezuslovna saglasnost"
- "upis prava svojine" combined with "dozvoljava" or "saglasan"

If any of these patterns are found, set clausula_intabulandi to true.`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: `Extract data from this contract:\n\n${contractText.substring(0, 15000)}` },
        ],
        tools: [
          {
            type: "function",
            function: {
              name: "extract_contract_data",
              description: "Extract structured data from a Serbian real estate contract",
              parameters: {
                type: "object",
                properties: {
                  seller: {
                    type: "object",
                    properties: {
                      full_name: { type: "string", description: "Seller full name" },
                      address: { type: "string", description: "Seller address" },
                      jmbg: { type: "string", description: "Seller JMBG (unique citizen number)" },
                      id_number: { type: "string", description: "Seller ID card number" },
                    },
                  },
                  buyer: {
                    type: "object",
                    properties: {
                      full_name: { type: "string", description: "Buyer full name" },
                      address: { type: "string", description: "Buyer address" },
                      jmbg: { type: "string", description: "Buyer JMBG (unique citizen number)" },
                      id_number: { type: "string", description: "Buyer ID card number" },
                    },
                  },
                  contract: {
                    type: "object",
                    properties: {
                      contract_type: { type: "string", description: "Type of contract" },
                      price: { type: "number", description: "Purchase price as number" },
                      currency: { type: "string", enum: ["EUR", "USD", "GBP", "RSD"], description: "Currency" },
                      contract_date: { type: "string", description: "Contract date in YYYY-MM-DD format" },
                    },
                  },
                  property: {
                    type: "object",
                    properties: {
                      parcel_number: { type: "string", description: "Parcel number (katastarska parcela)" },
                      cadastral_municipality: { type: "string", description: "Cadastral municipality (KO)" },
                      address: { type: "string", description: "Property address" },
                      area_m2: { type: "string", description: "Area in m2" },
                      property_type: { type: "string", enum: ["land", "apartment", "house", "commercial", "studio"], description: "Property type" },
                    },
                  },
                  clausula_intabulandi: { type: "boolean", description: "Whether clausula intabulandi clause was found" },
                },
                required: ["seller", "buyer", "contract", "property", "clausula_intabulandi"],
              },
            },
          },
        ],
        tool_choice: { type: "function", function: { name: "extract_contract_data" } },
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded, please try again later." }), {
          status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted. Please add funds." }), {
          status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const t = await response.text();
      console.error("AI gateway error:", response.status, t);
      return new Response(JSON.stringify({ error: "AI extraction failed" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const result = await response.json();
    const toolCall = result.choices?.[0]?.message?.tool_calls?.[0];
    if (!toolCall) {
      return new Response(JSON.stringify({ error: "AI did not return structured data" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const extractedData = JSON.parse(toolCall.function.arguments);

    return new Response(JSON.stringify({ data: extractedData }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("extract-contract-data error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
