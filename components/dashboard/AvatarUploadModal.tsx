"use client";

import React, { useState, useRef } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { updateProfileAvatar } from "@/app/actions/profiles";
import { 
  X, 
  Upload, 
  Camera, 
  Loader2, 
  CheckCircle2, 
  AlertCircle,
  Image as ImageIcon
} from "lucide-react";

interface AvatarUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentAvatarUrl?: string | null;
  userName?: string | null;
}

export default function AvatarUploadModal({
  isOpen,
  onClose,
  currentAvatarUrl,
  userName = "Member",
}: AvatarUploadModalProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const supabase = createClient();

  if (!isOpen) return null;

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate type
    const validTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!validTypes.includes(file.type)) {
      setError("Please select a valid image file (JPG, PNG, or WebP).");
      return;
    }

    // Validate size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5 MB.");
      return;
    }

    setSelectedFile(file);
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      setError("Please select an image first.");
      return;
    }

    if (!window.confirm("Publish this photo? Anyone with its link can view it.")) return;
    setIsUploading(true);
    setError(null);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Authentication required. Please log in again.");

      const fileExt = selectedFile.type === "image/png" ? "png" : selectedFile.type === "image/webp" ? "webp" : "jpg";
      const fileName = `${user.id}/avatar-${crypto.randomUUID()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(fileName, selectedFile, { upsert: false, cacheControl: "0" });

      if (uploadError) {
        throw new Error("Failed to upload image: " + uploadError.message);
      }

      const { data: { publicUrl } } = supabase.storage
        .from("avatars")
        .getPublicUrl(fileName);

      const res = await updateProfileAvatar(publicUrl, true);
      if (!res.success) {
        if (res.discardUpload) {
          const cleanup = await supabase.storage.from("avatars").remove([fileName]);
          if (cleanup.error) throw new Error("Could not remove this upload. Please contact the regional office.");
        }
        throw new Error(res.error || "Failed to update profile image in database.");
      }

      if (res.warning) {
        setError(res.warning);
        setIsUploading(false);
        router.refresh();
        return;
      }
      setSuccess(true);
      setTimeout(() => {
        setIsUploading(false);
        onClose();
        router.refresh();
      }, 1200);

    } catch (err) {
      console.error("Avatar upload error:", err);
      setError(err instanceof Error ? err.message : "An unexpected error occurred during upload.");
      setIsUploading(false);
    }
  };

  const handleModalClose = () => {
    if (isUploading) return;
    setSelectedFile(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setError(null);
    setSuccess(false);
    onClose();
  };

  const displayImage = previewUrl || currentAvatarUrl;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div 
        className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 border border-slate-100 shadow-2xl relative space-y-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={handleModalClose}
          disabled={isUploading}
          className="absolute top-5 right-5 p-2 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors disabled:opacity-50"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-red-50 text-red-600 rounded-full text-[10px] font-black uppercase tracking-wider">
            <Camera className="w-3 h-3" />
            Profile Picture
          </div>
          <h3 className="text-xl font-black text-blue-950 tracking-tight">
            Upload Your Profile Photo
          </h3>
          <p className="text-xs text-slate-500 font-normal">
            A photo is optional. Anyone with its public link can view it. Choose only a portrait you agree to publish.
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Success Alert */}
        {success && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs rounded-xl flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
            <span className="font-bold">Profile photo updated successfully!</span>
          </div>
        )}

        {/* Preview Circle */}
        <div className="flex flex-col items-center justify-center py-2">
          <div className="relative w-32 h-32 rounded-full ring-4 ring-slate-100 shadow-inner overflow-hidden flex items-center justify-center bg-slate-50">
            {displayImage ? (
              <Image
                src={displayImage}
                alt="Profile Preview"
                fill
                className="object-cover"
                unoptimized
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-red-500 to-amber-500 flex items-center justify-center text-white text-4xl font-black uppercase">
                {(userName || "?").charAt(0).toUpperCase()}
              </div>
            )}
            
            {/* Quick click overlay */}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading || success}
              className="absolute inset-0 bg-black/30 hover:bg-black/50 opacity-0 hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white text-xs font-bold gap-1 cursor-pointer"
            >
              <Camera className="w-5 h-5" />
              <span>Change</span>
            </button>
          </div>

          <p className="text-[11px] text-slate-400 mt-2 font-medium">
            JPG, PNG, or WebP (max 5 MB)
          </p>
        </div>

        {/* Hidden File Input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleFileSelect}
          className="hidden"
        />

        {/* Action Controls */}
        <div className="flex flex-col gap-2 pt-2">
          {!selectedFile ? (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full py-3.5 bg-blue-950 hover:bg-black text-white rounded-2xl font-bold text-sm transition-all shadow-md active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              <span>Choose Photo from Device</span>
            </button>
          ) : (
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleUpload}
                disabled={isUploading || success}
                className="flex-1 py-3.5 bg-red-600 hover:bg-red-700 text-white rounded-2xl font-bold text-sm transition-all shadow-lg shadow-red-600/20 active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
              >
                {isUploading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Saving Photo...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Save Photo</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setSelectedFile(null);
                  if (previewUrl) URL.revokeObjectURL(previewUrl);
                  setPreviewUrl(null);
                }}
                disabled={isUploading || success}
                className="px-4 py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-2xl font-bold text-sm transition-all disabled:opacity-50"
              >
                Reset
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={handleModalClose}
            disabled={isUploading}
            className="w-full py-2.5 text-slate-400 hover:text-slate-600 text-xs font-semibold transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
