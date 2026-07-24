"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  User,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  Briefcase,
  Calendar,
  ShieldCheck,
} from "lucide-react";
import { signup } from "@/lib/auth";
import { registerSchema, type RegisterInput } from "@/lib/validators";
import { useAuthContext } from "@/context/AuthContext";
import { AuthLayout } from "@/components/layout/AuthLayout";
import { PasswordStrength } from "@/components/ui/PasswordStrength";
import toast from "react-hot-toast";

// NEXT_PUBLIC_API_URL is safe to expose: it is only the public API address,
// never a secret.
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

// SECURITY: frontend validation mirrors the backend password policy
// (8+ chars, uppercase, number, special character). See lib/validators.ts.
type FormData = RegisterInput;

export default function SignupPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const { setUser } = useAuthContext();
  const router = useRouter();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(registerSchema) });

  const password = watch("password", "");

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    try {
      const response = await signup({
        name: data.name,
        email: data.email,
        phone: data.phone,
        occupation: data.occupation,
        password: data.password,
      });
      setUser(response.user);
      toast.success("Account created. Let us set up your style profile.");
      router.push("/onboarding");
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Could not create account";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const fieldClass =
    "w-full h-12 bg-white rounded-lg text-[13px] font-sans font-light text-obsidian placeholder:text-stone/50 focus:outline-none focus:shadow-[0_0_0_3px_rgba(15,123,111,0.15)] focus:border-emerald transition-all pl-10 pr-3.5";

  const borderNormal = "0.5px solid #E5E3DC";
  const borderError = "1px solid #C4314B";

  const iconClass =
    "absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-stone pointer-events-none";

  return (
    <AuthLayout
      heroHeading={
        <>
          <span className="text-ivory/90">Your style journey</span>
          <br />
          <span className="text-emerald">starts here.</span>
        </>
      }
      heroSubtext="AI-powered styling from your own wardrobe. No shopping required."
    >
      <h2 className="font-serif italic text-[32px] text-obsidian leading-none mb-1.5">
        Create your account
      </h2>
      <p className="text-[12px] font-sans font-light text-stone mb-7">
        Free forever. No credit card needed.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5">
        <div>
          <div className="relative">
            <User className={iconClass} />
            <input
              {...register("name")}
              placeholder="Full name"
              className={fieldClass}
              style={{ border: errors.name ? borderError : borderNormal }}
            />
          </div>
          {errors.name && (
            <p className="mt-1 text-[11px] font-sans text-ruby">
              {errors.name.message}
            </p>
          )}
        </div>

        <div>
          <div className="relative">
            <Mail className={iconClass} />
            <input
              {...register("email")}
              type="email"
              placeholder="Email address"
              className={fieldClass}
              style={{ border: errors.email ? borderError : borderNormal }}
            />
          </div>
          {errors.email && (
            <p className="mt-1 text-[11px] font-sans text-ruby">
              {errors.email.message}
            </p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="relative">
            <Phone className={iconClass} />
            <input
              {...register("phone")}
              placeholder="Phone (optional)"
              className={fieldClass}
              style={{ border: borderNormal }}
            />
          </div>
          <div className="relative">
            <Calendar className={iconClass} />
            <input
              {...register("age")}
              type="number"
              placeholder="Age"
              className={fieldClass}
              style={{ border: borderNormal }}
            />
          </div>
        </div>

        <div className="relative">
          <Briefcase className={iconClass} />
          <input
            {...register("occupation")}
            placeholder="Profession"
            className={fieldClass}
            style={{ border: borderNormal }}
          />
        </div>

        <div>
          <div className="relative">
            <Lock className={iconClass} />
            <input
              {...register("password")}
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              className={`${fieldClass} pr-10`}
              style={{ border: errors.password ? borderError : borderNormal }}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-stone hover:text-obsidian transition-colors"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
          <PasswordStrength password={password} />
          {errors.password && (
            <p className="mt-1 text-[11px] font-sans text-ruby">
              {errors.password.message}
            </p>
          )}
        </div>

        <div>
          <div className="relative">
            <ShieldCheck className={iconClass} />
            <input
              {...register("confirmPassword")}
              type={showConfirm ? "text" : "password"}
              placeholder="Confirm password"
              className={`${fieldClass} pr-10`}
              style={{
                border: errors.confirmPassword ? borderError : borderNormal,
              }}
            />
            <button
              type="button"
              onClick={() => setShowConfirm(!showConfirm)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-stone hover:text-obsidian transition-colors"
              aria-label={showConfirm ? "Hide password" : "Show password"}
            >
              {showConfirm ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
          {errors.confirmPassword && (
            <p className="mt-1 text-[11px] font-sans text-ruby">
              {errors.confirmPassword.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full h-12 bg-obsidian text-ivory text-[13px] font-sans font-medium tracking-[0.04em] rounded-lg hover:bg-obsidian/90 transition-colors disabled:opacity-40 flex items-center justify-center gap-2 mt-1"
        >
          {loading ? (
            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
              />
            </svg>
          ) : (
            "Create account"
          )}
        </button>
      </form>

      <div className="flex items-center gap-3 my-5">
        <div className="flex-1 h-px bg-parchment" />
        <span className="text-[11px] font-sans text-stone">or continue with</span>
        <div className="flex-1 h-px bg-parchment" />
      </div>

      <button
        type="button"
        className="w-full h-12 flex items-center justify-center gap-2.5 bg-white rounded-lg text-[13px] font-sans font-normal text-obsidian hover:bg-parchment/20 transition-colors"
        style={{ border: "0.5px solid #E5E3DC" }}
        onClick={() => {
          // SECURITY: Google OAuth - full redirect to the backend, which owns
          // the OAuth secret. No tokens are handled by frontend JS.
          window.location.href = `${API_URL}/auth/google`;
        }}
      >
        <svg width="18" height="18" viewBox="0 0 18 18" xmlns="http://www.w3.org/2000/svg">
          <path fill="#4285F4" d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.716v2.259h2.908C16.658 14.422 17.64 12.114 17.64 9.2z" />
          <path fill="#34A853" d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332C2.438 15.983 5.482 18 9 18z" />
          <path fill="#FBBC05" d="M3.964 10.71c-.18-.54-.282-1.117-.282-1.71 0-.593.102-1.17.282-1.71V4.958H.957C.347 6.173 0 7.548 0 9s.348 2.827.957 4.042l3.007-2.332z" />
          <path fill="#EA4335" d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0 5.482 0 2.438 2.017.957 4.958L3.964 6.29C4.672 4.163 6.656 3.58 9 3.58z" />
        </svg>
        Continue with Google
      </button>

      <p className="text-center text-[11px] font-sans text-stone mt-5">
        Already have an account?{" "}
        <Link
          href="/login"
          className="text-emerald hover:underline underline-offset-2"
        >
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}
