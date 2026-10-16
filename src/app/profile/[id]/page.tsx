"use client";

import { ArrowLeft, Check, Upload, User } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import SkeletonLoading from "@/components/SkelitonLoading";
import { apiFetch } from "@/lib/api";
import { showToast } from "@/lib/toast";

export const dynamic = "force-dynamic";

export default function ProfilePage() {
  const params = useParams();
  const router = useRouter();
  const userId = params.id as string;

  const [avatar, setAvatar] = useState<string | null>(null);
  const [isUploaded, setIsUploaded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    department: "",
    jobTitle: "",
    phoneNumber: "",
    joinDate: "",
    biography: "",
  });

  useEffect(() => {
    const loadProfile = async () => {
      try {
        setLoading(true);
        const response = await apiFetch(`/profile/${userId}`);
        const result = await response.json();

        if (response.ok && result?.success) {
          const profile = result.data;
          if (profile.avatar_url) {
            setAvatar(profile.avatar_url);
            setIsUploaded(true);
          }
          setFormData({
            fullName: profile.name || "",
            email: profile.email || "",
            jobTitle: profile.job_title || "",
            department: profile.department || "",
            phoneNumber: profile.phone_number || "",
            joinDate: profile.join_date
              ? new Date(profile.join_date).toISOString().split("T")[0]
              : "",
            biography: profile.biography || "",
          });
        } else {
          showToast.error(result?.message || "Profile not found");
        }
      } catch (error) {
        console.error("Failed to load profile:", error);
        showToast.error("Error loading profile");
      } finally {
        setLoading(false);
      }
    };

    if (userId) {
      loadProfile();
    }
  }, [userId]);

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};

    if (!formData.fullName.trim()) newErrors.fullName = "Full name is required";
    if (!formData.email.trim()) newErrors.email = "Email is required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith("image/")) {
        showToast.warning("Please select a valid image file");
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new window.Image();
        img.onload = () => {
          const maxDim = 600;
          let { width, height } = img;
          if (width > height && width > maxDim) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else if (height > maxDim) {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
          const canvas = document.createElement("canvas");
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d");
          ctx?.drawImage(img, 0, 0, width, height);
          const compressed = canvas.toDataURL("image/jpeg", 0.85);
          setAvatar(compressed);
          setIsUploaded(true);
          showToast.success("Avatar image loaded. Click Save Changes to apply.");
        };
        img.onerror = () => {
          showToast.error("Failed to process image");
        };
        img.src = event.target?.result as string;
      };
      reader.onerror = () => {
        showToast.error("Error reading file");
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      showToast.warning("Please fill in the required fields");
      return;
    }

    try {
      setSaving(true);
      const response = await apiFetch(`/profile/${userId}`, {
        method: "PUT",
        body: JSON.stringify({
          fullName: formData.fullName || undefined,
          email: formData.email || undefined,
          department: formData.department || undefined,
          jobTitle: formData.jobTitle || undefined,
          phoneNumber: formData.phoneNumber || undefined,
          joinDate: formData.joinDate || undefined,
          biography: formData.biography || undefined,
          avatar: avatar || undefined,
          avatar_url: avatar || undefined,
        }),
      });
      const result = await response.json();

      if (response.ok && result?.success) {
        if (typeof window !== "undefined" && result.data) {
          const stored = localStorage.getItem("user");
          const parsed = stored ? JSON.parse(stored) : {};
          localStorage.setItem(
            "user",
            JSON.stringify({ ...parsed, ...result.data }),
          );
        }
        showToast.success("Profile saved successfully");
        setTimeout(() => {
          router.push("/dashboard/employee");
        }, 1200);
      } else {
        showToast.error(result?.message || "Error saving profile");
      }
    } catch (error) {
      console.error("Save error:", error);
      showToast.error("Failed to connect to server");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <SkeletonLoading />;
  }

  return (
    <div className="min-h-screen w-full bg-[#F4F9FD] overflow-y-auto">
      {/* Top Header Bar */}
      <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/95 backdrop-blur-md px-4 sm:px-8 py-3.5 shadow-2xs">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => router.back()}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 shadow-2xs"
              title="Back"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div>
              <h1 className="text-base sm:text-lg font-bold text-slate-900 font-michroma">
                Profile Settings
              </h1>
              <p className="text-xs text-slate-500 hidden sm:block">
                Manage your personal and professional profile
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="mx-auto max-w-5xl p-4 sm:p-6 lg:p-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Avatar and Credentials */}
          <div className="space-y-6">
            <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs">
              <div className="mb-5 flex flex-col items-center">
                <div
                  onClick={handleAvatarClick}
                  className="group relative mb-3 cursor-pointer"
                  title="Click to change photo"
                >
                  <div className="relative h-32 w-32 overflow-hidden rounded-2xl bg-slate-100 border-2 border-slate-200">
                    {avatar ? (
                      <img
                        src={avatar}
                        alt="Avatar"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-slate-100 text-slate-400">
                        <User className="h-16 w-16" />
                      </div>
                    )}
                  </div>

                  {isUploaded && (
                    <div className="absolute -bottom-1 -end-1 rounded-full bg-[#073933] p-1.5 shadow-md text-white border-2 border-white">
                      <Check className="h-3.5 w-3.5" />
                    </div>
                  )}

                  <div className="absolute inset-0 rounded-2xl bg-black/30 opacity-0 transition-all group-hover:opacity-100 flex items-center justify-center backdrop-blur-xs">
                    <Upload className="h-6 w-6 text-white" />
                  </div>
                </div>

                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleAvatarChange}
                  accept="image/*"
                  className="hidden"
                />

                <button
                  type="button"
                  onClick={handleAvatarClick}
                  className="text-xs font-semibold text-[#073933] hover:underline"
                >
                  Change Profile Photo
                </button>
                <p className="mt-1 text-center text-[11px] text-slate-400">
                  Recommended PNG/JPEG under 2MB
                </p>
              </div>

              <div className="space-y-4 pt-2 border-t border-slate-100">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleInputChange}
                    placeholder="e.g. Alex Morgan"
                    className={`text-sm w-full rounded-xl border bg-white px-3.5 py-2.5 text-slate-800 placeholder-slate-400 shadow-2xs transition-all focus:border-[#073933] focus:ring-2 focus:ring-[#073933]/15 focus:outline-none ${
                      errors.fullName
                        ? "border-red-400 focus:border-red-500 focus:ring-red-100"
                        : "border-slate-200"
                    }`}
                  />
                  {errors.fullName && (
                    <p className="text-red-500 text-xs mt-1">
                      {errors.fullName}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Email Address <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder="email@example.com"
                    className={`text-sm w-full rounded-xl border bg-white px-3.5 py-2.5 text-slate-800 placeholder-slate-400 shadow-2xs transition-all focus:border-[#073933] focus:ring-2 focus:ring-[#073933]/15 focus:outline-none ${
                      errors.email
                        ? "border-red-400 focus:border-red-500 focus:ring-red-100"
                        : "border-slate-200"
                    }`}
                  />
                  {errors.email && (
                    <p className="text-red-500 text-xs mt-1">{errors.email}</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Professional Details & Bio */}
          <div className="lg:col-span-2">
            <div className="rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-2xs">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-6 font-michroma">
                Professional Details
              </h2>

              <div className="space-y-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Job Title
                    </label>
                    <input
                      type="text"
                      name="jobTitle"
                      value={formData.jobTitle}
                      onChange={handleInputChange}
                      placeholder="e.g. Senior Strategy Lead"
                      className="text-sm w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-slate-800 placeholder-slate-400 shadow-2xs transition-all focus:border-[#073933] focus:ring-2 focus:ring-[#073933]/15 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Department
                    </label>
                    <input
                      type="text"
                      name="department"
                      value={formData.department}
                      onChange={handleInputChange}
                      placeholder="e.g. Product Design"
                      className="text-sm w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-slate-800 placeholder-slate-400 shadow-2xs transition-all focus:border-[#073933] focus:ring-2 focus:ring-[#073933]/15 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      name="phoneNumber"
                      value={formData.phoneNumber}
                      onChange={handleInputChange}
                      placeholder="+91 (555) 000-0000"
                      className="text-sm w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-slate-800 placeholder-slate-400 shadow-2xs transition-all focus:border-[#073933] focus:ring-2 focus:ring-[#073933]/15 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Join Date
                    </label>
                    <input
                      type="date"
                      name="joinDate"
                      value={formData.joinDate}
                      onChange={handleInputChange}
                      className="text-sm w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-slate-800 placeholder-slate-400 shadow-2xs transition-all focus:border-[#073933] focus:ring-2 focus:ring-[#073933]/15 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Biography & Focus
                  </label>
                  <textarea
                    name="biography"
                    value={formData.biography}
                    onChange={handleInputChange}
                    placeholder="Briefly describe your expertise, responsibilities, and professional trajectory..."
                    rows={5}
                    className="text-sm w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-slate-800 placeholder-slate-400 shadow-2xs transition-all focus:border-[#073933] focus:ring-2 focus:ring-[#073933]/15 focus:outline-none resize-none"
                  />
                </div>
              </div>

              <div className="mt-8 flex justify-end gap-3 pt-6 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => router.back()}
                  className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-xs font-semibold text-slate-700 transition-all hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={saving}
                  className="inline-flex items-center justify-center rounded-xl bg-[#073933] px-6 py-2.5 text-xs font-semibold text-white shadow-sm transition-all hover:bg-[#0b534b] active:scale-95 disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save Profile"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

