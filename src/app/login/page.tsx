"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Mail, Lock, Eye, EyeOff } from "lucide-react";
import { login, mfaValidate } from "@/lib/auth";
import { loginSchema, type LoginInput } from "@/lib/validators";
import { useAuthContext } from "@/context/AuthContext";
import { AuthLayout } from "@/components/layout/AuthLayout";
import type { User } from "@/types";
import toast from "react-hot-toast";

// NEXT_PUBLIC_API_URL is safe to expose: it is only the public API address,
// never a secret.
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  // SECURITY: TOTP MFA - when the backend answers { mfaRequired: true } the
  // short-lived tempToken is held in React state only (never persisted).
  const [mfaTempToken, setMfaTempToken] = useState<string | null>(null);
  const [mfaCode, setMfaCode] = useState("");
  const { setUser } = useAuthContext();
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({ resolver: zodResolver(loginSchema) });

  const finishLogin = (user: User) => {
    // setUser runs before navigation so the destination route reads an
    // already-populated AuthContext on its first render. router.replace (not
    // push) keeps the login page out of history, so the back button cannot
    // return a signed-in user to it.
    setUser(user);
    toast.success("Welcome back!");
    if (user.onboardingComplete) {
      router.replace("/dashboard");
    } else {
      router.replace("/onboarding");
    }
  };

  const onSubmit = async (data: LoginInput) => {
    setLoading(true);
    try {
      const response = await login(data.email, data.password);
      if (response.mfaRequired) {
        setMfaTempToken(response.tempToken);
        return;
      }
      finishLogin(response.user);
    } catch (err: unknown) {
      const status = (err as { response?: { status?: number } })?.response
        ?.status;
      // SECURITY: account lockout UI - specific 423/429 messages, but never
      // reveal how many attempts remain.
      if (status === 423) {
        const data = (err as {
          response?: { data?: { retryAfterMinutes?: number } };
        })?.response?.data;
        toast.error(
          data?.retryAfterMinutes
            ? `Account temporarily locked. Try again in ${data.retryAfterMinutes} minutes.`
            : "Account temporarily locked. Try again later."
        );
      } else if (status === 429) {
        toast.error("Too many login attempts. Please wait 15 minutes.");
      } else {
        const message =
          (err as { response?: { data?: { message?: string } } })?.response
            ?.data?.message || "Invalid credentials";
        toast.error(message);
      }
    } finally {
      setLoading(false);
    }
  };

  const onSubmitMfa = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(mfaCode)) {
      toast.error("Enter the 6-digit code");
      return;
    }
    if (!mfaTempToken) return;
    setLoading(true);
    try {
      // SECURITY: on success the backend sets the final session as an
      // HttpOnly cookie; nothing is stored client-side.
      const response = await mfaValidate(mfaCode, mfaTempToken);
      setMfaTempToken(null);
      setMfaCode("");
      finishLogin(response.user);
    } catch {
      toast.error("Invalid or expired code. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Flow B: MFA login challenge - a full screen, not a modal.
  if (mfaTempToken) {
    return (
      <AuthLayout
        heroHeading={
          <>
            <span className="text-ivory/90">Dress with</span>
            <br />
            <span className="text-emerald">intention.</span>
          </>
        }
        heroSubtext="AI-powered styling from your own wardrobe. No shopping required."
      >
        <h2 className="font-serif italic text-[32px] text-obsidian leading-none mb-1.5">
          Two-Factor Authentication
        </h2>
        <p className="text-[12px] font-sans font-light text-stone mb-8">
          Enter the 6-digit code from your authenticator app
        </p>

        <form onSubmit={onSubmitMfa} className="space-y-4">
          <input
            value={mfaCode}
            onChange={(e) =>
              setMfaCode(e.target.value.replace(/\D/g, "").slice(0, 6))
            }
            inputMode="numeric"
            autoComplete="one-time-code"
            autoFocus
            placeholder="000000"
            className="w-full h-14 bg-white rounded-lg text-[24px] font-mono text-obsidian text-center tracking-[0.4em] placeholder:text-stone/30 focus:outline-none focus:shadow-[0_0_0_3px_rgba(15,123,111,0.15)] transition-all"
            style={{ border: "0.5px solid #E5E3DC" }}
          />
          <button
            type="submit"
            disabled={loading || mfaCode.length !== 6}
            className="w-full h-12 bg-emerald text-white text-[13px] font-sans font-medium rounded-lg hover:bg-emerald-dark transition-colors disabled:opacity-40"
          >
            {loading ? "Verifying" : "Verify code"}
          </button>
          <button
            type="button"
            onClick={() => {
              setMfaTempToken(null);
              setMfaCode("");
            }}
            className="w-full text-[11px] font-sans text-stone hover:text-obsidian transition-colors"
          >
            Back to sign in
          </button>
        </form>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      heroHeading={
        <>
          <span className="text-ivory/90">Dress with</span>
          <br />
          <span className="text-emerald">intention.</span>
        </>
      }
      heroSubtext="AI-powered styling from your own wardrobe. No shopping required."
    >
      <h2 className="font-serif italic text-[32px] text-obsidian leading-none mb-1.5">
        Welcome back
      </h2>
      <p className="text-[12px] font-sans font-light text-stone mb-8">
        Sign in to continue your style journey
      </p>

      <button
        type="button"
        className="w-full h-12 flex items-center justify-center gap-2.5 bg-white rounded-lg text-[13px] font-sans font-normal text-obsidian hover:bg-parchment/20 transition-colors mb-5"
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

      <div className="flex items-center gap-3 mb-5">
        <div className="flex-1 h-px bg-parchment" />
        <span className="text-[11px] font-sans text-stone">or continue with email</span>
        <div className="flex-1 h-px bg-parchment" />
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <div className="relative">
            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-stone pointer-events-none" />
            <input
              {...register("email")}
              type="email"
              placeholder="Email address"
              className="w-full h-12 pl-10 pr-4 bg-white rounded-lg text-[13px] font-sans font-light text-obsidian placeholder:text-stone/50 focus:outline-none focus:shadow-[0_0_0_3px_rgba(15,123,111,0.15)] focus:border-emerald transition-all"
              style={{
                border: errors.email ? "1px solid #C4314B" : "0.5px solid #E5E3DC",
              }}
            />
          </div>
          {errors.email && (
            <p className="mt-1.5 text-[11px] font-sans text-ruby">
              {errors.email.message}
            </p>
          )}
        </div>

        <div>
          <div className="relative">
            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-stone pointer-events-none" />
            <input
              {...register("password")}
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              className="w-full h-12 pl-10 pr-10 bg-white rounded-lg text-[13px] font-sans font-light text-obsidian placeholder:text-stone/50 focus:outline-none focus:shadow-[0_0_0_3px_rgba(15,123,111,0.15)] focus:border-emerald transition-all"
              style={{
                border: errors.password
                  ? "1px solid #C4314B"
                  : "0.5px solid #E5E3DC",
              }}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-stone hover:text-obsidian transition-colors"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
          {errors.password && (
            <p className="mt-1.5 text-[11px] font-sans text-ruby">
              {errors.password.message}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between">
          <div />
          <Link
            href="#"
            className="text-[11px] font-sans text-emerald hover:underline underline-offset-2"
          >
            Forgot password?
          </Link>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full h-12 bg-obsidian text-ivory text-[13px] font-sans font-medium rounded-lg hover:bg-obsidian/90 transition-colors disabled:opacity-40 flex items-center justify-center gap-2"
        >
          {loading ? (
            <svg
              className="animate-spin h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
            >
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
            "Sign in"
          )}
        </button>
      </form>

      <p className="text-center text-[11px] font-sans text-stone mt-6">
        No account yet?{" "}
        <Link href="/signup" className="text-emerald hover:underline underline-offset-2">
          Create one free
        </Link>
      </p>
    </AuthLayout>
  );
}
