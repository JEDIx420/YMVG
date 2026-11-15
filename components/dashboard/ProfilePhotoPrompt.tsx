"use client";

import React, { useState, useEffect } from "react";
import { Camera, X, Sparkles, ArrowRight } from "lucide-react";
import AvatarUploadModal from "./AvatarUploadModal";
import { Profile } from "@/types/database.types";

interface ProfilePhotoPromptProps {
  profile: Profile;
}

export default function ProfilePhotoPrompt({ profile }: ProfilePhotoPromptProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDismissed, setIsDismissed] = useState(true); // default true to avoid flash before checking session

  useEffect(() => {
    // Check if dismissed in this session
    const dismissed = sessionStorage.getItem("dismiss_avatar_prompt");
    if (!dismissed && !profile.avatar_url) {
      setIsDismissed(false);
    }
  }, [profile.avatar_url]);

  if (profile.avatar_url || isDismissed) {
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
    setIsDismissed(true);
  };

  return (
    <>
      <div className="relative overflow-hidden bg-gradient-to-r from-blue-950 via-slate-900 to-indigo-950 text-white rounded-3xl p-6 sm:p-7 border border-amber-400/30 shadow-xl space-y-4 animate-fade-in">
        {/* Subtle decorative glow */}
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-amber-400/10 rounded-full blur-3xl pointer-events-none" />
        
        {/* Top bar with tag & dismiss button */}
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-400/10 text-amber-300 border border-amber-400/20 rounded-full text-[11px] font-black uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            Complete Your Profile
          </span>

          <button
            onClick={handleDismiss}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-white/10 rounded-xl transition-all text-xs flex items-center gap-1 cursor-pointer"
            title="Dismiss for this session"
          >
            <span className="text-[11px] font-medium hidden sm:inline">Later</span>
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content body */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-2xl">
            <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2.5">
              <span>Add Your Profile Photo</span>
            </h3>
            <p className="text-slate-300 text-sm font-light leading-relaxed">
              Help your fellow Y&apos;s Men and directory patrons recognize you. Members with a profile photo receive significantly higher engagement across the regional directory.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 rounded-2xl font-black text-sm transition-all shadow-lg shadow-amber-400/20 active:scale-95 cursor-pointer"
            >
              <Camera className="w-4.5 h-4.5 text-slate-950" />
              <span>Upload Photo Now</span>
              <ArrowRight className="w-4 h-4 text-slate-950" />
            </button>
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
