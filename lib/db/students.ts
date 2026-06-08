import { supabase } from "@/lib/supabase";

export async function getStudents() {
  const { data, error } = await supabase
    .from("students")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data;
}

export async function getStudentById(id: string) {
  const { data, error } = await supabase
    .from("students")
    .select(`*, enrollments(*, courses(*))`)
    .eq("id", id)
    .single();

  if (error) throw error;
  return data;
}

export async function createStudent(student: {
  full_name: string;
  phone: string;
  email?: string;
  parent_name?: string;
  parent_phone?: string;
  notes?: string;
}) {
  const { data, error } = await supabase
    .from("students")
    .insert({ ...student, status: "active" })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateStudentStatus(id: string, status: "active" | "inactive" | "graduated" | "suspended") {
  const { data, error } = await supabase
    .from("students")
    .update({ status })
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function getStudentCount() {
  const { count, error } = await supabase
    .from("students")
    .select("*", { count: "exact", head: true })
    .eq("status", "active");

  if (error) throw error;
  return count ?? 0;
}
