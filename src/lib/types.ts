export interface Database {
  public: {
    Tables: {
      daily_income: {
        Row: {
          id: string;
          date: string;
          amount: number;
          description: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          date?: string;
          amount: number;
          description: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          date?: string;
          amount?: number;
          description?: string;
          created_at?: string;
        };
      };
      bills: {
        Row: {
          id: string;
          description: string;
          amount: number;
          due_date: string;
          is_paid: boolean;
          paid_date: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          description: string;
          amount: number;
          due_date: string;
          is_paid?: boolean;
          paid_date?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          description?: string;
          amount?: number;
          due_date?: string;
          is_paid?: boolean;
          paid_date?: string | null;
          created_at?: string;
        };
      };
      accounts_receivable: {
        Row: {
          id: string;
          customer_name: string;
          amount: number;
          description: string;
          due_date: string | null;
          is_paid: boolean;
          paid_date: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          customer_name: string;
          amount: number;
          description: string;
          due_date?: string | null;
          is_paid?: boolean;
          paid_date?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          customer_name?: string;
          amount?: number;
          description?: string;
          due_date?: string | null;
          is_paid?: boolean;
          paid_date?: string | null;
          created_at?: string;
        };
      };
    };
  };
}

export type DailyIncome = Database['public']['Tables']['daily_income']['Row'];
export type Bill = Database['public']['Tables']['bills']['Row'];
export type AccountReceivable = Database['public']['Tables']['accounts_receivable']['Row'];
