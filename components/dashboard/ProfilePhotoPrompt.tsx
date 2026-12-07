"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Camera, X, Sparkles, ArrowRight, Phone, AlertTriangle } from "lucide-react";
import AvatarUploadModal from "./AvatarUploadModal";
import { Profile } from "@/types/database.types";
import { isMissingPhone } from "@/lib/profileCompleteness";

interface ProfilePhotoPromptProps {
  profile: Profile;
}

export default function ProfilePhotoPrompt({ profile }: ProfilePhotoPromptProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAvatarDismissed, setIsAvatarDismissed] = useState(true); // default true to avoid flash before checking session

  const missingPhone = isMissingPhone(profile.phone);
  const missingAvatar = !profile.avatar_url;

  useEffect(() => {
    const dismissed = sessionStorage.getItem("dismiss_avatar_prompt");
    if (!dismissed && missingAvatar) {
      setIsAvatarDismissed(false);
    }
  }, [missingAvatar]);

  const showPhoneBanner = missingPhone;
  const showAvatarBanner = !missingPhone && missingAvatar && !isAvatarDismissed;

  if (!showPhoneBanner && !showAvatarBanner) {
    return (
      <AvatarUploadModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        currentAvatarUrl={profile.avatar_url}
        userName={profile.full_name}
      />
    );
  }

  const handleDismiss = () => {
    sessionStorage.setItem("dismiss_avatar_prompt", "true");
    setIsAvatarDismissed(true);
  };

  return (
    <>
      <div
        className={`relative overflow-hidden text-white rounded-3xl p-6 sm:p-7 shadow-xl space-y-4 animate-fade-in border ${
          showPhoneBanner
            ? "bg-gradient-to-r from-blue-950 via-slate-900 to-amber-950 border-amber-400/50"
            : "bg-gradient-to-r from-blue-950 via-slate-900 to-indigo-950 border-amber-400/30"
        }`}
      >
        {/* Subtle decorative glow */}
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-amber-400/10 rounded-full blur-3xl pointer-events-none" />

        {/* Top bar with tag & optional dismiss button */}
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-400/15 text-amber-300 border border-amber-400/30 rounded-full text-[11px] font-black uppercase tracking-wider">
            {showPhoneBanner ? (
              <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
            ) : (
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            )}
            {showPhoneBanner ? "Action Needed: Complete Your Profile" : "Complete Your Profile"}
          </span>

          {!showPhoneBanner && (
            <button
              onClick={handleDismiss}
              className="p-1.5 text-slate-400 hover:text-white hover:bg-white/10 rounded-xl transition-all text-xs flex items-center gap-1 cursor-pointer"
              title="Dismiss for this session"
            >
              <span className="text-[11px] font-medium hidden sm:inline">Later</span>
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Content body */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-2xl">
            <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              {showPhoneBanner
                ? "Add Your Mobile Number & Complete Your Profile"
                : "Add Your Profile Photo"}
            </h3>
            <p className="text-slate-300 text-sm font-light leading-relaxed">
              {showPhoneBanner
                ? `Your roster entry did not include a contact number${
                    missingAvatar ? " or profile photo" : ""
                  }. Please upload your mobile number and review your personal details so fellow Y's Men members can reach you.`
                : "Help your fellow Y's Men and directory patrons recognize you. Members with a profile photo receive significantly higher engagement across the regional directory."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {showPhoneBanner && (
              <Link
                href="/dashboard/profile"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 rounded-2xl font-black text-sm transition-all shadow-lg shadow-amber-400/20 active:scale-95"
              >
                <Phone className="w-4 h-4 text-slate-950" />
                <span>Complete Profile</span>
                <ArrowRight className="w-4 h-4 text-slate-950" />
              </Link>
            )}

            {missingAvatar && (
              <button
                type="button"
                onClick={() => setIsModalOpen(true)}
                className={`inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl font-black text-sm transition-all active:scale-95 cursor-pointer ${
                  showPhoneBanner
                    ? "bg-white/10 hover:bg-white/20 text-white border border-white/20"
                    : "bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 shadow-lg shadow-amber-400/20"
                }`}
              >
                <Camera className="w-4.5 h-4.5" />
                <span>{showPhoneBanner ? "Upload Photo" : "Upload Photo Now"}</span>
                {!showPhoneBanner && <ArrowRight className="w-4 h-4 text-slate-950" />}
              </button>
            )}
          </div>
        </div>
      </div>

      <AvatarUploadModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        currentAvatarUrl={profile.avatar_url}
        userName={profile.full_name}
      />
    </>
  );
}
