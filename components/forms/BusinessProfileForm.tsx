"use client";

import { useEffect, useState } from "react";
import { acceptsFile, MEDIA_FIELDS, storePrivateFile, type MediaField } from "@/lib/swir-files";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { createClient } from "@/utils/supabase/client";
import { addBusiness } from "@/app/actions/addBusiness";
import { updateBusiness } from "@/app/actions/updateBusiness";
import { Business, Profile } from "@/types/database.types";
import Link from "next/link";
import { 
  Loader2, 
  Upload, 
  Image as ImageIcon, 
  CheckCircle2, 
  AlertCircle,
  Briefcase
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const CATEGORIES = [
  "Professional Services",
  "Technology & Software",
  "Healthcare & Wellness",
  "Construction & Engineering",
  "Retail & E-commerce",
  "Food & Hospitality",
  "Financial Services",
  "Education & Training",
  "Legal Services",
  "Non-Profit & NGO",
  "Other"
];

const onboardingSchema = z.object({
  brand_name: z.string().min(2, "Brand name must be at least 2 characters."),
  category: z.string().min(1, "Please select a category."),
  tagline: z.string().max(100, "Tagline must be under 100 characters.").optional(),
  description: z.string().min(10, "Description should be more substantial."),
  contact_email: z.string().email("Please enter a valid email."),
  contact_phone: z.string().optional(),
  website_url: z.string().url("Please enter a valid URL").or(z.literal("")).optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  country: z.string().optional(),
  services: z.string().min(1, "Please enter at least one service."),
  special_offer: z.string().optional(),
});

type BusinessFormValues = z.infer<typeof onboardingSchema>;

interface BusinessProfileFormProps {
  mode: 'create' | 'edit';
  initialData?: Partial<Business> | Profile | null;
}

type Draft = { file: File; preview?: string };

// Revoke browser-only previews on replacement and navigation.
function usePreview(draft: Draft | null | undefined, existing?: string | null) {
  const url = draft?.preview;
  useEffect(() => () => {
    if (url) URL.revokeObjectURL(url);
  }, [url]);
  return draft === undefined ? existing : url;
}

export default function BusinessProfileForm({ mode, initialData }: BusinessProfileFormProps) {
  const init = (initialData || {}) as Partial<Business & Profile>;
  const router = useRouter();
  const [approved, setApproved] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<{ type: "success" | "error"; message: string } | null>(null);
  // undefined keeps the old file, null removes it, a draft replaces it on Publish.
  const [drafts, setDrafts] = useState<Partial<Record<MediaField, Draft | null>>>({});
  const logoUrl = usePreview(drafts.logo_url, init.logo_url);
  const primaryImageUrl = usePreview(drafts.primary_image_url, init.primary_image_url);
  const brochureUrl = drafts.brochure_url === undefined ? init.brochure_url : drafts.brochure_url;

  const supabase = createClient();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<BusinessFormValues>({
    resolver: zodResolver(onboardingSchema),
    defaultValues: {
      brand_name: init.brand_name || "",
      category: init.category || "",
      tagline: init.tagline || "",
      description: init.description || "",
      contact_email: init.contact_email || "",
      contact_phone: init.contact_phone || "",
      website_url: init.website_url || "",
      address: init.address || "",
      city: init.city || "",
      state: init.state || "",
      country: init.country || (mode === 'create' ? "India" : ""),
      services: init.services ? init.services.join(', ') : "",
      special_offer: init.special_offer || "",
    },
  });

  function changeFile(field: MediaField, file: File | null) {
    if (file && !acceptsFile(field, file)) {
      setStatus({ type: "error", message: "Choose a JPEG, PNG or WebP up to 5 MB. Brochures may also be PDF." });
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    setStatus(null);
    setApproved(false);
    const draft = file ? { file, preview: field === "brochure_url" ? undefined : URL.createObjectURL(file) } : null;
    setDrafts(previous => ({ ...previous, [field]: draft }));
  }

  function selectFile(event: React.ChangeEvent<HTMLInputElement>, field: MediaField) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) changeFile(field, file);
  }

  const onSubmit = async (data: BusinessFormValues) => {
    if (!approved || isSubmitting) return;
    setIsSubmitting(true);
    setStatus(null);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        throw new Error(`You must be logged in to ${mode === 'create' ? 'create' : 'update'} a business.`);
      }

      // Convert comma-separated services to array
      const servicesArray = data.services
        .split(',')
        .map(s => s.trim())
        .filter(s => s.length > 0);

      const media: Partial<Record<MediaField, string | null>> = {};
      const businessId = mode === "edit" ? initialData?.id : undefined;
      if (mode === "edit" && !businessId) throw new Error("Missing business ID.");
      for (const field of MEDIA_FIELDS) {
        const draft = drafts[field];
        if (draft === null) media[field] = null;
        else if (draft) media[field] = await storePrivateFile(field, draft.file, businessId);
      }

      const cleanPayload = {
        publish: approved,
        brand_name: data.brand_name,
        category: data.category,
        tagline: data.tagline || null,
        description: data.description,
        contact_email: data.contact_email,
        contact_phone: data.contact_phone || null,
        website_url: data.website_url || null,
        address: data.address || null,
        city: data.city || null,
        state: data.state || null,
        country: data.country || null,
        ym_designation: init.ym_designation || null,
        services: servicesArray,
        special_offer: data.special_offer || null,
        ...media,
        gallery_urls: init.gallery_urls || null,
      };

      if (mode === 'create') {
        const result = await addBusiness(cleanPayload);
        if (!result.success) throw new Error(result.error || "Failed to create profile.");
      } else {
        if (!initialData?.id) throw new Error("Missing business ID for update.");
        const result = await updateBusiness(initialData.id, cleanPayload);
        if (result.error) throw new Error(result.error);
      }

      setStatus({ type: "success", message: `Business profile ${mode === 'create' ? 'created' : 'updated'} successfully! Redirecting...` });
      
      setTimeout(() => {
        router.push('/dashboard');
      }, 1500);

    } catch (error) {
      const errMsg = error instanceof Error ? error.message : "Failed to create business profile.";
      console.error(error);
      setStatus({ type: "error", message: errMsg });
      setIsSubmitting(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-10 text-center">
          <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <Briefcase className="w-8 h-8 text-blue-700" />
          </div>
          <h1 className="text-3xl md:text-4xl font-black text-blue-950 mb-3">{mode === 'create' ? 'Create' : 'Edit'} Your Business Profile</h1>
          <p className="text-slate-600 text-lg">{mode === 'create' ? 'Set up' : 'Update'} your presence in the {"Y's Men's"} International Business Directory</p>
        </div>

        <AnimatePresence>
          {status && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className={`mb-8 p-4 rounded-xl flex items-center gap-3 border ${
                status.type === "success" 
                  ? "bg-emerald-50 border-emerald-200 text-emerald-800" 
                  : "bg-rose-50 border-rose-200 text-rose-800"
              }`}
            >
              {status.type === "success" ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
              <span className="font-medium">{status.message}</span>
            </motion.div>
          )}
        </AnimatePresence>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8 pb-20">
          
          {/* Section 1: Basic Information */}
          <section className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 space-y-6">
            <h2 className="text-xl font-bold text-blue-950 flex items-center gap-2">
              <span className="w-1.5 h-6 bg-blue-600 rounded-full"></span>
              Basic Information
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-blue-950">Brand Name *</label>
                <input 
                  {...register("brand_name")}
                  className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all text-slate-900"
                  placeholder="e.g. Acme Corp"
                />
                {errors.brand_name && <p className="text-xs text-rose-600 font-medium">{errors.brand_name.message}</p>}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-blue-950">Category *</label>
                <select 
                  {...register("category")}
                  className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all text-slate-900 bg-white"
                >
                  <option value="">Select a category</option>
                  {CATEGORIES.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
                {errors.category && <p className="text-xs text-rose-600 font-medium">{errors.category.message}</p>}
              </div>

              <div className="space-y-2 md:col-span-2">
                <label className="text-sm font-bold text-blue-950">Tagline</label>
                <input 
                  {...register("tagline")}
                  className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all text-slate-900"
                  placeholder="A short, catchy phrase about your business"
                />
                {errors.tagline && <p className="text-xs text-rose-600 font-medium">{errors.tagline.message}</p>}
              </div>

              <div className="space-y-2 md:col-span-2">
                <label className="text-sm font-bold text-blue-950">Description *</label>
                <textarea 
                  {...register("description")}
                  rows={4}
                  className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all text-slate-900"
                  placeholder="Tell us about what you do..."
                />
                {errors.description && <p className="text-xs text-rose-600 font-medium">{errors.description.message}</p>}
              </div>
            </div>
          </section>

          {/* Section 2: Contact & Location */}
          <section className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 space-y-6">
            <h2 className="text-xl font-bold text-blue-950 flex items-center gap-2">
              <span className="w-1.5 h-6 bg-emerald-500 rounded-full"></span>
              Contact & Location
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-blue-950">Public business email *</label>
                <input 
                  {...register("contact_email")}
                  type="email"
                  className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all text-slate-900"
                />
                {errors.contact_email && <p className="text-xs text-rose-600 font-medium">{errors.contact_email.message}</p>}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-blue-950">Public business phone (optional)</label>
                <input 
                  {...register("contact_phone")}
                  className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all text-slate-900"
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <label className="text-sm font-bold text-blue-950">Website URL</label>
                <input 
                  {...register("website_url")}
                  placeholder="https://..."
                  className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all text-slate-900"
                />
                {errors.website_url && <p className="text-xs text-rose-600 font-medium">{errors.website_url.message}</p>}
              </div>

              <div className="space-y-2 md:col-span-2">
                <label className="text-sm font-bold text-blue-950">Address</label>
                <textarea 
                  {...register("address")}
                  rows={2}
                  className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all text-slate-900"
                />
                <p className="text-xs text-slate-500 mt-1">
                  The business address entered here will be publicly visible in the directory. Do not enter a private residential address unless you want it displayed publicly. You may publish only your City and State instead of a full street address if preferred.
                </p>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-blue-950">City</label>
                <input 
                  {...register("city")}
                  className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all text-slate-900"
                  placeholder="e.g. Thiruvananthapuram"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-blue-950">State</label>
                <input 
                  {...register("state")}
                  className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all text-slate-900"
                  placeholder="e.g. Kerala"
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <label className="text-sm font-bold text-blue-950">Country</label>
                <input 
                  {...register("country")}
                  className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all text-slate-900"
                  placeholder="e.g. India"
                />
              </div>

              <div className="md:col-span-2 rounded-xl border border-blue-100 bg-blue-50/70 p-4">
                <p className="text-xs font-black uppercase tracking-wider text-blue-600">Club affiliation</p>
                <p className="mt-1 text-sm font-bold text-blue-950">{init.ym_club || init.club || "Derived from your approved member profile"}</p>
                <p className="mt-1 text-xs text-blue-700">District, zone, and SWIR region are assigned automatically and cannot be entered here.</p>
              </div>
            </div>
          </section>

          {/* Section 3: Details */}
          <section className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 space-y-6">
            <h2 className="text-xl font-bold text-blue-950 flex items-center gap-2">
              <span className="w-1.5 h-6 bg-amber-500 rounded-full"></span>
              Details & Services
            </h2>
            
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-blue-950">Services * <span className="text-slate-500 font-normal">(Comma-separated)</span></label>
                <input 
                  {...register("services")}
                  placeholder="e.g. Consulting, Web Design, Marketing"
                  className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all text-slate-900"
                />
                {errors.services && <p className="text-xs text-rose-600 font-medium">{errors.services.message}</p>}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-blue-950">Special Offer / Member Discount</label>
                <input 
                  {...register("special_offer")}
                  placeholder="e.g. 15% off for Y's Men's International Members"
                  className="w-full px-4 py-2 rounded-lg border border-amber-300 bg-amber-50/50 focus:ring-2 focus:ring-amber-500 outline-none transition-all text-slate-900 placeholder:text-amber-700/50"
                />
              </div>
            </div>
          </section>

          {/* Section 4: Media Uploads */}
          <section className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 space-y-8">
            <h2 className="text-xl font-bold text-blue-950 flex items-center gap-2">
              <span className="w-1.5 h-6 bg-red-600 rounded-full"></span>
              Media & Files
            </h2>
            <p className="text-sm leading-6 text-slate-600">New files stay on your device until you publish. You can remove them before submitting. Choose JPEG, PNG or WebP up to 5 MB, or PDF for a brochure. Removing a file from a listing will hide it when you publish changes. For older public links, contact the regional office.</p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              {/* Primary Showcase Image Upload */}
              <div className="space-y-4 md:col-span-2">
                <label className="text-sm font-bold text-blue-950 block">Primary Showcase / Cover Image</label>
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
                  <div className="w-full sm:w-64 h-36 rounded-xl bg-slate-50 border-2 border-dashed border-slate-200 flex items-center justify-center overflow-hidden relative shadow-sm">
                    {primaryImageUrl ? (
                      <img src={primaryImageUrl} alt="Cover Showcase" className="w-full h-full object-cover" />
                    ) : (
                      <ImageIcon className="w-8 h-8 text-slate-300" />
                    )}
                  </div>
                  <label className="cursor-pointer px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-sm font-bold transition-all flex items-center gap-2">
                    <Upload className="w-4 h-4" />
                    Upload Cover Image
                    <input 
                      type="file" 
                      className="hidden" 
                      accept="image/jpeg,image/png,image/webp"
                      disabled={isSubmitting}
                      onChange={(e) => selectFile(e, "primary_image_url")}
                    />
                  </label>
                </div>
                {drafts.primary_image_url && <p className="text-sm break-all text-slate-600">{drafts.primary_image_url.file.name}</p>}
                {(drafts.primary_image_url || (drafts.primary_image_url === undefined && init.primary_image_url)) && (
                  <button type="button" disabled={isSubmitting} className="text-sm font-semibold underline"
                    onClick={() => changeFile("primary_image_url", null)}>
                    Remove cover image
                  </button>
                )}
                {drafts.primary_image_url === null && <p className="text-sm text-amber-800">Will be removed on publish.</p>}
                {drafts.primary_image_url !== undefined && (
                  <button type="button" disabled={isSubmitting} className="ml-3 text-sm underline"
                    onClick={() => { setApproved(false); setDrafts(previous => ({ ...previous, primary_image_url: undefined })); }}>
                    Undo cover image change
                  </button>
                )}
              </div>

              {/* Logo Upload */}
              <div className="space-y-4">
                <label className="text-sm font-bold text-blue-950 block">Company Logo</label>
                <div className="flex items-center gap-6">
                  <div className="w-24 h-24 rounded-xl bg-slate-50 border-2 border-dashed border-slate-200 flex items-center justify-center overflow-hidden relative">
                    {logoUrl ? (
                      <img src={logoUrl} alt="Logo" className="w-full h-full object-contain" />
                    ) : (
                      <ImageIcon className="w-8 h-8 text-slate-300" />
                    )}
                  </div>
                  <label className="cursor-pointer px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-sm font-bold transition-all flex items-center gap-2">
                    <Upload className="w-4 h-4" />
                    Upload Logo
                    <input 
                      type="file" 
                      className="hidden" 
                      accept="image/jpeg,image/png,image/webp"
                      disabled={isSubmitting}
                      onChange={(e) => selectFile(e, "logo_url")}
                    />
                  </label>
                </div>
                {drafts.logo_url && <p className="text-sm break-all text-slate-600">{drafts.logo_url.file.name}</p>}
                {(drafts.logo_url || (drafts.logo_url === undefined && init.logo_url)) && (
                  <button type="button" disabled={isSubmitting} className="text-sm font-semibold underline"
                    onClick={() => changeFile("logo_url", null)}>
                    Remove logo
                  </button>
                )}
                {drafts.logo_url === null && <p className="text-sm text-amber-800">Will be removed on publish.</p>}
                {drafts.logo_url !== undefined && (
                  <button type="button" disabled={isSubmitting} className="ml-3 text-sm underline"
                    onClick={() => { setApproved(false); setDrafts(previous => ({ ...previous, logo_url: undefined })); }}>
                    Undo logo change
                  </button>
                )}
              </div>

              {/* Brochure Upload */}
              <div className="space-y-4">
                <label className="text-sm font-bold text-blue-950 block">Company Brochure (PDF/Image)</label>
                <div className="flex items-center gap-6">
                  <div className="w-24 h-24 rounded-xl bg-slate-50 border-2 border-dashed border-slate-200 flex items-center justify-center overflow-hidden relative">
                    {brochureUrl ? (
                      <div className="text-emerald-600 text-sm font-bold text-center p-2">
                        <CheckCircle2 className="w-8 h-8 mx-auto mb-1" />
                        {drafts.brochure_url ? "Selected" : "Published"}
                      </div>
                    ) : (
                      <Briefcase className="w-8 h-8 text-slate-300" />
                    )}
                  </div>
                  <label className="cursor-pointer px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-sm font-bold transition-all flex items-center gap-2">
                    <Upload className="w-4 h-4" />
                    Upload Brochure
                    <input 
                      type="file" 
                      className="hidden" 
                      accept="application/pdf,image/jpeg,image/png,image/webp"
                      disabled={isSubmitting}
                      onChange={(e) => selectFile(e, "brochure_url")}
                    />
                  </label>
                </div>
                {drafts.brochure_url && <p className="text-sm break-all text-slate-600">{drafts.brochure_url.file.name}</p>}
                {(drafts.brochure_url || (drafts.brochure_url === undefined && init.brochure_url)) && (
                  <button type="button" disabled={isSubmitting} className="text-sm font-semibold underline"
                    onClick={() => changeFile("brochure_url", null)}>
                    Remove brochure
                  </button>
                )}
                {drafts.brochure_url === null && <p className="text-sm text-amber-800">Will be removed on publish.</p>}
                {drafts.brochure_url !== undefined && (
                  <button type="button" disabled={isSubmitting} className="ml-3 text-sm underline"
                    onClick={() => { setApproved(false); setDrafts(previous => ({ ...previous, brochure_url: undefined })); }}>
                    Undo brochure change
                  </button>
                )}
              </div>
            </div>
          </section>

          <section className="space-y-3 rounded-2xl border border-blue-200 bg-blue-50 p-5 text-sm leading-6 text-blue-950">
            <h2 className="text-lg font-bold">Review what everyone can see</h2>
            <p>Your name, club affiliation, business information, business email and any phone, address or files you include will be public. Leave optional fields blank to keep them private. Remove personal contact details before saving.</p>
            <label className="flex items-start gap-3 font-semibold">
              <input type="checkbox" required checked={approved} onChange={e => setApproved(e.target.checked)} className="mt-1 size-5 shrink-0" />
              I am authorised to publish these details and agree to their public display.
            </label>
            <Link target="_blank" className="underline" href="/privacy#requests">Corrections and withdrawal</Link>
          </section>

          {/* Fixed Submit Footer */}
          <div className="pt-8 sticky bottom-0 bg-white/80 backdrop-blur-md p-4 rounded-t-3xl border-t border-slate-100 flex justify-end shadow-[0_-10px_40px_-15px_rgba(0,0,0,0.1)]">
            <button 
              type="submit" 
              disabled={!approved || isSubmitting}
              className="px-12 py-4 bg-blue-950 hover:bg-black text-white rounded-full font-bold transition-all shadow-xl hover:shadow-black/20 flex items-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  {mode === 'create' ? 'Creating Profile...' : 'Saving Changes...'}
                </>
              ) : (
                mode === 'create' ? "Publish business profile" : "Publish changes"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
