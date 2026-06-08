import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Database = {
  public: {
    Tables: {
      students: {
        Row: {
          id: string;
          full_name: string;
          phone: string;
          email: string | null;
          parent_name: string | null;
          parent_phone: string | null;
          status: "active" | "inactive" | "graduated" | "suspended";
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["students"]["Row"], "id" | "created_at" | "updated_at">;
        Update: Partial<Database["public"]["Tables"]["students"]["Insert"]>;
      };
      courses: {
        Row: {
          id: string;
          name: string;
          subject: "english" | "russian" | "arabic" | "mathematics";
          description: string | null;
          teacher_id: string | null;
          schedule: string | null;
          level: "beginner" | "intermediate" | "advanced";
          duration_months: number;
          price_monthly: number;
          max_students: number;
          room: string | null;
          is_active: boolean;
          created_at: string;
        };
      };
      teachers: {
        Row: {
          id: string;
          user_id: string | null;
          subjects: string[];
          bio: string | null;
          experience_years: number;
          rating: number;
          is_active: boolean;
        };
      };
      enrollments: {
        Row: {
          id: string;
          student_id: string;
          course_id: string;
          start_date: string;
          end_date: string | null;
          status: "active" | "completed" | "dropped";
          created_at: string;
        };
      };
      payments: {
        Row: {
          id: string;
          student_id: string;
          course_id: string;
          amount: number;
          month: string;
          status: "paid" | "pending" | "overdue";
          paid_at: string | null;
          notes: string | null;
          created_at: string;
        };
      };
      leads: {
        Row: {
          id: string;
          full_name: string;
          phone: string;
          email: string | null;
          course_interest: string | null;
          message: string | null;
          trial_requested: boolean;
          status: "new" | "contacted" | "trial_scheduled" | "trial_done" | "enrolled" | "rejected";
          notes: string | null;
          source: string;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["leads"]["Row"], "id" | "created_at" | "updated_at">;
        Update: Partial<Database["public"]["Tables"]["leads"]["Insert"]>;
      };
      attendance: {
        Row: {
          id: string;
          student_id: string;
          course_id: string;
          date: string;
          status: "present" | "absent" | "late" | "excused";
          notes: string | null;
          created_at: string;
        };
      };
      grades: {
        Row: {
          id: string;
          student_id: string;
          course_id: string;
          type: "test" | "exam" | "homework" | "quiz" | "project";
          score: number;
          max_score: number;
          date: string;
          comment: string | null;
          created_at: string;
        };
      };
    };
  };
};
