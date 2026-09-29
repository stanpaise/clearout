export type Database = {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string
          created_at: string
          plan: 'free' | 'pro' | 'lifetime'
          plan_renews_at: string | null
          reminder_lead_days: number
          stripe_customer_id: string | null
          stripe_subscription_id: string | null
          timezone: string
        }
        Insert: {
          id: string
          email: string
          created_at?: string
          plan?: 'free' | 'pro' | 'lifetime'
          plan_renews_at?: string | null
          reminder_lead_days?: number
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          timezone?: string
        }
        Update: {
          id?: string
          email?: string
          created_at?: string
          plan?: 'free' | 'pro' | 'lifetime'
          plan_renews_at?: string | null
          reminder_lead_days?: number
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          timezone?: string
        }
      }
      subscriptions: {
        Row: {
          id: string
          user_id: string
          name: string
          cost: number
          currency: string
          billing_cycle: 'weekly' | 'monthly' | 'quarterly' | 'yearly' | 'custom'
          custom_cycle_days: number | null
          next_renewal_date: string | null
          category: string | null
          cancel_url: string | null
          cancel_method: 'web' | 'app' | 'email' | 'phone' | 'unknown' | null
          cancel_notes: string | null
          status: 'active' | 'cancelled' | 'trial' | 'paused' | 'unknown'
          cancelled_at: string | null
          source: 'manual' | 'paste' | 'csv'
          ai_confidence: number | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          cost: number
          currency?: string
          billing_cycle: 'weekly' | 'monthly' | 'quarterly' | 'yearly' | 'custom'
          custom_cycle_days?: number | null
          next_renewal_date?: string | null
          category?: string | null
          cancel_url?: string | null
          cancel_method?: 'web' | 'app' | 'email' | 'phone' | 'unknown' | null
          cancel_notes?: string | null
          status?: 'active' | 'cancelled' | 'trial' | 'paused' | 'unknown'
          cancelled_at?: string | null
          source?: 'manual' | 'paste' | 'csv'
          ai_confidence?: number | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          cost?: number
          currency?: string
          billing_cycle?: 'weekly' | 'monthly' | 'quarterly' | 'yearly' | 'custom'
          custom_cycle_days?: number | null
          next_renewal_date?: string | null
          category?: string | null
          cancel_url?: string | null
          cancel_method?: 'web' | 'app' | 'email' | 'phone' | 'unknown' | null
          cancel_notes?: string | null
          status?: 'active' | 'cancelled' | 'trial' | 'paused' | 'unknown'
          cancelled_at?: string | null
          source?: 'manual' | 'paste' | 'csv'
          ai_confidence?: number | null
          created_at?: string
          updated_at?: string
        }
      }
      reminders: {
        Row: {
          id: string
          subscription_id: string
          user_id: string
          send_at: string
          sent_at: string | null
          status: 'scheduled' | 'sent' | 'failed' | 'skipped'
          created_at: string
        }
        Insert: {
          id?: string
          subscription_id: string
          user_id: string
          send_at: string
          sent_at?: string | null
          status?: 'scheduled' | 'sent' | 'failed' | 'skipped'
          created_at?: string
        }
        Update: {
          id?: string
          subscription_id?: string
          user_id?: string
          send_at?: string
          sent_at?: string | null
          status?: 'scheduled' | 'sent' | 'failed' | 'skipped'
          created_at?: string
        }
      }
      audit_reports: {
        Row: {
          id: string
          user_id: string
          generated_at: string
          total_monthly: number
          total_annual: number
          subscription_count: number
          payload: any
        }
        Insert: {
          id?: string
          user_id: string
          generated_at?: string
          total_monthly: number
          total_annual: number
          subscription_count: number
          payload: any
        }
        Update: {
          id?: string
          user_id?: string
          generated_at?: string
          total_monthly?: number
          total_annual?: number
          subscription_count?: number
          payload?: any
        }
      }
    }
  }
}

export type Subscription = Database['public']['Tables']['subscriptions']['Row']
export type User = Database['public']['Tables']['users']['Row']
export type Reminder = Database['public']['Tables']['reminders']['Row']
export type AuditReport = Database['public']['Tables']['audit_reports']['Row']

export interface ParsedSubscription {
  name: string
  cost: number | null
  currency: string
  billing_cycle: 'weekly' | 'monthly' | 'quarterly' | 'yearly' | 'custom'
  next_renewal_date: string | null
  confidence: number
  notes: string
}

export interface DuplicateMatch {
  existingId: string
  existingName: string
  matchScore: number
  reason: string
}

export interface MonthlyTotals {
  [currency: string]: number
}
