import { supabase } from "@/lib/supabase";

export type LeadStatus = "new" | "contacted" | "trial_scheduled" | "trial_done" | "enrolled" | "rejected";

export async function getLeads() {
  const { data, error } = await supabase
    .from("leads")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data;
}

export async function createLead(lead: {
  full_name: string;
  phone: string;
  email?: string;
  course_interest?: string;
  message?: string;
  trial_requested?: boolean;
  source?: string;
}) {
  const { data, error } = await supabase
    .from("leads")
    .insert({ ...lead, status: "new", source: lead.source ?? "website" })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateLeadStatus(id: string, status: LeadStatus) {
  const { data, error } = await supabase
    .from("leads")
    .update({ status })
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteLead(id: string) {
  const { error } = await supabase.from("leads").delete().eq("id", id);
  if (error) throw error;
}

export async function getLeadsByStatus(status: LeadStatus) {
  const { data, error } = await supabase
    .from("leads")
    .select("*")
    .eq("status", status)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data;
}
