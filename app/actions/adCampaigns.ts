"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { assetField } from "@/lib/swir-files";
import { withAuthAction } from "@/utils/supabase/db-helper";
import { getCurrentProfile } from "./profiles";
import { createAdminClient } from "@/utils/supabase/admin";

const campaignSchema = z.object({
  businessId: z.string().uuid("Invalid Business ID format."),
  campaignType: z.enum(["search_boost", "homepage_patron"]),
  boostMultiplier: z.number().min(1.0, "Boost multiplier must be at least 1.0x.").max(3.0, "Boost multiplier limit is 3.0x."),
  startDate: z.string().refine(val => !isNaN(Date.parse(val)), "Invalid start date."),
  endDate: z.string().refine(val => !isNaN(Date.parse(val)), "Invalid end date."),
  paymentProofUrl: z.string().refine(value => assetField(value) === "receipt", "Use a private receipt upload.").optional().nullable(),
}).refine(data => {
  if (data.campaignType === "search_boost" && data.boostMultiplier < 1.1) {
    return false;
  }
  if (data.campaignType === "homepage_patron" && !data.paymentProofUrl) {
    return false;
  }
  return true;
}, {
  message: "Homepage Patron requests must provide a payment proof screenshot.",
  path: ["paymentProofUrl"]
});

/**
 * Creates a new pending advertising boost or homepage patron campaign for a business listing.
 * Restricts creation to the verified business owner.
 */
export async function createAdCampaign(formData: {
  businessId: string;
  campaignType: "search_boost" | "homepage_patron";
  boostMultiplier: number;
  startDate: string;
  endDate: string;
  paymentProofUrl?: string | null;
}): Promise<{ success: boolean; id?: string; error?: string }> {
  return withAuthAction(async (supabase, user) => {
    try {
      const validated = campaignSchema.parse(formData);

      // Validate ownership of the business listing
      const { data: business, error: fetchError } = await supabase
        .from("businesses")
        .select("owner_id")
        .eq("id", validated.businessId)
        .single();

      if (fetchError || !business) {
        return { success: false, error: "Target business listing not found." };
      }

      if (business.owner_id !== user.id) {
        return { success: false, error: "Security Violation: You do not own this business listing." };
      }

      // Insert campaign in 'pending' review state
      const { data: campaign, error: insertError } = await supabase
        .from("ad_campaigns")
        .insert({
          business_id: validated.businessId,
          campaign_type: validated.campaignType,
          status: "pending",
          boost_multiplier: validated.campaignType === "search_boost" ? validated.boostMultiplier : 1.0,
          start_date: new Date(validated.startDate).toISOString(),
          end_date: new Date(validated.endDate).toISOString(),
          payment_proof_url: validated.paymentProofUrl || null,
        })
        .select("id")
        .single();

      if (insertError) {
        console.error("Database insert campaign error:", insertError);
        return { success: false, error: "Failed to create campaign in database." };
      }

      revalidatePath("/dashboard");
      return { success: true, id: campaign.id };
    } catch (err) {
      if (err instanceof z.ZodError) {
        return { success: false, error: err.issues[0].message };
      }
      return { success: false, error: "An unexpected error occurred during submission." };
    }
  }, { success: false, error: "Authentication failed. Please sign in again." });
}

/**
 * Approves a pending advertising boost campaign.
 * Invokes the database moderate_campaign RPC.
 */
export async function approveCampaign(campaignId: string): Promise<{ success: boolean; error?: string }> {
  return withAuthAction(async (supabase, user) => {
    try {
      const profile = await getCurrentProfile();
      if (!profile || (profile.app_role !== "super_admin" && profile.app_role !== "review_admin")) {
        return { success: false, error: "Security Violation: Administrative reviewer access required." };
      }

      const { data, error } = await supabase.rpc("moderate_campaign", {
        campaign_id: campaignId,
        requested_action: "approve"
      });

      if (error) {
        console.error("Error activating campaign via RPC:", error);
        return { success: false, error: error.message };
      }

      revalidatePath("/directory");
      revalidatePath("/dashboard");
      
      return { success: true };
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : "An unexpected error occurred.";
      return { success: false, error: errMsg };
    }
  }, { success: false, error: "Authentication failed." });
}

/**
 * Rejects a pending campaign request.
 */
export async function rejectCampaign(campaignId: string): Promise<{ success: boolean; error?: string }> {
  return withAuthAction(async (supabase, user) => {
    try {
      const profile = await getCurrentProfile();
      if (!profile || (profile.app_role !== "super_admin" && profile.app_role !== "review_admin")) {
        return { success: false, error: "Security Violation: Administrative reviewer access required." };
      }

      const { data, error } = await supabase.rpc("moderate_campaign", {
        campaign_id: campaignId,
        requested_action: "reject"
      });

      if (error) {
        console.error("Error rejecting campaign via RPC:", error);
        return { success: false, error: error.message };
      }

      revalidatePath("/dashboard");
      return { success: true };
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : "An unexpected error occurred.";
      return { success: false, error: errMsg };
    }
  }, { success: false, error: "Authentication failed." });
}

/**
 * Pauses an active campaign.
 */
export async function pauseCampaign(campaignId: string): Promise<{ success: boolean; error?: string }> {
  return withAuthAction(async (supabase) => {
    try {
      const profile = await getCurrentProfile();
      if (!profile || (profile.app_role !== "super_admin" && profile.app_role !== "review_admin")) {
        return { success: false, error: "Security Violation: Administrative reviewer access required." };
      }

      const { error } = await supabase.rpc("moderate_campaign", {
        campaign_id: campaignId,
        requested_action: "pause"
      });
      if (error) throw error;

      revalidatePath("/directory");
      revalidatePath("/dashboard");
      return { success: true };
    } catch (err) {
      return { success: false, error: "Failed to pause campaign." };
    }
  }, { success: false, error: "Authentication failed." });
}

/**
 * Resumes a paused campaign.
 */
export async function resumeCampaign(campaignId: string): Promise<{ success: boolean; error?: string }> {
  return withAuthAction(async (supabase, user) => {
    try {
      const profile = await getCurrentProfile();
      if (!profile || (profile.app_role !== "super_admin" && profile.app_role !== "review_admin")) {
        return { success: false, error: "Security Violation: Administrative reviewer access required." };
      }

      const { data, error } = await supabase.rpc("moderate_campaign", {
        campaign_id: campaignId,
        requested_action: "resume"
      });

      if (error) {
        console.error("Error resuming campaign via RPC:", error);
        return { success: false, error: error.message };
      }

      revalidatePath("/directory");
      revalidatePath("/dashboard");
      return { success: true };
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : "An unexpected error occurred.";
      return { success: false, error: errMsg };
    }
  }, { success: false, error: "Authentication failed." });
}

/**
 * Deletes an advertising campaign from the database.
 * Restricts operational access strictly to super_admin.
 */
export async function deleteCampaign(campaignId: string): Promise<{ success: boolean; error?: string }> {
  return withAuthAction(async (supabase, user) => {
    try {
      const profile = await getCurrentProfile();
      if (!profile || profile.app_role !== "super_admin") {
        return { success: false, error: "Security Violation: Super Admin administrative access required." };
      }

      const adminSupabase = createAdminClient();
      const { error } = await adminSupabase
        .from("ad_campaigns")
        .delete()
        .eq("id", campaignId);

      if (error) throw error;

      revalidatePath("/directory");
      revalidatePath("/dashboard");
      return { success: true };
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : "Failed to delete campaign.";
      return { success: false, error: errMsg };
    }
  }, { success: false, error: "Authentication failed." });
}
