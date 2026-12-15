"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import Link from "next/link";
import { updatePersonalProfile, updateProfileAvatar } from "@/app/actions/profiles";
import { setMyInitialClub } from "@/app/actions/registrationRequests";
import ClubCombobox from "@/components/forms/ClubCombobox";
import AvatarUploadModal from "@/components/dashboard/AvatarUploadModal";
import { isMissingPhone, sanitizePhoneInput } from "@/lib/profileCompleteness";
import { 
  Loader2, 
  User, 
  Phone, 
  MapPin, 
  CheckCircle2, 
  AlertCircle, 
  Shield, 
  Hash, 
  Landmark,
  Globe,
  Home,
  Briefcase,
  GraduationCap,
  ArrowRight,
  Camera,
  Trash2
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Profile, SwirClub } from "@/types/database.types";

const personalProfileSchema = z.object({
  full_name: z.string().min(2, "Full name must be at least 2 characters."),
  phone: z
    .string()
    .min(5, "Please enter a valid phone number.")
    .refine((val) => !isMissingPhone(val), "Please enter your actual mobile number."),
  imis_id: z.string().nullable().optional(),
  address: z.string().nullable().optional(),
  city: z.string().nullable().optional(),
  state: z.string().nullable().optional(),
  country: z.string().nullable().optional(),
  education: z.string().nullable().optional(),
  job_title: z.string().nullable().optional(),
});

type PersonalProfileFormValues = z.infer<typeof personalProfileSchema>;

interface PersonalProfileFormProps {
  profile: Profile;
  clubs: SwirClub[];
  linkedBusinesses: {
    id: string;
    brand_name: string | null;
    category: string | null;
    logo_url: string | null;
    sponsorship_tier: number | null;
  }[];
}

