export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      audit_trail: {
        Row: {
          action: string
          case_id: string
          created_at: string
          details: string | null
          id: string
          user_id: string | null
          user_name: string
        }
        ComputedFields: never
        Insert: {
          action: string
          case_id: string
          created_at?: string
          details?: string | null
          id?: string
          user_id?: string | null
          user_name: string
        }
        Update: {
          action?: string
          case_id?: string
          created_at?: string
          details?: string | null
          id?: string
          user_id?: string | null
          user_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "audit_trail_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "cases"
            referencedColumns: ["id"]
          },
        ]
      }
      blockchain_records: {
        Row: {
          block_number: number | null
          case_id: string
          created_at: string
          document_hash: string
          id: string
          network: string
          transaction_id: string
          verified: boolean
        }
        ComputedFields: never
        Insert: {
          block_number?: number | null
          case_id: string
          created_at?: string
          document_hash: string
          id?: string
          network?: string
          transaction_id: string
          verified?: boolean
        }
        Update: {
          block_number?: number | null
          case_id?: string
          created_at?: string
          document_hash?: string
          id?: string
          network?: string
          transaction_id?: string
          verified?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "blockchain_records_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: true
            referencedRelation: "cases"
            referencedColumns: ["id"]
          },
        ]
      }
      case_participants: {
        Row: {
          address: string | null
          case_id: string
          created_at: string
          email: string | null
          id: string
          id_number: string | null
          name: string
          participant_role: Database["public"]["Enums"]["participant_role"]
          signed: boolean
          signed_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          case_id: string
          created_at?: string
          email?: string | null
          id?: string
          id_number?: string | null
          name: string
          participant_role: Database["public"]["Enums"]["participant_role"]
          signed?: boolean
          signed_at?: string | null
          user_id?: string | null
        }
        Update: {
          address?: string | null
          case_id?: string
          created_at?: string
          email?: string | null
          id?: string
          id_number?: string | null
          name?: string
          participant_role?: Database["public"]["Enums"]["participant_role"]
          signed?: boolean
          signed_at?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "case_participants_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "cases"
            referencedColumns: ["id"]
          },
        ]
      }
      cases: {
        Row: {
          additional_consent_required: boolean
          additional_consent_signed: boolean
          additional_consent_signed_at: string | null
          clausula_intabulandi: boolean
          contract_date: string
          contract_number: string
          contract_text: string | null
          created_at: string
          created_by: string
          currency: string
          id: string
          notary_id: string
          notes: string | null
          payment_method: string
          price: number
          status: Database["public"]["Enums"]["case_status"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          additional_consent_required?: boolean
          additional_consent_signed?: boolean
          additional_consent_signed_at?: string | null
          clausula_intabulandi?: boolean
          contract_date?: string
          contract_number: string
          contract_text?: string | null
          created_at?: string
          created_by?: string
          currency?: string
          id?: string
          notary_id: string
          notes?: string | null
          payment_method?: string
          price: number
          status?: Database["public"]["Enums"]["case_status"]
          updated_at?: string
        }
        Update: {
          additional_consent_required?: boolean
          additional_consent_signed?: boolean
          additional_consent_signed_at?: string | null
          clausula_intabulandi?: boolean
          contract_date?: string
          contract_number?: string
          contract_text?: string | null
          created_at?: string
          created_by?: string
          currency?: string
          id?: string
          notary_id?: string
          notes?: string | null
          payment_method?: string
          price?: number
          status?: Database["public"]["Enums"]["case_status"]
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          email: string
          full_name: string
          id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          email: string
          full_name: string
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      properties: {
        Row: {
          address: string
          case_id: string | null
          created_at: string
          description: string | null
          id: string
          parcel_number: string
          property_type: Database["public"]["Enums"]["property_type"]
          size: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address: string
          case_id?: string | null
          created_at?: string
          description?: string | null
          id?: string
          parcel_number: string
          property_type?: Database["public"]["Enums"]["property_type"]
          size?: string | null
          updated_at?: string
        }
        Update: {
          address?: string
          case_id?: string | null
          created_at?: string
          description?: string | null
          id?: string
          parcel_number?: string
          property_type?: Database["public"]["Enums"]["property_type"]
          size?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "properties_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "cases"
            referencedColumns: ["id"]
          },
        ]
      }
      signatures: {
        Row: {
          case_id: string
          hash: string
          id: string
          participant_id: string
          participant_name: string
          participant_role: string
          signed_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          case_id: string
          hash: string
          id?: string
          participant_id: string
          participant_name: string
          participant_role: string
          signed_at?: string
          user_id?: string | null
        }
        Update: {
          case_id?: string
          hash?: string
          id?: string
          participant_id?: string
          participant_name?: string
          participant_role?: string
          signed_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "signatures_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "cases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "signatures_participant_id_fkey"
            columns: ["participant_id"]
            isOneToOne: false
            referencedRelation: "case_participants"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      accessible_case_ids: {
        Args: Record<PropertyKey, never>
        Returns: string[]
      }
      generate_contract_number: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_case_notary: {
        Args: { _case_id: string; _user_id: string }
        Returns: boolean
      }
      is_case_participant: {
        Args: { _case_id: string; _user_id: string }
        Returns: boolean
      }
      set_initial_role: {
        Args: { _role: Database["public"]["Enums"]["app_role"] }
        Returns: undefined
      }
    }
    Enums: {
      app_role: "buyer" | "seller" | "notary" | "registry" | "admin"
      case_status:
        | "draft"
        | "waiting_buyer"
        | "waiting_seller"
        | "ready_for_notary"
        | "notarized"
        | "submitted_registry"
        | "completed"
        | "rejected"
      participant_role: "buyer" | "seller"
      property_type: "apartment" | "house" | "studio" | "land" | "commercial"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["buyer", "seller", "notary", "registry", "admin"],
      case_status: [
        "draft",
        "waiting_buyer",
        "waiting_seller",
        "ready_for_notary",
        "notarized",
        "submitted_registry",
        "completed",
        "rejected",
      ],
      participant_role: ["buyer", "seller"],
      property_type: ["apartment", "house", "studio", "land", "commercial"],
    },
  },
} as const
