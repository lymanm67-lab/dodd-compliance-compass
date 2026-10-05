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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      ab_experiments: {
        Row: {
          anonymous_id: string | null
          conversion_type: string | null
          converted: boolean | null
          converted_at: string | null
          created_at: string
          experiment_name: string
          id: string
          updated_at: string
          user_id: string | null
          utm_campaign: string | null
          utm_medium: string | null
          utm_source: string | null
          variant: string
        }
        Insert: {
          anonymous_id?: string | null
          conversion_type?: string | null
          converted?: boolean | null
          converted_at?: string | null
          created_at?: string
          experiment_name: string
          id?: string
          updated_at?: string
          user_id?: string | null
          utm_campaign?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          variant: string
        }
        Update: {
          anonymous_id?: string | null
          conversion_type?: string | null
          converted?: boolean | null
          converted_at?: string | null
          created_at?: string
          experiment_name?: string
          id?: string
          updated_at?: string
          user_id?: string | null
          utm_campaign?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          variant?: string
        }
        Relationships: []
      }
      ab_test_results: {
        Row: {
          auto_selected_at: string | null
          confidence_level: number | null
          created_at: string
          experiment_name: string
          id: string
          updated_at: string
          variant_a_clicks: number | null
          variant_a_conversions: number | null
          variant_a_opens: number | null
          variant_b_clicks: number | null
          variant_b_conversions: number | null
          variant_b_opens: number | null
          winner: string | null
        }
        Insert: {
          auto_selected_at?: string | null
          confidence_level?: number | null
          created_at?: string
          experiment_name: string
          id?: string
          updated_at?: string
          variant_a_clicks?: number | null
          variant_a_conversions?: number | null
          variant_a_opens?: number | null
          variant_b_clicks?: number | null
          variant_b_conversions?: number | null
          variant_b_opens?: number | null
          winner?: string | null
        }
        Update: {
          auto_selected_at?: string | null
          confidence_level?: number | null
          created_at?: string
          experiment_name?: string
          id?: string
          updated_at?: string
          variant_a_clicks?: number | null
          variant_a_conversions?: number | null
          variant_a_opens?: number | null
          variant_b_clicks?: number | null
          variant_b_conversions?: number | null
          variant_b_opens?: number | null
          winner?: string | null
        }
        Relationships: []
      }
      accountability_partners: {
        Row: {
          commitment_id: string | null
          created_at: string
          id: string
          partner_email: string
          partner_name: string
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          commitment_id?: string | null
          created_at?: string
          id?: string
          partner_email: string
          partner_name: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          commitment_id?: string | null
          created_at?: string
          id?: string
          partner_email?: string
          partner_name?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "accountability_partners_commitment_id_fkey"
            columns: ["commitment_id"]
            isOneToOne: false
            referencedRelation: "iwill_commitments"
            referencedColumns: ["id"]
          },
        ]
      }
      admin_access_attempts: {
        Row: {
          attempted_path: string
          created_at: string
          email: string | null
          id: string
          reason: string
          user_agent: string | null
          user_id: string
          user_roles: string[]
        }
        Insert: {
          attempted_path: string
          created_at?: string
          email?: string | null
          id?: string
          reason?: string
          user_agent?: string | null
          user_id: string
          user_roles?: string[]
        }
        Update: {
          attempted_path?: string
          created_at?: string
          email?: string | null
          id?: string
          reason?: string
          user_agent?: string | null
          user_id?: string
          user_roles?: string[]
        }
        Relationships: []
      }
      admin_invitations: {
        Row: {
          accepted_at: string | null
          created_at: string
          email: string
          id: string
          invited_by: string | null
        }
        Insert: {
          accepted_at?: string | null
          created_at?: string
          email: string
          id?: string
          invited_by?: string | null
        }
        Update: {
          accepted_at?: string | null
          created_at?: string
          email?: string
          id?: string
          invited_by?: string | null
        }
        Relationships: []
      }
      affiliate_commissions: {
        Row: {
          affiliate_id: string
          amount: number
          commission_type: string | null
          created_at: string
          currency: string | null
          id: string
          paid_at: string | null
          period_end: string | null
          period_start: string | null
          referral_id: string | null
          status: string | null
          stripe_payment_intent_id: string | null
          stripe_transfer_id: string | null
          updated_at: string
        }
        Insert: {
          affiliate_id: string
          amount: number
          commission_type?: string | null
          created_at?: string
          currency?: string | null
          id?: string
          paid_at?: string | null
          period_end?: string | null
          period_start?: string | null
          referral_id?: string | null
          status?: string | null
          stripe_payment_intent_id?: string | null
          stripe_transfer_id?: string | null
          updated_at?: string
        }
        Update: {
          affiliate_id?: string
          amount?: number
          commission_type?: string | null
          created_at?: string
          currency?: string | null
          id?: string
          paid_at?: string | null
          period_end?: string | null
          period_start?: string | null
          referral_id?: string | null
          status?: string | null
          stripe_payment_intent_id?: string | null
          stripe_transfer_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "affiliate_commissions_affiliate_id_fkey"
            columns: ["affiliate_id"]
            isOneToOne: false
            referencedRelation: "affiliate_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "affiliate_commissions_referral_id_fkey"
            columns: ["referral_id"]
            isOneToOne: false
            referencedRelation: "referral_tracking"
            referencedColumns: ["id"]
          },
        ]
      }
      affiliate_profiles: {
        Row: {
          commission_duration_months: number | null
          commission_rate: number | null
          created_at: string
          id: string
          min_payout_threshold: number | null
          referral_code: string
          status: string | null
          stripe_connect_account_id: string | null
          stripe_onboarding_complete: boolean | null
          total_earned: number | null
          total_paid: number | null
          total_referrals: number | null
          updated_at: string
          user_id: string
        }
        Insert: {
          commission_duration_months?: number | null
          commission_rate?: number | null
          created_at?: string
          id?: string
          min_payout_threshold?: number | null
          referral_code: string
          status?: string | null
          stripe_connect_account_id?: string | null
          stripe_onboarding_complete?: boolean | null
          total_earned?: number | null
          total_paid?: number | null
          total_referrals?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          commission_duration_months?: number | null
          commission_rate?: number | null
          created_at?: string
          id?: string
          min_payout_threshold?: number | null
          referral_code?: string
          status?: string | null
          stripe_connect_account_id?: string | null
          stripe_onboarding_complete?: boolean | null
          total_earned?: number | null
          total_paid?: number | null
          total_referrals?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      agency_employees: {
        Row: {
          address: string | null
          city: string | null
          created_at: string
          department: string | null
          dependents_amount: number | null
          email: string | null
          extra_withholding: number | null
          filing_status: string | null
          first_name: string
          hire_date: string | null
          id: string
          last_name: string
          location: string | null
          manager: string | null
          owner_user_id: string
          phone: string | null
          position: string | null
          ssn_masked: string | null
          state: string | null
          status: string
          updated_at: string
          zip: string | null
        }
        Insert: {
          address?: string | null
          city?: string | null
          created_at?: string
          department?: string | null
          dependents_amount?: number | null
          email?: string | null
          extra_withholding?: number | null
          filing_status?: string | null
          first_name: string
          hire_date?: string | null
          id?: string
          last_name: string
          location?: string | null
          manager?: string | null
          owner_user_id: string
          phone?: string | null
          position?: string | null
          ssn_masked?: string | null
          state?: string | null
          status?: string
          updated_at?: string
          zip?: string | null
        }
        Update: {
          address?: string | null
          city?: string | null
          created_at?: string
          department?: string | null
          dependents_amount?: number | null
          email?: string | null
          extra_withholding?: number | null
          filing_status?: string | null
          first_name?: string
          hire_date?: string | null
          id?: string
          last_name?: string
          location?: string | null
          manager?: string | null
          owner_user_id?: string
          phone?: string | null
          position?: string | null
          ssn_masked?: string | null
          state?: string | null
          status?: string
          updated_at?: string
          zip?: string | null
        }
        Relationships: []
      }
      agency_financials: {
        Row: {
          avg_reimbursement_days: number | null
          biweekly_payroll: number | null
          cash_reserves: number | null
          claims_approved: number | null
          claims_denied: number | null
          claims_pending: number | null
          claims_submitted: number | null
          client_census: number | null
          compliance_score: number | null
          created_at: string
          funding_readiness_score: number | null
          id: string
          monthly_operating_expenses: number | null
          monthly_revenue: number | null
          operating_reserve_target: number | null
          snapshot_date: string
          survival_index: number | null
          updated_at: string
          user_id: string
        }
        Insert: {
          avg_reimbursement_days?: number | null
          biweekly_payroll?: number | null
          cash_reserves?: number | null
          claims_approved?: number | null
          claims_denied?: number | null
          claims_pending?: number | null
          claims_submitted?: number | null
          client_census?: number | null
          compliance_score?: number | null
          created_at?: string
          funding_readiness_score?: number | null
          id?: string
          monthly_operating_expenses?: number | null
          monthly_revenue?: number | null
          operating_reserve_target?: number | null
          snapshot_date?: string
          survival_index?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          avg_reimbursement_days?: number | null
          biweekly_payroll?: number | null
          cash_reserves?: number | null
          claims_approved?: number | null
          claims_denied?: number | null
          claims_pending?: number | null
          claims_submitted?: number | null
          client_census?: number | null
          compliance_score?: number | null
          created_at?: string
          funding_readiness_score?: number | null
          id?: string
          monthly_operating_expenses?: number | null
          monthly_revenue?: number | null
          operating_reserve_target?: number | null
          snapshot_date?: string
          survival_index?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      agency_locations: {
        Row: {
          address_line1: string | null
          address_line2: string | null
          capacity: number | null
          city: string | null
          created_at: string
          id: string
          is_active: boolean | null
          is_headquarters: boolean | null
          location_type: string
          manager_name: string | null
          name: string
          notes: string | null
          parent_location_id: string | null
          phone: string | null
          state: string | null
          updated_at: string
          user_id: string
          zip_code: string | null
        }
        Insert: {
          address_line1?: string | null
          address_line2?: string | null
          capacity?: number | null
          city?: string | null
          created_at?: string
          id?: string
          is_active?: boolean | null
          is_headquarters?: boolean | null
          location_type?: string
          manager_name?: string | null
          name: string
          notes?: string | null
          parent_location_id?: string | null
          phone?: string | null
          state?: string | null
          updated_at?: string
          user_id: string
          zip_code?: string | null
        }
        Update: {
          address_line1?: string | null
          address_line2?: string | null
          capacity?: number | null
          city?: string | null
          created_at?: string
          id?: string
          is_active?: boolean | null
          is_headquarters?: boolean | null
          location_type?: string
          manager_name?: string | null
          name?: string
          notes?: string | null
          parent_location_id?: string | null
          phone?: string | null
          state?: string | null
          updated_at?: string
          user_id?: string
          zip_code?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "agency_locations_parent_location_id_fkey"
            columns: ["parent_location_id"]
            isOneToOne: false
            referencedRelation: "agency_locations"
            referencedColumns: ["id"]
          },
        ]
      }
      agency_notification_settings: {
        Row: {
          cc_self: boolean
          created_at: string
          designee_email: string | null
          id: string
          owner_email: string | null
          scope: string
          team_id: string | null
          updated_at: string
          user_id: string | null
        }
        Insert: {
          cc_self?: boolean
          created_at?: string
          designee_email?: string | null
          id?: string
          owner_email?: string | null
          scope: string
          team_id?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          cc_self?: boolean
          created_at?: string
          designee_email?: string | null
          id?: string
          owner_email?: string | null
          scope?: string
          team_id?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "agency_notification_settings_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      agency_notifications: {
        Row: {
          actor_name: string | null
          actor_user_id: string | null
          body: string | null
          created_at: string
          event_type: string
          id: string
          is_read: boolean
          link_url: string | null
          read_at: string | null
          recipient_user_id: string
          source_id: string | null
          source_table: string | null
          team_id: string | null
          title: string
        }
        Insert: {
          actor_name?: string | null
          actor_user_id?: string | null
          body?: string | null
          created_at?: string
          event_type: string
          id?: string
          is_read?: boolean
          link_url?: string | null
          read_at?: string | null
          recipient_user_id: string
          source_id?: string | null
          source_table?: string | null
          team_id?: string | null
          title: string
        }
        Update: {
          actor_name?: string | null
          actor_user_id?: string | null
          body?: string | null
          created_at?: string
          event_type?: string
          id?: string
          is_read?: boolean
          link_url?: string | null
          read_at?: string | null
          recipient_user_id?: string
          source_id?: string | null
          source_table?: string | null
          team_id?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "agency_notifications_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      agency_profiles: {
        Row: {
          created_at: string | null
          id: string
          is_primary: boolean | null
          profile_name: string
          provider_type: string
          setup_completed: boolean | null
          setup_data: Json | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          is_primary?: boolean | null
          profile_name: string
          provider_type: string
          setup_completed?: boolean | null
          setup_data?: Json | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          is_primary?: boolean | null
          profile_name?: string
          provider_type?: string
          setup_completed?: boolean | null
          setup_data?: Json | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      agency_startup_progress: {
        Row: {
          completed: boolean | null
          created_at: string
          id: string
          module_id: string
          notes: string | null
          step_id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          completed?: boolean | null
          created_at?: string
          id?: string
          module_id: string
          notes?: string | null
          step_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          completed?: boolean | null
          created_at?: string
          id?: string
          module_id?: string
          notes?: string | null
          step_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      ai_visibility_prompts: {
        Row: {
          category: string | null
          created_at: string
          created_by: string | null
          id: string
          is_active: boolean
          prompt: string
          updated_at: string
        }
        Insert: {
          category?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          is_active?: boolean
          prompt: string
          updated_at?: string
        }
        Update: {
          category?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          is_active?: boolean
          prompt?: string
          updated_at?: string
        }
        Relationships: []
      }
      ai_visibility_results: {
        Row: {
          answer_excerpt: string | null
          citations: string[] | null
          competitors_mentioned: string[] | null
          engine: string
          full_answer: string | null
          id: string
          mention_position: number | null
          mentioned: boolean
          model: string | null
          prompt_id: string
          ran_at: string
          sentiment: string | null
        }
        Insert: {
          answer_excerpt?: string | null
          citations?: string[] | null
          competitors_mentioned?: string[] | null
          engine: string
          full_answer?: string | null
          id?: string
          mention_position?: number | null
          mentioned?: boolean
          model?: string | null
          prompt_id: string
          ran_at?: string
          sentiment?: string | null
        }
        Update: {
          answer_excerpt?: string | null
          citations?: string[] | null
          competitors_mentioned?: string[] | null
          engine?: string
          full_answer?: string | null
          id?: string
          mention_position?: number | null
          mentioned?: boolean
          model?: string | null
          prompt_id?: string
          ran_at?: string
          sentiment?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ai_visibility_results_prompt_id_fkey"
            columns: ["prompt_id"]
            isOneToOne: false
            referencedRelation: "ai_visibility_prompts"
            referencedColumns: ["id"]
          },
        ]
      }
      applicant_leads: {
        Row: {
          candidate_name: string | null
          certifications: string[] | null
          checklist: Json
          contact_email: string | null
          contact_phone: string | null
          created_at: string
          created_by: string | null
          fit_reasoning: string | null
          fit_score: number | null
          headline: string | null
          id: string
          lifecycle_stage: string
          location: string | null
          outreach_notes: string | null
          outreach_status: string
          role_key: string | null
          search_query: string | null
          search_zip: string | null
          source_site: string
          source_url: string
          stage_notes: string | null
          tags: string[] | null
          updated_at: string
          years_experience: number | null
          zip_code: string | null
        }
        Insert: {
          candidate_name?: string | null
          certifications?: string[] | null
          checklist?: Json
          contact_email?: string | null
          contact_phone?: string | null
          created_at?: string
          created_by?: string | null
          fit_reasoning?: string | null
          fit_score?: number | null
          headline?: string | null
          id?: string
          lifecycle_stage?: string
          location?: string | null
          outreach_notes?: string | null
          outreach_status?: string
          role_key?: string | null
          search_query?: string | null
          search_zip?: string | null
          source_site: string
          source_url: string
          stage_notes?: string | null
          tags?: string[] | null
          updated_at?: string
          years_experience?: number | null
          zip_code?: string | null
        }
        Update: {
          candidate_name?: string | null
          certifications?: string[] | null
          checklist?: Json
          contact_email?: string | null
          contact_phone?: string | null
          created_at?: string
          created_by?: string | null
          fit_reasoning?: string | null
          fit_score?: number | null
          headline?: string | null
          id?: string
          lifecycle_stage?: string
          location?: string | null
          outreach_notes?: string | null
          outreach_status?: string
          role_key?: string | null
          search_query?: string | null
          search_zip?: string | null
          source_site?: string
          source_url?: string
          stage_notes?: string | null
          tags?: string[] | null
          updated_at?: string
          years_experience?: number | null
          zip_code?: string | null
        }
        Relationships: []
      }
      aspiring_provider_progress: {
        Row: {
          completed: boolean
          completed_at: string | null
          created_at: string
          id: string
          notes: string | null
          phase: string
          task_key: string
          updated_at: string
          user_id: string
        }
        Insert: {
          completed?: boolean
          completed_at?: string | null
          created_at?: string
          id?: string
          notes?: string | null
          phase: string
          task_key: string
          updated_at?: string
          user_id: string
        }
        Update: {
          completed?: boolean
          completed_at?: string | null
          created_at?: string
          id?: string
          notes?: string | null
          phase?: string
          task_key?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      aspiring_providers: {
        Row: {
          converted_to_user_id: string | null
          county: string | null
          created_at: string
          drip_step: number
          email: string
          full_name: string
          id: string
          last_drip_sent_at: string | null
          referrer_user_id: string | null
          service_line: string | null
          signup_source: string | null
          unsubscribed: boolean
          updated_at: string
          utm_campaign: string | null
          utm_source: string | null
        }
        Insert: {
          converted_to_user_id?: string | null
          county?: string | null
          created_at?: string
          drip_step?: number
          email: string
          full_name: string
          id?: string
          last_drip_sent_at?: string | null
          referrer_user_id?: string | null
          service_line?: string | null
          signup_source?: string | null
          unsubscribed?: boolean
          updated_at?: string
          utm_campaign?: string | null
          utm_source?: string | null
        }
        Update: {
          converted_to_user_id?: string | null
          county?: string | null
          created_at?: string
          drip_step?: number
          email?: string
          full_name?: string
          id?: string
          last_drip_sent_at?: string | null
          referrer_user_id?: string | null
          service_line?: string | null
          signup_source?: string | null
          unsubscribed?: boolean
          updated_at?: string
          utm_campaign?: string | null
          utm_source?: string | null
        }
        Relationships: []
      }
      assessment_results: {
        Row: {
          answers: Json
          created_at: string
          domain_id: string
          id: string
          lead_id: string
          status: string
          user_id: string | null
        }
        Insert: {
          answers?: Json
          created_at?: string
          domain_id: string
          id?: string
          lead_id: string
          status: string
          user_id?: string | null
        }
        Update: {
          answers?: Json
          created_at?: string
          domain_id?: string
          id?: string
          lead_id?: string
          status?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "assessment_results_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_logs: {
        Row: {
          action: string
          created_at: string
          id: string
          ip_address: string | null
          new_data: Json | null
          old_data: Json | null
          record_id: string | null
          table_name: string
          user_agent: string | null
          user_id: string | null
        }
        Insert: {
          action: string
          created_at?: string
          id?: string
          ip_address?: string | null
          new_data?: Json | null
          old_data?: Json | null
          record_id?: string | null
          table_name: string
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string
          id?: string
          ip_address?: string | null
          new_data?: Json | null
          old_data?: Json | null
          record_id?: string | null
          table_name?: string
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      baa_agreements: {
        Row: {
          agency_address: string | null
          agency_name: string
          attestation_accepted: boolean
          created_at: string
          id: string
          ip_address: string | null
          pdf_path: string | null
          signature_data: string
          signature_method: string
          signed_at: string
          signer_email: string
          signer_name: string
          signer_title: string
          status: string
          template_version: string
          updated_at: string
          user_agent: string | null
          user_id: string
        }
        Insert: {
          agency_address?: string | null
          agency_name: string
          attestation_accepted?: boolean
          created_at?: string
          id?: string
          ip_address?: string | null
          pdf_path?: string | null
          signature_data: string
          signature_method: string
          signed_at?: string
          signer_email: string
          signer_name: string
          signer_title: string
          status?: string
          template_version?: string
          updated_at?: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          agency_address?: string | null
          agency_name?: string
          attestation_accepted?: boolean
          created_at?: string
          id?: string
          ip_address?: string | null
          pdf_path?: string | null
          signature_data?: string
          signature_method?: string
          signed_at?: string
          signer_email?: string
          signer_name?: string
          signer_title?: string
          status?: string
          template_version?: string
          updated_at?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      billing_claims: {
        Row: {
          adjustment_amount: number | null
          authorization_number: string | null
          billed_amount: number
          claim_number: string | null
          client_id: string | null
          created_at: string
          denial_code: string | null
          denial_reason: string | null
          diagnosis_codes: string[] | null
          edi_file_path: string | null
          id: string
          mco_name: string | null
          notes: string | null
          paid_amount: number | null
          payer_type: string | null
          payment_date: string | null
          place_of_service: string | null
          prior_auth_required: boolean | null
          referring_provider_npi: string | null
          remittance_file_path: string | null
          service_code: string
          service_date_end: string
          service_date_start: string
          service_description: string | null
          status: string | null
          submission_date: string | null
          submitted_via: string | null
          taxonomy_code: string | null
          unit_rate: number
          units: number
          updated_at: string
          user_id: string
        }
        Insert: {
          adjustment_amount?: number | null
          authorization_number?: string | null
          billed_amount: number
          claim_number?: string | null
          client_id?: string | null
          created_at?: string
          denial_code?: string | null
          denial_reason?: string | null
          diagnosis_codes?: string[] | null
          edi_file_path?: string | null
          id?: string
          mco_name?: string | null
          notes?: string | null
          paid_amount?: number | null
          payer_type?: string | null
          payment_date?: string | null
          place_of_service?: string | null
          prior_auth_required?: boolean | null
          referring_provider_npi?: string | null
          remittance_file_path?: string | null
          service_code: string
          service_date_end: string
          service_date_start: string
          service_description?: string | null
          status?: string | null
          submission_date?: string | null
          submitted_via?: string | null
          taxonomy_code?: string | null
          unit_rate: number
          units: number
          updated_at?: string
          user_id: string
        }
        Update: {
          adjustment_amount?: number | null
          authorization_number?: string | null
          billed_amount?: number
          claim_number?: string | null
          client_id?: string | null
          created_at?: string
          denial_code?: string | null
          denial_reason?: string | null
          diagnosis_codes?: string[] | null
          edi_file_path?: string | null
          id?: string
          mco_name?: string | null
          notes?: string | null
          paid_amount?: number | null
          payer_type?: string | null
          payment_date?: string | null
          place_of_service?: string | null
          prior_auth_required?: boolean | null
          referring_provider_npi?: string | null
          remittance_file_path?: string | null
          service_code?: string
          service_date_end?: string
          service_date_start?: string
          service_description?: string | null
          status?: string | null
          submission_date?: string | null
          submitted_via?: string | null
          taxonomy_code?: string | null
          unit_rate?: number
          units?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "billing_claims_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "evv_clients"
            referencedColumns: ["id"]
          },
        ]
      }
      billing_mco_contracts: {
        Row: {
          contact_email: string | null
          contact_name: string | null
          contact_phone: string | null
          contract_number: string | null
          created_at: string
          effective_date: string | null
          id: string
          mco_name: string
          notes: string | null
          npi: string | null
          portal_url: string | null
          provider_id: string | null
          rates: Json | null
          status: string | null
          termination_date: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          contact_email?: string | null
          contact_name?: string | null
          contact_phone?: string | null
          contract_number?: string | null
          created_at?: string
          effective_date?: string | null
          id?: string
          mco_name: string
          notes?: string | null
          npi?: string | null
          portal_url?: string | null
          provider_id?: string | null
          rates?: Json | null
          status?: string | null
          termination_date?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          contact_email?: string | null
          contact_name?: string | null
          contact_phone?: string | null
          contract_number?: string | null
          created_at?: string
          effective_date?: string | null
          id?: string
          mco_name?: string
          notes?: string | null
          npi?: string | null
          portal_url?: string | null
          provider_id?: string | null
          rates?: Json | null
          status?: string | null
          termination_date?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      billing_remittances: {
        Row: {
          check_number: string | null
          claims_adjusted: number | null
          claims_denied: number | null
          claims_paid: number | null
          created_at: string
          eft_trace_number: string | null
          id: string
          notes: string | null
          payer_name: string
          payment_amount: number
          payment_date: string
          payment_method: string | null
          remittance_number: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          check_number?: string | null
          claims_adjusted?: number | null
          claims_denied?: number | null
          claims_paid?: number | null
          created_at?: string
          eft_trace_number?: string | null
          id?: string
          notes?: string | null
          payer_name: string
          payment_amount: number
          payment_date: string
          payment_method?: string | null
          remittance_number?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          check_number?: string | null
          claims_adjusted?: number | null
          claims_denied?: number | null
          claims_paid?: number | null
          created_at?: string
          eft_trace_number?: string | null
          id?: string
          notes?: string | null
          payer_name?: string
          payment_amount?: number
          payment_date?: string
          payment_method?: string | null
          remittance_number?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      blog_subscribers: {
        Row: {
          email: string
          id: string
          source: string | null
          subscribed_at: string
          unsubscribed_at: string | null
        }
        Insert: {
          email: string
          id?: string
          source?: string | null
          subscribed_at?: string
          unsubscribed_at?: string | null
        }
        Update: {
          email?: string
          id?: string
          source?: string | null
          subscribed_at?: string
          unsubscribed_at?: string | null
        }
        Relationships: []
      }
      budget_categories: {
        Row: {
          actual_amount: number
          budget_id: string
          category_name: string
          created_at: string
          id: string
          planned_amount: number
          sort_order: number
          updated_at: string
        }
        Insert: {
          actual_amount?: number
          budget_id: string
          category_name: string
          created_at?: string
          id?: string
          planned_amount?: number
          sort_order?: number
          updated_at?: string
        }
        Update: {
          actual_amount?: number
          budget_id?: string
          category_name?: string
          created_at?: string
          id?: string
          planned_amount?: number
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "budget_categories_budget_id_fkey"
            columns: ["budget_id"]
            isOneToOne: false
            referencedRelation: "budgets"
            referencedColumns: ["id"]
          },
        ]
      }
      budgets: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          name: string
          notes: string | null
          period_end: string
          period_start: string
          period_type: string
          provider_type: string
          total_amount: number
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          name: string
          notes?: string | null
          period_end: string
          period_start: string
          period_type?: string
          provider_type?: string
          total_amount?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
          notes?: string | null
          period_end?: string
          period_start?: string
          period_type?: string
          provider_type?: string
          total_amount?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      business_cards: {
        Row: {
          bio: string | null
          company: string | null
          created_at: string
          email: string | null
          full_name: string
          id: string
          instagram_url: string | null
          is_public: boolean | null
          linkedin_url: string | null
          phone: string | null
          teams_link: string | null
          title: string | null
          twitter_handle: string | null
          updated_at: string
          user_id: string
          website: string | null
          whatsapp_number: string | null
          zoom_link: string | null
        }
        Insert: {
          bio?: string | null
          company?: string | null
          created_at?: string
          email?: string | null
          full_name: string
          id?: string
          instagram_url?: string | null
          is_public?: boolean | null
          linkedin_url?: string | null
          phone?: string | null
          teams_link?: string | null
          title?: string | null
          twitter_handle?: string | null
          updated_at?: string
          user_id: string
          website?: string | null
          whatsapp_number?: string | null
          zoom_link?: string | null
        }
        Update: {
          bio?: string | null
          company?: string | null
          created_at?: string
          email?: string | null
          full_name?: string
          id?: string
          instagram_url?: string | null
          is_public?: boolean | null
          linkedin_url?: string | null
          phone?: string | null
          teams_link?: string | null
          title?: string | null
          twitter_handle?: string | null
          updated_at?: string
          user_id?: string
          website?: string | null
          whatsapp_number?: string | null
          zoom_link?: string | null
        }
        Relationships: []
      }
      business_credit_progress: {
        Row: {
          completed: boolean | null
          created_at: string
          id: string
          notes: string | null
          step_category: string
          step_id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          completed?: boolean | null
          created_at?: string
          id?: string
          notes?: string | null
          step_category: string
          step_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          completed?: boolean | null
          created_at?: string
          id?: string
          notes?: string | null
          step_category?: string
          step_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      certification_types: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_required: boolean | null
          name: string
          validity_months: number
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_required?: boolean | null
          name: string
          validity_months?: number
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_required?: boolean | null
          name?: string
          validity_months?: number
        }
        Relationships: []
      }
      churn_predictions: {
        Row: {
          created_at: string | null
          days_since_activity: number | null
          engagement_score: number | null
          expires_at: string | null
          id: string
          last_login_at: string | null
          predicted_at: string | null
          recommended_actions: Json | null
          risk_factors: Json | null
          risk_level: string
          risk_score: number
          user_id: string
        }
        Insert: {
          created_at?: string | null
          days_since_activity?: number | null
          engagement_score?: number | null
          expires_at?: string | null
          id?: string
          last_login_at?: string | null
          predicted_at?: string | null
          recommended_actions?: Json | null
          risk_factors?: Json | null
          risk_level?: string
          risk_score: number
          user_id: string
        }
        Update: {
          created_at?: string | null
          days_since_activity?: number | null
          engagement_score?: number | null
          expires_at?: string | null
          id?: string
          last_login_at?: string | null
          predicted_at?: string | null
          recommended_actions?: Json | null
          risk_factors?: Json | null
          risk_level?: string
          risk_score?: number
          user_id?: string
        }
        Relationships: []
      }
      coaching_enrollments: {
        Row: {
          client_email: string | null
          client_name: string | null
          client_user_id: string
          coach_id: string
          current_session: number | null
          enrolled_at: string | null
          id: string
          invite_code: string
          program_id: string
          status: string | null
          updated_at: string | null
        }
        Insert: {
          client_email?: string | null
          client_name?: string | null
          client_user_id: string
          coach_id: string
          current_session?: number | null
          enrolled_at?: string | null
          id?: string
          invite_code: string
          program_id: string
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          client_email?: string | null
          client_name?: string | null
          client_user_id?: string
          coach_id?: string
          current_session?: number | null
          enrolled_at?: string | null
          id?: string
          invite_code?: string
          program_id?: string
          status?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "coaching_enrollments_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "coaching_programs"
            referencedColumns: ["id"]
          },
        ]
      }
      coaching_homework: {
        Row: {
          created_at: string | null
          description: string | null
          id: string
          session_id: string
          sort_order: number | null
          title: string
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          id?: string
          session_id: string
          sort_order?: number | null
          title: string
        }
        Update: {
          created_at?: string | null
          description?: string | null
          id?: string
          session_id?: string
          sort_order?: number | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "coaching_homework_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "coaching_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      coaching_homework_progress: {
        Row: {
          completed: boolean | null
          completed_at: string | null
          created_at: string | null
          enrollment_id: string
          file_path: string | null
          homework_id: string
          id: string
          notes: string | null
          updated_at: string | null
        }
        Insert: {
          completed?: boolean | null
          completed_at?: string | null
          created_at?: string | null
          enrollment_id: string
          file_path?: string | null
          homework_id: string
          id?: string
          notes?: string | null
          updated_at?: string | null
        }
        Update: {
          completed?: boolean | null
          completed_at?: string | null
          created_at?: string | null
          enrollment_id?: string
          file_path?: string | null
          homework_id?: string
          id?: string
          notes?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "coaching_homework_progress_enrollment_id_fkey"
            columns: ["enrollment_id"]
            isOneToOne: false
            referencedRelation: "coaching_enrollments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coaching_homework_progress_homework_id_fkey"
            columns: ["homework_id"]
            isOneToOne: false
            referencedRelation: "coaching_homework"
            referencedColumns: ["id"]
          },
        ]
      }
      coaching_programs: {
        Row: {
          coach_id: string
          created_at: string | null
          description: string | null
          id: string
          is_active: boolean | null
          title: string
          total_sessions: number
          updated_at: string | null
        }
        Insert: {
          coach_id: string
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          title: string
          total_sessions?: number
          updated_at?: string | null
        }
        Update: {
          coach_id?: string
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          title?: string
          total_sessions?: number
          updated_at?: string | null
        }
        Relationships: []
      }
      coaching_session_notes: {
        Row: {
          coach_feedback: string | null
          completed_at: string | null
          created_at: string | null
          enrollment_id: string
          id: string
          notes: string | null
          page_share_code: string | null
          session_completed: boolean | null
          session_id: string
          updated_at: string | null
          zoom_meeting_url: string | null
        }
        Insert: {
          coach_feedback?: string | null
          completed_at?: string | null
          created_at?: string | null
          enrollment_id: string
          id?: string
          notes?: string | null
          page_share_code?: string | null
          session_completed?: boolean | null
          session_id: string
          updated_at?: string | null
          zoom_meeting_url?: string | null
        }
        Update: {
          coach_feedback?: string | null
          completed_at?: string | null
          created_at?: string | null
          enrollment_id?: string
          id?: string
          notes?: string | null
          page_share_code?: string | null
          session_completed?: boolean | null
          session_id?: string
          updated_at?: string | null
          zoom_meeting_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "coaching_session_notes_enrollment_id_fkey"
            columns: ["enrollment_id"]
            isOneToOne: false
            referencedRelation: "coaching_enrollments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coaching_session_notes_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "coaching_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      coaching_sessions: {
        Row: {
          created_at: string | null
          description: string | null
          id: string
          pdf_filename: string | null
          program_id: string
          session_number: number
          title: string
          topics: string[] | null
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          id?: string
          pdf_filename?: string | null
          program_id: string
          session_number: number
          title: string
          topics?: string[] | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          id?: string
          pdf_filename?: string | null
          program_id?: string
          session_number?: number
          title?: string
          topics?: string[] | null
        }
        Relationships: [
          {
            foreignKeyName: "coaching_sessions_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "coaching_programs"
            referencedColumns: ["id"]
          },
        ]
      }
      community_directory_listings: {
        Row: {
          company: string | null
          created_at: string
          display_name: string
          email: string | null
          id: string
          is_listed: boolean
          phone: string | null
          provider_type: string
          region: string
          teams_link: string | null
          title: string | null
          updated_at: string
          user_id: string
          whatsapp_number: string | null
          zoom_link: string | null
        }
        Insert: {
          company?: string | null
          created_at?: string
          display_name: string
          email?: string | null
          id?: string
          is_listed?: boolean
          phone?: string | null
          provider_type?: string
          region?: string
          teams_link?: string | null
          title?: string | null
          updated_at?: string
          user_id: string
          whatsapp_number?: string | null
          zoom_link?: string | null
        }
        Update: {
          company?: string | null
          created_at?: string
          display_name?: string
          email?: string | null
          id?: string
          is_listed?: boolean
          phone?: string | null
          provider_type?: string
          region?: string
          teams_link?: string | null
          title?: string | null
          updated_at?: string
          user_id?: string
          whatsapp_number?: string | null
          zoom_link?: string | null
        }
        Relationships: []
      }
      compliance_events: {
        Row: {
          created_at: string
          description: string | null
          event_date: string
          event_type: string
          id: string
          is_recurring: boolean | null
          recurrence_pattern: string | null
          related_entity_id: string | null
          related_entity_type: string | null
          reminder_days: number | null
          status: string
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          event_date: string
          event_type?: string
          id?: string
          is_recurring?: boolean | null
          recurrence_pattern?: string | null
          related_entity_id?: string | null
          related_entity_type?: string | null
          reminder_days?: number | null
          status?: string
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          description?: string | null
          event_date?: string
          event_type?: string
          id?: string
          is_recurring?: boolean | null
          recurrence_pattern?: string | null
          related_entity_id?: string | null
          related_entity_type?: string | null
          reminder_days?: number | null
          status?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      compliance_snapshot_responses: {
        Row: {
          answer: Json
          created_at: string
          domains: string[]
          id: string
          pack_id: string
          question_id: string
          score: number
          service_line: string
          updated_at: string
          user_id: string
        }
        Insert: {
          answer: Json
          created_at?: string
          domains?: string[]
          id?: string
          pack_id: string
          question_id: string
          score?: number
          service_line: string
          updated_at?: string
          user_id: string
        }
        Update: {
          answer?: Json
          created_at?: string
          domains?: string[]
          id?: string
          pack_id?: string
          question_id?: string
          score?: number
          service_line?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      compliance_snapshot_scores: {
        Row: {
          created_at: string
          domain: string
          id: string
          last_calculated_at: string
          questions_answered: number
          questions_total: number
          score: number
          service_line: string
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          domain: string
          id?: string
          last_calculated_at?: string
          questions_answered?: number
          questions_total?: number
          score?: number
          service_line: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          domain?: string
          id?: string
          last_calculated_at?: string
          questions_answered?: number
          questions_total?: number
          score?: number
          service_line?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      compliance_vault_files: {
        Row: {
          category: string
          created_at: string
          file_name: string
          file_path: string
          id: string
          mime_type: string | null
          notes: string | null
          size_bytes: number | null
          updated_at: string
          uploaded_at: string
          user_id: string
        }
        Insert: {
          category: string
          created_at?: string
          file_name: string
          file_path: string
          id?: string
          mime_type?: string | null
          notes?: string | null
          size_bytes?: number | null
          updated_at?: string
          uploaded_at?: string
          user_id: string
        }
        Update: {
          category?: string
          created_at?: string
          file_name?: string
          file_path?: string
          id?: string
          mime_type?: string | null
          notes?: string | null
          size_bytes?: number | null
          updated_at?: string
          uploaded_at?: string
          user_id?: string
        }
        Relationships: []
      }
      consultant_activities: {
        Row: {
          activity_date: string
          activity_type: string
          client_id: string
          created_at: string
          description: string | null
          id: string
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          activity_date?: string
          activity_type?: string
          client_id: string
          created_at?: string
          description?: string | null
          id?: string
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          activity_date?: string
          activity_type?: string
          client_id?: string
          created_at?: string
          description?: string | null
          id?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "consultant_activities_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "consultant_client_records"
            referencedColumns: ["id"]
          },
        ]
      }
      consultant_client_records: {
        Row: {
          agency_name: string
          compliance_score: number
          contact_email: string | null
          contact_name: string
          contact_phone: string | null
          contracted_services: string[] | null
          created_at: string
          id: string
          next_review: string | null
          notes: string | null
          open_issues: number
          pipeline_stage: string
          provider_type: string
          revenue: number
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          agency_name: string
          compliance_score?: number
          contact_email?: string | null
          contact_name: string
          contact_phone?: string | null
          contracted_services?: string[] | null
          created_at?: string
          id?: string
          next_review?: string | null
          notes?: string | null
          open_issues?: number
          pipeline_stage?: string
          provider_type?: string
          revenue?: number
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          agency_name?: string
          compliance_score?: number
          contact_email?: string | null
          contact_name?: string
          contact_phone?: string | null
          contracted_services?: string[] | null
          created_at?: string
          id?: string
          next_review?: string | null
          notes?: string | null
          open_issues?: number
          pipeline_stage?: string
          provider_type?: string
          revenue?: number
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      consultant_tasks: {
        Row: {
          client_id: string
          created_at: string
          description: string | null
          due_date: string | null
          id: string
          priority: string
          status: string
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          client_id: string
          created_at?: string
          description?: string | null
          due_date?: string | null
          id?: string
          priority?: string
          status?: string
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          client_id?: string
          created_at?: string
          description?: string | null
          due_date?: string | null
          id?: string
          priority?: string
          status?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "consultant_tasks_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "consultant_client_records"
            referencedColumns: ["id"]
          },
        ]
      }
      consultation_analytics: {
        Row: {
          budget_range: string | null
          created_at: string
          id: string
          primary_need: string | null
          state: string | null
          timeline: string | null
          user_id: string | null
          worked_with_consultant: string | null
        }
        Insert: {
          budget_range?: string | null
          created_at?: string
          id?: string
          primary_need?: string | null
          state?: string | null
          timeline?: string | null
          user_id?: string | null
          worked_with_consultant?: string | null
        }
        Update: {
          budget_range?: string | null
          created_at?: string
          id?: string
          primary_need?: string | null
          state?: string | null
          timeline?: string | null
          user_id?: string | null
          worked_with_consultant?: string | null
        }
        Relationships: []
      }
      consultation_followups: {
        Row: {
          budget_range: string | null
          created_at: string
          email: string
          id: string
          name: string
          primary_need: string | null
          scheduled_for: string
          sent_at: string | null
          sequence_step: number
          status: string
          timeline: string | null
        }
        Insert: {
          budget_range?: string | null
          created_at?: string
          email: string
          id?: string
          name: string
          primary_need?: string | null
          scheduled_for: string
          sent_at?: string | null
          sequence_step?: number
          status?: string
          timeline?: string | null
        }
        Update: {
          budget_range?: string | null
          created_at?: string
          email?: string
          id?: string
          name?: string
          primary_need?: string | null
          scheduled_for?: string
          sent_at?: string | null
          sequence_step?: number
          status?: string
          timeline?: string | null
        }
        Relationships: []
      }
      consultation_requests: {
        Row: {
          agency_name: string | null
          agency_stage: string | null
          created_at: string
          credit_rebuild_interest: string | null
          credit_score_band: string | null
          email: string
          financing_amount: string | null
          financing_interest: string | null
          financing_timeline: string | null
          id: string
          ip_address: string | null
          message: string | null
          name: string
          phone: string | null
          source: string | null
          status: string
          topics: string[] | null
          updated_at: string
          user_agent: string | null
        }
        Insert: {
          agency_name?: string | null
          agency_stage?: string | null
          created_at?: string
          credit_rebuild_interest?: string | null
          credit_score_band?: string | null
          email: string
          financing_amount?: string | null
          financing_interest?: string | null
          financing_timeline?: string | null
          id?: string
          ip_address?: string | null
          message?: string | null
          name: string
          phone?: string | null
          source?: string | null
          status?: string
          topics?: string[] | null
          updated_at?: string
          user_agent?: string | null
        }
        Update: {
          agency_name?: string | null
          agency_stage?: string | null
          created_at?: string
          credit_rebuild_interest?: string | null
          credit_score_band?: string | null
          email?: string
          financing_amount?: string | null
          financing_interest?: string | null
          financing_timeline?: string | null
          id?: string
          ip_address?: string | null
          message?: string | null
          name?: string
          phone?: string | null
          source?: string | null
          status?: string
          topics?: string[] | null
          updated_at?: string
          user_agent?: string | null
        }
        Relationships: []
      }
      consulting_clients: {
        Row: {
          contract_end: string | null
          contract_start: string | null
          created_at: string
          expires_at: string | null
          granted_at: string
          id: string
          is_active: boolean
          notes: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          contract_end?: string | null
          contract_start?: string | null
          created_at?: string
          expires_at?: string | null
          granted_at?: string
          id?: string
          is_active?: boolean
          notes?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          contract_end?: string | null
          contract_start?: string | null
          created_at?: string
          expires_at?: string | null
          granted_at?: string
          id?: string
          is_active?: boolean
          notes?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      content_drafts: {
        Row: {
          ai_model: string | null
          ai_prompt: string | null
          content: string
          content_type: string
          created_at: string
          excerpt: string | null
          id: string
          internal_links: Json | null
          meta_description: string | null
          meta_keywords: string | null
          platform: string | null
          published_at: string | null
          scheduled_for: string | null
          slug: string | null
          social_media_pack: Json | null
          status: string
          target_keyword: string | null
          title: string
          trend_reasoning: string | null
          updated_at: string
          user_id: string
          virality_score: number | null
        }
        Insert: {
          ai_model?: string | null
          ai_prompt?: string | null
          content: string
          content_type: string
          created_at?: string
          excerpt?: string | null
          id?: string
          internal_links?: Json | null
          meta_description?: string | null
          meta_keywords?: string | null
          platform?: string | null
          published_at?: string | null
          scheduled_for?: string | null
          slug?: string | null
          social_media_pack?: Json | null
          status?: string
          target_keyword?: string | null
          title: string
          trend_reasoning?: string | null
          updated_at?: string
          user_id: string
          virality_score?: number | null
        }
        Update: {
          ai_model?: string | null
          ai_prompt?: string | null
          content?: string
          content_type?: string
          created_at?: string
          excerpt?: string | null
          id?: string
          internal_links?: Json | null
          meta_description?: string | null
          meta_keywords?: string | null
          platform?: string | null
          published_at?: string | null
          scheduled_for?: string | null
          slug?: string | null
          social_media_pack?: Json | null
          status?: string
          target_keyword?: string | null
          title?: string
          trend_reasoning?: string | null
          updated_at?: string
          user_id?: string
          virality_score?: number | null
        }
        Relationships: []
      }
      county_board_export_formats: {
        Row: {
          columns: string[]
          county_board: string
          created_at: string
          id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          columns: string[]
          county_board: string
          created_at?: string
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          columns?: string[]
          county_board?: string
          created_at?: string
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      county_board_exports: {
        Row: {
          county_board: string
          created_at: string
          csv_content: string
          id: string
          issue_count: number
          period_end: string
          period_start: string
          row_count: number
          user_id: string
        }
        Insert: {
          county_board: string
          created_at?: string
          csv_content: string
          id?: string
          issue_count?: number
          period_end: string
          period_start: string
          row_count?: number
          user_id: string
        }
        Update: {
          county_board?: string
          created_at?: string
          csv_content?: string
          id?: string
          issue_count?: number
          period_end?: string
          period_start?: string
          row_count?: number
          user_id?: string
        }
        Relationships: []
      }
      county_board_templates: {
        Row: {
          accent_color: string | null
          address: string | null
          board_name: string
          county: string
          created_at: string
          due_date_text: string | null
          fax: string | null
          id: string
          instructions: string | null
          is_active: boolean
          phone: string | null
          state: string
          submit_email: string
          website: string | null
        }
        Insert: {
          accent_color?: string | null
          address?: string | null
          board_name: string
          county: string
          created_at?: string
          due_date_text?: string | null
          fax?: string | null
          id?: string
          instructions?: string | null
          is_active?: boolean
          phone?: string | null
          state?: string
          submit_email: string
          website?: string | null
        }
        Update: {
          accent_color?: string | null
          address?: string | null
          board_name?: string
          county?: string
          created_at?: string
          due_date_text?: string | null
          fax?: string | null
          id?: string
          instructions?: string | null
          is_active?: boolean
          phone?: string | null
          state?: string
          submit_email?: string
          website?: string | null
        }
        Relationships: []
      }
      credit_accounts: {
        Row: {
          account_name: string
          account_number: string | null
          account_status: string | null
          account_type: string | null
          balance: number | null
          bureau: string | null
          created_at: string
          date_first_delinquency: string | null
          date_opened: string | null
          id: string
          metro2_flags: Json | null
          monthly_payment: number | null
          payment_history: Json | null
          remarks_codes: string[] | null
          report_id: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          account_name: string
          account_number?: string | null
          account_status?: string | null
          account_type?: string | null
          balance?: number | null
          bureau?: string | null
          created_at?: string
          date_first_delinquency?: string | null
          date_opened?: string | null
          id?: string
          metro2_flags?: Json | null
          monthly_payment?: number | null
          payment_history?: Json | null
          remarks_codes?: string[] | null
          report_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          account_name?: string
          account_number?: string | null
          account_status?: string | null
          account_type?: string | null
          balance?: number | null
          bureau?: string | null
          created_at?: string
          date_first_delinquency?: string | null
          date_opened?: string | null
          id?: string
          metro2_flags?: Json | null
          monthly_payment?: number | null
          payment_history?: Json | null
          remarks_codes?: string[] | null
          report_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "credit_accounts_report_id_fkey"
            columns: ["report_id"]
            isOneToOne: false
            referencedRelation: "credit_reports"
            referencedColumns: ["id"]
          },
        ]
      }
      credit_disputes: {
        Row: {
          account_id: string | null
          bureau: string
          created_at: string
          dispute_reason: string
          explanation: string | null
          id: string
          letter_content: string | null
          metro2_violation: string | null
          outcome: string | null
          response_due_date: string | null
          response_received: string | null
          status: string
          submitted_date: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          account_id?: string | null
          bureau: string
          created_at?: string
          dispute_reason: string
          explanation?: string | null
          id?: string
          letter_content?: string | null
          metro2_violation?: string | null
          outcome?: string | null
          response_due_date?: string | null
          response_received?: string | null
          status?: string
          submitted_date?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          account_id?: string | null
          bureau?: string
          created_at?: string
          dispute_reason?: string
          explanation?: string | null
          id?: string
          letter_content?: string | null
          metro2_violation?: string | null
          outcome?: string | null
          response_due_date?: string | null
          response_received?: string | null
          status?: string
          submitted_date?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "credit_disputes_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "credit_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      credit_reports: {
        Row: {
          bureau: string
          created_at: string
          file_name: string
          file_path: string | null
          id: string
          parsed_data: Json | null
          status: string
          updated_at: string
          upload_date: string
          user_id: string
        }
        Insert: {
          bureau: string
          created_at?: string
          file_name: string
          file_path?: string | null
          id?: string
          parsed_data?: Json | null
          status?: string
          updated_at?: string
          upload_date?: string
          user_id: string
        }
        Update: {
          bureau?: string
          created_at?: string
          file_name?: string
          file_path?: string | null
          id?: string
          parsed_data?: Json | null
          status?: string
          updated_at?: string
          upload_date?: string
          user_id?: string
        }
        Relationships: []
      }
      custom_reports: {
        Row: {
          columns: Json
          created_at: string
          data_source: string
          description: string | null
          filters: Json
          id: string
          is_scheduled: boolean | null
          last_run_at: string | null
          name: string
          report_type: string
          schedule_frequency: string | null
          sort_by: string | null
          sort_direction: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          columns?: Json
          created_at?: string
          data_source: string
          description?: string | null
          filters?: Json
          id?: string
          is_scheduled?: boolean | null
          last_run_at?: string | null
          name: string
          report_type?: string
          schedule_frequency?: string | null
          sort_by?: string | null
          sort_direction?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          columns?: Json
          created_at?: string
          data_source?: string
          description?: string | null
          filters?: Json
          id?: string
          is_scheduled?: boolean | null
          last_run_at?: string | null
          name?: string
          report_type?: string
          schedule_frequency?: string | null
          sort_by?: string | null
          sort_direction?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      custom_slides: {
        Row: {
          created_at: string
          file_name: string
          file_path: string
          id: string
          sort_order: number
          title: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          file_name: string
          file_path: string
          id?: string
          sort_order?: number
          title?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          file_name?: string
          file_path?: string
          id?: string
          sort_order?: number
          title?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      customer_case_studies: {
        Row: {
          agency_name: string
          challenge: string | null
          county: string | null
          created_at: string
          display_order: number
          headline: string
          id: string
          is_featured: boolean
          is_published: boolean
          logo_url: string | null
          outcome: string | null
          provider_type: string | null
          quote_author: string | null
          quote_text: string | null
          quote_title: string | null
          result_metrics: Json
          slug: string
          solution: string | null
          updated_at: string
        }
        Insert: {
          agency_name: string
          challenge?: string | null
          county?: string | null
          created_at?: string
          display_order?: number
          headline: string
          id?: string
          is_featured?: boolean
          is_published?: boolean
          logo_url?: string | null
          outcome?: string | null
          provider_type?: string | null
          quote_author?: string | null
          quote_text?: string | null
          quote_title?: string | null
          result_metrics?: Json
          slug: string
          solution?: string | null
          updated_at?: string
        }
        Update: {
          agency_name?: string
          challenge?: string | null
          county?: string | null
          created_at?: string
          display_order?: number
          headline?: string
          id?: string
          is_featured?: boolean
          is_published?: boolean
          logo_url?: string | null
          outcome?: string | null
          provider_type?: string | null
          quote_author?: string | null
          quote_text?: string | null
          quote_title?: string | null
          result_metrics?: Json
          slug?: string
          solution?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      data_export_requests: {
        Row: {
          completed_at: string | null
          created_at: string
          download_expires_at: string | null
          download_url: string | null
          error_message: string | null
          export_type: string
          id: string
          requested_at: string
          status: string
          tables_included: string[] | null
          user_id: string
        }
        Insert: {
          completed_at?: string | null
          created_at?: string
          download_expires_at?: string | null
          download_url?: string | null
          error_message?: string | null
          export_type?: string
          id?: string
          requested_at?: string
          status?: string
          tables_included?: string[] | null
          user_id: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          download_expires_at?: string | null
          download_url?: string | null
          error_message?: string | null
          export_type?: string
          id?: string
          requested_at?: string
          status?: string
          tables_included?: string[] | null
          user_id?: string
        }
        Relationships: []
      }
      demo_walkthrough_records: {
        Row: {
          created_at: string
          id: string
          is_demo: boolean
          payload: Json
          record_type: string
          updated_at: string
          user_id: string
          walkthrough_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_demo?: boolean
          payload?: Json
          record_type: string
          updated_at?: string
          user_id: string
          walkthrough_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_demo?: boolean
          payload?: Json
          record_type?: string
          updated_at?: string
          user_id?: string
          walkthrough_id?: string
        }
        Relationships: []
      }
      digital_labor_audit_log: {
        Row: {
          action: string
          ai_confidence: number | null
          created_at: string
          details: Json | null
          id: string
          source: Database["public"]["Enums"]["digital_labor_source"] | null
          source_used: string | null
          user_id: string
        }
        Insert: {
          action: string
          ai_confidence?: number | null
          created_at?: string
          details?: Json | null
          id?: string
          source?: Database["public"]["Enums"]["digital_labor_source"] | null
          source_used?: string | null
          user_id: string
        }
        Update: {
          action?: string
          ai_confidence?: number | null
          created_at?: string
          details?: Json | null
          id?: string
          source?: Database["public"]["Enums"]["digital_labor_source"] | null
          source_used?: string | null
          user_id?: string
        }
        Relationships: []
      }
      digital_labor_digests: {
        Row: {
          created_at: string
          generated_at: string
          id: string
          missing_evidence: Json | null
          ready_score: number
          recommendations: Json | null
          risk_areas: Json | null
          stats: Json | null
          summary: string | null
          user_id: string
        }
        Insert: {
          created_at?: string
          generated_at?: string
          id?: string
          missing_evidence?: Json | null
          ready_score?: number
          recommendations?: Json | null
          risk_areas?: Json | null
          stats?: Json | null
          summary?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          generated_at?: string
          id?: string
          missing_evidence?: Json | null
          ready_score?: number
          recommendations?: Json | null
          risk_areas?: Json | null
          stats?: Json | null
          summary?: string | null
          user_id?: string
        }
        Relationships: []
      }
      digital_labor_metrics: {
        Row: {
          avg_resolution_hours: number | null
          created_at: string
          escalation_count: number | null
          estimated_hours_saved: number | null
          evidence_present_pct: number | null
          gaps_closed: number | null
          id: string
          module_scores: Json | null
          ready_score: number | null
          run_id: string | null
          unresolved_high_risk: number | null
          user_id: string
          week_start: string
        }
        Insert: {
          avg_resolution_hours?: number | null
          created_at?: string
          escalation_count?: number | null
          estimated_hours_saved?: number | null
          evidence_present_pct?: number | null
          gaps_closed?: number | null
          id?: string
          module_scores?: Json | null
          ready_score?: number | null
          run_id?: string | null
          unresolved_high_risk?: number | null
          user_id: string
          week_start: string
        }
        Update: {
          avg_resolution_hours?: number | null
          created_at?: string
          escalation_count?: number | null
          estimated_hours_saved?: number | null
          evidence_present_pct?: number | null
          gaps_closed?: number | null
          id?: string
          module_scores?: Json | null
          ready_score?: number | null
          run_id?: string | null
          unresolved_high_risk?: number | null
          user_id?: string
          week_start?: string
        }
        Relationships: [
          {
            foreignKeyName: "digital_labor_metrics_run_id_fkey"
            columns: ["run_id"]
            isOneToOne: false
            referencedRelation: "digital_labor_runs"
            referencedColumns: ["id"]
          },
        ]
      }
      digital_labor_runs: {
        Row: {
          completed_at: string | null
          created_at: string
          demo_modules: string[] | null
          digest_id: string | null
          duration_ms: number | null
          error_message: string | null
          escalations_count: number | null
          findings_count: number | null
          id: string
          live_modules: string[] | null
          modules_scanned: string[] | null
          ready_score: number | null
          started_at: string
          status: string
          tasks_created: number | null
          trigger_type: string
          user_id: string
        }
        Insert: {
          completed_at?: string | null
          created_at?: string
          demo_modules?: string[] | null
          digest_id?: string | null
          duration_ms?: number | null
          error_message?: string | null
          escalations_count?: number | null
          findings_count?: number | null
          id?: string
          live_modules?: string[] | null
          modules_scanned?: string[] | null
          ready_score?: number | null
          started_at?: string
          status?: string
          tasks_created?: number | null
          trigger_type?: string
          user_id: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          demo_modules?: string[] | null
          digest_id?: string | null
          duration_ms?: number | null
          error_message?: string | null
          escalations_count?: number | null
          findings_count?: number | null
          id?: string
          live_modules?: string[] | null
          modules_scanned?: string[] | null
          ready_score?: number | null
          started_at?: string
          status?: string
          tasks_created?: number | null
          trigger_type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "digital_labor_runs_digest_id_fkey"
            columns: ["digest_id"]
            isOneToOne: false
            referencedRelation: "digital_labor_digests"
            referencedColumns: ["id"]
          },
        ]
      }
      digital_labor_tasks: {
        Row: {
          ai_confidence: number | null
          assigned_to: string | null
          created_at: string
          description: string | null
          digest_id: string | null
          draft_fix: string | null
          due_date: string | null
          escalation_notes: string | null
          id: string
          resolved_at: string | null
          resolved_by: string | null
          rule_reference: string | null
          severity: Database["public"]["Enums"]["digital_labor_severity"]
          source: Database["public"]["Enums"]["digital_labor_source"]
          source_record_id: string | null
          status: Database["public"]["Enums"]["digital_labor_task_status"]
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          ai_confidence?: number | null
          assigned_to?: string | null
          created_at?: string
          description?: string | null
          digest_id?: string | null
          draft_fix?: string | null
          due_date?: string | null
          escalation_notes?: string | null
          id?: string
          resolved_at?: string | null
          resolved_by?: string | null
          rule_reference?: string | null
          severity?: Database["public"]["Enums"]["digital_labor_severity"]
          source: Database["public"]["Enums"]["digital_labor_source"]
          source_record_id?: string | null
          status?: Database["public"]["Enums"]["digital_labor_task_status"]
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          ai_confidence?: number | null
          assigned_to?: string | null
          created_at?: string
          description?: string | null
          digest_id?: string | null
          draft_fix?: string | null
          due_date?: string | null
          escalation_notes?: string | null
          id?: string
          resolved_at?: string | null
          resolved_by?: string | null
          rule_reference?: string | null
          severity?: Database["public"]["Enums"]["digital_labor_severity"]
          source?: Database["public"]["Enums"]["digital_labor_source"]
          source_record_id?: string | null
          status?: Database["public"]["Enums"]["digital_labor_task_status"]
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "digital_labor_tasks_digest_id_fkey"
            columns: ["digest_id"]
            isOneToOne: false
            referencedRelation: "digital_labor_digests"
            referencedColumns: ["id"]
          },
        ]
      }
      documents: {
        Row: {
          category: string
          created_at: string
          description: string | null
          expiration_date: string | null
          file_name: string
          file_path: string
          file_size: number | null
          id: string
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          category: string
          created_at?: string
          description?: string | null
          expiration_date?: string | null
          file_name: string
          file_path: string
          file_size?: number | null
          id?: string
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          category?: string
          created_at?: string
          description?: string | null
          expiration_date?: string | null
          file_name?: string
          file_path?: string
          file_size?: number | null
          id?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      dodd_changes: {
        Row: {
          action_items: string[] | null
          affected_areas: string[] | null
          announcement_date: string | null
          change_type: string
          created_at: string
          created_by: string | null
          description: string
          effective_date: string | null
          full_details: string | null
          id: string
          impact_level: string
          is_featured: boolean | null
          oac_reference: string | null
          orc_reference: string | null
          source_url: string | null
          status: string
          title: string
          updated_at: string
        }
        Insert: {
          action_items?: string[] | null
          affected_areas?: string[] | null
          announcement_date?: string | null
          change_type: string
          created_at?: string
          created_by?: string | null
          description: string
          effective_date?: string | null
          full_details?: string | null
          id?: string
          impact_level?: string
          is_featured?: boolean | null
          oac_reference?: string | null
          orc_reference?: string | null
          source_url?: string | null
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          action_items?: string[] | null
          affected_areas?: string[] | null
          announcement_date?: string | null
          change_type?: string
          created_at?: string
          created_by?: string | null
          description?: string
          effective_date?: string | null
          full_details?: string | null
          id?: string
          impact_level?: string
          is_featured?: boolean | null
          oac_reference?: string | null
          orc_reference?: string | null
          source_url?: string | null
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      dodd_content: {
        Row: {
          category: string
          content: string
          created_at: string
          id: string
          last_scraped: string
          title: string
          url: string
        }
        Insert: {
          category: string
          content: string
          created_at?: string
          id?: string
          last_scraped?: string
          title: string
          url: string
        }
        Update: {
          category?: string
          content?: string
          created_at?: string
          id?: string
          last_scraped?: string
          title?: string
          url?: string
        }
        Relationships: []
      }
      dodd_subscriptions: {
        Row: {
          affected_areas: string[] | null
          created_at: string
          email_notifications: boolean | null
          id: string
          impact_levels: string[] | null
          last_digest_sent: string | null
          notification_frequency: string
          notify_all: boolean | null
          updated_at: string
          user_id: string
        }
        Insert: {
          affected_areas?: string[] | null
          created_at?: string
          email_notifications?: boolean | null
          id?: string
          impact_levels?: string[] | null
          last_digest_sent?: string | null
          notification_frequency?: string
          notify_all?: boolean | null
          updated_at?: string
          user_id: string
        }
        Update: {
          affected_areas?: string[] | null
          created_at?: string
          email_notifications?: boolean | null
          id?: string
          impact_levels?: string[] | null
          last_digest_sent?: string | null
          notification_frequency?: string
          notify_all?: boolean | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      dodd_training_action_items: {
        Row: {
          agency_id: string
          assigned_to: string | null
          completed_at: string | null
          created_at: string
          created_by: string | null
          description: string | null
          due_date: string | null
          id: string
          status: string
          title: string
          updated_at: string
        }
        Insert: {
          agency_id: string
          assigned_to?: string | null
          completed_at?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          due_date?: string | null
          id?: string
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          agency_id?: string
          assigned_to?: string | null
          completed_at?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          due_date?: string | null
          id?: string
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "dodd_training_action_items_agency_id_fkey"
            columns: ["agency_id"]
            isOneToOne: false
            referencedRelation: "dodd_training_agencies"
            referencedColumns: ["id"]
          },
        ]
      }
      dodd_training_agencies: {
        Row: {
          county: string | null
          created_at: string
          created_by: string | null
          id: string
          lead_id: string | null
          name: string
          status: string
          updated_at: string
        }
        Insert: {
          county?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          lead_id?: string | null
          name: string
          status?: string
          updated_at?: string
        }
        Update: {
          county?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          lead_id?: string | null
          name?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "dodd_training_agencies_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      dodd_training_agency_members: {
        Row: {
          agency_id: string
          created_at: string
          id: string
          member_role: string
          user_id: string
        }
        Insert: {
          agency_id: string
          created_at?: string
          id?: string
          member_role?: string
          user_id: string
        }
        Update: {
          agency_id?: string
          created_at?: string
          id?: string
          member_role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "dodd_training_agency_members_agency_id_fkey"
            columns: ["agency_id"]
            isOneToOne: false
            referencedRelation: "dodd_training_agencies"
            referencedColumns: ["id"]
          },
        ]
      }
      dodd_training_documents: {
        Row: {
          agency_id: string
          category: string | null
          created_at: string
          file_name: string
          file_path: string
          id: string
          uploaded_by: string | null
        }
        Insert: {
          agency_id: string
          category?: string | null
          created_at?: string
          file_name: string
          file_path: string
          id?: string
          uploaded_by?: string | null
        }
        Update: {
          agency_id?: string
          category?: string | null
          created_at?: string
          file_name?: string
          file_path?: string
          id?: string
          uploaded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "dodd_training_documents_agency_id_fkey"
            columns: ["agency_id"]
            isOneToOne: false
            referencedRelation: "dodd_training_agencies"
            referencedColumns: ["id"]
          },
        ]
      }
      dodd_training_events: {
        Row: {
          created_at: string
          description: string | null
          event_date: string | null
          event_time: string | null
          event_type: string
          id: string
          is_empathy_training: boolean | null
          location: string | null
          registration_url: string | null
          source_url: string
          title: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          event_date?: string | null
          event_time?: string | null
          event_type?: string
          id?: string
          is_empathy_training?: boolean | null
          location?: string | null
          registration_url?: string | null
          source_url: string
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          event_date?: string | null
          event_time?: string | null
          event_type?: string
          id?: string
          is_empathy_training?: boolean | null
          location?: string | null
          registration_url?: string | null
          source_url?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      dodd_training_inquiries: {
        Row: {
          assigned_to: string | null
          created_at: string
          follow_up_at: string | null
          id: string
          internal_notes: string | null
          last_contacted_at: string | null
          lead_id: string
          status: string
          updated_at: string
        }
        Insert: {
          assigned_to?: string | null
          created_at?: string
          follow_up_at?: string | null
          id?: string
          internal_notes?: string | null
          last_contacted_at?: string | null
          lead_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          assigned_to?: string | null
          created_at?: string
          follow_up_at?: string | null
          id?: string
          internal_notes?: string | null
          last_contacted_at?: string | null
          lead_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "dodd_training_inquiries_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: true
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      dodd_training_notes: {
        Row: {
          agency_id: string
          author_id: string | null
          body: string
          created_at: string
          id: string
          visibility: string
        }
        Insert: {
          agency_id: string
          author_id?: string | null
          body: string
          created_at?: string
          id?: string
          visibility?: string
        }
        Update: {
          agency_id?: string
          author_id?: string | null
          body?: string
          created_at?: string
          id?: string
          visibility?: string
        }
        Relationships: [
          {
            foreignKeyName: "dodd_training_notes_agency_id_fkey"
            columns: ["agency_id"]
            isOneToOne: false
            referencedRelation: "dodd_training_agencies"
            referencedColumns: ["id"]
          },
        ]
      }
      domain_warmup_schedule: {
        Row: {
          actual_volume: number | null
          bounce_rate: number | null
          completed_at: string | null
          created_at: string
          delivery_rate: number | null
          domain: string
          id: string
          notes: string | null
          reputation_score: number | null
          scheduled_date: string
          spam_rate: number | null
          status: string | null
          target_volume: number
          updated_at: string
          warmup_day: number
        }
        Insert: {
          actual_volume?: number | null
          bounce_rate?: number | null
          completed_at?: string | null
          created_at?: string
          delivery_rate?: number | null
          domain: string
          id?: string
          notes?: string | null
          reputation_score?: number | null
          scheduled_date: string
          spam_rate?: number | null
          status?: string | null
          target_volume: number
          updated_at?: string
          warmup_day?: number
        }
        Update: {
          actual_volume?: number | null
          bounce_rate?: number | null
          completed_at?: string | null
          created_at?: string
          delivery_rate?: number | null
          domain?: string
          id?: string
          notes?: string | null
          reputation_score?: number | null
          scheduled_date?: string
          spam_rate?: number | null
          status?: string | null
          target_volume?: number
          updated_at?: string
          warmup_day?: number
        }
        Relationships: []
      }
      dsp_compensation_benchmarks: {
        Row: {
          avg_hourly_wage: number
          avg_turnover_rate: number | null
          benchmark_type: string
          computed_at: string | null
          county: string | null
          created_at: string | null
          health_insurance_pct: number | null
          id: string
          max_hourly_wage: number
          median_hourly_wage: number
          min_hourly_wage: number
          percentile_25: number | null
          percentile_75: number | null
          period_end: string | null
          period_start: string | null
          pto_pct: number | null
          region: string
          retirement_pct: number | null
          sample_size: number
        }
        Insert: {
          avg_hourly_wage: number
          avg_turnover_rate?: number | null
          benchmark_type?: string
          computed_at?: string | null
          county?: string | null
          created_at?: string | null
          health_insurance_pct?: number | null
          id?: string
          max_hourly_wage: number
          median_hourly_wage: number
          min_hourly_wage: number
          percentile_25?: number | null
          percentile_75?: number | null
          period_end?: string | null
          period_start?: string | null
          pto_pct?: number | null
          region: string
          retirement_pct?: number | null
          sample_size?: number
        }
        Update: {
          avg_hourly_wage?: number
          avg_turnover_rate?: number | null
          benchmark_type?: string
          computed_at?: string | null
          county?: string | null
          created_at?: string | null
          health_insurance_pct?: number | null
          id?: string
          max_hourly_wage?: number
          median_hourly_wage?: number
          min_hourly_wage?: number
          percentile_25?: number | null
          percentile_75?: number | null
          period_end?: string | null
          period_start?: string | null
          pto_pct?: number | null
          region?: string
          retirement_pct?: number | null
          sample_size?: number
        }
        Relationships: []
      }
      dsp_compensation_surveys: {
        Row: {
          agency_id: string | null
          benefits_offered: Json | null
          contractor_1099_count: number | null
          county: string
          created_at: string | null
          fringe_cost_per_dsp: number | null
          full_time_dsp_count: number | null
          health_insurance: boolean | null
          hourly_wage_avg: number
          hourly_wage_max: number
          hourly_wage_min: number
          id: string
          overtime_hours_total: number | null
          overtime_wages_total: number | null
          paid_time_off: boolean | null
          part_time_dsp_count: number | null
          payroll_tax_pct: number | null
          pto_hours_total: number | null
          pto_wages_total: number | null
          referral_bonus_amt: number | null
          region: string
          regular_hours_total: number | null
          regular_wages_total: number | null
          retention_bonus_amt: number | null
          retirement_plan: boolean | null
          service_types: string[] | null
          sign_on_bonus_amt: number | null
          staff_count: number | null
          submitted_at: string | null
          training_hours_total: number | null
          training_wages_total: number | null
          turnover_0_3mo: number | null
          turnover_13_24mo: number | null
          turnover_24plus_mo: number | null
          turnover_4_12mo: number | null
          turnover_rate: number | null
          updated_at: string | null
          user_id: string | null
          vacancy_count: number | null
          w2_dsp_count: number | null
          workers_comp_pct: number | null
          years_in_operation: number | null
        }
        Insert: {
          agency_id?: string | null
          benefits_offered?: Json | null
          contractor_1099_count?: number | null
          county: string
          created_at?: string | null
          fringe_cost_per_dsp?: number | null
          full_time_dsp_count?: number | null
          health_insurance?: boolean | null
          hourly_wage_avg: number
          hourly_wage_max: number
          hourly_wage_min: number
          id?: string
          overtime_hours_total?: number | null
          overtime_wages_total?: number | null
          paid_time_off?: boolean | null
          part_time_dsp_count?: number | null
          payroll_tax_pct?: number | null
          pto_hours_total?: number | null
          pto_wages_total?: number | null
          referral_bonus_amt?: number | null
          region: string
          regular_hours_total?: number | null
          regular_wages_total?: number | null
          retention_bonus_amt?: number | null
          retirement_plan?: boolean | null
          service_types?: string[] | null
          sign_on_bonus_amt?: number | null
          staff_count?: number | null
          submitted_at?: string | null
          training_hours_total?: number | null
          training_wages_total?: number | null
          turnover_0_3mo?: number | null
          turnover_13_24mo?: number | null
          turnover_24plus_mo?: number | null
          turnover_4_12mo?: number | null
          turnover_rate?: number | null
          updated_at?: string | null
          user_id?: string | null
          vacancy_count?: number | null
          w2_dsp_count?: number | null
          workers_comp_pct?: number | null
          years_in_operation?: number | null
        }
        Update: {
          agency_id?: string | null
          benefits_offered?: Json | null
          contractor_1099_count?: number | null
          county?: string
          created_at?: string | null
          fringe_cost_per_dsp?: number | null
          full_time_dsp_count?: number | null
          health_insurance?: boolean | null
          hourly_wage_avg?: number
          hourly_wage_max?: number
          hourly_wage_min?: number
          id?: string
          overtime_hours_total?: number | null
          overtime_wages_total?: number | null
          paid_time_off?: boolean | null
          part_time_dsp_count?: number | null
          payroll_tax_pct?: number | null
          pto_hours_total?: number | null
          pto_wages_total?: number | null
          referral_bonus_amt?: number | null
          region?: string
          regular_hours_total?: number | null
          regular_wages_total?: number | null
          retention_bonus_amt?: number | null
          retirement_plan?: boolean | null
          service_types?: string[] | null
          sign_on_bonus_amt?: number | null
          staff_count?: number | null
          submitted_at?: string | null
          training_hours_total?: number | null
          training_wages_total?: number | null
          turnover_0_3mo?: number | null
          turnover_13_24mo?: number | null
          turnover_24plus_mo?: number | null
          turnover_4_12mo?: number | null
          turnover_rate?: number | null
          updated_at?: string | null
          user_id?: string | null
          vacancy_count?: number | null
          w2_dsp_count?: number | null
          workers_comp_pct?: number | null
          years_in_operation?: number | null
        }
        Relationships: []
      }
      ehr_assessments: {
        Row: {
          assessment_date: string
          assessment_name: string
          assessment_type: string
          assessor_credentials: string | null
          assessor_name: string
          created_at: string
          findings: string | null
          id: string
          individual_id: string | null
          next_assessment_date: string | null
          recommendations: string | null
          scores: Json | null
          status: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          assessment_date: string
          assessment_name: string
          assessment_type: string
          assessor_credentials?: string | null
          assessor_name: string
          created_at?: string
          findings?: string | null
          id?: string
          individual_id?: string | null
          next_assessment_date?: string | null
          recommendations?: string | null
          scores?: Json | null
          status?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          assessment_date?: string
          assessment_name?: string
          assessment_type?: string
          assessor_credentials?: string | null
          assessor_name?: string
          created_at?: string
          findings?: string | null
          id?: string
          individual_id?: string | null
          next_assessment_date?: string | null
          recommendations?: string | null
          scores?: Json | null
          status?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ehr_assessments_individual_id_fkey"
            columns: ["individual_id"]
            isOneToOne: false
            referencedRelation: "ehr_individuals"
            referencedColumns: ["id"]
          },
        ]
      }
      ehr_care_plans: {
        Row: {
          approved_by: string | null
          approved_date: string | null
          created_at: string
          effective_date: string
          frequency: string | null
          goals: Json | null
          id: string
          individual_id: string | null
          interventions: Json | null
          notes: string | null
          objectives: Json | null
          plan_name: string
          plan_type: string
          responsible_parties: Json | null
          review_date: string | null
          status: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          approved_by?: string | null
          approved_date?: string | null
          created_at?: string
          effective_date: string
          frequency?: string | null
          goals?: Json | null
          id?: string
          individual_id?: string | null
          interventions?: Json | null
          notes?: string | null
          objectives?: Json | null
          plan_name: string
          plan_type: string
          responsible_parties?: Json | null
          review_date?: string | null
          status?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          approved_by?: string | null
          approved_date?: string | null
          created_at?: string
          effective_date?: string
          frequency?: string | null
          goals?: Json | null
          id?: string
          individual_id?: string | null
          interventions?: Json | null
          notes?: string | null
          objectives?: Json | null
          plan_name?: string
          plan_type?: string
          responsible_parties?: Json | null
          review_date?: string | null
          status?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ehr_care_plans_individual_id_fkey"
            columns: ["individual_id"]
            isOneToOne: false
            referencedRelation: "ehr_individuals"
            referencedColumns: ["id"]
          },
        ]
      }
      ehr_individuals: {
        Row: {
          allergies: string[] | null
          behavioral_considerations: string | null
          communication_preferences: string | null
          created_at: string
          date_of_birth: string | null
          diagnosis_codes: string[] | null
          dietary_requirements: string | null
          evv_client_id: string | null
          first_name: string
          gender: string | null
          guardian_name: string | null
          guardian_phone: string | null
          guardian_relationship: string | null
          id: string
          last_name: string
          medicaid_id: string | null
          medicare_id: string | null
          medications: Json | null
          mobility_status: string | null
          physician_phone: string | null
          preferred_name: string | null
          primary_physician: string | null
          ssn_last_four: string | null
          status: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          allergies?: string[] | null
          behavioral_considerations?: string | null
          communication_preferences?: string | null
          created_at?: string
          date_of_birth?: string | null
          diagnosis_codes?: string[] | null
          dietary_requirements?: string | null
          evv_client_id?: string | null
          first_name: string
          gender?: string | null
          guardian_name?: string | null
          guardian_phone?: string | null
          guardian_relationship?: string | null
          id?: string
          last_name: string
          medicaid_id?: string | null
          medicare_id?: string | null
          medications?: Json | null
          mobility_status?: string | null
          physician_phone?: string | null
          preferred_name?: string | null
          primary_physician?: string | null
          ssn_last_four?: string | null
          status?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          allergies?: string[] | null
          behavioral_considerations?: string | null
          communication_preferences?: string | null
          created_at?: string
          date_of_birth?: string | null
          diagnosis_codes?: string[] | null
          dietary_requirements?: string | null
          evv_client_id?: string | null
          first_name?: string
          gender?: string | null
          guardian_name?: string | null
          guardian_phone?: string | null
          guardian_relationship?: string | null
          id?: string
          last_name?: string
          medicaid_id?: string | null
          medicare_id?: string | null
          medications?: Json | null
          mobility_status?: string | null
          physician_phone?: string | null
          preferred_name?: string | null
          primary_physician?: string | null
          ssn_last_four?: string | null
          status?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ehr_individuals_evv_client_id_fkey"
            columns: ["evv_client_id"]
            isOneToOne: false
            referencedRelation: "evv_clients"
            referencedColumns: ["id"]
          },
        ]
      }
      ehr_progress_notes: {
        Row: {
          assessment: string | null
          author_credentials: string | null
          author_name: string
          care_plan_id: string | null
          created_at: string
          goals_addressed: string[] | null
          id: string
          individual_id: string | null
          individual_response: string | null
          interventions_used: string[] | null
          next_steps: string | null
          note_date: string
          note_time: string | null
          note_type: string | null
          objective: string | null
          plan: string | null
          signature: string | null
          signature_date: string | null
          status: string | null
          subjective: string | null
          updated_at: string
          user_id: string
          visit_id: string | null
        }
        Insert: {
          assessment?: string | null
          author_credentials?: string | null
          author_name: string
          care_plan_id?: string | null
          created_at?: string
          goals_addressed?: string[] | null
          id?: string
          individual_id?: string | null
          individual_response?: string | null
          interventions_used?: string[] | null
          next_steps?: string | null
          note_date: string
          note_time?: string | null
          note_type?: string | null
          objective?: string | null
          plan?: string | null
          signature?: string | null
          signature_date?: string | null
          status?: string | null
          subjective?: string | null
          updated_at?: string
          user_id: string
          visit_id?: string | null
        }
        Update: {
          assessment?: string | null
          author_credentials?: string | null
          author_name?: string
          care_plan_id?: string | null
          created_at?: string
          goals_addressed?: string[] | null
          id?: string
          individual_id?: string | null
          individual_response?: string | null
          interventions_used?: string[] | null
          next_steps?: string | null
          note_date?: string
          note_time?: string | null
          note_type?: string | null
          objective?: string | null
          plan?: string | null
          signature?: string | null
          signature_date?: string | null
          status?: string | null
          subjective?: string | null
          updated_at?: string
          user_id?: string
          visit_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ehr_progress_notes_care_plan_id_fkey"
            columns: ["care_plan_id"]
            isOneToOne: false
            referencedRelation: "ehr_care_plans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ehr_progress_notes_individual_id_fkey"
            columns: ["individual_id"]
            isOneToOne: false
            referencedRelation: "ehr_individuals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ehr_progress_notes_visit_id_fkey"
            columns: ["visit_id"]
            isOneToOne: false
            referencedRelation: "evv_visits"
            referencedColumns: ["id"]
          },
        ]
      }
      email_automations: {
        Row: {
          created_at: string
          description: string | null
          id: string
          name: string
          status: string | null
          steps: Json | null
          total_completed: number | null
          total_entered: number | null
          trigger_config: Json | null
          trigger_type: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          name: string
          status?: string | null
          steps?: Json | null
          total_completed?: number | null
          total_entered?: number | null
          trigger_config?: Json | null
          trigger_type?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          status?: string | null
          steps?: Json | null
          total_completed?: number | null
          total_entered?: number | null
          trigger_config?: Json | null
          trigger_type?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      email_bounce_log: {
        Row: {
          bounce_type: string
          campaign: string | null
          created_at: string
          email: string
          id: string
          occurred_at: string
          reason: string | null
        }
        Insert: {
          bounce_type: string
          campaign?: string | null
          created_at?: string
          email: string
          id?: string
          occurred_at?: string
          reason?: string | null
        }
        Update: {
          bounce_type?: string
          campaign?: string | null
          created_at?: string
          email?: string
          id?: string
          occurred_at?: string
          reason?: string | null
        }
        Relationships: []
      }
      email_campaign_recipients: {
        Row: {
          bounced_at: string | null
          campaign_id: string
          clicked_at: string | null
          created_at: string
          delivered_at: string | null
          email: string
          error_message: string | null
          id: string
          merge_data: Json | null
          name: string | null
          opened_at: string | null
          sent_at: string | null
          status: string
        }
        Insert: {
          bounced_at?: string | null
          campaign_id: string
          clicked_at?: string | null
          created_at?: string
          delivered_at?: string | null
          email: string
          error_message?: string | null
          id?: string
          merge_data?: Json | null
          name?: string | null
          opened_at?: string | null
          sent_at?: string | null
          status?: string
        }
        Update: {
          bounced_at?: string | null
          campaign_id?: string
          clicked_at?: string | null
          created_at?: string
          delivered_at?: string | null
          email?: string
          error_message?: string | null
          id?: string
          merge_data?: Json | null
          name?: string | null
          opened_at?: string | null
          sent_at?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "email_campaign_recipients_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "email_campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      email_campaigns: {
        Row: {
          audience_config: Json | null
          audience_type: string
          body_html: string
          created_at: string
          id: string
          name: string
          scheduled_for: string | null
          sent_at: string | null
          status: string
          subject: string
          template_type: string
          total_bounced: number | null
          total_clicked: number | null
          total_delivered: number | null
          total_opened: number | null
          total_recipients: number | null
          total_sent: number | null
          updated_at: string
          user_id: string
        }
        Insert: {
          audience_config?: Json | null
          audience_type?: string
          body_html: string
          created_at?: string
          id?: string
          name: string
          scheduled_for?: string | null
          sent_at?: string | null
          status?: string
          subject: string
          template_type?: string
          total_bounced?: number | null
          total_clicked?: number | null
          total_delivered?: number | null
          total_opened?: number | null
          total_recipients?: number | null
          total_sent?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          audience_config?: Json | null
          audience_type?: string
          body_html?: string
          created_at?: string
          id?: string
          name?: string
          scheduled_for?: string | null
          sent_at?: string | null
          status?: string
          subject?: string
          template_type?: string
          total_bounced?: number | null
          total_clicked?: number | null
          total_delivered?: number | null
          total_opened?: number | null
          total_recipients?: number | null
          total_sent?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      email_contact_activities: {
        Row: {
          activity_type: string
          contact_id: string
          created_at: string
          description: string | null
          id: string
          metadata: Json | null
        }
        Insert: {
          activity_type: string
          contact_id: string
          created_at?: string
          description?: string | null
          id?: string
          metadata?: Json | null
        }
        Update: {
          activity_type?: string
          contact_id?: string
          created_at?: string
          description?: string | null
          id?: string
          metadata?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "email_contact_activities_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "email_contacts"
            referencedColumns: ["id"]
          },
        ]
      }
      email_contacts: {
        Row: {
          city: string | null
          company: string | null
          created_at: string
          custom_fields: Json | null
          email: string
          first_name: string | null
          id: string
          last_engaged_at: string | null
          last_name: string | null
          phone: string | null
          score: number | null
          source: string | null
          state: string | null
          status: string | null
          subscribed: boolean | null
          tags: string[] | null
          updated_at: string
          user_id: string
        }
        Insert: {
          city?: string | null
          company?: string | null
          created_at?: string
          custom_fields?: Json | null
          email: string
          first_name?: string | null
          id?: string
          last_engaged_at?: string | null
          last_name?: string | null
          phone?: string | null
          score?: number | null
          source?: string | null
          state?: string | null
          status?: string | null
          subscribed?: boolean | null
          tags?: string[] | null
          updated_at?: string
          user_id: string
        }
        Update: {
          city?: string | null
          company?: string | null
          created_at?: string
          custom_fields?: Json | null
          email?: string
          first_name?: string | null
          id?: string
          last_engaged_at?: string | null
          last_name?: string | null
          phone?: string | null
          score?: number | null
          source?: string | null
          state?: string | null
          status?: string | null
          subscribed?: boolean | null
          tags?: string[] | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      email_deliverability_metrics: {
        Row: {
          bounce_rate: number | null
          created_at: string
          date: string
          delivery_rate: number | null
          emails_bounced: number | null
          emails_delivered: number | null
          emails_sent: number | null
          hard_bounces: number | null
          id: string
          sender_score: number | null
          soft_bounces: number | null
          spam_complaints: number | null
          spam_rate: number | null
          unsubscribes: number | null
          updated_at: string
        }
        Insert: {
          bounce_rate?: number | null
          created_at?: string
          date?: string
          delivery_rate?: number | null
          emails_bounced?: number | null
          emails_delivered?: number | null
          emails_sent?: number | null
          hard_bounces?: number | null
          id?: string
          sender_score?: number | null
          soft_bounces?: number | null
          spam_complaints?: number | null
          spam_rate?: number | null
          unsubscribes?: number | null
          updated_at?: string
        }
        Update: {
          bounce_rate?: number | null
          created_at?: string
          date?: string
          delivery_rate?: number | null
          emails_bounced?: number | null
          emails_delivered?: number | null
          emails_sent?: number | null
          hard_bounces?: number | null
          id?: string
          sender_score?: number | null
          soft_bounces?: number | null
          spam_complaints?: number | null
          spam_rate?: number | null
          unsubscribes?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      email_link_clicks: {
        Row: {
          campaign: string | null
          clicked_at: string
          email: string
          id: string
          ip_address: string | null
          link_id: string
          link_url: string
          subject_variant: string | null
          user_agent: string | null
          utm_campaign: string | null
          utm_medium: string | null
          utm_source: string | null
        }
        Insert: {
          campaign?: string | null
          clicked_at?: string
          email: string
          id?: string
          ip_address?: string | null
          link_id: string
          link_url: string
          subject_variant?: string | null
          user_agent?: string | null
          utm_campaign?: string | null
          utm_medium?: string | null
          utm_source?: string | null
        }
        Update: {
          campaign?: string | null
          clicked_at?: string
          email?: string
          id?: string
          ip_address?: string | null
          link_id?: string
          link_url?: string
          subject_variant?: string | null
          user_agent?: string | null
          utm_campaign?: string | null
          utm_medium?: string | null
          utm_source?: string | null
        }
        Relationships: []
      }
      email_list_contacts: {
        Row: {
          added_at: string
          contact_id: string
          id: string
          list_id: string
        }
        Insert: {
          added_at?: string
          contact_id: string
          id?: string
          list_id: string
        }
        Update: {
          added_at?: string
          contact_id?: string
          id?: string
          list_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "email_list_contacts_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "email_contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "email_list_contacts_list_id_fkey"
            columns: ["list_id"]
            isOneToOne: false
            referencedRelation: "email_lists"
            referencedColumns: ["id"]
          },
        ]
      }
      email_lists: {
        Row: {
          contact_count: number | null
          created_at: string
          description: string | null
          filter_config: Json | null
          id: string
          name: string
          type: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          contact_count?: number | null
          created_at?: string
          description?: string | null
          filter_config?: Json | null
          id?: string
          name: string
          type?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          contact_count?: number | null
          created_at?: string
          description?: string | null
          filter_config?: Json | null
          id?: string
          name?: string
          type?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      email_opens: {
        Row: {
          campaign: string
          email: string
          id: string
          ip_address: string | null
          opened_at: string
          subject_variant: string | null
          template: string | null
          user_agent: string | null
        }
        Insert: {
          campaign: string
          email: string
          id?: string
          ip_address?: string | null
          opened_at?: string
          subject_variant?: string | null
          template?: string | null
          user_agent?: string | null
        }
        Update: {
          campaign?: string
          email?: string
          id?: string
          ip_address?: string | null
          opened_at?: string
          subject_variant?: string | null
          template?: string | null
          user_agent?: string | null
        }
        Relationships: []
      }
      email_preferences: {
        Row: {
          compliance_alerts: boolean | null
          created_at: string
          email: string
          id: string
          marketing_emails: boolean | null
          product_updates: boolean | null
          unsubscribe_token: string | null
          unsubscribed_all: boolean | null
          updated_at: string
          user_id: string | null
          weekly_digest: boolean | null
        }
        Insert: {
          compliance_alerts?: boolean | null
          created_at?: string
          email: string
          id?: string
          marketing_emails?: boolean | null
          product_updates?: boolean | null
          unsubscribe_token?: string | null
          unsubscribed_all?: boolean | null
          updated_at?: string
          user_id?: string | null
          weekly_digest?: boolean | null
        }
        Update: {
          compliance_alerts?: boolean | null
          created_at?: string
          email?: string
          id?: string
          marketing_emails?: boolean | null
          product_updates?: boolean | null
          unsubscribe_token?: string | null
          unsubscribed_all?: boolean | null
          updated_at?: string
          user_id?: string | null
          weekly_digest?: boolean | null
        }
        Relationships: []
      }
      email_reminder_queue: {
        Row: {
          attempt_number: number | null
          campaign: string | null
          created_at: string
          id: string
          original_email_id: string | null
          original_sent_at: string
          recipient_email: string
          reminder_scheduled_for: string
          reminder_sent_at: string | null
          status: string | null
        }
        Insert: {
          attempt_number?: number | null
          campaign?: string | null
          created_at?: string
          id?: string
          original_email_id?: string | null
          original_sent_at: string
          recipient_email: string
          reminder_scheduled_for: string
          reminder_sent_at?: string | null
          status?: string | null
        }
        Update: {
          attempt_number?: number | null
          campaign?: string | null
          created_at?: string
          id?: string
          original_email_id?: string | null
          original_sent_at?: string
          recipient_email?: string
          reminder_scheduled_for?: string
          reminder_sent_at?: string | null
          status?: string | null
        }
        Relationships: []
      }
      email_send_log: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          message_id: string | null
          metadata: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email?: string
          status?: string
          template_name?: string
        }
        Relationships: []
      }
      email_send_state: {
        Row: {
          auth_email_ttl_minutes: number
          batch_size: number
          id: number
          retry_after_until: string | null
          send_delay_ms: number
          transactional_email_ttl_minutes: number
          updated_at: string
        }
        Insert: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Update: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Relationships: []
      }
      email_tracking_tokens: {
        Row: {
          campaign: string | null
          created_at: string | null
          email: string
          expires_at: string
          id: string
          link_url: string | null
          token: string
          token_type: string
          used_at: string | null
        }
        Insert: {
          campaign?: string | null
          created_at?: string | null
          email: string
          expires_at?: string
          id?: string
          link_url?: string | null
          token: string
          token_type: string
          used_at?: string | null
        }
        Update: {
          campaign?: string | null
          created_at?: string | null
          email?: string
          expires_at?: string
          id?: string
          link_url?: string | null
          token?: string
          token_type?: string
          used_at?: string | null
        }
        Relationships: []
      }
      email_unsubscribe_tokens: {
        Row: {
          created_at: string
          email: string
          id: string
          token: string
          used_at: string | null
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          token: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          token?: string
          used_at?: string | null
        }
        Relationships: []
      }
      emar_administrations: {
        Row: {
          admin_date: string
          administered_by: string
          id: string
          med_cert_expiration: string
          medication_id: string
          note: string | null
          prn_effect: string | null
          recorded_at: string
          scheduled_time: string | null
          status: string
          user_id: string
        }
        Insert: {
          admin_date: string
          administered_by: string
          id?: string
          med_cert_expiration: string
          medication_id: string
          note?: string | null
          prn_effect?: string | null
          recorded_at?: string
          scheduled_time?: string | null
          status: string
          user_id: string
        }
        Update: {
          admin_date?: string
          administered_by?: string
          id?: string
          med_cert_expiration?: string
          medication_id?: string
          note?: string | null
          prn_effect?: string | null
          recorded_at?: string
          scheduled_time?: string | null
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "emar_administrations_medication_id_fkey"
            columns: ["medication_id"]
            isOneToOne: false
            referencedRelation: "emar_medications"
            referencedColumns: ["id"]
          },
        ]
      }
      emar_audit_log: {
        Row: {
          action: string
          administration_id: string | null
          created_at: string
          id: string
          snapshot: Json | null
          user_id: string | null
        }
        Insert: {
          action: string
          administration_id?: string | null
          created_at?: string
          id?: string
          snapshot?: Json | null
          user_id?: string | null
        }
        Update: {
          action?: string
          administration_id?: string | null
          created_at?: string
          id?: string
          snapshot?: Json | null
          user_id?: string | null
        }
        Relationships: []
      }
      emar_medications: {
        Row: {
          active: boolean
          client_id: string | null
          client_name: string
          created_at: string
          dose: string
          drug_name: string
          end_date: string | null
          frequency: string | null
          id: string
          is_prn: boolean
          prescriber: string | null
          prn_reason: string | null
          route: string
          scheduled_times: string[]
          start_date: string
          updated_at: string
          user_id: string
        }
        Insert: {
          active?: boolean
          client_id?: string | null
          client_name: string
          created_at?: string
          dose: string
          drug_name: string
          end_date?: string | null
          frequency?: string | null
          id?: string
          is_prn?: boolean
          prescriber?: string | null
          prn_reason?: string | null
          route?: string
          scheduled_times?: string[]
          start_date?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          active?: boolean
          client_id?: string | null
          client_name?: string
          created_at?: string
          dose?: string
          drug_name?: string
          end_date?: string | null
          frequency?: string | null
          id?: string
          is_prn?: boolean
          prescriber?: string | null
          prn_reason?: string | null
          route?: string
          scheduled_times?: string[]
          start_date?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "emar_medications_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "evv_clients"
            referencedColumns: ["id"]
          },
        ]
      }
      employee_benefits: {
        Row: {
          coverage_end: string | null
          coverage_start: string | null
          created_at: string
          id: string
          monthly_cost: number
          notes: string | null
          plan_name: string
          plan_type: string
          provider: string | null
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          coverage_end?: string | null
          coverage_start?: string | null
          created_at?: string
          id?: string
          monthly_cost?: number
          notes?: string | null
          plan_name: string
          plan_type: string
          provider?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          coverage_end?: string | null
          coverage_start?: string | null
          created_at?: string
          id?: string
          monthly_cost?: number
          notes?: string | null
          plan_name?: string
          plan_type?: string
          provider?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      employee_credentials: {
        Row: {
          created_at: string
          credential_name: string
          credential_number: string | null
          credential_type: string
          document_path: string | null
          employee_profile_id: string | null
          expiration_date: string | null
          id: string
          issue_date: string | null
          issuing_authority: string | null
          notes: string | null
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          credential_name: string
          credential_number?: string | null
          credential_type: string
          document_path?: string | null
          employee_profile_id?: string | null
          expiration_date?: string | null
          id?: string
          issue_date?: string | null
          issuing_authority?: string | null
          notes?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          credential_name?: string
          credential_number?: string | null
          credential_type?: string
          document_path?: string | null
          employee_profile_id?: string | null
          expiration_date?: string | null
          id?: string
          issue_date?: string | null
          issuing_authority?: string | null
          notes?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "employee_credentials_employee_profile_id_fkey"
            columns: ["employee_profile_id"]
            isOneToOne: false
            referencedRelation: "employee_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      employee_pay_stubs: {
        Row: {
          created_at: string
          deductions: Json
          gross_amount: number
          id: string
          net_amount: number
          notes: string | null
          paid_date: string | null
          pdf_url: string | null
          period_end: string
          period_start: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          deductions?: Json
          gross_amount?: number
          id?: string
          net_amount?: number
          notes?: string | null
          paid_date?: string | null
          pdf_url?: string | null
          period_end: string
          period_start: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          deductions?: Json
          gross_amount?: number
          id?: string
          net_amount?: number
          notes?: string | null
          paid_date?: string | null
          pdf_url?: string | null
          period_end?: string
          period_start?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      employee_performance_reviews: {
        Row: {
          acknowledged_at: string | null
          areas_for_improvement: string | null
          created_at: string
          employee_comments: string | null
          employee_profile_id: string | null
          goals: string | null
          id: string
          overall_rating: number | null
          review_period_end: string
          review_period_start: string
          review_type: string
          reviewed_at: string | null
          reviewer_name: string | null
          status: string
          strengths: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          acknowledged_at?: string | null
          areas_for_improvement?: string | null
          created_at?: string
          employee_comments?: string | null
          employee_profile_id?: string | null
          goals?: string | null
          id?: string
          overall_rating?: number | null
          review_period_end: string
          review_period_start: string
          review_type?: string
          reviewed_at?: string | null
          reviewer_name?: string | null
          status?: string
          strengths?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          acknowledged_at?: string | null
          areas_for_improvement?: string | null
          created_at?: string
          employee_comments?: string | null
          employee_profile_id?: string | null
          goals?: string | null
          id?: string
          overall_rating?: number | null
          review_period_end?: string
          review_period_start?: string
          review_type?: string
          reviewed_at?: string | null
          reviewer_name?: string | null
          status?: string
          strengths?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "employee_performance_reviews_employee_profile_id_fkey"
            columns: ["employee_profile_id"]
            isOneToOne: false
            referencedRelation: "employee_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      employee_profiles: {
        Row: {
          address: string | null
          created_at: string
          department: string | null
          display_name: string | null
          emergency_contact_name: string | null
          emergency_contact_phone: string | null
          employee_id: string | null
          hire_date: string | null
          hourly_rate: number | null
          id: string
          job_title: string | null
          overtime_eligible: boolean
          pay_frequency: string
          phone: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          address?: string | null
          created_at?: string
          department?: string | null
          display_name?: string | null
          emergency_contact_name?: string | null
          emergency_contact_phone?: string | null
          employee_id?: string | null
          hire_date?: string | null
          hourly_rate?: number | null
          id?: string
          job_title?: string | null
          overtime_eligible?: boolean
          pay_frequency?: string
          phone?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          address?: string | null
          created_at?: string
          department?: string | null
          display_name?: string | null
          emergency_contact_name?: string | null
          emergency_contact_phone?: string | null
          employee_id?: string | null
          hire_date?: string | null
          hourly_rate?: number | null
          id?: string
          job_title?: string | null
          overtime_eligible?: boolean
          pay_frequency?: string
          phone?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      employee_pto_balances: {
        Row: {
          accrual_rate: number | null
          available_hours: number
          created_at: string
          id: string
          pto_type: string
          total_hours: number
          updated_at: string
          used_hours: number
          user_id: string
        }
        Insert: {
          accrual_rate?: number | null
          available_hours?: number
          created_at?: string
          id?: string
          pto_type: string
          total_hours?: number
          updated_at?: string
          used_hours?: number
          user_id: string
        }
        Update: {
          accrual_rate?: number | null
          available_hours?: number
          created_at?: string
          id?: string
          pto_type?: string
          total_hours?: number
          updated_at?: string
          used_hours?: number
          user_id?: string
        }
        Relationships: []
      }
      employee_pto_requests: {
        Row: {
          approver_note: string | null
          created_at: string
          end_date: string
          hours: number
          id: string
          pto_type: string
          reason: string | null
          start_date: string
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          approver_note?: string | null
          created_at?: string
          end_date: string
          hours?: number
          id?: string
          pto_type: string
          reason?: string | null
          start_date: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          approver_note?: string | null
          created_at?: string
          end_date?: string
          hours?: number
          id?: string
          pto_type?: string
          reason?: string | null
          start_date?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      employee_time_clock: {
        Row: {
          break_minutes: number
          clock_in_at: string
          clock_out_at: string | null
          created_at: string
          id: string
          location: string | null
          notes: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          break_minutes?: number
          clock_in_at: string
          clock_out_at?: string | null
          created_at?: string
          id?: string
          location?: string | null
          notes?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          break_minutes?: number
          clock_in_at?: string
          clock_out_at?: string | null
          created_at?: string
          id?: string
          location?: string | null
          notes?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      employee_timesheet_entries: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          created_at: string
          description: string | null
          employee_user_id: string
          entry_type: string
          evv_visit_id: string | null
          hourly_rate_snapshot: number | null
          hours: number
          id: string
          rejection_reason: string | null
          status: string
          updated_at: string
          user_id: string
          work_date: string
        }
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          description?: string | null
          employee_user_id: string
          entry_type?: string
          evv_visit_id?: string | null
          hourly_rate_snapshot?: number | null
          hours?: number
          id?: string
          rejection_reason?: string | null
          status?: string
          updated_at?: string
          user_id: string
          work_date: string
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          description?: string | null
          employee_user_id?: string
          entry_type?: string
          evv_visit_id?: string | null
          hourly_rate_snapshot?: number | null
          hours?: number
          id?: string
          rejection_reason?: string | null
          status?: string
          updated_at?: string
          user_id?: string
          work_date?: string
        }
        Relationships: [
          {
            foreignKeyName: "employee_timesheet_entries_evv_visit_id_fkey"
            columns: ["evv_visit_id"]
            isOneToOne: false
            referencedRelation: "evv_visits"
            referencedColumns: ["id"]
          },
        ]
      }
      enterprise_trial_members: {
        Row: {
          created_at: string
          id: string
          invited_at: string
          invited_email: string
          joined_at: string | null
          role: string
          trial_id: string
          user_id: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          invited_at?: string
          invited_email: string
          joined_at?: string | null
          role?: string
          trial_id: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          invited_at?: string
          invited_email?: string
          joined_at?: string | null
          role?: string
          trial_id?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "enterprise_trial_members_trial_id_fkey"
            columns: ["trial_id"]
            isOneToOne: false
            referencedRelation: "enterprise_trials"
            referencedColumns: ["id"]
          },
        ]
      }
      enterprise_trials: {
        Row: {
          agency_name: string
          converted_at: string | null
          converted_subscription_id: string | null
          county: string | null
          created_at: string
          id: string
          metadata: Json
          phone: string | null
          primary_email: string
          primary_user_id: string
          status: string
          tier: string
          trial_end: string
          trial_start: string
          updated_at: string
        }
        Insert: {
          agency_name: string
          converted_at?: string | null
          converted_subscription_id?: string | null
          county?: string | null
          created_at?: string
          id?: string
          metadata?: Json
          phone?: string | null
          primary_email: string
          primary_user_id: string
          status?: string
          tier?: string
          trial_end?: string
          trial_start?: string
          updated_at?: string
        }
        Update: {
          agency_name?: string
          converted_at?: string | null
          converted_subscription_id?: string | null
          county?: string | null
          created_at?: string
          id?: string
          metadata?: Json
          phone?: string | null
          primary_email?: string
          primary_user_id?: string
          status?: string
          tier?: string
          trial_end?: string
          trial_start?: string
          updated_at?: string
        }
        Relationships: []
      }
      evaluated_ideas: {
        Row: {
          created_at: string
          description: string
          form_data: Json
          id: string
          idea_category: string
          idea_name: string
          result: Json | null
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          description: string
          form_data?: Json
          id?: string
          idea_category: string
          idea_name: string
          result?: Json | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          description?: string
          form_data?: Json
          id?: string
          idea_category?: string
          idea_name?: string
          result?: Json | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      evidence_items: {
        Row: {
          ai_confidence: number | null
          ai_suggested_controls: Json
          ai_summary: string | null
          captured_at: string | null
          control_ids: string[]
          created_at: string
          external_id: string | null
          external_url: string | null
          file_name: string
          id: string
          metadata: Json
          mime_type: string | null
          size_bytes: number | null
          source_id: string
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          ai_confidence?: number | null
          ai_suggested_controls?: Json
          ai_summary?: string | null
          captured_at?: string | null
          control_ids?: string[]
          created_at?: string
          external_id?: string | null
          external_url?: string | null
          file_name: string
          id?: string
          metadata?: Json
          mime_type?: string | null
          size_bytes?: number | null
          source_id: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          ai_confidence?: number | null
          ai_suggested_controls?: Json
          ai_summary?: string | null
          captured_at?: string | null
          control_ids?: string[]
          created_at?: string
          external_id?: string | null
          external_url?: string | null
          file_name?: string
          id?: string
          metadata?: Json
          mime_type?: string | null
          size_bytes?: number | null
          source_id?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "evidence_items_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "evidence_sources"
            referencedColumns: ["id"]
          },
        ]
      }
      evidence_requirements: {
        Row: {
          created_at: string
          description: string | null
          evidence_type: string
          golden_library_item_id: string | null
          id: string
          is_active: boolean
          program_type: string | null
          required_frequency: string | null
          rule_area: string
          rule_reference: string | null
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          evidence_type?: string
          golden_library_item_id?: string | null
          id?: string
          is_active?: boolean
          program_type?: string | null
          required_frequency?: string | null
          rule_area: string
          rule_reference?: string | null
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          description?: string | null
          evidence_type?: string
          golden_library_item_id?: string | null
          id?: string
          is_active?: boolean
          program_type?: string | null
          required_frequency?: string | null
          rule_area?: string
          rule_reference?: string | null
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "evidence_requirements_golden_library_item_id_fkey"
            columns: ["golden_library_item_id"]
            isOneToOne: false
            referencedRelation: "golden_library_items"
            referencedColumns: ["id"]
          },
        ]
      }
      evidence_runs: {
        Row: {
          created_at: string
          error: string | null
          finished_at: string | null
          id: string
          items_added: number
          items_updated: number
          source_id: string
          started_at: string
          status: string
          user_id: string
        }
        Insert: {
          created_at?: string
          error?: string | null
          finished_at?: string | null
          id?: string
          items_added?: number
          items_updated?: number
          source_id: string
          started_at?: string
          status?: string
          user_id: string
        }
        Update: {
          created_at?: string
          error?: string | null
          finished_at?: string | null
          id?: string
          items_added?: number
          items_updated?: number
          source_id?: string
          started_at?: string
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "evidence_runs_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "evidence_sources"
            referencedColumns: ["id"]
          },
        ]
      }
      evidence_sources: {
        Row: {
          config: Json
          connector_type: string
          created_at: string
          display_name: string
          id: string
          last_error: string | null
          last_synced_at: string | null
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          config?: Json
          connector_type: string
          created_at?: string
          display_name: string
          id?: string
          last_error?: string | null
          last_synced_at?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          config?: Json
          connector_type?: string
          created_at?: string
          display_name?: string
          id?: string
          last_error?: string | null
          last_synced_at?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      evv_caregivers: {
        Row: {
          certifications: string[] | null
          created_at: string
          email: string | null
          employee_id: string | null
          first_name: string
          hire_date: string | null
          hourly_rate: number | null
          id: string
          last_name: string
          phone: string | null
          status: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          certifications?: string[] | null
          created_at?: string
          email?: string | null
          employee_id?: string | null
          first_name: string
          hire_date?: string | null
          hourly_rate?: number | null
          id?: string
          last_name: string
          phone?: string | null
          status?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          certifications?: string[] | null
          created_at?: string
          email?: string | null
          employee_id?: string | null
          first_name?: string
          hire_date?: string | null
          hourly_rate?: number | null
          id?: string
          last_name?: string
          phone?: string | null
          status?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      evv_clients: {
        Row: {
          address: string | null
          city: string | null
          created_at: string
          date_of_birth: string | null
          emergency_contact_name: string | null
          emergency_contact_phone: string | null
          first_name: string
          id: string
          last_name: string
          medicaid_id: string | null
          notes: string | null
          phone: string | null
          service_coordinator: string | null
          state: string | null
          status: string | null
          updated_at: string
          user_id: string
          zip_code: string | null
        }
        Insert: {
          address?: string | null
          city?: string | null
          created_at?: string
          date_of_birth?: string | null
          emergency_contact_name?: string | null
          emergency_contact_phone?: string | null
          first_name: string
          id?: string
          last_name: string
          medicaid_id?: string | null
          notes?: string | null
          phone?: string | null
          service_coordinator?: string | null
          state?: string | null
          status?: string | null
          updated_at?: string
          user_id: string
          zip_code?: string | null
        }
        Update: {
          address?: string | null
          city?: string | null
          created_at?: string
          date_of_birth?: string | null
          emergency_contact_name?: string | null
          emergency_contact_phone?: string | null
          first_name?: string
          id?: string
          last_name?: string
          medicaid_id?: string | null
          notes?: string | null
          phone?: string | null
          service_coordinator?: string | null
          state?: string | null
          status?: string | null
          updated_at?: string
          user_id?: string
          zip_code?: string | null
        }
        Relationships: []
      }
      evv_visits: {
        Row: {
          actual_clock_in: string | null
          actual_clock_out: string | null
          billing_status: string | null
          caregiver_id: string | null
          client_id: string | null
          clock_in_latitude: number | null
          clock_in_longitude: number | null
          clock_in_method: string | null
          clock_out_latitude: number | null
          clock_out_longitude: number | null
          clock_out_method: string | null
          created_at: string
          id: string
          scheduled_end: string | null
          scheduled_start: string | null
          service_type: string
          status: string | null
          tasks_completed: string[] | null
          updated_at: string
          user_id: string
          verification_status: string | null
          visit_notes: string | null
        }
        Insert: {
          actual_clock_in?: string | null
          actual_clock_out?: string | null
          billing_status?: string | null
          caregiver_id?: string | null
          client_id?: string | null
          clock_in_latitude?: number | null
          clock_in_longitude?: number | null
          clock_in_method?: string | null
          clock_out_latitude?: number | null
          clock_out_longitude?: number | null
          clock_out_method?: string | null
          created_at?: string
          id?: string
          scheduled_end?: string | null
          scheduled_start?: string | null
          service_type: string
          status?: string | null
          tasks_completed?: string[] | null
          updated_at?: string
          user_id: string
          verification_status?: string | null
          visit_notes?: string | null
        }
        Update: {
          actual_clock_in?: string | null
          actual_clock_out?: string | null
          billing_status?: string | null
          caregiver_id?: string | null
          client_id?: string | null
          clock_in_latitude?: number | null
          clock_in_longitude?: number | null
          clock_in_method?: string | null
          clock_out_latitude?: number | null
          clock_out_longitude?: number | null
          clock_out_method?: string | null
          created_at?: string
          id?: string
          scheduled_end?: string | null
          scheduled_start?: string | null
          service_type?: string
          status?: string | null
          tasks_completed?: string[] | null
          updated_at?: string
          user_id?: string
          verification_status?: string | null
          visit_notes?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "evv_visits_caregiver_id_fkey"
            columns: ["caregiver_id"]
            isOneToOne: false
            referencedRelation: "evv_caregivers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "evv_visits_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "evv_clients"
            referencedColumns: ["id"]
          },
        ]
      }
      expansion_reminders: {
        Row: {
          created_at: string
          email_enabled: boolean | null
          id: string
          last_reminder_sent: string | null
          launch_date: string | null
          next_reminder_at: string | null
          notes: string | null
          reminder_days: number[] | null
          state_code: string
          state_name: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          email_enabled?: boolean | null
          id?: string
          last_reminder_sent?: string | null
          launch_date?: string | null
          next_reminder_at?: string | null
          notes?: string | null
          reminder_days?: number[] | null
          state_code: string
          state_name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          email_enabled?: boolean | null
          id?: string
          last_reminder_sent?: string | null
          launch_date?: string | null
          next_reminder_at?: string | null
          notes?: string | null
          reminder_days?: number[] | null
          state_code?: string
          state_name?: string
          updated_at?: string
        }
        Relationships: []
      }
      expense_categories: {
        Row: {
          audit_notes: string | null
          created_at: string | null
          description: string | null
          id: string
          is_active: boolean | null
          name: string
          parent_category_id: string | null
          provider_type: string | null
          sort_order: number | null
          tax_deductible: boolean | null
          tts_guidance: string | null
          updated_at: string | null
        }
        Insert: {
          audit_notes?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          parent_category_id?: string | null
          provider_type?: string | null
          sort_order?: number | null
          tax_deductible?: boolean | null
          tts_guidance?: string | null
          updated_at?: string | null
        }
        Update: {
          audit_notes?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          parent_category_id?: string | null
          provider_type?: string | null
          sort_order?: number | null
          tax_deductible?: boolean | null
          tts_guidance?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "expense_categories_parent_category_id_fkey"
            columns: ["parent_category_id"]
            isOneToOne: false
            referencedRelation: "expense_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      expense_receipts: {
        Row: {
          account_number: string | null
          amount: number | null
          amount_due: number | null
          amount_paid: number | null
          balance_due: number | null
          category_id: string | null
          client_id: string | null
          confidence_score: number | null
          created_at: string | null
          due_date: string | null
          extraction_model: string | null
          file_name: string
          file_path: string
          file_size: number | null
          file_type: string | null
          id: string
          invoice_number: string | null
          is_billable: boolean | null
          is_tax_deductible: boolean | null
          line_items: Json | null
          payment_method: string | null
          payment_terms: string | null
          po_number: string | null
          provider_type: string | null
          raw_extracted_data: Json | null
          receipt_date: string | null
          status: string | null
          subcategory: string | null
          tax_amount: number | null
          tax_year: number | null
          total_amount: number | null
          updated_at: string | null
          user_id: string
          user_notes: string | null
          user_verified: boolean | null
          vendor_name: string | null
          verified_at: string | null
        }
        Insert: {
          account_number?: string | null
          amount?: number | null
          amount_due?: number | null
          amount_paid?: number | null
          balance_due?: number | null
          category_id?: string | null
          client_id?: string | null
          confidence_score?: number | null
          created_at?: string | null
          due_date?: string | null
          extraction_model?: string | null
          file_name: string
          file_path: string
          file_size?: number | null
          file_type?: string | null
          id?: string
          invoice_number?: string | null
          is_billable?: boolean | null
          is_tax_deductible?: boolean | null
          line_items?: Json | null
          payment_method?: string | null
          payment_terms?: string | null
          po_number?: string | null
          provider_type?: string | null
          raw_extracted_data?: Json | null
          receipt_date?: string | null
          status?: string | null
          subcategory?: string | null
          tax_amount?: number | null
          tax_year?: number | null
          total_amount?: number | null
          updated_at?: string | null
          user_id: string
          user_notes?: string | null
          user_verified?: boolean | null
          vendor_name?: string | null
          verified_at?: string | null
        }
        Update: {
          account_number?: string | null
          amount?: number | null
          amount_due?: number | null
          amount_paid?: number | null
          balance_due?: number | null
          category_id?: string | null
          client_id?: string | null
          confidence_score?: number | null
          created_at?: string | null
          due_date?: string | null
          extraction_model?: string | null
          file_name?: string
          file_path?: string
          file_size?: number | null
          file_type?: string | null
          id?: string
          invoice_number?: string | null
          is_billable?: boolean | null
          is_tax_deductible?: boolean | null
          line_items?: Json | null
          payment_method?: string | null
          payment_terms?: string | null
          po_number?: string | null
          provider_type?: string | null
          raw_extracted_data?: Json | null
          receipt_date?: string | null
          status?: string | null
          subcategory?: string | null
          tax_amount?: number | null
          tax_year?: number | null
          total_amount?: number | null
          updated_at?: string | null
          user_id?: string
          user_notes?: string | null
          user_verified?: boolean | null
          vendor_name?: string | null
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "expense_receipts_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "expense_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "expense_receipts_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "evv_clients"
            referencedColumns: ["id"]
          },
        ]
      }
      faq_submissions: {
        Row: {
          admin_notes: string | null
          category: string
          created_at: string
          email: string
          id: string
          name: string
          question: string
          status: string
          updated_at: string
        }
        Insert: {
          admin_notes?: string | null
          category: string
          created_at?: string
          email: string
          id?: string
          name: string
          question: string
          status?: string
          updated_at?: string
        }
        Update: {
          admin_notes?: string | null
          category?: string
          created_at?: string
          email?: string
          id?: string
          name?: string
          question?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      financial_documents: {
        Row: {
          category: string
          created_at: string
          encrypted: boolean | null
          file_name: string
          file_path: string
          file_size: number | null
          id: string
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          category?: string
          created_at?: string
          encrypted?: boolean | null
          file_name: string
          file_path: string
          file_size?: number | null
          id?: string
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          category?: string
          created_at?: string
          encrypted?: boolean | null
          file_name?: string
          file_path?: string
          file_size?: number | null
          id?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      financial_reports: {
        Row: {
          created_at: string | null
          id: string
          period_end: string
          period_start: string
          provider_type: string | null
          report_data: Json
          report_name: string
          report_type: string
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          period_end: string
          period_start: string
          provider_type?: string | null
          report_data: Json
          report_name: string
          report_type: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          period_end?: string
          period_start?: string
          provider_type?: string | null
          report_data?: Json
          report_name?: string
          report_type?: string
          user_id?: string
        }
        Relationships: []
      }
      financing_options: {
        Row: {
          application_url: string | null
          apr_estimate: string | null
          created_at: string
          description: string | null
          display_name: string
          display_order: number
          enabled: boolean
          id: string
          max_amount_cents: number
          min_amount_cents: number
          notes: string | null
          provider: string
          term_months_max: number | null
          term_months_min: number | null
          updated_at: string
        }
        Insert: {
          application_url?: string | null
          apr_estimate?: string | null
          created_at?: string
          description?: string | null
          display_name: string
          display_order?: number
          enabled?: boolean
          id?: string
          max_amount_cents?: number
          min_amount_cents?: number
          notes?: string | null
          provider: string
          term_months_max?: number | null
          term_months_min?: number | null
          updated_at?: string
        }
        Update: {
          application_url?: string | null
          apr_estimate?: string | null
          created_at?: string
          description?: string | null
          display_name?: string
          display_order?: number
          enabled?: boolean
          id?: string
          max_amount_cents?: number
          min_amount_cents?: number
          notes?: string | null
          provider?: string
          term_months_max?: number | null
          term_months_min?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      focus_assessments: {
        Row: {
          answers: Json
          completed_at: string
          created_at: string
          id: string
          primary_distraction_type: string
          recommended_plan: string | null
          scores: Json
          updated_at: string
          user_id: string
        }
        Insert: {
          answers?: Json
          completed_at?: string
          created_at?: string
          id?: string
          primary_distraction_type: string
          recommended_plan?: string | null
          scores?: Json
          updated_at?: string
          user_id: string
        }
        Update: {
          answers?: Json
          completed_at?: string
          created_at?: string
          id?: string
          primary_distraction_type?: string
          recommended_plan?: string | null
          scores?: Json
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      focus_challenge_progress: {
        Row: {
          challenge_day: number
          completed: boolean | null
          completed_at: string | null
          created_at: string
          id: string
          notes: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          challenge_day: number
          completed?: boolean | null
          completed_at?: string | null
          created_at?: string
          id?: string
          notes?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          challenge_day?: number
          completed?: boolean | null
          completed_at?: string | null
          created_at?: string
          id?: string
          notes?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      focus_daily_resets: {
        Row: {
          coaching_prompt: string | null
          completed: boolean | null
          created_at: string
          critical_compliance_task: string | null
          delegate_task: string | null
          eliminate_task: string | null
          id: string
          leadership_task: string | null
          reset_date: string
          stress_level: number | null
          top_priorities: Json
          updated_at: string
          user_id: string
        }
        Insert: {
          coaching_prompt?: string | null
          completed?: boolean | null
          created_at?: string
          critical_compliance_task?: string | null
          delegate_task?: string | null
          eliminate_task?: string | null
          id?: string
          leadership_task?: string | null
          reset_date?: string
          stress_level?: number | null
          top_priorities?: Json
          updated_at?: string
          user_id: string
        }
        Update: {
          coaching_prompt?: string | null
          completed?: boolean | null
          created_at?: string
          critical_compliance_task?: string | null
          delegate_task?: string | null
          eliminate_task?: string | null
          id?: string
          leadership_task?: string | null
          reset_date?: string
          stress_level?: number | null
          top_priorities?: Json
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      focus_interruptions: {
        Row: {
          action_taken: string | null
          category: string
          created_at: string
          id: string
          notes: string | null
          occurred_at: string
          session_id: string | null
          user_id: string
        }
        Insert: {
          action_taken?: string | null
          category: string
          created_at?: string
          id?: string
          notes?: string | null
          occurred_at?: string
          session_id?: string | null
          user_id: string
        }
        Update: {
          action_taken?: string | null
          category?: string
          created_at?: string
          id?: string
          notes?: string | null
          occurred_at?: string
          session_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "focus_interruptions_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "focus_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      focus_priority_tasks: {
        Row: {
          category: string
          created_at: string
          due_date: string | null
          id: string
          notes: string | null
          sort_order: number | null
          status: string
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          category?: string
          created_at?: string
          due_date?: string | null
          id?: string
          notes?: string | null
          sort_order?: number | null
          status?: string
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          category?: string
          created_at?: string
          due_date?: string | null
          id?: string
          notes?: string | null
          sort_order?: number | null
          status?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      focus_sessions: {
        Row: {
          completed: boolean | null
          created_at: string
          duration_minutes: number
          ended_at: string | null
          id: string
          interruption_notes: string | null
          next_step: string | null
          session_type: string | null
          started_at: string
          task_description: string
          task_importance: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          completed?: boolean | null
          created_at?: string
          duration_minutes: number
          ended_at?: string | null
          id?: string
          interruption_notes?: string | null
          next_step?: string | null
          session_type?: string | null
          started_at?: string
          task_description: string
          task_importance?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          completed?: boolean | null
          created_at?: string
          duration_minutes?: number
          ended_at?: string | null
          id?: string
          interruption_notes?: string | null
          next_step?: string | null
          session_type?: string | null
          started_at?: string
          task_description?: string
          task_importance?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      focus_shutdown_logs: {
        Row: {
          closing_reflection: string | null
          completed_tasks: string[] | null
          created_at: string
          first_tomorrow: string | null
          focus_rating: number | null
          id: string
          note_to_self: string | null
          shutdown_date: string
          top_distraction: string | null
          unfinished_tasks: string[] | null
          updated_at: string
          user_id: string
        }
        Insert: {
          closing_reflection?: string | null
          completed_tasks?: string[] | null
          created_at?: string
          first_tomorrow?: string | null
          focus_rating?: number | null
          id?: string
          note_to_self?: string | null
          shutdown_date?: string
          top_distraction?: string | null
          unfinished_tasks?: string[] | null
          updated_at?: string
          user_id: string
        }
        Update: {
          closing_reflection?: string | null
          completed_tasks?: string[] | null
          created_at?: string
          first_tomorrow?: string | null
          focus_rating?: number | null
          id?: string
          note_to_self?: string | null
          shutdown_date?: string
          top_distraction?: string | null
          unfinished_tasks?: string[] | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      focus_weekly_resets: {
        Row: {
          best_time_block: string | null
          compliance_risks: string | null
          created_at: string
          focus_goal: string | null
          id: string
          top_distraction_pattern: string | null
          unfinished_items: string[] | null
          updated_at: string
          user_id: string
          week_start: string
          wellbeing_goal: string | null
          wins: string[] | null
        }
        Insert: {
          best_time_block?: string | null
          compliance_risks?: string | null
          created_at?: string
          focus_goal?: string | null
          id?: string
          top_distraction_pattern?: string | null
          unfinished_items?: string[] | null
          updated_at?: string
          user_id: string
          week_start: string
          wellbeing_goal?: string | null
          wins?: string[] | null
        }
        Update: {
          best_time_block?: string | null
          compliance_risks?: string | null
          created_at?: string
          focus_goal?: string | null
          id?: string
          top_distraction_pattern?: string | null
          unfinished_items?: string[] | null
          updated_at?: string
          user_id?: string
          week_start?: string
          wellbeing_goal?: string | null
          wins?: string[] | null
        }
        Relationships: []
      }
      form_submissions: {
        Row: {
          category: string
          citation: string | null
          created_at: string
          email_message_id: string | null
          email_status: string | null
          form_key: string
          form_title: string
          id: string
          individual_served: string | null
          notes: string | null
          payload: Json
          pdf_url: string | null
          signature_data_url: string | null
          submitted_at: string
          submitted_by_name: string
          submitted_by_role: string | null
          supervisor_email: string | null
          supervisor_name: string | null
          user_id: string
        }
        Insert: {
          category: string
          citation?: string | null
          created_at?: string
          email_message_id?: string | null
          email_status?: string | null
          form_key: string
          form_title: string
          id?: string
          individual_served?: string | null
          notes?: string | null
          payload?: Json
          pdf_url?: string | null
          signature_data_url?: string | null
          submitted_at?: string
          submitted_by_name: string
          submitted_by_role?: string | null
          supervisor_email?: string | null
          supervisor_name?: string | null
          user_id: string
        }
        Update: {
          category?: string
          citation?: string | null
          created_at?: string
          email_message_id?: string | null
          email_status?: string | null
          form_key?: string
          form_title?: string
          id?: string
          individual_served?: string | null
          notes?: string | null
          payload?: Json
          pdf_url?: string | null
          signature_data_url?: string | null
          submitted_at?: string
          submitted_by_name?: string
          submitted_by_role?: string | null
          supervisor_email?: string | null
          supervisor_name?: string | null
          user_id?: string
        }
        Relationships: []
      }
      founding_members: {
        Row: {
          created_at: string
          id: string
          perks: Json
          promo_code: string
          subscribed_at: string
          tier: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          perks?: Json
          promo_code?: string
          subscribed_at?: string
          tier: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          perks?: Json
          promo_code?: string
          subscribed_at?: string
          tier?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      funding_readiness_scores: {
        Row: {
          created_at: string
          id: string
          recommendations: Json | null
          score: number
          score_breakdown: Json | null
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          recommendations?: Json | null
          score?: number
          score_breakdown?: Json | null
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          recommendations?: Json | null
          score?: number
          score_breakdown?: Json | null
          user_id?: string
        }
        Relationships: []
      }
      game_plan_progress: {
        Row: {
          completed_tasks: string[]
          updated_at: string
          user_id: string
        }
        Insert: {
          completed_tasks?: string[]
          updated_at?: string
          user_id: string
        }
        Update: {
          completed_tasks?: string[]
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      golden_library_items: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          category: string
          content: string | null
          created_at: string
          description: string | null
          effective_date: string | null
          file_name: string | null
          file_path: string | null
          id: string
          metadata: Json | null
          retired_at: string | null
          rule_references: string[] | null
          status: string
          tags: string[] | null
          tier: number
          title: string
          updated_at: string
          user_id: string
          version: number
        }
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          category?: string
          content?: string | null
          created_at?: string
          description?: string | null
          effective_date?: string | null
          file_name?: string | null
          file_path?: string | null
          id?: string
          metadata?: Json | null
          retired_at?: string | null
          rule_references?: string[] | null
          status?: string
          tags?: string[] | null
          tier?: number
          title: string
          updated_at?: string
          user_id: string
          version?: number
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          category?: string
          content?: string | null
          created_at?: string
          description?: string | null
          effective_date?: string | null
          file_name?: string | null
          file_path?: string | null
          id?: string
          metadata?: Json | null
          retired_at?: string | null
          rule_references?: string[] | null
          status?: string
          tags?: string[] | null
          tier?: number
          title?: string
          updated_at?: string
          user_id?: string
          version?: number
        }
        Relationships: []
      }
      group_coaching_sessions: {
        Row: {
          cohort_name: string
          created_at: string
          created_by: string | null
          end_time: string
          id: string
          notes: string | null
          session_date: string
          session_title: string
          start_time: string
          status: string
          updated_at: string
          week_number: number
          zoom_join_url: string | null
          zoom_meeting_id: number | null
          zoom_password: string | null
          zoom_start_url: string | null
        }
        Insert: {
          cohort_name: string
          created_at?: string
          created_by?: string | null
          end_time: string
          id?: string
          notes?: string | null
          session_date: string
          session_title: string
          start_time: string
          status?: string
          updated_at?: string
          week_number: number
          zoom_join_url?: string | null
          zoom_meeting_id?: number | null
          zoom_password?: string | null
          zoom_start_url?: string | null
        }
        Update: {
          cohort_name?: string
          created_at?: string
          created_by?: string | null
          end_time?: string
          id?: string
          notes?: string | null
          session_date?: string
          session_title?: string
          start_time?: string
          status?: string
          updated_at?: string
          week_number?: number
          zoom_join_url?: string | null
          zoom_meeting_id?: number | null
          zoom_password?: string | null
          zoom_start_url?: string | null
        }
        Relationships: []
      }
      group_coaching_signups: {
        Row: {
          created_at: string
          current_phase: string | null
          email: string
          id: string
          name: string | null
          provider_type: string | null
          source_page: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          current_phase?: string | null
          email: string
          id?: string
          name?: string | null
          provider_type?: string | null
          source_page?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          current_phase?: string | null
          email?: string
          id?: string
          name?: string | null
          provider_type?: string | null
          source_page?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      hipaa_acknowledgments: {
        Row: {
          acknowledged_at: string
          created_at: string
          full_name: string
          id: string
          ip_address: string | null
          user_agent: string | null
          user_id: string
          version: string
        }
        Insert: {
          acknowledged_at?: string
          created_at?: string
          full_name: string
          id?: string
          ip_address?: string | null
          user_agent?: string | null
          user_id: string
          version?: string
        }
        Update: {
          acknowledged_at?: string
          created_at?: string
          full_name?: string
          id?: string
          ip_address?: string | null
          user_agent?: string | null
          user_id?: string
          version?: string
        }
        Relationships: []
      }
      hr_lifecycle_progress: {
        Row: {
          completed: boolean
          completed_at: string | null
          created_at: string
          id: string
          notes: string | null
          step_id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          completed?: boolean
          completed_at?: string | null
          created_at?: string
          id?: string
          notes?: string | null
          step_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          completed?: boolean
          completed_at?: string | null
          created_at?: string
          id?: string
          notes?: string | null
          step_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      iwill_commitments: {
        Row: {
          created_at: string
          id: string
          implement: string | null
          intent: string
          last_reminder_sent: string | null
          launch: string | null
          learn: string | null
          progress: number | null
          reminder_frequency: string | null
          status: string
          target_date: string | null
          updated_at: string
          user_id: string
          why: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          implement?: string | null
          intent: string
          last_reminder_sent?: string | null
          launch?: string | null
          learn?: string | null
          progress?: number | null
          reminder_frequency?: string | null
          status?: string
          target_date?: string | null
          updated_at?: string
          user_id: string
          why?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          implement?: string | null
          intent?: string
          last_reminder_sent?: string | null
          launch?: string | null
          learn?: string | null
          progress?: number | null
          reminder_frequency?: string | null
          status?: string
          target_date?: string | null
          updated_at?: string
          user_id?: string
          why?: string | null
        }
        Relationships: []
      }
      lead_activity_log: {
        Row: {
          activity_details: Json | null
          activity_type: string
          campaign: string | null
          created_at: string
          email: string
          id: string
          ip_address: string | null
          occurred_at: string
          page_url: string | null
          user_agent: string | null
        }
        Insert: {
          activity_details?: Json | null
          activity_type: string
          campaign?: string | null
          created_at?: string
          email: string
          id?: string
          ip_address?: string | null
          occurred_at?: string
          page_url?: string | null
          user_agent?: string | null
        }
        Update: {
          activity_details?: Json | null
          activity_type?: string
          campaign?: string | null
          created_at?: string
          email?: string
          id?: string
          ip_address?: string | null
          occurred_at?: string
          page_url?: string | null
          user_agent?: string | null
        }
        Relationships: []
      }
      lead_behavior_segments: {
        Row: {
          behavioral_followup_step: number | null
          clicks_count: number | null
          conversion_probability: number | null
          converted_at: string | null
          created_at: string
          days_since_first_activity: number | null
          email: string
          emails_sent: number | null
          engagement_velocity: number | null
          first_click_at: string | null
          first_open_at: string | null
          id: string
          last_activity_at: string | null
          last_email_sent_at: string | null
          last_page_visited: string | null
          last_webinar_at: string | null
          lead_score: number | null
          lead_source: string | null
          next_followup_at: string | null
          opens_count: number | null
          page_visits: number | null
          predicted_convert_date: string | null
          predictive_score: number | null
          segment: string
          status: string | null
          updated_at: string
          webinar_attendances: number | null
          webinar_registrations: number | null
        }
        Insert: {
          behavioral_followup_step?: number | null
          clicks_count?: number | null
          conversion_probability?: number | null
          converted_at?: string | null
          created_at?: string
          days_since_first_activity?: number | null
          email: string
          emails_sent?: number | null
          engagement_velocity?: number | null
          first_click_at?: string | null
          first_open_at?: string | null
          id?: string
          last_activity_at?: string | null
          last_email_sent_at?: string | null
          last_page_visited?: string | null
          last_webinar_at?: string | null
          lead_score?: number | null
          lead_source?: string | null
          next_followup_at?: string | null
          opens_count?: number | null
          page_visits?: number | null
          predicted_convert_date?: string | null
          predictive_score?: number | null
          segment: string
          status?: string | null
          updated_at?: string
          webinar_attendances?: number | null
          webinar_registrations?: number | null
        }
        Update: {
          behavioral_followup_step?: number | null
          clicks_count?: number | null
          conversion_probability?: number | null
          converted_at?: string | null
          created_at?: string
          days_since_first_activity?: number | null
          email?: string
          emails_sent?: number | null
          engagement_velocity?: number | null
          first_click_at?: string | null
          first_open_at?: string | null
          id?: string
          last_activity_at?: string | null
          last_email_sent_at?: string | null
          last_page_visited?: string | null
          last_webinar_at?: string | null
          lead_score?: number | null
          lead_source?: string | null
          next_followup_at?: string | null
          opens_count?: number | null
          page_visits?: number | null
          predicted_convert_date?: string | null
          predictive_score?: number | null
          segment?: string
          status?: string | null
          updated_at?: string
          webinar_attendances?: number | null
          webinar_registrations?: number | null
        }
        Relationships: []
      }
      lead_score_triggers: {
        Row: {
          created_at: string
          delay_hours: number | null
          email_template: string
          id: string
          is_active: boolean | null
          max_score: number | null
          min_score: number
          name: string
          subject: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          delay_hours?: number | null
          email_template: string
          id?: string
          is_active?: boolean | null
          max_score?: number | null
          min_score: number
          name: string
          subject: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          delay_hours?: number | null
          email_template?: string
          id?: string
          is_active?: boolean | null
          max_score?: number | null
          min_score?: number
          name?: string
          subject?: string
          updated_at?: string
        }
        Relationships: []
      }
      leads: {
        Row: {
          agency_name: string
          budget: string | null
          concern: string | null
          created_at: string
          description: string | null
          email: string
          first_name: string
          id: string
          job_title: string | null
          last_name: string
          phone: string | null
        }
        Insert: {
          agency_name: string
          budget?: string | null
          concern?: string | null
          created_at?: string
          description?: string | null
          email: string
          first_name: string
          id?: string
          job_title?: string | null
          last_name: string
          phone?: string | null
        }
        Update: {
          agency_name?: string
          budget?: string | null
          concern?: string | null
          created_at?: string
          description?: string | null
          email?: string
          first_name?: string
          id?: string
          job_title?: string | null
          last_name?: string
          phone?: string | null
        }
        Relationships: []
      }
      lifecycle_progress: {
        Row: {
          created_at: string
          id: string
          progress_data: Json
          progress_type: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          progress_data?: Json
          progress_type: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          progress_data?: Json
          progress_type?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      link_health_status: {
        Row: {
          category: string | null
          consecutive_failures: number
          created_at: string
          id: string
          is_ok: boolean
          label: string | null
          last_checked_at: string | null
          last_error: string | null
          last_status_code: number | null
          updated_at: string
          url: string
        }
        Insert: {
          category?: string | null
          consecutive_failures?: number
          created_at?: string
          id?: string
          is_ok?: boolean
          label?: string | null
          last_checked_at?: string | null
          last_error?: string | null
          last_status_code?: number | null
          updated_at?: string
          url: string
        }
        Update: {
          category?: string | null
          consecutive_failures?: number
          created_at?: string
          id?: string
          is_ok?: boolean
          label?: string | null
          last_checked_at?: string | null
          last_error?: string | null
          last_status_code?: number | null
          updated_at?: string
          url?: string
        }
        Relationships: []
      }
      live_poll_votes: {
        Row: {
          created_at: string
          id: string
          option_index: number | null
          poll_id: string
          text_response: string | null
          voter_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          option_index?: number | null
          poll_id: string
          text_response?: string | null
          voter_id: string
        }
        Update: {
          created_at?: string
          id?: string
          option_index?: number | null
          poll_id?: string
          text_response?: string | null
          voter_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "live_poll_votes_poll_id_fkey"
            columns: ["poll_id"]
            isOneToOne: false
            referencedRelation: "live_polls"
            referencedColumns: ["id"]
          },
        ]
      }
      live_polls: {
        Row: {
          allow_multiple: boolean | null
          closed_at: string | null
          code: string
          created_at: string
          id: string
          options: Json | null
          poll_type: string
          question: string
          show_results_to_audience: boolean | null
          status: string
          total_votes: number | null
          updated_at: string
          user_id: string
        }
        Insert: {
          allow_multiple?: boolean | null
          closed_at?: string | null
          code: string
          created_at?: string
          id?: string
          options?: Json | null
          poll_type?: string
          question: string
          show_results_to_audience?: boolean | null
          status?: string
          total_votes?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          allow_multiple?: boolean | null
          closed_at?: string | null
          code?: string
          created_at?: string
          id?: string
          options?: Json | null
          poll_type?: string
          question?: string
          show_results_to_audience?: boolean | null
          status?: string
          total_votes?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      marketing_agent_runs: {
        Row: {
          blog_post_id: string | null
          blog_topic: string | null
          completed_at: string | null
          created_at: string
          email_campaign_id: string | null
          email_subject: string | null
          emails_sent: number | null
          error_message: string | null
          id: string
          social_media_pack: Json | null
          specialist: string
          started_at: string
          status: string
        }
        Insert: {
          blog_post_id?: string | null
          blog_topic?: string | null
          completed_at?: string | null
          created_at?: string
          email_campaign_id?: string | null
          email_subject?: string | null
          emails_sent?: number | null
          error_message?: string | null
          id?: string
          social_media_pack?: Json | null
          specialist?: string
          started_at?: string
          status?: string
        }
        Update: {
          blog_post_id?: string | null
          blog_topic?: string | null
          completed_at?: string | null
          created_at?: string
          email_campaign_id?: string | null
          email_subject?: string | null
          emails_sent?: number | null
          error_message?: string | null
          id?: string
          social_media_pack?: Json | null
          specialist?: string
          started_at?: string
          status?: string
        }
        Relationships: []
      }
      mco_credentialing: {
        Row: {
          application_date: string | null
          application_status: string | null
          approval_date: string | null
          caqh_attested_date: string | null
          caqh_id: string | null
          contact_email: string | null
          contact_name: string | null
          contact_phone: string | null
          contract_effective_date: string | null
          contract_termination_date: string | null
          created_at: string
          expiration_date: string | null
          id: string
          mco_name: string
          mco_provider_id: string | null
          notes: string | null
          npi: string | null
          portal_url: string | null
          portal_username: string | null
          recredential_due_date: string | null
          required_documents: Json | null
          submitted_documents: Json | null
          updated_at: string
          user_id: string
        }
        Insert: {
          application_date?: string | null
          application_status?: string | null
          approval_date?: string | null
          caqh_attested_date?: string | null
          caqh_id?: string | null
          contact_email?: string | null
          contact_name?: string | null
          contact_phone?: string | null
          contract_effective_date?: string | null
          contract_termination_date?: string | null
          created_at?: string
          expiration_date?: string | null
          id?: string
          mco_name: string
          mco_provider_id?: string | null
          notes?: string | null
          npi?: string | null
          portal_url?: string | null
          portal_username?: string | null
          recredential_due_date?: string | null
          required_documents?: Json | null
          submitted_documents?: Json | null
          updated_at?: string
          user_id: string
        }
        Update: {
          application_date?: string | null
          application_status?: string | null
          approval_date?: string | null
          caqh_attested_date?: string | null
          caqh_id?: string | null
          contact_email?: string | null
          contact_name?: string | null
          contact_phone?: string | null
          contract_effective_date?: string | null
          contract_termination_date?: string | null
          created_at?: string
          expiration_date?: string | null
          id?: string
          mco_name?: string
          mco_provider_id?: string | null
          notes?: string | null
          npi?: string | null
          portal_url?: string | null
          portal_username?: string | null
          recredential_due_date?: string | null
          required_documents?: Json | null
          submitted_documents?: Json | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      meeting_availability: {
        Row: {
          created_at: string
          day_of_week: number
          end_time: string
          id: string
          is_active: boolean
          slot_duration_minutes: number
          start_time: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          day_of_week: number
          end_time: string
          id?: string
          is_active?: boolean
          slot_duration_minutes?: number
          start_time: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          day_of_week?: number
          end_time?: string
          id?: string
          is_active?: boolean
          slot_duration_minutes?: number
          start_time?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      meeting_bookings: {
        Row: {
          created_at: string
          end_time: string
          guest_email: string
          guest_name: string
          host_user_id: string
          id: string
          meeting_date: string
          meeting_link: string | null
          meeting_type: string | null
          notes: string | null
          start_time: string
          status: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          end_time: string
          guest_email: string
          guest_name: string
          host_user_id: string
          id?: string
          meeting_date: string
          meeting_link?: string | null
          meeting_type?: string | null
          notes?: string | null
          start_time: string
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          end_time?: string
          guest_email?: string
          guest_name?: string
          host_user_id?: string
          id?: string
          meeting_date?: string
          meeting_link?: string | null
          meeting_type?: string | null
          notes?: string | null
          start_time?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      member_connections: {
        Row: {
          connected_at: string | null
          created_at: string
          id: string
          message: string | null
          recipient_id: string
          requester_id: string
          status: Database["public"]["Enums"]["connection_status"]
          updated_at: string
        }
        Insert: {
          connected_at?: string | null
          created_at?: string
          id?: string
          message?: string | null
          recipient_id: string
          requester_id: string
          status?: Database["public"]["Enums"]["connection_status"]
          updated_at?: string
        }
        Update: {
          connected_at?: string | null
          created_at?: string
          id?: string
          message?: string | null
          recipient_id?: string
          requester_id?: string
          status?: Database["public"]["Enums"]["connection_status"]
          updated_at?: string
        }
        Relationships: []
      }
      mui_incidents: {
        Row: {
          action_taken: string | null
          category: string
          closed_at: string | null
          created_at: string
          description: string | null
          dodd_case_number: string | null
          id: string
          individual_name: string | null
          investigation_due_at: string | null
          investigator_notes: string | null
          location: string | null
          occurred_at: string
          reported_at: string | null
          reported_to_board: boolean
          severity: string
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          action_taken?: string | null
          category: string
          closed_at?: string | null
          created_at?: string
          description?: string | null
          dodd_case_number?: string | null
          id?: string
          individual_name?: string | null
          investigation_due_at?: string | null
          investigator_notes?: string | null
          location?: string | null
          occurred_at: string
          reported_at?: string | null
          reported_to_board?: boolean
          severity?: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          action_taken?: string | null
          category?: string
          closed_at?: string | null
          created_at?: string
          description?: string | null
          dodd_case_number?: string | null
          id?: string
          individual_name?: string | null
          investigation_due_at?: string | null
          investigator_notes?: string | null
          location?: string | null
          occurred_at?: string
          reported_at?: string | null
          reported_to_board?: boolean
          severity?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          created_at: string
          id: string
          is_read: boolean
          message: string
          metadata: Json | null
          scheduled_for: string | null
          sent_at: string | null
          title: string
          type: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_read?: boolean
          message: string
          metadata?: Json | null
          scheduled_for?: string | null
          sent_at?: string | null
          title: string
          type: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_read?: boolean
          message?: string
          metadata?: Json | null
          scheduled_for?: string | null
          sent_at?: string | null
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      odh_licenses: {
        Row: {
          application_date: string | null
          business_name: string
          created_at: string
          document_path: string | null
          expiration_date: string | null
          id: string
          issue_date: string | null
          last_inspection_date: string | null
          license_number: string | null
          license_status: string | null
          license_type: string
          next_inspection_due: string | null
          notes: string | null
          odh_portal_url: string | null
          renewal_due_date: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          application_date?: string | null
          business_name: string
          created_at?: string
          document_path?: string | null
          expiration_date?: string | null
          id?: string
          issue_date?: string | null
          last_inspection_date?: string | null
          license_number?: string | null
          license_status?: string | null
          license_type: string
          next_inspection_due?: string | null
          notes?: string | null
          odh_portal_url?: string | null
          renewal_due_date?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          application_date?: string | null
          business_name?: string
          created_at?: string
          document_path?: string | null
          expiration_date?: string | null
          id?: string
          issue_date?: string | null
          last_inspection_date?: string | null
          license_number?: string | null
          license_status?: string | null
          license_type?: string
          next_inspection_due?: string | null
          notes?: string | null
          odh_portal_url?: string | null
          renewal_due_date?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      odjfs_compliance_events: {
        Row: {
          agency_source: string
          completed_date: string | null
          created_at: string
          description: string | null
          document_path: string | null
          due_date: string
          event_name: string
          event_type: string
          id: string
          last_reminder_sent: string | null
          notes: string | null
          recurrence_pattern: string | null
          related_url: string | null
          reminder_days: number[] | null
          status: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          agency_source: string
          completed_date?: string | null
          created_at?: string
          description?: string | null
          document_path?: string | null
          due_date: string
          event_name: string
          event_type: string
          id?: string
          last_reminder_sent?: string | null
          notes?: string | null
          recurrence_pattern?: string | null
          related_url?: string | null
          reminder_days?: number[] | null
          status?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          agency_source?: string
          completed_date?: string | null
          created_at?: string
          description?: string | null
          document_path?: string | null
          due_date?: string
          event_name?: string
          event_type?: string
          id?: string
          last_reminder_sent?: string | null
          notes?: string | null
          recurrence_pattern?: string | null
          related_url?: string | null
          reminder_days?: number[] | null
          status?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      onboarding_progress: {
        Row: {
          completed: boolean | null
          completed_at: string | null
          created_at: string
          id: string
          metadata: Json | null
          skipped: boolean | null
          step_id: string
          step_name: string
          updated_at: string
          user_id: string
        }
        Insert: {
          completed?: boolean | null
          completed_at?: string | null
          created_at?: string
          id?: string
          metadata?: Json | null
          skipped?: boolean | null
          step_id: string
          step_name: string
          updated_at?: string
          user_id: string
        }
        Update: {
          completed?: boolean | null
          completed_at?: string | null
          created_at?: string
          id?: string
          metadata?: Json | null
          skipped?: boolean | null
          step_id?: string
          step_name?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      operations_assessment_results: {
        Row: {
          answers: Json
          completed_at: string
          created_at: string
          grade: string
          grade_label: string
          id: string
          score: number
          updated_at: string
          user_id: string
        }
        Insert: {
          answers?: Json
          completed_at?: string
          created_at?: string
          grade: string
          grade_label: string
          id?: string
          score: number
          updated_at?: string
          user_id: string
        }
        Update: {
          answers?: Json
          completed_at?: string
          created_at?: string
          grade?: string
          grade_label?: string
          id?: string
          score?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      ots_individuals: {
        Row: {
          benefits_received: string[] | null
          county_board: string | null
          created_at: string
          date_of_birth: string | null
          ehr_individual_id: string | null
          guardian_name: string | null
          guardian_phone: string | null
          id: string
          individual_name: string
          living_arrangement: string | null
          medicaid_id: string | null
          retirement_aging_out: boolean | null
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          benefits_received?: string[] | null
          county_board?: string | null
          created_at?: string
          date_of_birth?: string | null
          ehr_individual_id?: string | null
          guardian_name?: string | null
          guardian_phone?: string | null
          id?: string
          individual_name: string
          living_arrangement?: string | null
          medicaid_id?: string | null
          retirement_aging_out?: boolean | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          benefits_received?: string[] | null
          county_board?: string | null
          created_at?: string
          date_of_birth?: string | null
          ehr_individual_id?: string | null
          guardian_name?: string | null
          guardian_phone?: string | null
          id?: string
          individual_name?: string
          living_arrangement?: string | null
          medicaid_id?: string | null
          retirement_aging_out?: boolean | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ots_individuals_ehr_individual_id_fkey"
            columns: ["ehr_individual_id"]
            isOneToOne: false
            referencedRelation: "ehr_individuals"
            referencedColumns: ["id"]
          },
        ]
      }
      ots_reports: {
        Row: {
          above_minimum_wage: boolean | null
          avg_hours_per_week: number | null
          avg_wage_per_hour: number | null
          benefits_at_time: string[] | null
          benefits_from_employer: boolean | null
          community_activities: string[] | null
          community_participation: string | null
          created_at: string
          day_service_hours_per_week: number | null
          day_service_provider: string | null
          day_service_type: string | null
          employer_name: string | null
          id: string
          individual_id: string
          integrated_setting: boolean | null
          is_employed: boolean | null
          isp_aligned: boolean | null
          isp_employment_goal: string | null
          job_coach_support: boolean | null
          job_end_date: string | null
          job_start_date: string | null
          job_type: string | null
          living_arrangement_at_time: string | null
          notes: string | null
          ppce_status: string
          report_date: string
          reporting_period: string
          separation_reason: string | null
          submission_status: string
          submitted_at: string | null
          transportation_barrier: boolean | null
          transportation_type: string | null
          updated_at: string
          user_id: string
          volunteer_hours: number | null
        }
        Insert: {
          above_minimum_wage?: boolean | null
          avg_hours_per_week?: number | null
          avg_wage_per_hour?: number | null
          benefits_at_time?: string[] | null
          benefits_from_employer?: boolean | null
          community_activities?: string[] | null
          community_participation?: string | null
          created_at?: string
          day_service_hours_per_week?: number | null
          day_service_provider?: string | null
          day_service_type?: string | null
          employer_name?: string | null
          id?: string
          individual_id: string
          integrated_setting?: boolean | null
          is_employed?: boolean | null
          isp_aligned?: boolean | null
          isp_employment_goal?: string | null
          job_coach_support?: boolean | null
          job_end_date?: string | null
          job_start_date?: string | null
          job_type?: string | null
          living_arrangement_at_time?: string | null
          notes?: string | null
          ppce_status?: string
          report_date?: string
          reporting_period: string
          separation_reason?: string | null
          submission_status?: string
          submitted_at?: string | null
          transportation_barrier?: boolean | null
          transportation_type?: string | null
          updated_at?: string
          user_id: string
          volunteer_hours?: number | null
        }
        Update: {
          above_minimum_wage?: boolean | null
          avg_hours_per_week?: number | null
          avg_wage_per_hour?: number | null
          benefits_at_time?: string[] | null
          benefits_from_employer?: boolean | null
          community_activities?: string[] | null
          community_participation?: string | null
          created_at?: string
          day_service_hours_per_week?: number | null
          day_service_provider?: string | null
          day_service_type?: string | null
          employer_name?: string | null
          id?: string
          individual_id?: string
          integrated_setting?: boolean | null
          is_employed?: boolean | null
          isp_aligned?: boolean | null
          isp_employment_goal?: string | null
          job_coach_support?: boolean | null
          job_end_date?: string | null
          job_start_date?: string | null
          job_type?: string | null
          living_arrangement_at_time?: string | null
          notes?: string | null
          ppce_status?: string
          report_date?: string
          reporting_period?: string
          separation_reason?: string | null
          submission_status?: string
          submitted_at?: string | null
          transportation_barrier?: boolean | null
          transportation_type?: string | null
          updated_at?: string
          user_id?: string
          volunteer_hours?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "ots_reports_individual_id_fkey"
            columns: ["individual_id"]
            isOneToOne: false
            referencedRelation: "ots_individuals"
            referencedColumns: ["id"]
          },
        ]
      }
      outreach_activities: {
        Row: {
          action: string
          channel: string
          created_at: string
          details: Json | null
          enrollment_id: string | null
          id: string
          lead_id: string
          status: string
          user_id: string
        }
        Insert: {
          action: string
          channel: string
          created_at?: string
          details?: Json | null
          enrollment_id?: string | null
          id?: string
          lead_id: string
          status?: string
          user_id: string
        }
        Update: {
          action?: string
          channel?: string
          created_at?: string
          details?: Json | null
          enrollment_id?: string | null
          id?: string
          lead_id?: string
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "outreach_activities_enrollment_id_fkey"
            columns: ["enrollment_id"]
            isOneToOne: false
            referencedRelation: "outreach_enrollments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "outreach_activities_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "outreach_leads"
            referencedColumns: ["id"]
          },
        ]
      }
      outreach_enrollments: {
        Row: {
          completed_at: string | null
          created_at: string
          current_step: number
          enrolled_at: string
          id: string
          last_step_at: string | null
          lead_id: string
          next_step_at: string | null
          sequence_id: string
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          completed_at?: string | null
          created_at?: string
          current_step?: number
          enrolled_at?: string
          id?: string
          last_step_at?: string | null
          lead_id: string
          next_step_at?: string | null
          sequence_id: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          current_step?: number
          enrolled_at?: string
          id?: string
          last_step_at?: string | null
          lead_id?: string
          next_step_at?: string | null
          sequence_id?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "outreach_enrollments_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "outreach_leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "outreach_enrollments_sequence_id_fkey"
            columns: ["sequence_id"]
            isOneToOne: false
            referencedRelation: "outreach_sequences"
            referencedColumns: ["id"]
          },
        ]
      }
      outreach_leads: {
        Row: {
          calls_answered: number | null
          company: string | null
          created_at: string
          custom_data: Json | null
          email: string | null
          email_clicks: number | null
          email_opens: number | null
          engagement_score: number | null
          first_name: string | null
          id: string
          last_engaged_at: string | null
          last_name: string | null
          phone: string | null
          score: number | null
          score_label: string | null
          sms_replies: number | null
          source: string
          status: string
          suitability_score: number | null
          tags: string[] | null
          updated_at: string
          user_id: string
        }
        Insert: {
          calls_answered?: number | null
          company?: string | null
          created_at?: string
          custom_data?: Json | null
          email?: string | null
          email_clicks?: number | null
          email_opens?: number | null
          engagement_score?: number | null
          first_name?: string | null
          id?: string
          last_engaged_at?: string | null
          last_name?: string | null
          phone?: string | null
          score?: number | null
          score_label?: string | null
          sms_replies?: number | null
          source?: string
          status?: string
          suitability_score?: number | null
          tags?: string[] | null
          updated_at?: string
          user_id: string
        }
        Update: {
          calls_answered?: number | null
          company?: string | null
          created_at?: string
          custom_data?: Json | null
          email?: string | null
          email_clicks?: number | null
          email_opens?: number | null
          engagement_score?: number | null
          first_name?: string | null
          id?: string
          last_engaged_at?: string | null
          last_name?: string | null
          phone?: string | null
          score?: number | null
          score_label?: string | null
          sms_replies?: number | null
          source?: string
          status?: string
          suitability_score?: number | null
          tags?: string[] | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      outreach_sequences: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_active: boolean | null
          name: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      outreach_steps: {
        Row: {
          body: string | null
          channel: string
          created_at: string
          delay_days: number
          id: string
          sequence_id: string
          step_order: number
          subject: string | null
          template_data: Json | null
        }
        Insert: {
          body?: string | null
          channel?: string
          created_at?: string
          delay_days?: number
          id?: string
          sequence_id: string
          step_order?: number
          subject?: string | null
          template_data?: Json | null
        }
        Update: {
          body?: string | null
          channel?: string
          created_at?: string
          delay_days?: number
          id?: string
          sequence_id?: string
          step_order?: number
          subject?: string | null
          template_data?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "outreach_steps_sequence_id_fkey"
            columns: ["sequence_id"]
            isOneToOne: false
            referencedRelation: "outreach_sequences"
            referencedColumns: ["id"]
          },
        ]
      }
      page_share_sessions: {
        Row: {
          created_at: string
          current_path: string
          id: string
          is_active: boolean
          presenter_user_id: string
          share_code: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          current_path?: string
          id?: string
          is_active?: boolean
          presenter_user_id: string
          share_code: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          current_path?: string
          id?: string
          is_active?: boolean
          presenter_user_id?: string
          share_code?: string
          updated_at?: string
        }
        Relationships: []
      }
      pause_prep_config: {
        Row: {
          banner_enabled: boolean
          banner_message: string | null
          id: number
          pause_lift_date: string
          updated_at: string
        }
        Insert: {
          banner_enabled?: boolean
          banner_message?: string | null
          id?: number
          pause_lift_date?: string
          updated_at?: string
        }
        Update: {
          banner_enabled?: boolean
          banner_message?: string | null
          id?: number
          pause_lift_date?: string
          updated_at?: string
        }
        Relationships: []
      }
      pause_webinar_registrations: {
        Row: {
          admin_notes: string | null
          appointment_at: string | null
          appointment_notes: string | null
          appointment_status: string | null
          appointment_topic: string | null
          attendance_reason: string | null
          attended: boolean | null
          biggest_concern: string | null
          county: string | null
          created_at: string
          current_status: string
          currently_certified: boolean | null
          email: string
          first_name: string
          follow_up_status: string | null
          id: string
          last_name: string
          lead_stage: string
          phone: string | null
          planned_to_apply: boolean | null
          provider_type: string
          updated_at: string
          user_id: string | null
          wants_readiness_call: boolean | null
        }
        Insert: {
          admin_notes?: string | null
          appointment_at?: string | null
          appointment_notes?: string | null
          appointment_status?: string | null
          appointment_topic?: string | null
          attendance_reason?: string | null
          attended?: boolean | null
          biggest_concern?: string | null
          county?: string | null
          created_at?: string
          current_status: string
          currently_certified?: boolean | null
          email: string
          first_name: string
          follow_up_status?: string | null
          id?: string
          last_name: string
          lead_stage?: string
          phone?: string | null
          planned_to_apply?: boolean | null
          provider_type: string
          updated_at?: string
          user_id?: string | null
          wants_readiness_call?: boolean | null
        }
        Update: {
          admin_notes?: string | null
          appointment_at?: string | null
          appointment_notes?: string | null
          appointment_status?: string | null
          appointment_topic?: string | null
          attendance_reason?: string | null
          attended?: boolean | null
          biggest_concern?: string | null
          county?: string | null
          created_at?: string
          current_status?: string
          currently_certified?: boolean | null
          email?: string
          first_name?: string
          follow_up_status?: string | null
          id?: string
          last_name?: string
          lead_stage?: string
          phone?: string | null
          planned_to_apply?: boolean | null
          provider_type?: string
          updated_at?: string
          user_id?: string | null
          wants_readiness_call?: boolean | null
        }
        Relationships: []
      }
      payroll_connections: {
        Row: {
          access_token: string | null
          company_id: string | null
          company_name: string | null
          connected_at: string | null
          created_at: string
          id: string
          last_sync_at: string | null
          provider: string
          refresh_token: string | null
          settings: Json | null
          sync_enabled: boolean | null
          token_expires_at: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          access_token?: string | null
          company_id?: string | null
          company_name?: string | null
          connected_at?: string | null
          created_at?: string
          id?: string
          last_sync_at?: string | null
          provider: string
          refresh_token?: string | null
          settings?: Json | null
          sync_enabled?: boolean | null
          token_expires_at?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          access_token?: string | null
          company_id?: string | null
          company_name?: string | null
          connected_at?: string | null
          created_at?: string
          id?: string
          last_sync_at?: string | null
          provider?: string
          refresh_token?: string | null
          settings?: Json | null
          sync_enabled?: boolean | null
          token_expires_at?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      payroll_corrections: {
        Row: {
          applied_at: string | null
          client_name: string | null
          corrected_hours: number | null
          correction_type: string
          created_at: string
          employee_name: string
          id: string
          notes: string | null
          original_entry_id: string | null
          original_hours: number
          provider: string
          provider_response: Json | null
          reason: string
          service_code: string | null
          service_date: string
          status: string
          submitted_at: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          applied_at?: string | null
          client_name?: string | null
          corrected_hours?: number | null
          correction_type?: string
          created_at?: string
          employee_name: string
          id?: string
          notes?: string | null
          original_entry_id?: string | null
          original_hours: number
          provider: string
          provider_response?: Json | null
          reason: string
          service_code?: string | null
          service_date: string
          status?: string
          submitted_at?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          applied_at?: string | null
          client_name?: string | null
          corrected_hours?: number | null
          correction_type?: string
          created_at?: string
          employee_name?: string
          id?: string
          notes?: string | null
          original_entry_id?: string | null
          original_hours?: number
          provider?: string
          provider_response?: Json | null
          reason?: string
          service_code?: string | null
          service_date?: string
          status?: string
          submitted_at?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      payroll_run_items: {
        Row: {
          created_at: string
          deductions: Json
          employee_user_id: string
          gross: number
          hourly_rate: number
          id: string
          net: number
          overtime_hours: number
          pay_stub_id: string | null
          regular_hours: number
          run_id: string
          total_hours: number
          user_id: string
        }
        Insert: {
          created_at?: string
          deductions?: Json
          employee_user_id: string
          gross?: number
          hourly_rate?: number
          id?: string
          net?: number
          overtime_hours?: number
          pay_stub_id?: string | null
          regular_hours?: number
          run_id: string
          total_hours?: number
          user_id: string
        }
        Update: {
          created_at?: string
          deductions?: Json
          employee_user_id?: string
          gross?: number
          hourly_rate?: number
          id?: string
          net?: number
          overtime_hours?: number
          pay_stub_id?: string | null
          regular_hours?: number
          run_id?: string
          total_hours?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "payroll_run_items_pay_stub_id_fkey"
            columns: ["pay_stub_id"]
            isOneToOne: false
            referencedRelation: "employee_pay_stubs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payroll_run_items_run_id_fkey"
            columns: ["run_id"]
            isOneToOne: false
            referencedRelation: "payroll_runs"
            referencedColumns: ["id"]
          },
        ]
      }
      payroll_runs: {
        Row: {
          created_at: string
          employee_count: number
          id: string
          notes: string | null
          period_end: string
          period_start: string
          processed_at: string | null
          status: string
          total_gross: number
          total_net: number
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          employee_count?: number
          id?: string
          notes?: string | null
          period_end: string
          period_start: string
          processed_at?: string | null
          status?: string
          total_gross?: number
          total_net?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          employee_count?: number
          id?: string
          notes?: string | null
          period_end?: string
          period_start?: string
          processed_at?: string | null
          status?: string
          total_gross?: number
          total_net?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      peer_benchmarks: {
        Row: {
          comparison_period: string | null
          computed_at: string | null
          created_at: string | null
          id: string
          metric_name: string
          peer_avg: number
          peer_median: number | null
          percentile_rank: number | null
          sample_size: number | null
          user_id: string
          user_value: number
        }
        Insert: {
          comparison_period?: string | null
          computed_at?: string | null
          created_at?: string | null
          id?: string
          metric_name: string
          peer_avg: number
          peer_median?: number | null
          percentile_rank?: number | null
          sample_size?: number | null
          user_id: string
          user_value: number
        }
        Update: {
          comparison_period?: string | null
          computed_at?: string | null
          created_at?: string | null
          id?: string
          metric_name?: string
          peer_avg?: number
          peer_median?: number | null
          percentile_rank?: number | null
          sample_size?: number | null
          user_id?: string
          user_value?: number
        }
        Relationships: []
      }
      poc_plans: {
        Row: {
          agency_name: string
          audit_date: string | null
          contact_email: string
          created_at: string
          date_signed: string | null
          findings: Json
          id: string
          owner_name: string
          provider_signature: string | null
          scope_summary: string
          signer_title: string
          status: string
          surveyor_agency: string
          surveyor_name: string
          updated_at: string
          user_id: string
        }
        Insert: {
          agency_name?: string
          audit_date?: string | null
          contact_email?: string
          created_at?: string
          date_signed?: string | null
          findings?: Json
          id?: string
          owner_name?: string
          provider_signature?: string | null
          scope_summary?: string
          signer_title?: string
          status?: string
          surveyor_agency?: string
          surveyor_name?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          agency_name?: string
          audit_date?: string | null
          contact_email?: string
          created_at?: string
          date_signed?: string | null
          findings?: Json
          id?: string
          owner_name?: string
          provider_signature?: string | null
          scope_summary?: string
          signer_title?: string
          status?: string
          surveyor_agency?: string
          surveyor_name?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      poc_templates: {
        Row: {
          citation_description: string | null
          citation_type: string
          corrective_action: string | null
          created_at: string
          id: string
          responsible_party: string | null
          root_cause: string | null
          status: string
          target_date: string | null
          title: string
          updated_at: string
          user_id: string
          verification_method: string | null
        }
        Insert: {
          citation_description?: string | null
          citation_type: string
          corrective_action?: string | null
          created_at?: string
          id?: string
          responsible_party?: string | null
          root_cause?: string | null
          status?: string
          target_date?: string | null
          title: string
          updated_at?: string
          user_id: string
          verification_method?: string | null
        }
        Update: {
          citation_description?: string | null
          citation_type?: string
          corrective_action?: string | null
          created_at?: string
          id?: string
          responsible_party?: string | null
          root_cause?: string | null
          status?: string
          target_date?: string | null
          title?: string
          updated_at?: string
          user_id?: string
          verification_method?: string | null
        }
        Relationships: []
      }
      prepaid_access: {
        Row: {
          amount_paid: number
          auto_convert_price_id: string | null
          auto_converted_at: string | null
          created_at: string
          currency: string
          email: string
          expires_at: string
          id: string
          starts_at: string
          status: string
          stripe_customer_id: string | null
          stripe_session_id: string
          tier: string
          updated_at: string
          user_id: string
        }
        Insert: {
          amount_paid: number
          auto_convert_price_id?: string | null
          auto_converted_at?: string | null
          created_at?: string
          currency?: string
          email: string
          expires_at: string
          id?: string
          starts_at?: string
          status?: string
          stripe_customer_id?: string | null
          stripe_session_id: string
          tier: string
          updated_at?: string
          user_id: string
        }
        Update: {
          amount_paid?: number
          auto_convert_price_id?: string | null
          auto_converted_at?: string | null
          created_at?: string
          currency?: string
          email?: string
          expires_at?: string
          id?: string
          starts_at?: string
          status?: string
          stripe_customer_id?: string | null
          stripe_session_id?: string
          tier?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      project_tasks: {
        Row: {
          assigned_to: string | null
          created_at: string
          description: string | null
          due_date: string | null
          id: string
          percent_complete: number
          project_id: string
          sort_order: number
          status: string
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          assigned_to?: string | null
          created_at?: string
          description?: string | null
          due_date?: string | null
          id?: string
          percent_complete?: number
          project_id: string
          sort_order?: number
          status?: string
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          assigned_to?: string | null
          created_at?: string
          description?: string | null
          due_date?: string | null
          id?: string
          percent_complete?: number
          project_id?: string
          sort_order?: number
          status?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_tasks_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      projects: {
        Row: {
          client_name: string | null
          created_at: string
          description: string | null
          id: string
          name: string
          percent_complete: number
          priority: string
          start_date: string | null
          status: string
          target_end_date: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          client_name?: string | null
          created_at?: string
          description?: string | null
          id?: string
          name: string
          percent_complete?: number
          priority?: string
          start_date?: string | null
          status?: string
          target_end_date?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          client_name?: string | null
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          percent_complete?: number
          priority?: string
          start_date?: string | null
          status?: string
          target_end_date?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      provider_capacity_listings: {
        Row: {
          availability_end: string | null
          availability_start: string | null
          capacity_available: number
          contact_email: string | null
          contact_phone: string | null
          county: string | null
          created_at: string
          description: string | null
          id: string
          provider_type: string
          region: string | null
          requirements: string | null
          service_type: string
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          availability_end?: string | null
          availability_start?: string | null
          capacity_available?: number
          contact_email?: string | null
          contact_phone?: string | null
          county?: string | null
          created_at?: string
          description?: string | null
          id?: string
          provider_type: string
          region?: string | null
          requirements?: string | null
          service_type: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          availability_end?: string | null
          availability_start?: string | null
          capacity_available?: number
          contact_email?: string | null
          contact_phone?: string | null
          county?: string | null
          created_at?: string
          description?: string | null
          id?: string
          provider_type?: string
          region?: string | null
          requirements?: string | null
          service_type?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      provider_health_scores: {
        Row: {
          billing_score: number | null
          compliance_score: number | null
          created_at: string | null
          documentation_score: number | null
          id: string
          overall_score: number
          percentile_rank: number | null
          recommendations: Json | null
          score_date: string
          staff_retention_score: number | null
          training_score: number | null
          trend: string | null
          user_id: string
        }
        Insert: {
          billing_score?: number | null
          compliance_score?: number | null
          created_at?: string | null
          documentation_score?: number | null
          id?: string
          overall_score: number
          percentile_rank?: number | null
          recommendations?: Json | null
          score_date?: string
          staff_retention_score?: number | null
          training_score?: number | null
          trend?: string | null
          user_id: string
        }
        Update: {
          billing_score?: number | null
          compliance_score?: number | null
          created_at?: string | null
          documentation_score?: number | null
          id?: string
          overall_score?: number
          percentile_rank?: number | null
          recommendations?: Json | null
          score_date?: string
          staff_retention_score?: number | null
          training_score?: number | null
          trend?: string | null
          user_id?: string
        }
        Relationships: []
      }
      rate_limits: {
        Row: {
          created_at: string | null
          endpoint: string
          id: string
          identifier: string
          request_count: number | null
          window_start: string | null
        }
        Insert: {
          created_at?: string | null
          endpoint: string
          id?: string
          identifier: string
          request_count?: number | null
          window_start?: string | null
        }
        Update: {
          created_at?: string | null
          endpoint?: string
          id?: string
          identifier?: string
          request_count?: number | null
          window_start?: string | null
        }
        Relationships: []
      }
      readiness_checklist_items: {
        Row: {
          category: string
          completed: boolean
          completed_at: string | null
          created_at: string
          id: string
          item_key: string
          notes: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          category: string
          completed?: boolean
          completed_at?: string | null
          created_at?: string
          id?: string
          item_key: string
          notes?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          category?: string
          completed?: boolean
          completed_at?: string | null
          created_at?: string
          id?: string
          item_key?: string
          notes?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      readiness_scores: {
        Row: {
          billing_pct: number | null
          business_pct: number | null
          compliance_pct: number | null
          computed_at: string
          created_at: string
          documentation_pct: number | null
          growth_pct: number | null
          id: string
          level: string | null
          overall_pct: number | null
          training_pct: number | null
          updated_at: string
          user_id: string
        }
        Insert: {
          billing_pct?: number | null
          business_pct?: number | null
          compliance_pct?: number | null
          computed_at?: string
          created_at?: string
          documentation_pct?: number | null
          growth_pct?: number | null
          id?: string
          level?: string | null
          overall_pct?: number | null
          training_pct?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          billing_pct?: number | null
          business_pct?: number | null
          compliance_pct?: number | null
          computed_at?: string
          created_at?: string
          documentation_pct?: number | null
          growth_pct?: number | null
          id?: string
          level?: string | null
          overall_pct?: number | null
          training_pct?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      referral_pipeline: {
        Row: {
          assessment_date: string | null
          client_name: string
          contacted_date: string | null
          created_at: string
          declined_reason: string | null
          enrolled_date: string | null
          estimated_monthly_revenue: number | null
          id: string
          notes: string | null
          referred_date: string
          service_type: string | null
          source_id: string | null
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          assessment_date?: string | null
          client_name: string
          contacted_date?: string | null
          created_at?: string
          declined_reason?: string | null
          enrolled_date?: string | null
          estimated_monthly_revenue?: number | null
          id?: string
          notes?: string | null
          referred_date?: string
          service_type?: string | null
          source_id?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          assessment_date?: string | null
          client_name?: string
          contacted_date?: string | null
          created_at?: string
          declined_reason?: string | null
          enrolled_date?: string | null
          estimated_monthly_revenue?: number | null
          id?: string
          notes?: string | null
          referred_date?: string
          service_type?: string | null
          source_id?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "referral_pipeline_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "referral_sources"
            referencedColumns: ["id"]
          },
        ]
      }
      referral_requests: {
        Row: {
          capacity_needed: number
          contact_email: string | null
          contact_name: string | null
          contact_phone: string | null
          county: string
          county_board_name: string
          created_at: string
          id: string
          message: string | null
          provider_type: string
          responded_at: string | null
          response_notes: string | null
          service_types: string[]
          status: string
          updated_at: string
          urgency: string | null
          user_id: string
        }
        Insert: {
          capacity_needed?: number
          contact_email?: string | null
          contact_name?: string | null
          contact_phone?: string | null
          county: string
          county_board_name: string
          created_at?: string
          id?: string
          message?: string | null
          provider_type: string
          responded_at?: string | null
          response_notes?: string | null
          service_types?: string[]
          status?: string
          updated_at?: string
          urgency?: string | null
          user_id: string
        }
        Update: {
          capacity_needed?: number
          contact_email?: string | null
          contact_name?: string | null
          contact_phone?: string | null
          county?: string
          county_board_name?: string
          created_at?: string
          id?: string
          message?: string | null
          provider_type?: string
          responded_at?: string | null
          response_notes?: string | null
          service_types?: string[]
          status?: string
          updated_at?: string
          urgency?: string | null
          user_id?: string
        }
        Relationships: []
      }
      referral_sources: {
        Row: {
          contact_email: string | null
          contact_name: string | null
          contact_phone: string | null
          conversion_rate: number | null
          created_at: string
          id: string
          is_active: boolean | null
          notes: string | null
          source_name: string
          source_type: string
          total_conversions: number | null
          total_referrals: number | null
          updated_at: string
          user_id: string
        }
        Insert: {
          contact_email?: string | null
          contact_name?: string | null
          contact_phone?: string | null
          conversion_rate?: number | null
          created_at?: string
          id?: string
          is_active?: boolean | null
          notes?: string | null
          source_name: string
          source_type?: string
          total_conversions?: number | null
          total_referrals?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          contact_email?: string | null
          contact_name?: string | null
          contact_phone?: string | null
          conversion_rate?: number | null
          created_at?: string
          id?: string
          is_active?: boolean | null
          notes?: string | null
          source_name?: string
          source_type?: string
          total_conversions?: number | null
          total_referrals?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      referral_tracking: {
        Row: {
          affiliate_id: string
          created_at: string
          id: string
          referral_code: string
          referred_email: string | null
          referred_user_id: string | null
          signed_up_at: string | null
          status: string | null
          subscribed_at: string | null
          subscription_product_id: string | null
          updated_at: string
        }
        Insert: {
          affiliate_id: string
          created_at?: string
          id?: string
          referral_code: string
          referred_email?: string | null
          referred_user_id?: string | null
          signed_up_at?: string | null
          status?: string | null
          subscribed_at?: string | null
          subscription_product_id?: string | null
          updated_at?: string
        }
        Update: {
          affiliate_id?: string
          created_at?: string
          id?: string
          referral_code?: string
          referred_email?: string | null
          referred_user_id?: string | null
          signed_up_at?: string | null
          status?: string | null
          subscribed_at?: string | null
          subscription_product_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "referral_tracking_affiliate_id_fkey"
            columns: ["affiliate_id"]
            isOneToOne: false
            referencedRelation: "affiliate_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      review_settings: {
        Row: {
          created_at: string
          id: string
          next_review_date: string | null
          notes: string | null
          review_type: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          next_review_date?: string | null
          notes?: string | null
          review_type?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          next_review_date?: string | null
          notes?: string | null
          review_type?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      reward_redemptions: {
        Row: {
          created_at: string
          id: string
          points_spent: number
          redeemed_at: string
          reward_id: string
          reward_name: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          points_spent: number
          redeemed_at?: string
          reward_id: string
          reward_name: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          points_spent?: number
          redeemed_at?: string
          reward_id?: string
          reward_name?: string
          user_id?: string
        }
        Relationships: []
      }
      roi_calculations: {
        Row: {
          audit_prep_savings: number | null
          calculated_at: string | null
          calculation_inputs: Json | null
          compliance_savings: number | null
          created_at: string | null
          denial_reduction_savings: number | null
          id: string
          roi_multiple: number | null
          time_saved_hours: number | null
          total_roi: number | null
          training_cost_savings: number | null
          user_id: string
        }
        Insert: {
          audit_prep_savings?: number | null
          calculated_at?: string | null
          calculation_inputs?: Json | null
          compliance_savings?: number | null
          created_at?: string | null
          denial_reduction_savings?: number | null
          id?: string
          roi_multiple?: number | null
          time_saved_hours?: number | null
          total_roi?: number | null
          training_cost_savings?: number | null
          user_id: string
        }
        Update: {
          audit_prep_savings?: number | null
          calculated_at?: string | null
          calculation_inputs?: Json | null
          compliance_savings?: number | null
          created_at?: string | null
          denial_reduction_savings?: number | null
          id?: string
          roi_multiple?: number | null
          time_saved_hours?: number | null
          total_roi?: number | null
          training_cost_savings?: number | null
          user_id?: string
        }
        Relationships: []
      }
      role_audit_log: {
        Row: {
          action: string
          actor_user_id: string | null
          created_at: string
          id: string
          new_data: Json | null
          old_data: Json | null
          role: Database["public"]["Enums"]["app_role"]
          target_user_id: string
        }
        Insert: {
          action: string
          actor_user_id?: string | null
          created_at?: string
          id?: string
          new_data?: Json | null
          old_data?: Json | null
          role: Database["public"]["Enums"]["app_role"]
          target_user_id: string
        }
        Update: {
          action?: string
          actor_user_id?: string | null
          created_at?: string
          id?: string
          new_data?: Json | null
          old_data?: Json | null
          role?: Database["public"]["Enums"]["app_role"]
          target_user_id?: string
        }
        Relationships: []
      }
      role_page_config: {
        Row: {
          config_key: string
          config_value: string
          id: string
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          config_key: string
          config_value: string
          id?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          config_key?: string
          config_value?: string
          id?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      role_selections: {
        Row: {
          created_at: string
          device_type: string | null
          email: string | null
          id: string
          page_url: string | null
          referrer: string | null
          role: string
          utm_campaign: string | null
          utm_content: string | null
          utm_medium: string | null
          utm_source: string | null
          utm_term: string | null
          webhook_sent: boolean | null
        }
        Insert: {
          created_at?: string
          device_type?: string | null
          email?: string | null
          id?: string
          page_url?: string | null
          referrer?: string | null
          role: string
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          utm_term?: string | null
          webhook_sent?: boolean | null
        }
        Update: {
          created_at?: string
          device_type?: string | null
          email?: string | null
          id?: string
          page_url?: string | null
          referrer?: string | null
          role?: string
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          utm_term?: string | null
          webhook_sent?: boolean | null
        }
        Relationships: []
      }
      salary_market_data: {
        Row: {
          annual_high: number | null
          annual_low: number | null
          annual_median: number | null
          certifications: string[] | null
          confidence_score: number | null
          county: string | null
          created_at: string
          data_date: string | null
          education_requirement: string | null
          experience_level: string | null
          hourly_high: number | null
          hourly_low: number | null
          hourly_median: number | null
          id: string
          provider_type: string
          region: string
          role_title: string
          scanned_at: string | null
          skills: string[] | null
          source: string
          source_details: string | null
          submitted_by: string | null
          updated_at: string
        }
        Insert: {
          annual_high?: number | null
          annual_low?: number | null
          annual_median?: number | null
          certifications?: string[] | null
          confidence_score?: number | null
          county?: string | null
          created_at?: string
          data_date?: string | null
          education_requirement?: string | null
          experience_level?: string | null
          hourly_high?: number | null
          hourly_low?: number | null
          hourly_median?: number | null
          id?: string
          provider_type: string
          region?: string
          role_title: string
          scanned_at?: string | null
          skills?: string[] | null
          source?: string
          source_details?: string | null
          submitted_by?: string | null
          updated_at?: string
        }
        Update: {
          annual_high?: number | null
          annual_low?: number | null
          annual_median?: number | null
          certifications?: string[] | null
          confidence_score?: number | null
          county?: string | null
          created_at?: string
          data_date?: string | null
          education_requirement?: string | null
          experience_level?: string | null
          hourly_high?: number | null
          hourly_low?: number | null
          hourly_median?: number | null
          id?: string
          provider_type?: string
          region?: string
          role_title?: string
          scanned_at?: string | null
          skills?: string[] | null
          source?: string
          source_details?: string | null
          submitted_by?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      scanned_contacts: {
        Row: {
          company: string | null
          created_at: string
          email: string | null
          full_name: string
          id: string
          linkedin_url: string | null
          notes: string | null
          phone: string | null
          scanned_at: string
          source_type: string
          source_user_id: string | null
          title: string | null
          twitter_handle: string | null
          updated_at: string
          user_id: string
          website: string | null
        }
        Insert: {
          company?: string | null
          created_at?: string
          email?: string | null
          full_name: string
          id?: string
          linkedin_url?: string | null
          notes?: string | null
          phone?: string | null
          scanned_at?: string
          source_type?: string
          source_user_id?: string | null
          title?: string | null
          twitter_handle?: string | null
          updated_at?: string
          user_id: string
          website?: string | null
        }
        Update: {
          company?: string | null
          created_at?: string
          email?: string | null
          full_name?: string
          id?: string
          linkedin_url?: string | null
          notes?: string | null
          phone?: string | null
          scanned_at?: string
          source_type?: string
          source_user_id?: string | null
          title?: string | null
          twitter_handle?: string | null
          updated_at?: string
          user_id?: string
          website?: string | null
        }
        Relationships: []
      }
      scenario_completions: {
        Row: {
          category_id: string
          completed_at: string
          created_at: string
          id: string
          is_correct: boolean
          module_type: string
          points_earned: number
          scenario_id: string
          selected_answer: string | null
          user_id: string
        }
        Insert: {
          category_id: string
          completed_at?: string
          created_at?: string
          id?: string
          is_correct?: boolean
          module_type: string
          points_earned?: number
          scenario_id: string
          selected_answer?: string | null
          user_id: string
        }
        Update: {
          category_id?: string
          completed_at?: string
          created_at?: string
          id?: string
          is_correct?: boolean
          module_type?: string
          points_earned?: number
          scenario_id?: string
          selected_answer?: string | null
          user_id?: string
        }
        Relationships: []
      }
      schedule_shift_templates: {
        Row: {
          created_at: string
          days_of_week: number[]
          end_time: string
          id: string
          location: string | null
          name: string
          role: string
          seed_key: string | null
          start_time: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          days_of_week?: number[]
          end_time: string
          id?: string
          location?: string | null
          name: string
          role?: string
          seed_key?: string | null
          start_time: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          days_of_week?: number[]
          end_time?: string
          id?: string
          location?: string | null
          name?: string
          role?: string
          seed_key?: string | null
          start_time?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      schedule_shifts: {
        Row: {
          client_name: string | null
          created_at: string
          end_time: string
          id: string
          location: string | null
          match_score: number | null
          notes: string | null
          role: string
          shift_date: string
          staff_id: string | null
          staff_name: string
          start_time: string
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          client_name?: string | null
          created_at?: string
          end_time: string
          id?: string
          location?: string | null
          match_score?: number | null
          notes?: string | null
          role?: string
          shift_date: string
          staff_id?: string | null
          staff_name?: string
          start_time: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          client_name?: string | null
          created_at?: string
          end_time?: string
          id?: string
          location?: string | null
          match_score?: number | null
          notes?: string | null
          role?: string
          shift_date?: string
          staff_id?: string | null
          staff_name?: string
          start_time?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      schedule_staff: {
        Row: {
          active: boolean
          availability: number[]
          certifications: string[]
          created_at: string
          email: string | null
          id: string
          max_hours_per_week: number
          name: string
          phone: string | null
          preferred_locations: string[]
          rating: number | null
          role: string
          updated_at: string
          user_id: string
        }
        Insert: {
          active?: boolean
          availability?: number[]
          certifications?: string[]
          created_at?: string
          email?: string | null
          id?: string
          max_hours_per_week?: number
          name: string
          phone?: string | null
          preferred_locations?: string[]
          rating?: number | null
          role?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          active?: boolean
          availability?: number[]
          certifications?: string[]
          created_at?: string
          email?: string | null
          id?: string
          max_hours_per_week?: number
          name?: string
          phone?: string | null
          preferred_locations?: string[]
          rating?: number | null
          role?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      scheduled_campaigns: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          name: string
          scheduled_for: string
          segment_filter: string[] | null
          sent_count: number | null
          status: string
          subject: string
          subject_variant: string | null
          template_html: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          name: string
          scheduled_for: string
          segment_filter?: string[] | null
          sent_count?: number | null
          status?: string
          subject: string
          subject_variant?: string | null
          template_html: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          name?: string
          scheduled_for?: string
          segment_filter?: string[] | null
          sent_count?: number | null
          status?: string
          subject?: string
          subject_variant?: string | null
          template_html?: string
          updated_at?: string
        }
        Relationships: []
      }
      seo_keyword_rankings: {
        Row: {
          checked_at: string
          id: string
          keyword_id: string
          position: number | null
          raw: Json | null
          serp_features: string[] | null
          source: string
          url: string | null
        }
        Insert: {
          checked_at?: string
          id?: string
          keyword_id: string
          position?: number | null
          raw?: Json | null
          serp_features?: string[] | null
          source?: string
          url?: string | null
        }
        Update: {
          checked_at?: string
          id?: string
          keyword_id?: string
          position?: number | null
          raw?: Json | null
          serp_features?: string[] | null
          source?: string
          url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "seo_keyword_rankings_keyword_id_fkey"
            columns: ["keyword_id"]
            isOneToOne: false
            referencedRelation: "seo_keywords"
            referencedColumns: ["id"]
          },
        ]
      }
      seo_keywords: {
        Row: {
          competition: number | null
          cpc: number | null
          created_at: string
          created_by: string | null
          database: string
          difficulty: number | null
          id: string
          intent: string | null
          keyword: string
          last_enriched_at: string | null
          notes: string | null
          status: string
          target_url: string | null
          updated_at: string
          volume: number | null
        }
        Insert: {
          competition?: number | null
          cpc?: number | null
          created_at?: string
          created_by?: string | null
          database?: string
          difficulty?: number | null
          id?: string
          intent?: string | null
          keyword: string
          last_enriched_at?: string | null
          notes?: string | null
          status?: string
          target_url?: string | null
          updated_at?: string
          volume?: number | null
        }
        Update: {
          competition?: number | null
          cpc?: number | null
          created_at?: string
          created_by?: string | null
          database?: string
          difficulty?: number | null
          id?: string
          intent?: string | null
          keyword?: string
          last_enriched_at?: string | null
          notes?: string | null
          status?: string
          target_url?: string | null
          updated_at?: string
          volume?: number | null
        }
        Relationships: []
      }
      service_interest_leads: {
        Row: {
          capacity_listing_id: string | null
          contact_email: string | null
          contact_name: string
          contact_phone: string | null
          county: string | null
          created_at: string
          followed_up_at: string | null
          id: string
          message: string | null
          notes: string | null
          provider_user_id: string
          relationship_to_individual: string | null
          service_type_needed: string | null
          status: string
          updated_at: string
          urgency: string | null
          user_id: string | null
        }
        Insert: {
          capacity_listing_id?: string | null
          contact_email?: string | null
          contact_name: string
          contact_phone?: string | null
          county?: string | null
          created_at?: string
          followed_up_at?: string | null
          id?: string
          message?: string | null
          notes?: string | null
          provider_user_id: string
          relationship_to_individual?: string | null
          service_type_needed?: string | null
          status?: string
          updated_at?: string
          urgency?: string | null
          user_id?: string | null
        }
        Update: {
          capacity_listing_id?: string | null
          contact_email?: string | null
          contact_name?: string
          contact_phone?: string | null
          county?: string | null
          created_at?: string
          followed_up_at?: string | null
          id?: string
          message?: string | null
          notes?: string | null
          provider_user_id?: string
          relationship_to_individual?: string | null
          service_type_needed?: string | null
          status?: string
          updated_at?: string
          urgency?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "service_interest_leads_capacity_listing_id_fkey"
            columns: ["capacity_listing_id"]
            isOneToOne: false
            referencedRelation: "provider_capacity_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      sg_content_cards: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          card_type: Database["public"]["Enums"]["content_card_type"]
          content: string
          created_at: string
          id: string
          scripture_ref: string | null
          source_citation: string | null
          status: Database["public"]["Enums"]["content_card_status"]
          tags: string[] | null
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          card_type: Database["public"]["Enums"]["content_card_type"]
          content: string
          created_at?: string
          id?: string
          scripture_ref?: string | null
          source_citation?: string | null
          status?: Database["public"]["Enums"]["content_card_status"]
          tags?: string[] | null
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          card_type?: Database["public"]["Enums"]["content_card_type"]
          content?: string
          created_at?: string
          id?: string
          scripture_ref?: string | null
          source_citation?: string | null
          status?: Database["public"]["Enums"]["content_card_status"]
          tags?: string[] | null
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      shift_note_acknowledgments: {
        Row: {
          acknowledged_at: string
          created_at: string
          id: string
          initials: string
          shift_note_id: string
          user_id: string
        }
        Insert: {
          acknowledged_at?: string
          created_at?: string
          id?: string
          initials: string
          shift_note_id: string
          user_id: string
        }
        Update: {
          acknowledged_at?: string
          created_at?: string
          id?: string
          initials?: string
          shift_note_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "shift_note_acknowledgments_shift_note_id_fkey"
            columns: ["shift_note_id"]
            isOneToOne: false
            referencedRelation: "shift_notes"
            referencedColumns: ["id"]
          },
        ]
      }
      shift_notes: {
        Row: {
          adls_completed: string[] | null
          caregiver_name: string | null
          caregiver_signature: string | null
          client_id: string | null
          created_at: string
          evv_visit_id: string | null
          goals_worked: string[] | null
          id: string
          incident_details: string | null
          incident_flag: boolean
          location: string | null
          mood: string | null
          narrative: string
          service_date: string
          service_type: string
          shift_end: string | null
          shift_start: string | null
          signed_at: string | null
          supervisor_review_status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          adls_completed?: string[] | null
          caregiver_name?: string | null
          caregiver_signature?: string | null
          client_id?: string | null
          created_at?: string
          evv_visit_id?: string | null
          goals_worked?: string[] | null
          id?: string
          incident_details?: string | null
          incident_flag?: boolean
          location?: string | null
          mood?: string | null
          narrative: string
          service_date?: string
          service_type?: string
          shift_end?: string | null
          shift_start?: string | null
          signed_at?: string | null
          supervisor_review_status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          adls_completed?: string[] | null
          caregiver_name?: string | null
          caregiver_signature?: string | null
          client_id?: string | null
          created_at?: string
          evv_visit_id?: string | null
          goals_worked?: string[] | null
          id?: string
          incident_details?: string | null
          incident_flag?: boolean
          location?: string | null
          mood?: string | null
          narrative?: string
          service_date?: string
          service_type?: string
          shift_end?: string | null
          shift_start?: string | null
          signed_at?: string | null
          supervisor_review_status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "shift_notes_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "evv_clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shift_notes_evv_visit_id_fkey"
            columns: ["evv_visit_id"]
            isOneToOne: false
            referencedRelation: "evv_visits"
            referencedColumns: ["id"]
          },
        ]
      }
      shift_templates: {
        Row: {
          created_at: string
          days_of_week: number[] | null
          end_time: string
          id: string
          is_active: boolean | null
          location: string | null
          name: string
          role: string
          start_time: string
          user_id: string
        }
        Insert: {
          created_at?: string
          days_of_week?: number[] | null
          end_time: string
          id?: string
          is_active?: boolean | null
          location?: string | null
          name: string
          role?: string
          start_time: string
          user_id: string
        }
        Update: {
          created_at?: string
          days_of_week?: number[] | null
          end_time?: string
          id?: string
          is_active?: boolean | null
          location?: string | null
          name?: string
          role?: string
          start_time?: string
          user_id?: string
        }
        Relationships: []
      }
      site_content: {
        Row: {
          key: string
          kind: string
          updated_at: string
          updated_by: string | null
          value: string | null
        }
        Insert: {
          key: string
          kind?: string
          updated_at?: string
          updated_by?: string | null
          value?: string | null
        }
        Update: {
          key?: string
          kind?: string
          updated_at?: string
          updated_by?: string | null
          value?: string | null
        }
        Relationships: []
      }
      site_prep_progress: {
        Row: {
          assigned_to: string | null
          created_at: string
          due_date: string | null
          id: string
          item_id: string
          notes: string | null
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          assigned_to?: string | null
          created_at?: string
          due_date?: string | null
          id?: string
          item_id: string
          notes?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          assigned_to?: string | null
          created_at?: string
          due_date?: string | null
          id?: string
          item_id?: string
          notes?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      site_visit_results: {
        Row: {
          citations_count: number | null
          created_at: string
          follow_up_completed: boolean | null
          follow_up_required: boolean | null
          id: string
          internal_notes: string | null
          outcome: string
          surveyor_notes: string | null
          updated_at: string
          user_id: string
          visit_date: string
        }
        Insert: {
          citations_count?: number | null
          created_at?: string
          follow_up_completed?: boolean | null
          follow_up_required?: boolean | null
          id?: string
          internal_notes?: string | null
          outcome: string
          surveyor_notes?: string | null
          updated_at?: string
          user_id: string
          visit_date: string
        }
        Update: {
          citations_count?: number | null
          created_at?: string
          follow_up_completed?: boolean | null
          follow_up_required?: boolean | null
          id?: string
          internal_notes?: string | null
          outcome?: string
          surveyor_notes?: string | null
          updated_at?: string
          user_id?: string
          visit_date?: string
        }
        Relationships: []
      }
      site_visit_settings: {
        Row: {
          created_at: string
          id: string
          reminder_days_before: number | null
          reminder_sent: boolean | null
          updated_at: string
          user_id: string
          visit_date: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          reminder_days_before?: number | null
          reminder_sent?: boolean | null
          updated_at?: string
          user_id: string
          visit_date?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          reminder_days_before?: number | null
          reminder_sent?: boolean | null
          updated_at?: string
          user_id?: string
          visit_date?: string | null
        }
        Relationships: []
      }
      snapshot_results: {
        Row: {
          answers: Json
          created_at: string
          email: string | null
          id: string
          qualifying_answers: Json | null
          results: Json
          user_id: string | null
        }
        Insert: {
          answers?: Json
          created_at?: string
          email?: string | null
          id?: string
          qualifying_answers?: Json | null
          results?: Json
          user_id?: string | null
        }
        Update: {
          answers?: Json
          created_at?: string
          email?: string | null
          id?: string
          qualifying_answers?: Json | null
          results?: Json
          user_id?: string | null
        }
        Relationships: []
      }
      soc2_test_runs: {
        Row: {
          auto_check_results: Json | null
          control_category: string
          control_id: string
          control_name: string
          created_at: string
          evidence_paths: string[] | null
          id: string
          notes: string | null
          status: string
          tested_at: string
          tested_by_name: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          auto_check_results?: Json | null
          control_category: string
          control_id: string
          control_name: string
          created_at?: string
          evidence_paths?: string[] | null
          id?: string
          notes?: string | null
          status: string
          tested_at?: string
          tested_by_name?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          auto_check_results?: Json | null
          control_category?: string
          control_id?: string
          control_name?: string
          created_at?: string
          evidence_paths?: string[] | null
          id?: string
          notes?: string | null
          status?: string
          tested_at?: string
          tested_by_name?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      staff_certifications: {
        Row: {
          certificate_number: string | null
          certification_type_id: string
          created_at: string
          expiration_date: string
          id: string
          issue_date: string
          issuing_organization: string | null
          notes: string | null
          staff_id: string
          updated_at: string
        }
        Insert: {
          certificate_number?: string | null
          certification_type_id: string
          created_at?: string
          expiration_date: string
          id?: string
          issue_date: string
          issuing_organization?: string | null
          notes?: string | null
          staff_id: string
          updated_at?: string
        }
        Update: {
          certificate_number?: string | null
          certification_type_id?: string
          created_at?: string
          expiration_date?: string
          id?: string
          issue_date?: string
          issuing_organization?: string | null
          notes?: string | null
          staff_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "staff_certifications_certification_type_id_fkey"
            columns: ["certification_type_id"]
            isOneToOne: false
            referencedRelation: "certification_types"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "staff_certifications_staff_id_fkey"
            columns: ["staff_id"]
            isOneToOne: false
            referencedRelation: "staff_members"
            referencedColumns: ["id"]
          },
        ]
      }
      staff_members: {
        Row: {
          created_at: string
          email: string | null
          first_name: string
          hire_date: string | null
          id: string
          last_name: string
          notes: string | null
          phone: string | null
          position: string | null
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          email?: string | null
          first_name: string
          hire_date?: string | null
          id?: string
          last_name: string
          notes?: string | null
          phone?: string | null
          position?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          email?: string | null
          first_name?: string
          hire_date?: string | null
          id?: string
          last_name?: string
          notes?: string | null
          phone?: string | null
          position?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      staff_training_completions: {
        Row: {
          certificate_url: string | null
          completion_date: string
          created_at: string
          expiration_date: string | null
          id: string
          notes: string | null
          staff_id: string
          training_event_id: string | null
          training_name: string
          updated_at: string
          user_id: string
        }
        Insert: {
          certificate_url?: string | null
          completion_date: string
          created_at?: string
          expiration_date?: string | null
          id?: string
          notes?: string | null
          staff_id: string
          training_event_id?: string | null
          training_name: string
          updated_at?: string
          user_id: string
        }
        Update: {
          certificate_url?: string | null
          completion_date?: string
          created_at?: string
          expiration_date?: string | null
          id?: string
          notes?: string | null
          staff_id?: string
          training_event_id?: string | null
          training_name?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "staff_training_completions_staff_id_fkey"
            columns: ["staff_id"]
            isOneToOne: false
            referencedRelation: "staff_members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "staff_training_completions_training_event_id_fkey"
            columns: ["training_event_id"]
            isOneToOne: false
            referencedRelation: "dodd_training_events"
            referencedColumns: ["id"]
          },
        ]
      }
      suppressed_emails: {
        Row: {
          created_at: string
          email: string
          id: string
          metadata: Json | null
          reason: string
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          metadata?: Json | null
          reason: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          metadata?: Json | null
          reason?: string
        }
        Relationships: []
      }
      team_feature_defaults: {
        Row: {
          created_at: string
          enabled: boolean
          feature_key: string
          id: string
          set_by: string | null
          team_id: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          enabled?: boolean
          feature_key: string
          id?: string
          set_by?: string | null
          team_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          enabled?: boolean
          feature_key?: string
          id?: string
          set_by?: string | null
          team_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      team_invitations: {
        Row: {
          created_at: string
          email: string
          expires_at: string
          id: string
          invited_by: string
          role: string
          team_id: string
        }
        Insert: {
          created_at?: string
          email: string
          expires_at?: string
          id?: string
          invited_by: string
          role?: string
          team_id: string
        }
        Update: {
          created_at?: string
          email?: string
          expires_at?: string
          id?: string
          invited_by?: string
          role?: string
          team_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "team_invitations_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      team_members: {
        Row: {
          created_at: string
          email: string
          id: string
          joined_at: string | null
          name: string
          role: string
          status: string
          team_id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          joined_at?: string | null
          name: string
          role?: string
          status?: string
          team_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          joined_at?: string | null
          name?: string
          role?: string
          status?: string
          team_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "team_members_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      teams: {
        Row: {
          created_at: string
          description: string | null
          id: string
          name: string
          owner_id: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          name: string
          owner_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          owner_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      training_case_studies: {
        Row: {
          correct_answers: Json | null
          created_at: string
          id: string
          module_id: string
          points_value: number | null
          questions: Json | null
          scenario: string
          sort_order: number | null
          title: string
          updated_at: string
        }
        Insert: {
          correct_answers?: Json | null
          created_at?: string
          id?: string
          module_id: string
          points_value?: number | null
          questions?: Json | null
          scenario: string
          sort_order?: number | null
          title: string
          updated_at?: string
        }
        Update: {
          correct_answers?: Json | null
          created_at?: string
          id?: string
          module_id?: string
          points_value?: number | null
          questions?: Json | null
          scenario?: string
          sort_order?: number | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "training_case_studies_module_id_fkey"
            columns: ["module_id"]
            isOneToOne: false
            referencedRelation: "training_modules"
            referencedColumns: ["id"]
          },
        ]
      }
      training_courses: {
        Row: {
          category: string | null
          created_at: string
          description: string | null
          difficulty_level: string | null
          disclaimer_text: string | null
          estimated_minutes: number | null
          id: string
          is_published: boolean | null
          is_refresher: boolean | null
          points_value: number | null
          sort_order: number | null
          thumbnail_url: string | null
          title: string
          updated_at: string
        }
        Insert: {
          category?: string | null
          created_at?: string
          description?: string | null
          difficulty_level?: string | null
          disclaimer_text?: string | null
          estimated_minutes?: number | null
          id?: string
          is_published?: boolean | null
          is_refresher?: boolean | null
          points_value?: number | null
          sort_order?: number | null
          thumbnail_url?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          category?: string | null
          created_at?: string
          description?: string | null
          difficulty_level?: string | null
          disclaimer_text?: string | null
          estimated_minutes?: number | null
          id?: string
          is_published?: boolean | null
          is_refresher?: boolean | null
          points_value?: number | null
          sort_order?: number | null
          thumbnail_url?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      training_event_reminders: {
        Row: {
          created_at: string
          id: string
          reminder_days_before: number | null
          reminder_sent: boolean | null
          training_event_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          reminder_days_before?: number | null
          reminder_sent?: boolean | null
          training_event_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          reminder_days_before?: number | null
          reminder_sent?: boolean | null
          training_event_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "training_event_reminders_training_event_id_fkey"
            columns: ["training_event_id"]
            isOneToOne: false
            referencedRelation: "dodd_training_events"
            referencedColumns: ["id"]
          },
        ]
      }
      training_modules: {
        Row: {
          content: string | null
          course_id: string
          created_at: string
          description: string | null
          id: string
          points_value: number | null
          sort_order: number | null
          title: string
          updated_at: string
          video_url: string | null
        }
        Insert: {
          content?: string | null
          course_id: string
          created_at?: string
          description?: string | null
          id?: string
          points_value?: number | null
          sort_order?: number | null
          title: string
          updated_at?: string
          video_url?: string | null
        }
        Update: {
          content?: string | null
          course_id?: string
          created_at?: string
          description?: string | null
          id?: string
          points_value?: number | null
          sort_order?: number | null
          title?: string
          updated_at?: string
          video_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "training_modules_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "training_courses"
            referencedColumns: ["id"]
          },
        ]
      }
      training_videos: {
        Row: {
          category: string
          created_at: string
          description: string | null
          duration_minutes: number | null
          id: string
          is_featured: boolean | null
          sort_order: number | null
          thumbnail_url: string | null
          title: string
          updated_at: string
          youtube_id: string
          youtube_url: string
        }
        Insert: {
          category?: string
          created_at?: string
          description?: string | null
          duration_minutes?: number | null
          id?: string
          is_featured?: boolean | null
          sort_order?: number | null
          thumbnail_url?: string | null
          title: string
          updated_at?: string
          youtube_id: string
          youtube_url: string
        }
        Update: {
          category?: string
          created_at?: string
          description?: string | null
          duration_minutes?: number | null
          id?: string
          is_featured?: boolean | null
          sort_order?: number | null
          thumbnail_url?: string | null
          title?: string
          updated_at?: string
          youtube_id?: string
          youtube_url?: string
        }
        Relationships: []
      }
      trust_center_doc_requests: {
        Row: {
          created_at: string
          document_requested: string
          id: string
          owner_user_id: string
          purpose: string | null
          requester_company: string | null
          requester_email: string
          requester_name: string
          status: string
          trust_center_id: string
        }
        Insert: {
          created_at?: string
          document_requested: string
          id?: string
          owner_user_id: string
          purpose?: string | null
          requester_company?: string | null
          requester_email: string
          requester_name: string
          status?: string
          trust_center_id: string
        }
        Update: {
          created_at?: string
          document_requested?: string
          id?: string
          owner_user_id?: string
          purpose?: string | null
          requester_company?: string | null
          requester_email?: string
          requester_name?: string
          status?: string
          trust_center_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "trust_center_doc_requests_trust_center_id_fkey"
            columns: ["trust_center_id"]
            isOneToOne: false
            referencedRelation: "trust_centers"
            referencedColumns: ["id"]
          },
        ]
      }
      trust_center_sections: {
        Row: {
          body: string | null
          created_at: string
          icon: string | null
          id: string
          is_gated: boolean
          is_visible: boolean
          section_type: string
          sort_order: number
          title: string
          trust_center_id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          body?: string | null
          created_at?: string
          icon?: string | null
          id?: string
          is_gated?: boolean
          is_visible?: boolean
          section_type: string
          sort_order?: number
          title: string
          trust_center_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          body?: string | null
          created_at?: string
          icon?: string | null
          id?: string
          is_gated?: boolean
          is_visible?: boolean
          section_type?: string
          sort_order?: number
          title?: string
          trust_center_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "trust_center_sections_trust_center_id_fkey"
            columns: ["trust_center_id"]
            isOneToOne: false
            referencedRelation: "trust_centers"
            referencedColumns: ["id"]
          },
        ]
      }
      trust_centers: {
        Row: {
          agency_name: string
          contact_email: string | null
          contact_phone: string | null
          created_at: string
          custom_intro: string | null
          id: string
          is_published: boolean
          logo_url: string | null
          primary_color: string | null
          show_baa: boolean
          show_certifications: boolean
          show_hipaa: boolean
          show_mui_stats: boolean
          show_soc2: boolean
          slug: string
          tagline: string | null
          updated_at: string
          user_id: string
          view_count: number
          website_url: string | null
        }
        Insert: {
          agency_name: string
          contact_email?: string | null
          contact_phone?: string | null
          created_at?: string
          custom_intro?: string | null
          id?: string
          is_published?: boolean
          logo_url?: string | null
          primary_color?: string | null
          show_baa?: boolean
          show_certifications?: boolean
          show_hipaa?: boolean
          show_mui_stats?: boolean
          show_soc2?: boolean
          slug: string
          tagline?: string | null
          updated_at?: string
          user_id: string
          view_count?: number
          website_url?: string | null
        }
        Update: {
          agency_name?: string
          contact_email?: string | null
          contact_phone?: string | null
          created_at?: string
          custom_intro?: string | null
          id?: string
          is_published?: boolean
          logo_url?: string | null
          primary_color?: string | null
          show_baa?: boolean
          show_certifications?: boolean
          show_hipaa?: boolean
          show_mui_stats?: boolean
          show_soc2?: boolean
          slug?: string
          tagline?: string | null
          updated_at?: string
          user_id?: string
          view_count?: number
          website_url?: string | null
        }
        Relationships: []
      }
      user_achievements: {
        Row: {
          achievement_category: string
          achievement_description: string | null
          achievement_id: string
          achievement_name: string
          badge_color: string | null
          badge_icon: string | null
          created_at: string
          id: string
          points_awarded: number
          unlocked_at: string
          user_id: string
        }
        Insert: {
          achievement_category: string
          achievement_description?: string | null
          achievement_id: string
          achievement_name: string
          badge_color?: string | null
          badge_icon?: string | null
          created_at?: string
          id?: string
          points_awarded?: number
          unlocked_at?: string
          user_id: string
        }
        Update: {
          achievement_category?: string
          achievement_description?: string | null
          achievement_id?: string
          achievement_name?: string
          badge_color?: string | null
          badge_icon?: string | null
          created_at?: string
          id?: string
          points_awarded?: number
          unlocked_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_case_study_attempts: {
        Row: {
          answers: Json | null
          attempted_at: string | null
          case_study_id: string
          created_at: string
          id: string
          passed: boolean | null
          points_earned: number | null
          score: number | null
          user_id: string
        }
        Insert: {
          answers?: Json | null
          attempted_at?: string | null
          case_study_id: string
          created_at?: string
          id?: string
          passed?: boolean | null
          points_earned?: number | null
          score?: number | null
          user_id: string
        }
        Update: {
          answers?: Json | null
          attempted_at?: string | null
          case_study_id?: string
          created_at?: string
          id?: string
          passed?: boolean | null
          points_earned?: number | null
          score?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_case_study_attempts_case_study_id_fkey"
            columns: ["case_study_id"]
            isOneToOne: false
            referencedRelation: "training_case_studies"
            referencedColumns: ["id"]
          },
        ]
      }
      user_course_progress: {
        Row: {
          completed_at: string | null
          course_id: string
          created_at: string
          id: string
          points_earned: number | null
          started_at: string | null
          status: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          completed_at?: string | null
          course_id: string
          created_at?: string
          id?: string
          points_earned?: number | null
          started_at?: string | null
          status?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          completed_at?: string | null
          course_id?: string
          created_at?: string
          id?: string
          points_earned?: number | null
          started_at?: string | null
          status?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_course_progress_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "training_courses"
            referencedColumns: ["id"]
          },
        ]
      }
      user_feature_preferences: {
        Row: {
          created_at: string
          enabled: boolean
          feature_key: string
          id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          enabled?: boolean
          feature_key: string
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          enabled?: boolean
          feature_key?: string
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_module_progress: {
        Row: {
          completed: boolean | null
          completed_at: string | null
          created_at: string
          id: string
          module_id: string
          points_earned: number | null
          updated_at: string
          user_id: string
        }
        Insert: {
          completed?: boolean | null
          completed_at?: string | null
          created_at?: string
          id?: string
          module_id: string
          points_earned?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          completed?: boolean | null
          completed_at?: string | null
          created_at?: string
          id?: string
          module_id?: string
          points_earned?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_module_progress_module_id_fkey"
            columns: ["module_id"]
            isOneToOne: false
            referencedRelation: "training_modules"
            referencedColumns: ["id"]
          },
        ]
      }
      user_points: {
        Row: {
          annual_points: number
          created_at: string
          current_streak: number
          daily_points: number
          id: string
          last_activity_date: string | null
          longest_streak: number
          monthly_points: number
          quarterly_points: number
          streak_bonus: number
          total_points: number
          updated_at: string
          user_id: string
          weekly_points: number
        }
        Insert: {
          annual_points?: number
          created_at?: string
          current_streak?: number
          daily_points?: number
          id?: string
          last_activity_date?: string | null
          longest_streak?: number
          monthly_points?: number
          quarterly_points?: number
          streak_bonus?: number
          total_points?: number
          updated_at?: string
          user_id: string
          weekly_points?: number
        }
        Update: {
          annual_points?: number
          created_at?: string
          current_streak?: number
          daily_points?: number
          id?: string
          last_activity_date?: string | null
          longest_streak?: number
          monthly_points?: number
          quarterly_points?: number
          streak_bonus?: number
          total_points?: number
          updated_at?: string
          user_id?: string
          weekly_points?: number
        }
        Relationships: []
      }
      user_priorities: {
        Row: {
          created_at: string
          due_date: string | null
          href: string | null
          id: string
          is_completed: boolean
          subtitle: string | null
          title: string
          updated_at: string
          urgency: string
          user_id: string
        }
        Insert: {
          created_at?: string
          due_date?: string | null
          href?: string | null
          id?: string
          is_completed?: boolean
          subtitle?: string | null
          title: string
          updated_at?: string
          urgency?: string
          user_id: string
        }
        Update: {
          created_at?: string
          due_date?: string | null
          href?: string | null
          id?: string
          is_completed?: boolean
          subtitle?: string | null
          title?: string
          updated_at?: string
          urgency?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      user_tax_settings: {
        Row: {
          created_at: string
          estimated_tax_rate: number | null
          fiscal_year_start: number | null
          id: string
          is_501c: boolean
          organization_type: string | null
          state: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          estimated_tax_rate?: number | null
          fiscal_year_start?: number | null
          id?: string
          is_501c?: boolean
          organization_type?: string | null
          state?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          estimated_tax_rate?: number | null
          fiscal_year_start?: number | null
          id?: string
          is_501c?: boolean
          organization_type?: string | null
          state?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_training_badges: {
        Row: {
          badge_name: string
          badge_type: string
          created_at: string
          description: string | null
          earned_at: string | null
          id: string
          user_id: string
        }
        Insert: {
          badge_name: string
          badge_type: string
          created_at?: string
          description?: string | null
          earned_at?: string | null
          id?: string
          user_id: string
        }
        Update: {
          badge_name?: string
          badge_type?: string
          created_at?: string
          description?: string | null
          earned_at?: string | null
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      video_audit_log: {
        Row: {
          action: string
          app: Database["public"]["Enums"]["video_app"] | null
          created_at: string
          details: Json | null
          id: string
          job_id: string | null
          phi_blocked: boolean | null
          request_id: string | null
          source_grounding_failed: boolean | null
          user_id: string
        }
        Insert: {
          action: string
          app?: Database["public"]["Enums"]["video_app"] | null
          created_at?: string
          details?: Json | null
          id?: string
          job_id?: string | null
          phi_blocked?: boolean | null
          request_id?: string | null
          source_grounding_failed?: boolean | null
          user_id: string
        }
        Update: {
          action?: string
          app?: Database["public"]["Enums"]["video_app"] | null
          created_at?: string
          details?: Json | null
          id?: string
          job_id?: string | null
          phi_blocked?: boolean | null
          request_id?: string | null
          source_grounding_failed?: boolean | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "video_audit_log_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "video_jobs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "video_audit_log_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "video_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      video_brand_presets: {
        Row: {
          app: Database["public"]["Enums"]["video_app"]
          created_at: string
          default_cta: string | null
          font_family: string | null
          id: string
          intro_text: string | null
          is_default: boolean | null
          logo_url: string | null
          outro_text: string | null
          preset_name: string
          primary_color: string | null
          secondary_color: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          app: Database["public"]["Enums"]["video_app"]
          created_at?: string
          default_cta?: string | null
          font_family?: string | null
          id?: string
          intro_text?: string | null
          is_default?: boolean | null
          logo_url?: string | null
          outro_text?: string | null
          preset_name: string
          primary_color?: string | null
          secondary_color?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          app?: Database["public"]["Enums"]["video_app"]
          created_at?: string
          default_cta?: string | null
          font_family?: string | null
          id?: string
          intro_text?: string | null
          is_default?: boolean | null
          logo_url?: string | null
          outro_text?: string | null
          preset_name?: string
          primary_color?: string | null
          secondary_color?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      video_jobs: {
        Row: {
          captions_srt: string | null
          captions_vtt: string | null
          completed_at: string | null
          cost_cents: number | null
          created_at: string
          duration_ms: number | null
          error_message: string | null
          failed_at: string | null
          id: string
          metadata: Json | null
          prompt_sent: string | null
          provider: string
          provider_model: string | null
          provider_status: string | null
          provider_task_id: string | null
          request_id: string
          started_at: string | null
          status: Database["public"]["Enums"]["video_job_status"]
          thumbnail_url: string | null
          transcript: string | null
          updated_at: string
          user_id: string
          version: number
          video_storage_path: string | null
          video_url: string | null
        }
        Insert: {
          captions_srt?: string | null
          captions_vtt?: string | null
          completed_at?: string | null
          cost_cents?: number | null
          created_at?: string
          duration_ms?: number | null
          error_message?: string | null
          failed_at?: string | null
          id?: string
          metadata?: Json | null
          prompt_sent?: string | null
          provider?: string
          provider_model?: string | null
          provider_status?: string | null
          provider_task_id?: string | null
          request_id: string
          started_at?: string | null
          status?: Database["public"]["Enums"]["video_job_status"]
          thumbnail_url?: string | null
          transcript?: string | null
          updated_at?: string
          user_id: string
          version?: number
          video_storage_path?: string | null
          video_url?: string | null
        }
        Update: {
          captions_srt?: string | null
          captions_vtt?: string | null
          completed_at?: string | null
          cost_cents?: number | null
          created_at?: string
          duration_ms?: number | null
          error_message?: string | null
          failed_at?: string | null
          id?: string
          metadata?: Json | null
          prompt_sent?: string | null
          provider?: string
          provider_model?: string | null
          provider_status?: string | null
          provider_task_id?: string | null
          request_id?: string
          started_at?: string | null
          status?: Database["public"]["Enums"]["video_job_status"]
          thumbnail_url?: string | null
          transcript?: string | null
          updated_at?: string
          user_id?: string
          version?: number
          video_storage_path?: string | null
          video_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "video_jobs_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "video_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      video_requests: {
        Row: {
          app: Database["public"]["Enums"]["video_app"]
          aspect_ratio: string | null
          audience: string | null
          brand_preset_id: string | null
          captions_url: string | null
          citations: Json | null
          content_card_ids: string[] | null
          created_at: string
          cta: string | null
          duration_seconds: number | null
          id: string
          input_notes: string | null
          is_script_ai_generated: boolean | null
          notes: string | null
          output_url: string | null
          parent_request_id: string | null
          phi_check_passed: boolean | null
          phi_warnings: string[] | null
          provider_job_id: string | null
          scene_plan: Json | null
          script: string | null
          scripture_refs: string[] | null
          source_grounding_passed: boolean | null
          source_grounding_warnings: string[] | null
          status: Database["public"]["Enums"]["video_job_status"]
          target_length_seconds: number | null
          template: Database["public"]["Enums"]["video_template"]
          title: string
          tone: string | null
          transcript: string | null
          updated_at: string
          user_id: string
          version: number | null
          video_url: string | null
        }
        Insert: {
          app: Database["public"]["Enums"]["video_app"]
          aspect_ratio?: string | null
          audience?: string | null
          brand_preset_id?: string | null
          captions_url?: string | null
          citations?: Json | null
          content_card_ids?: string[] | null
          created_at?: string
          cta?: string | null
          duration_seconds?: number | null
          id?: string
          input_notes?: string | null
          is_script_ai_generated?: boolean | null
          notes?: string | null
          output_url?: string | null
          parent_request_id?: string | null
          phi_check_passed?: boolean | null
          phi_warnings?: string[] | null
          provider_job_id?: string | null
          scene_plan?: Json | null
          script?: string | null
          scripture_refs?: string[] | null
          source_grounding_passed?: boolean | null
          source_grounding_warnings?: string[] | null
          status?: Database["public"]["Enums"]["video_job_status"]
          target_length_seconds?: number | null
          template: Database["public"]["Enums"]["video_template"]
          title: string
          tone?: string | null
          transcript?: string | null
          updated_at?: string
          user_id: string
          version?: number | null
          video_url?: string | null
        }
        Update: {
          app?: Database["public"]["Enums"]["video_app"]
          aspect_ratio?: string | null
          audience?: string | null
          brand_preset_id?: string | null
          captions_url?: string | null
          citations?: Json | null
          content_card_ids?: string[] | null
          created_at?: string
          cta?: string | null
          duration_seconds?: number | null
          id?: string
          input_notes?: string | null
          is_script_ai_generated?: boolean | null
          notes?: string | null
          output_url?: string | null
          parent_request_id?: string | null
          phi_check_passed?: boolean | null
          phi_warnings?: string[] | null
          provider_job_id?: string | null
          scene_plan?: Json | null
          script?: string | null
          scripture_refs?: string[] | null
          source_grounding_passed?: boolean | null
          source_grounding_warnings?: string[] | null
          status?: Database["public"]["Enums"]["video_job_status"]
          target_length_seconds?: number | null
          template?: Database["public"]["Enums"]["video_template"]
          title?: string
          tone?: string | null
          transcript?: string | null
          updated_at?: string
          user_id?: string
          version?: number | null
          video_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "video_requests_brand_preset_id_fkey"
            columns: ["brand_preset_id"]
            isOneToOne: false
            referencedRelation: "video_brand_presets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "video_requests_parent_request_id_fkey"
            columns: ["parent_request_id"]
            isOneToOne: false
            referencedRelation: "video_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      video_uploads: {
        Row: {
          created_at: string
          duration_seconds: number | null
          file_path: string
          file_size: number
          id: string
          notes: string | null
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          duration_seconds?: number | null
          file_path: string
          file_size?: number
          id?: string
          notes?: string | null
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          duration_seconds?: number | null
          file_path?: string
          file_size?: number
          id?: string
          notes?: string | null
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      webinar_campaigns: {
        Row: {
          attendance_points: number | null
          created_at: string
          description: string | null
          id: string
          is_active: boolean | null
          name: string
          registration_points: number | null
          registration_url: string
          replay_points: number | null
          scheduled_date: string | null
          updated_at: string
          webinar_id: string
        }
        Insert: {
          attendance_points?: number | null
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          registration_points?: number | null
          registration_url: string
          replay_points?: number | null
          scheduled_date?: string | null
          updated_at?: string
          webinar_id: string
        }
        Update: {
          attendance_points?: number | null
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          registration_points?: number | null
          registration_url?: string
          replay_points?: number | null
          scheduled_date?: string | null
          updated_at?: string
          webinar_id?: string
        }
        Relationships: []
      }
      webinar_guest_speakers: {
        Row: {
          bio: string | null
          company: string | null
          contact_url: string | null
          created_at: string
          disclaimer_override: string | null
          expertise: string | null
          id: string
          name: string
          photo_url: string | null
          title: string | null
          updated_at: string
        }
        Insert: {
          bio?: string | null
          company?: string | null
          contact_url?: string | null
          created_at?: string
          disclaimer_override?: string | null
          expertise?: string | null
          id?: string
          name: string
          photo_url?: string | null
          title?: string | null
          updated_at?: string
        }
        Update: {
          bio?: string | null
          company?: string | null
          contact_url?: string | null
          created_at?: string
          disclaimer_override?: string | null
          expertise?: string | null
          id?: string
          name?: string
          photo_url?: string | null
          title?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      webinar_registrations: {
        Row: {
          attended: boolean | null
          attended_at: string | null
          created_at: string
          email: string
          follow_up_sent: boolean | null
          id: string
          name: string | null
          registered_at: string
          replay_watched_at: string | null
          source: string | null
          utm_campaign: string | null
          utm_medium: string | null
          utm_source: string | null
          watched_replay: boolean | null
          webinar_id: string
          webinar_name: string
          webinar_url: string
        }
        Insert: {
          attended?: boolean | null
          attended_at?: string | null
          created_at?: string
          email: string
          follow_up_sent?: boolean | null
          id?: string
          name?: string | null
          registered_at?: string
          replay_watched_at?: string | null
          source?: string | null
          utm_campaign?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          watched_replay?: boolean | null
          webinar_id: string
          webinar_name: string
          webinar_url: string
        }
        Update: {
          attended?: boolean | null
          attended_at?: string | null
          created_at?: string
          email?: string
          follow_up_sent?: boolean | null
          id?: string
          name?: string | null
          registered_at?: string
          replay_watched_at?: string | null
          source?: string | null
          utm_campaign?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          watched_replay?: boolean | null
          webinar_id?: string
          webinar_name?: string
          webinar_url?: string
        }
        Relationships: []
      }
      webinar_reminder_sends: {
        Row: {
          channel: string
          id: string
          registration_id: string
          sent_at: string
          session_id: string
          window_kind: string
        }
        Insert: {
          channel: string
          id?: string
          registration_id: string
          sent_at?: string
          session_id: string
          window_kind: string
        }
        Update: {
          channel?: string
          id?: string
          registration_id?: string
          sent_at?: string
          session_id?: string
          window_kind?: string
        }
        Relationships: []
      }
      webinar_series: {
        Row: {
          active: boolean
          brand_accent: string | null
          brand_gold: string | null
          brand_primary: string | null
          created_at: string
          hero_supporting: string | null
          id: string
          slug: string
          subtitle: string | null
          title: string
          updated_at: string
        }
        Insert: {
          active?: boolean
          brand_accent?: string | null
          brand_gold?: string | null
          brand_primary?: string | null
          created_at?: string
          hero_supporting?: string | null
          id?: string
          slug: string
          subtitle?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          brand_accent?: string | null
          brand_gold?: string | null
          brand_primary?: string | null
          created_at?: string
          hero_supporting?: string | null
          id?: string
          slug?: string
          subtitle?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      webinar_series_registrations: {
        Row: {
          audience_type: string | null
          created_at: string
          email: string
          first_name: string
          id: string
          last_name: string | null
          notes: string | null
          phone: string | null
          registration_type: string
          series_id: string
          session_ids: string[]
          sms_consent_at: string | null
          sms_opt_in: boolean
          sms_phone: string | null
          source: string | null
          utm_campaign: string | null
          utm_medium: string | null
          utm_source: string | null
        }
        Insert: {
          audience_type?: string | null
          created_at?: string
          email: string
          first_name: string
          id?: string
          last_name?: string | null
          notes?: string | null
          phone?: string | null
          registration_type?: string
          series_id: string
          session_ids?: string[]
          sms_consent_at?: string | null
          sms_opt_in?: boolean
          sms_phone?: string | null
          source?: string | null
          utm_campaign?: string | null
          utm_medium?: string | null
          utm_source?: string | null
        }
        Update: {
          audience_type?: string | null
          created_at?: string
          email?: string
          first_name?: string
          id?: string
          last_name?: string | null
          notes?: string | null
          phone?: string | null
          registration_type?: string
          series_id?: string
          session_ids?: string[]
          sms_consent_at?: string | null
          sms_opt_in?: boolean
          sms_phone?: string | null
          source?: string | null
          utm_campaign?: string | null
          utm_medium?: string | null
          utm_source?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "webinar_series_registrations_series_id_fkey"
            columns: ["series_id"]
            isOneToOne: false
            referencedRelation: "webinar_series"
            referencedColumns: ["id"]
          },
        ]
      }
      webinar_sessions: {
        Row: {
          bonus_text: string | null
          created_at: string
          cta_label: string | null
          cta_url: string | null
          description: string | null
          focus_area: string | null
          guest_speaker_id: string | null
          id: string
          price_cents: number
          pricing_model: string
          replay_url: string | null
          scheduled_at: string
          series_id: string
          session_number: number
          status: string
          title: string
          updated_at: string
          zoom_url: string | null
        }
        Insert: {
          bonus_text?: string | null
          created_at?: string
          cta_label?: string | null
          cta_url?: string | null
          description?: string | null
          focus_area?: string | null
          guest_speaker_id?: string | null
          id?: string
          price_cents?: number
          pricing_model?: string
          replay_url?: string | null
          scheduled_at: string
          series_id: string
          session_number: number
          status?: string
          title: string
          updated_at?: string
          zoom_url?: string | null
        }
        Update: {
          bonus_text?: string | null
          created_at?: string
          cta_label?: string | null
          cta_url?: string | null
          description?: string | null
          focus_area?: string | null
          guest_speaker_id?: string | null
          id?: string
          price_cents?: number
          pricing_model?: string
          replay_url?: string | null
          scheduled_at?: string
          series_id?: string
          session_number?: number
          status?: string
          title?: string
          updated_at?: string
          zoom_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "webinar_sessions_guest_speaker_id_fkey"
            columns: ["guest_speaker_id"]
            isOneToOne: false
            referencedRelation: "webinar_guest_speakers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "webinar_sessions_series_id_fkey"
            columns: ["series_id"]
            isOneToOne: false
            referencedRelation: "webinar_series"
            referencedColumns: ["id"]
          },
        ]
      }
      youth_outcomes: {
        Row: {
          case_notes: string | null
          county: string
          created_at: string
          education_notes: string | null
          education_status: string | null
          employer_name: string | null
          employment_notes: string | null
          employment_start_date: string | null
          employment_status: string | null
          expected_completion: string | null
          has_bank_account: boolean | null
          has_health_insurance: boolean | null
          has_id_documents: boolean | null
          has_mentor: boolean | null
          has_primary_care: boolean | null
          hourly_wage: number | null
          hours_per_week: number | null
          housing_notes: string | null
          housing_status: string | null
          housing_type: string | null
          id: string
          life_skills_notes: string | null
          mentor_contact: string | null
          months_stable: number | null
          next_review_date: string | null
          overall_progress: string | null
          placement_date: string | null
          program: string
          referral_id: string | null
          school_name: string | null
          support_network_rating: number | null
          updated_at: string
          user_id: string
          youth_name: string
        }
        Insert: {
          case_notes?: string | null
          county: string
          created_at?: string
          education_notes?: string | null
          education_status?: string | null
          employer_name?: string | null
          employment_notes?: string | null
          employment_start_date?: string | null
          employment_status?: string | null
          expected_completion?: string | null
          has_bank_account?: boolean | null
          has_health_insurance?: boolean | null
          has_id_documents?: boolean | null
          has_mentor?: boolean | null
          has_primary_care?: boolean | null
          hourly_wage?: number | null
          hours_per_week?: number | null
          housing_notes?: string | null
          housing_status?: string | null
          housing_type?: string | null
          id?: string
          life_skills_notes?: string | null
          mentor_contact?: string | null
          months_stable?: number | null
          next_review_date?: string | null
          overall_progress?: string | null
          placement_date?: string | null
          program: string
          referral_id?: string | null
          school_name?: string | null
          support_network_rating?: number | null
          updated_at?: string
          user_id: string
          youth_name: string
        }
        Update: {
          case_notes?: string | null
          county?: string
          created_at?: string
          education_notes?: string | null
          education_status?: string | null
          employer_name?: string | null
          employment_notes?: string | null
          employment_start_date?: string | null
          employment_status?: string | null
          expected_completion?: string | null
          has_bank_account?: boolean | null
          has_health_insurance?: boolean | null
          has_id_documents?: boolean | null
          has_mentor?: boolean | null
          has_primary_care?: boolean | null
          hourly_wage?: number | null
          hours_per_week?: number | null
          housing_notes?: string | null
          housing_status?: string | null
          housing_type?: string | null
          id?: string
          life_skills_notes?: string | null
          mentor_contact?: string | null
          months_stable?: number | null
          next_review_date?: string | null
          overall_progress?: string | null
          placement_date?: string | null
          program?: string
          referral_id?: string | null
          school_name?: string | null
          support_network_rating?: number | null
          updated_at?: string
          user_id?: string
          youth_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "youth_outcomes_referral_id_fkey"
            columns: ["referral_id"]
            isOneToOne: false
            referencedRelation: "youth_referrals"
            referencedColumns: ["id"]
          },
        ]
      }
      youth_referral_notification_settings: {
        Row: {
          created_at: string
          email_on_new_referral: boolean | null
          email_on_placement: boolean | null
          email_on_status_change: boolean | null
          id: string
          push_notifications_enabled: boolean | null
          push_subscription: Json | null
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          email_on_new_referral?: boolean | null
          email_on_placement?: boolean | null
          email_on_status_change?: boolean | null
          id?: string
          push_notifications_enabled?: boolean | null
          push_subscription?: Json | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          email_on_new_referral?: boolean | null
          email_on_placement?: boolean | null
          email_on_status_change?: boolean | null
          id?: string
          push_notifications_enabled?: boolean | null
          push_subscription?: Json | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      youth_referral_status_history: {
        Row: {
          changed_by: string | null
          created_at: string
          id: string
          new_status: string
          notes: string | null
          old_status: string | null
          referral_id: string
        }
        Insert: {
          changed_by?: string | null
          created_at?: string
          id?: string
          new_status: string
          notes?: string | null
          old_status?: string | null
          referral_id: string
        }
        Update: {
          changed_by?: string | null
          created_at?: string
          id?: string
          new_status?: string
          notes?: string | null
          old_status?: string | null
          referral_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "youth_referral_status_history_referral_id_fkey"
            columns: ["referral_id"]
            isOneToOne: false
            referencedRelation: "youth_referrals"
            referencedColumns: ["id"]
          },
        ]
      }
      youth_referrals: {
        Row: {
          contact_email: string | null
          contact_name: string | null
          contact_phone: string | null
          county: string
          created_at: string
          id: string
          notes: string | null
          priority: string
          programs: string[] | null
          referral_source: string
          referral_source_name: string | null
          status: string
          updated_at: string
          user_id: string
          youth_age: number | null
          youth_name: string
        }
        Insert: {
          contact_email?: string | null
          contact_name?: string | null
          contact_phone?: string | null
          county: string
          created_at?: string
          id?: string
          notes?: string | null
          priority?: string
          programs?: string[] | null
          referral_source: string
          referral_source_name?: string | null
          status?: string
          updated_at?: string
          user_id: string
          youth_age?: number | null
          youth_name: string
        }
        Update: {
          contact_email?: string | null
          contact_name?: string | null
          contact_phone?: string | null
          county?: string
          created_at?: string
          id?: string
          notes?: string | null
          priority?: string
          programs?: string[] | null
          referral_source?: string
          referral_source_name?: string | null
          status?: string
          updated_at?: string
          user_id?: string
          youth_age?: number | null
          youth_name?: string
        }
        Relationships: []
      }
      youtube_tokens: {
        Row: {
          access_token: string
          channel_id: string | null
          channel_title: string | null
          created_at: string
          id: string
          refresh_token: string
          token_expires_at: string
          updated_at: string
          user_id: string
        }
        Insert: {
          access_token: string
          channel_id?: string | null
          channel_title?: string | null
          created_at?: string
          id?: string
          refresh_token: string
          token_expires_at: string
          updated_at?: string
          user_id: string
        }
        Update: {
          access_token?: string
          channel_id?: string | null
          channel_title?: string | null
          created_at?: string
          id?: string
          refresh_token?: string
          token_expires_at?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      youtube_uploads: {
        Row: {
          created_at: string
          description: string | null
          error_message: string | null
          id: string
          privacy_status: string
          status: string
          tags: string[] | null
          title: string
          updated_at: string
          user_id: string
          video_request_id: string | null
          youtube_url: string | null
          youtube_video_id: string | null
        }
        Insert: {
          created_at?: string
          description?: string | null
          error_message?: string | null
          id?: string
          privacy_status?: string
          status?: string
          tags?: string[] | null
          title: string
          updated_at?: string
          user_id: string
          video_request_id?: string | null
          youtube_url?: string | null
          youtube_video_id?: string | null
        }
        Update: {
          created_at?: string
          description?: string | null
          error_message?: string | null
          id?: string
          privacy_status?: string
          status?: string
          tags?: string[] | null
          title?: string
          updated_at?: string
          user_id?: string
          video_request_id?: string | null
          youtube_url?: string | null
          youtube_video_id?: string | null
        }
        Relationships: []
      }
      zions_hpc_logs: {
        Row: {
          created_at: string
          direct_care_needs: string[] | null
          id: string
          individual_medicaid_number: string | null
          individual_name: string
          isp_span: string | null
          place_of_service: string | null
          ratio: string | null
          service_date: string
          shift_number: number
          signature_data: string | null
          source: string
          staff_initials: string | null
          supports_notes: string | null
          time_in: string
          time_out: string
          units: number | null
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          direct_care_needs?: string[] | null
          id?: string
          individual_medicaid_number?: string | null
          individual_name: string
          isp_span?: string | null
          place_of_service?: string | null
          ratio?: string | null
          service_date: string
          shift_number?: number
          signature_data?: string | null
          source?: string
          staff_initials?: string | null
          supports_notes?: string | null
          time_in: string
          time_out: string
          units?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          direct_care_needs?: string[] | null
          id?: string
          individual_medicaid_number?: string | null
          individual_name?: string
          isp_span?: string | null
          place_of_service?: string | null
          ratio?: string | null
          service_date?: string
          shift_number?: number
          signature_data?: string | null
          source?: string
          staff_initials?: string | null
          supports_notes?: string | null
          time_in?: string
          time_out?: string
          units?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      zions_mar_entries: {
        Row: {
          created_at: string
          daily_initials: Json
          id: string
          medication: string
          purpose: string | null
          record_id: string
          side_effects: string | null
          time_of_day: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          daily_initials?: Json
          id?: string
          medication: string
          purpose?: string | null
          record_id: string
          side_effects?: string | null
          time_of_day?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          daily_initials?: Json
          id?: string
          medication?: string
          purpose?: string | null
          record_id?: string
          side_effects?: string | null
          time_of_day?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "zions_mar_entries_record_id_fkey"
            columns: ["record_id"]
            isOneToOne: false
            referencedRelation: "zions_mar_records"
            referencedColumns: ["id"]
          },
        ]
      }
      zions_mar_records: {
        Row: {
          allergies: string | null
          created_at: string
          diagnosis: string | null
          diet: string | null
          dietary_instructions: string | null
          dob: string | null
          gender: string | null
          id: string
          individual_name: string
          month: number
          physician_name: string | null
          physician_phone: string | null
          prn_entries: Json
          source: string
          updated_at: string
          user_id: string
          vitals: Json
          year: number
        }
        Insert: {
          allergies?: string | null
          created_at?: string
          diagnosis?: string | null
          diet?: string | null
          dietary_instructions?: string | null
          dob?: string | null
          gender?: string | null
          id?: string
          individual_name: string
          month: number
          physician_name?: string | null
          physician_phone?: string | null
          prn_entries?: Json
          source?: string
          updated_at?: string
          user_id: string
          vitals?: Json
          year: number
        }
        Update: {
          allergies?: string | null
          created_at?: string
          diagnosis?: string | null
          diet?: string | null
          dietary_instructions?: string | null
          dob?: string | null
          gender?: string | null
          id?: string
          individual_name?: string
          month?: number
          physician_name?: string | null
          physician_phone?: string | null
          prn_entries?: Json
          source?: string
          updated_at?: string
          user_id?: string
          vitals?: Json
          year?: number
        }
        Relationships: []
      }
      zions_transport_logs: {
        Row: {
          created_at: string
          destination: string
          driver_initials: string | null
          id: string
          miles: number | null
          notes: string | null
          odometer_end: number | null
          odometer_start: number | null
          origin: string
          passengers: Json
          plate: string | null
          signature_data: string | null
          source: string
          trip_date: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          destination: string
          driver_initials?: string | null
          id?: string
          miles?: number | null
          notes?: string | null
          odometer_end?: number | null
          odometer_start?: number | null
          origin: string
          passengers?: Json
          plate?: string | null
          signature_data?: string | null
          source?: string
          trip_date: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          destination?: string
          driver_initials?: string | null
          id?: string
          miles?: number | null
          notes?: string | null
          odometer_end?: number | null
          odometer_start?: number | null
          origin?: string
          passengers?: Json
          plate?: string | null
          signature_data?: string | null
          source?: string
          trip_date?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      group_coaching_sessions_public: {
        Row: {
          cohort_name: string | null
          created_at: string | null
          created_by: string | null
          end_time: string | null
          id: string | null
          notes: string | null
          session_date: string | null
          session_title: string | null
          start_time: string | null
          status: string | null
          updated_at: string | null
          week_number: number | null
          zoom_join_url: string | null
          zoom_meeting_id: number | null
          zoom_password: string | null
          zoom_start_url: string | null
        }
        Insert: {
          cohort_name?: string | null
          created_at?: string | null
          created_by?: string | null
          end_time?: string | null
          id?: string | null
          notes?: string | null
          session_date?: string | null
          session_title?: string | null
          start_time?: string | null
          status?: string | null
          updated_at?: string | null
          week_number?: number | null
          zoom_join_url?: never
          zoom_meeting_id?: never
          zoom_password?: never
          zoom_start_url?: never
        }
        Update: {
          cohort_name?: string | null
          created_at?: string | null
          created_by?: string | null
          end_time?: string | null
          id?: string | null
          notes?: string | null
          session_date?: string | null
          session_title?: string | null
          start_time?: string | null
          status?: string | null
          updated_at?: string | null
          week_number?: number | null
          zoom_join_url?: never
          zoom_meeting_id?: never
          zoom_password?: never
          zoom_start_url?: never
        }
        Relationships: []
      }
      payroll_connections_safe: {
        Row: {
          company_id: string | null
          company_name: string | null
          connected_at: string | null
          created_at: string | null
          has_access_token: boolean | null
          id: string | null
          last_sync_at: string | null
          provider: string | null
          settings: Json | null
          sync_enabled: boolean | null
          token_valid: boolean | null
          updated_at: string | null
          user_id: string | null
        }
        Insert: {
          company_id?: string | null
          company_name?: string | null
          connected_at?: string | null
          created_at?: string | null
          has_access_token?: never
          id?: string | null
          last_sync_at?: string | null
          provider?: string | null
          settings?: Json | null
          sync_enabled?: boolean | null
          token_valid?: never
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          company_id?: string | null
          company_name?: string | null
          connected_at?: string | null
          created_at?: string | null
          has_access_token?: never
          id?: string | null
          last_sync_at?: string | null
          provider?: string | null
          settings?: Json | null
          sync_enabled?: boolean | null
          token_valid?: never
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      can_view_shift_note: {
        Args: { _shift_note_id: string; _user_id: string }
        Returns: boolean
      }
      check_insert_rate_limit: {
        Args: {
          _ip_identifier: string
          _max_per_hour?: number
          _table_name: string
        }
        Returns: boolean
      }
      cleanup_expired_invitations: { Args: never; Returns: undefined }
      delete_email: {
        Args: { message_id: number; queue_name: string }
        Returns: boolean
      }
      email_queue_dispatch: { Args: never; Returns: undefined }
      enqueue_email: {
        Args: { payload: Json; queue_name: string }
        Returns: number
      }
      get_page_share_by_code: {
        Args: { _share_code: string }
        Returns: {
          current_path: string
          id: string
          is_active: boolean
        }[]
      }
      get_user_trial: {
        Args: { _user_id: string }
        Returns: {
          agency_name: string
          member_count: number
          role: string
          status: string
          tier: string
          trial_end: string
          trial_id: string
        }[]
      }
      grade_case_study: {
        Args: { p_answers: Json; p_case_study_id: string }
        Returns: Json
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_dodd_agency_member: {
        Args: { _agency_id: string; _user_id: string }
        Returns: boolean
      }
      is_email_invited: { Args: { _email: string }; Returns: boolean }
      is_team_member: {
        Args: { _team_id: string; _user_id: string }
        Returns: boolean
      }
      is_team_owner: {
        Args: { _team_id: string; _user_id: string }
        Returns: boolean
      }
      is_trial_member: {
        Args: { _trial_id: string; _user_id: string }
        Returns: boolean
      }
      is_trial_owner: {
        Args: { _trial_id: string; _user_id: string }
        Returns: boolean
      }
      move_to_dlq: {
        Args: {
          dlq_name: string
          message_id: number
          payload: Json
          source_queue: string
        }
        Returns: number
      }
      read_email_batch: {
        Args: { batch_size: number; queue_name: string; vt: number }
        Returns: {
          message: Json
          msg_id: number
          read_ct: number
        }[]
      }
    }
    Enums: {
      app_role: "admin" | "user" | "aspiring_provider"
      connection_status: "pending" | "accepted" | "declined"
      content_card_status: "draft" | "approved" | "archived"
      content_card_type:
        | "objection_card"
        | "proof_lesson"
        | "scripture_reference"
      digital_labor_severity: "critical" | "high" | "medium" | "low" | "info"
      digital_labor_source:
        | "certifications"
        | "training"
        | "incidents"
        | "documents"
        | "billing"
        | "ehr"
        | "site_prep"
        | "evv"
        | "policies"
      digital_labor_task_status:
        | "open"
        | "in_progress"
        | "resolved"
        | "escalated"
        | "dismissed"
      video_app: "compliance_compass" | "sacred_greeks" | "compass" | "focusos"
      video_job_status:
        | "draft"
        | "queued"
        | "generating_script"
        | "generating_video"
        | "processing"
        | "completed"
        | "failed"
        | "cancelled"
      video_template:
        | "micro_training"
        | "policy_update_brief"
        | "evidence_pack_walkthrough"
        | "proof_objection_short"
        | "proof_mini_teaching"
        | "conversation_prep"
        | "weekly_devotional"
        | "policy_update"
        | "evidence_walkthrough"
        | "audit_prep"
        | "sop_walkthrough"
        | "checklist_review"
        | "staff_onboarding"
        | "policy_explainer"
        | "incident_response"
        | "client_rights"
        | "med_admin"
        | "safety_drill"
        | "supervisor_tip"
        | "documentation_guide"
        | "evv_training"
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
      app_role: ["admin", "user", "aspiring_provider"],
      connection_status: ["pending", "accepted", "declined"],
      content_card_status: ["draft", "approved", "archived"],
      content_card_type: [
        "objection_card",
        "proof_lesson",
        "scripture_reference",
      ],
      digital_labor_severity: ["critical", "high", "medium", "low", "info"],
      digital_labor_source: [
        "certifications",
        "training",
        "incidents",
        "documents",
        "billing",
        "ehr",
        "site_prep",
        "evv",
        "policies",
      ],
      digital_labor_task_status: [
        "open",
        "in_progress",
        "resolved",
        "escalated",
        "dismissed",
      ],
      video_app: ["compliance_compass", "sacred_greeks", "compass", "focusos"],
      video_job_status: [
        "draft",
        "queued",
        "generating_script",
        "generating_video",
        "processing",
        "completed",
        "failed",
        "cancelled",
      ],
      video_template: [
        "micro_training",
        "policy_update_brief",
        "evidence_pack_walkthrough",
        "proof_objection_short",
        "proof_mini_teaching",
        "conversation_prep",
        "weekly_devotional",
        "policy_update",
        "evidence_walkthrough",
        "audit_prep",
        "sop_walkthrough",
        "checklist_review",
        "staff_onboarding",
        "policy_explainer",
        "incident_response",
        "client_rights",
        "med_admin",
        "safety_drill",
        "supervisor_tip",
        "documentation_guide",
        "evv_training",
      ],
    },
  },
} as const