export default function PersonalProfileForm({ profile, clubs, linkedBusinesses }: PersonalProfileFormProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [clubId, setClubId] = useState(profile.club_id || "");
  const [clubSaving, setClubSaving] = useState(false);
  const [isAvatarModalOpen, setIsAvatarModalOpen] = useState(false);
  const [isRemovingAvatar, setIsRemovingAvatar] = useState(false);

  const handleRemoveAvatar = async () => {
    if (!confirm("Are you sure you want to remove your profile photo?")) return;
    setIsRemovingAvatar(true);
    try {
      const res = await updateProfileAvatar(null);
      if (res.success) {
        setStatus(res.warning ? { type: "error", message: res.warning } : { type: "success", message: "Profile photo removed." });
        router.refresh();
      } else {
        setStatus({ type: "error", message: res.error || "Failed to remove photo." });
      }
    } catch {
      setStatus({ type: "error", message: "An unexpected error occurred." });
    } finally {
      setIsRemovingAvatar(false);
    }
  };

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<PersonalProfileFormValues>({
    resolver: zodResolver(personalProfileSchema),
    defaultValues: {
      full_name: profile.full_name || "",
      phone: sanitizePhoneInput(profile.phone),
      imis_id: profile.imis_id || "",
      address: profile.address || "",
      city: profile.city || "",
      state: profile.state || "",
      country: profile.country || "",
      education: profile.education || "",
      job_title: profile.job_title || "",
    },
  });

  const onSubmit = async (data: PersonalProfileFormValues) => {
    setIsSubmitting(true);
    setStatus(null);

    try {
      const formData = new FormData();
      formData.append("full_name", data.full_name);
      formData.append("phone", data.phone);
      if (data.imis_id) formData.append("imis_id", data.imis_id);
      if (data.address) formData.append("address", data.address);
      if (data.city) formData.append("city", data.city);
      if (data.state) formData.append("state", data.state);
      if (data.country) formData.append("country", data.country);
      if (data.education) formData.append("education", data.education);
      if (data.job_title) formData.append("job_title", data.job_title);

      const result = await updatePersonalProfile(formData);

      if (!result.success) {
        throw new Error(result.error || "Failed to update profile.");
      }

      setStatus({ type: "success", message: "Personal profile updated successfully!" });
      router.refresh();
    } catch (error) {
      console.error(error);
      setStatus({ type: "error", message: error instanceof Error ? error.message : "Failed to update profile." });
    } finally {
      setIsSubmitting(false);
    }
  };

  const missingPhone = isMissingPhone(profile.phone);

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {missingPhone && (
        <div className="p-4 sm:p-5 rounded-2xl flex items-start gap-3 border bg-amber-50 border-amber-200 text-amber-900">
          <AlertCircle className="w-5 h-5 shrink-0 text-amber-600 mt-0.5" />
          <div className="space-y-1">
            <p className="font-black text-sm">Complete Your Profile — Mobile Number Required</p>
            <p className="text-xs text-amber-800 leading-relaxed">
              Your club roster did not include a mobile number. Please enter your mobile number below{!profile.avatar_url ? ", upload a profile photo," : ""} and review your personal details.
            </p>
          </div>
        </div>
      )}
      <AnimatePresence>
        {status && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className={`p-4 rounded-2xl flex items-center gap-3 border ${
              status.type === "success" 
                ? "bg-emerald-50 border-emerald-200 text-emerald-800" 
                : "bg-rose-50 border-rose-200 text-rose-800"
            }`}
          >
            {status.type === "success" ? (
              <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600" />
            ) : (
              <AlertCircle className="w-5 h-5 shrink-0 text-rose-600" />
            )}
            <span className="font-semibold text-sm">{status.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        {/* Profile Photo Card */}
        <div className="bg-white border border-slate-200/80 shadow-sm rounded-3xl p-6 md:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="flex items-center gap-5">
              <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-full ring-4 ring-slate-100 shadow-md overflow-hidden bg-slate-100 flex items-center justify-center shrink-0">
                {profile.avatar_url ? (
                  <Image
                    src={profile.avatar_url}
                    alt={profile.full_name || "Profile Photo"}
                    fill
                    className="object-cover"
                    unoptimized
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-red-500 to-amber-500 flex items-center justify-center text-white text-2xl sm:text-3xl font-black uppercase">
                    {(profile.full_name || "?").charAt(0).toUpperCase()}
                  </div>
                )}
              </div>

              <div className="space-y-1">
                <span className="text-[10px] font-black text-red-600 uppercase tracking-wider block">
                  Profile Picture
                </span>
                <h4 className="text-base sm:text-lg font-black text-blue-950">
                  {profile.avatar_url ? "Your Profile Photo" : "No Photo Uploaded"}
                </h4>
                <p className="text-xs text-slate-500 max-w-sm">
                  {profile.avatar_url 
                    ? "Visible across the SWIR directory and your member profile." 
                    : "Optional. Anyone with the image link can view a published photo."}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 sm:self-center">
              <button
                type="button"
                onClick={() => setIsAvatarModalOpen(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-950 hover:bg-black text-white rounded-xl text-xs font-bold transition-all shadow-sm active:scale-95 cursor-pointer"
              >
                <Camera className="w-4 h-4" />
                <span>{profile.avatar_url ? "Change Photo" : "Upload Photo"}</span>
              </button>

              {profile.avatar_url && (
                <button
                  type="button"
                  onClick={handleRemoveAvatar}
                  disabled={isRemovingAvatar}
                  className="p-2.5 bg-slate-100 hover:bg-rose-50 text-slate-500 hover:text-rose-600 rounded-xl transition-all disabled:opacity-50 cursor-pointer"
                  title="Remove Profile Photo"
                >
                  {isRemovingAvatar ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Trash2 className="w-4 h-4" />
                  )}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Core Identity Card (Read-only section) */}
        <div className="bg-slate-50 border border-slate-200/60 rounded-3xl p-6 md:p-8 space-y-6">
          <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest block border-b border-slate-200/50 pb-3">
            System Identity
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Registered Email</label>
              <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl border border-slate-200/80 bg-slate-100 text-slate-400 font-semibold cursor-not-allowed text-sm">
                <User className="w-4 h-4 shrink-0 text-slate-400" />
                <span>{profile.email}</span>
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Security Role</label>
              <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl border border-slate-200/80 bg-slate-100 text-slate-400 font-semibold cursor-not-allowed text-sm uppercase tracking-wide">
                <Shield className="w-4 h-4 shrink-0 text-slate-400" />
                <span>{profile.app_role.replace("_", " ")}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Profile Details (Editable section) */}
        <div className="bg-white/80 backdrop-blur-md border border-slate-200/80 shadow-lg rounded-3xl p-6 md:p-8 space-y-6">
          <h3 className="text-sm font-black text-blue-950 uppercase tracking-widest block border-b border-slate-200/60 pb-3">
            Personal Details
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Full Name */}
            <div className="space-y-2">
              <label className="text-xs font-black text-blue-950 uppercase tracking-wider block">Full Name *</label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Enter your full name"
                  {...register("full_name")}
                  className={`w-full pl-11 pr-4 py-3 rounded-xl border bg-slate-50/50 hover:bg-slate-50 hover:border-slate-300 focus:bg-white focus:border-blue-950 focus:ring-2 focus:ring-blue-950/5 outline-none text-sm font-semibold transition-all text-slate-800 ${
                    errors.full_name ? "border-rose-300 focus:border-rose-500 focus:ring-rose-500/5" : "border-slate-200"
                  }`}
                />
              </div>
              {errors.full_name && (
                <p className="text-xs text-rose-600 font-bold">{errors.full_name.message}</p>
              )}
            </div>

            {/* Phone Number */}
            <div className="space-y-2">
              <label className="text-xs font-black text-blue-950 uppercase tracking-wider block">Phone Number *</label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  placeholder="Enter contact number"
                  {...register("phone")}
                  className={`w-full pl-11 pr-4 py-3 rounded-xl border bg-slate-50/50 hover:bg-slate-50 hover:border-slate-300 focus:bg-white focus:border-blue-950 focus:ring-2 focus:ring-blue-950/5 outline-none text-sm font-semibold transition-all text-slate-800 ${
                    errors.phone ? "border-rose-300 focus:border-rose-500 focus:ring-rose-500/5" : "border-slate-200"
                  }`}
                />
              </div>
              {errors.phone && (
                <p className="text-xs text-rose-600 font-bold">{errors.phone.message}</p>
              )}
            </div>

            {/* IMIS ID */}
            <div className="space-y-2">
              <label className="text-xs font-black text-blue-950 uppercase tracking-wider block">IMIS ID</label>
              <div className="relative">
                <Hash className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="e.g. YMI-12345"
                  {...register("imis_id")}
                  className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-slate-50 hover:border-slate-300 focus:bg-white focus:border-blue-950 focus:ring-2 focus:ring-blue-950/5 outline-none text-sm font-semibold transition-all text-slate-800"
                />
              </div>
            </div>

            <div className="space-y-3 md:col-span-2">
              {profile.club_id ? (
                <div className="rounded-2xl border border-blue-100 bg-blue-50/70 p-4">
                  <p className="text-[10px] font-black uppercase tracking-wider text-blue-600">Approved club affiliation</p>
                  <p className="mt-2 text-base font-black text-blue-950">{profile.ym_club || profile.club}</p>
                  <p className="mt-1 text-sm text-blue-800">District {profile.ym_district} - Zone {profile.ym_zone} - {profile.ym_region}</p>
                  <p className="mt-2 text-xs text-blue-700">Contact a reviewer or super admin if this approved affiliation needs correction.</p>
                </div>
              ) : (
                <div className="space-y-3 rounded-2xl border border-amber-200 bg-amber-50/60 p-4">
                  <ClubCombobox clubs={clubs} value={clubId} onChange={setClubId} label="Select your club once" required />
                  <p className="text-xs text-amber-800">Your district, zone, and region will be derived automatically. This self-service selection can be completed only once.</p>
                  <button
                    type="button"
                    disabled={!clubId || clubSaving}
                    onClick={async () => {
                      setClubSaving(true);
                      setStatus(null);
                      const result = await setMyInitialClub({ club_id: clubId });
                      setStatus({
                        type: result.success ? "success" : "error",
                        message: result.message || result.error || "Club affiliation could not be saved.",
                      });
                      setClubSaving(false);
                      if (result.success) router.refresh();
                    }}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-950 px-5 py-3 text-sm font-bold text-white hover:bg-black disabled:opacity-50"
                  >
                    {clubSaving && <Loader2 className="h-4 w-4 animate-spin" />} Save club affiliation
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Residential & Communication Address Section */}
        <div className="bg-white/80 backdrop-blur-md border border-slate-200/80 shadow-lg rounded-3xl p-6 md:p-8 space-y-6">
          <h3 className="text-sm font-black text-blue-950 uppercase tracking-widest block border-b border-slate-200/60 pb-3">
            Residential & Communication Address
          </h3>

          <div className="space-y-6">
            {/* Address / Street Details */}
            <div className="space-y-2">
              <label className="text-xs font-black text-blue-955 uppercase tracking-wider block">Address / Street Details</label>
              <div className="relative">
                <Home className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Enter street address, building, etc."
                  {...register("address")}
                  className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-slate-50 hover:border-slate-300 focus:bg-white focus:border-blue-955 focus:ring-2 focus:ring-blue-950/5 outline-none text-sm font-semibold transition-all text-slate-800"
                  autoComplete="street-address"
                />
              </div>
            </div>

            {/* City, State, Country responsive grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* City */}
              <div className="space-y-2">
                <label className="text-xs font-black text-blue-955 uppercase tracking-wider block">City</label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Enter city"
                    {...register("city")}
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-slate-50 hover:border-slate-300 focus:bg-white focus:border-blue-955 focus:ring-2 focus:ring-blue-950/5 outline-none text-sm font-semibold transition-all text-slate-800"
                    autoComplete="address-level2"
                  />
                </div>
              </div>

              {/* State */}
              <div className="space-y-2">
                <label className="text-xs font-black text-blue-955 uppercase tracking-wider block">State</label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Enter state"
                    {...register("state")}
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-slate-50 hover:border-slate-300 focus:bg-white focus:border-blue-955 focus:ring-2 focus:ring-blue-955/5 outline-none text-sm font-semibold transition-all text-slate-800"
                    autoComplete="address-level1"
                  />
                </div>
              </div>

              {/* Country */}
              <div className="space-y-2">
                <label className="text-xs font-black text-blue-955 uppercase tracking-wider block">Country</label>
                <div className="relative">
                  <Globe className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Enter country"
                    {...register("country")}
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-slate-50 hover:border-slate-300 focus:bg-white focus:border-blue-955 focus:ring-2 focus:ring-blue-955/5 outline-none text-sm font-semibold transition-all text-slate-800"
                    autoComplete="country"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Professional & Academic Profile Section */}
        <div className="bg-white/80 backdrop-blur-md border border-slate-200/80 shadow-lg rounded-3xl p-6 md:p-8 space-y-6">
          <h3 className="text-sm font-black text-blue-950 uppercase tracking-widest block border-b border-slate-200/60 pb-3">
            Professional & Academic Profile
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Job Title */}
            <div className="space-y-2">
              <label className="text-xs font-black text-blue-955 uppercase tracking-wider block">Job Title</label>
              <div className="relative">
                <Briefcase className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="e.g., AI Engineer, GTM Architect"
                  {...register("job_title")}
                  className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-slate-50 hover:border-slate-300 focus:bg-white focus:border-blue-955 focus:ring-2 focus:ring-blue-955/5 outline-none text-sm font-semibold transition-all text-slate-800"
                />
              </div>
            </div>

            {/* Educational Qualifications */}
            <div className="space-y-2">
              <label className="text-xs font-black text-blue-955 uppercase tracking-wider block">Educational Qualifications</label>
              <div className="relative">
                <GraduationCap className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="e.g., B.Tech in Civil Engineering, MBA"
                  {...register("education")}
                  className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-slate-50 hover:border-slate-300 focus:bg-white focus:border-blue-955 focus:ring-2 focus:ring-blue-955/5 outline-none text-sm font-semibold transition-all text-slate-800"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Submit Actions */}
        <div className="flex justify-end gap-4">
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-6 py-3.5 bg-blue-950 hover:bg-black disabled:bg-blue-950/70 text-white rounded-2xl text-sm font-bold tracking-wide transition-all shadow-md hover:shadow-lg active:scale-[0.98] flex items-center gap-2 cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4.5 h-4.5 animate-spin" />
                <span>Saving Profile...</span>
              </>
            ) : (
              <span>Save Changes</span>
            )}
          </button>
        </div>
      </form>

      {/* Linked Enterprises Panel (Read-only Grid) */}
      <div className="bg-white border border-slate-200/80 shadow-sm rounded-3xl p-6 md:p-8 space-y-6">
        <h3 className="text-sm font-black text-blue-955 uppercase tracking-widest block border-b border-slate-200/50 pb-3">
          Your Linked Businesses & Directory Profiles
        </h3>
        
        {linkedBusinesses.length === 0 ? (
          <div className="p-8 border border-slate-200/60 bg-slate-50/50 rounded-2xl text-center">
            <p className="text-sm text-slate-500 font-light">
              No registered business profiles found linked to this account email.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {linkedBusinesses.map((business) => (
              <Link
                key={business.id}
                href={`/dashboard/business/${business.id}/edit`}
                className="flex items-center justify-between p-4 rounded-2xl bg-slate-50/50 border border-slate-200/60 hover:border-slate-300 hover:bg-slate-50 transition-all group/card"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div className="w-12 h-12 rounded-xl bg-white border border-slate-200/60 flex items-center justify-center overflow-hidden shrink-0">
                    {business.logo_url ? (
                      <img
                        src={business.logo_url}
                        alt={business.brand_name || "Logo"}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Landmark className="w-5 h-5 text-slate-400" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-sm font-bold text-slate-900 truncate">
                      {business.brand_name || "Unnamed Business"}
                    </h4>
                    <p className="text-xs text-slate-500 truncate mt-0.5">
                      {business.category || "No Category"}
                    </p>
                  </div>
                </div>
                
                <div className="p-2 bg-slate-100 border border-slate-200/60 rounded-xl text-slate-400 group-hover/card:text-blue-955 group-hover/card:border-slate-300 transition-all shrink-0">
                  <ArrowRight className="w-4 h-4 transition-transform group-hover/card:translate-x-0.5" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      <AvatarUploadModal
        isOpen={isAvatarModalOpen}
        onClose={() => setIsAvatarModalOpen(false)}
        currentAvatarUrl={profile.avatar_url}
        userName={profile.full_name}
      />
    </div>
  );
}
