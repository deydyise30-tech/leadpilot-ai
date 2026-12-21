"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

const allowedStatuses = new Set(["new", "contacted", "qualified", "converted", "rejected", "archived"]);

export async function updateProspectStatus(leadId: string, status: string): Promise<{ ok: boolean; message: string }> {
  if (typeof leadId !== "string" || !/^[0-9a-f-]{36}$/i.test(leadId) || !allowedStatuses.has(status)) {
    return { ok: false, message: "That prospect update is invalid." };
  }

  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return { ok: false, message: "Your session has expired. Sign in again." };

  const { data, error } = await supabase
    .from("leads")
    .update({ status })
    .eq("id", leadId)
    .select("id")
    .maybeSingle();

  if (error || !data) {
    console.error("Prospect status update failed:", error?.message);
    return { ok: false, message: "We couldn't update this prospect. Check your access and try again." };
  }

  revalidatePath("/prospects");
  return { ok: true, message: "Prospect status updated." };
}

export async function removeProspect(leadId: string): Promise<{ ok: boolean; message: string }> {
  if (typeof leadId !== "string" || !/^[0-9a-f-]{36}$/i.test(leadId)) {
    return { ok: false, message: "That prospect selection is invalid." };
  }

  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return { ok: false, message: "Your session has expired. Sign in again." };

  const { data, error } = await supabase
    .from("leads")
    .delete()
    .eq("id", leadId)
    .select("id")
    .maybeSingle();

  if (error || !data) {
    console.error("Prospect removal failed:", error?.message);
    return { ok: false, message: "We couldn't remove this prospect. Only the workspace owner can remove prospects." };
  }

  revalidatePath("/prospects");
  return { ok: true, message: "Prospect removed." };
}
