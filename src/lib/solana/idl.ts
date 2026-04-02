export const TERRA_SIGN_IDL = {
  version: "0.1.0",
  name: "terra_sign",
  instructions: [
    {
      name: "registrujNekretninu",
      accounts: [
        { name: "nekretnina", isMut: true, isSigner: false },
        { name: "prodavac", isMut: false, isSigner: false },
        { name: "ovlasceno_lice", isMut: true, isSigner: true },
        { name: "system_program", isMut: false, isSigner: false },
      ],
      args: [
        { name: "broj_parcele", type: "string" },
        { name: "cena", type: "string" },
        { name: "adresa_nekretnine", type: "string" },
      ],
    },
  ],
  accounts: [
    {
      name: "PodaciONekretnini",
      type: {
        kind: "struct",
        fields: [
          { name: "prodavac", type: "publicKey" },
          { name: "broj_parcele", type: "string" },
          { name: "cena", type: "string" },
          { name: "adresa_nekretnine", type: "string" },
          { name: "vreme_registracije", type: "i64" },
          { name: "status", type: "string" },
        ],
      },
    },
  ],
} as const;

export const PROGRAM_ID = "HfDBi9baSy5kAHVoFUXCBrvkHH6WrFaExx2HALwrTqDp";
