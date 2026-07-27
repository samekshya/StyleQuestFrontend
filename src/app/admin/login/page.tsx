"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter } from "next/navigation";
import { ShieldCheck, Mail, Lock, Eye, EyeOff } from "lucide-react";
import { login } from "@/lib/auth";
import { useAuthContext } from "@/context/AuthContext";
import toast from "react-hot-toast";

const schema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});
type FormData = z.infer<typeof schema>;

const border = "0.5px solid #E5E3DC";

export default function AdminLoginPage() {
  const router = useRouter();
  const { setUser } = useAuthContext();
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    try {
      const res = await login(data.email, data.password);
      if (res.mfaRequired) {
        toast("Two-factor authentication required. Continue on the main sign-in page.");
        router.push("/login");
        return;
      }
      if (res.user.role !== "admin") {
        toast.error("Not authorised as admin");
        return;
      }
      setUser(res.user);
      router.replace("/admin/dashboard");
    } catch (err: unknown) {
      // SECURITY: account lockout and rate limit feedback without revealing
      // remaining attempts.
      const status = (err as { response?: { status?: number } })?.response
        ?.status;
      if (status === 423) {
        toast.error("Account temporarily locked. Try again later.");
      } else if (status === 429) {
        toast.error("Too many login attempts. Please wait 15 minutes.");
      } else {
        toast.error("Invalid credentials");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-ivory flex items-center justify-center">
      <div className="w-full max-w-[400px] px-8">
        <div className="flex flex-col items-center mb-10">
          <div className="flex items-center gap-2 mb-3">
            <ShieldCheck className="h-5 w-5 text-ruby" />
            <span className="font-sans text-[11px] font-medium text-stone uppercase tracking-[0.12em]">
              ADMIN
            </span>
          </div>
          <h1 className="font-serif italic text-[32px] text-obsidian">StyleQuest</h1>
          <p className="text-[12px] font-sans font-light text-stone mt-1">
            Administrative access only.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <div
              className="flex items-center h-12 bg-white rounded-lg overflow-hidden"
              style={{ border: errors.email ? "0.5px solid #C4314B" : border }}
            >
              <Mail className="h-4 w-4 text-stone ml-3.5 flex-shrink-0" />
              <input
                {...register("email")}
                type="email"
                placeholder="Admin email"
                className="flex-1 h-full px-3 text-[13px] font-sans font-light text-obsidian placeholder:text-stone/50 focus:outline-none bg-transparent"
              />
            </div>
            {errors.email && (
              <p className="text-[11px] font-sans text-ruby mt-1.5">{errors.email.message}</p>
            )}
          </div>

          <div>
            <div
              className="flex items-center h-12 bg-white rounded-lg overflow-hidden"
              style={{ border: errors.password ? "0.5px solid #C4314B" : border }}
            >
              <Lock className="h-4 w-4 text-stone ml-3.5 flex-shrink-0" />
              <input
                {...register("password")}
                type={showPass ? "text" : "password"}
                placeholder="Password"
                className="flex-1 h-full px-3 text-[13px] font-sans font-light text-obsidian placeholder:text-stone/50 focus:outline-none bg-transparent"
              />
              <button
                type="button"
                className="px-3.5"
                onClick={() => setShowPass((v) => !v)}
              >
                {showPass ? (
                  <EyeOff className="h-4 w-4 text-stone" />
                ) : (
                  <Eye className="h-4 w-4 text-stone" />
                )}
              </button>
            </div>
            {errors.password && (
              <p className="text-[11px] font-sans text-ruby mt-1.5">{errors.password.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-12 bg-obsidian text-ivory text-[13px] font-sans font-medium rounded-lg hover:bg-obsidian/90 transition-colors disabled:opacity-40 flex items-center justify-center gap-2 mt-2"
          >
            {loading ? (
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            ) : (
              <>
                <ShieldCheck className="h-4 w-4" />
                Sign in to admin
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
