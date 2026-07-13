"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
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
import { useAuthContext } from "@/context/AuthContext";
import { AuthLayout } from "@/components/layout/AuthLayout";
import toast from "react-hot-toast";

const schema = z
  .object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    email: z.string().email("Enter a valid email"),
    phone: z.string().optional(),
    age: z.string().optional(),
    occupation: z.string().optional(),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type FormData = z.infer<typeof schema>;

const getPasswordStrength = (password: string) => {
  if (!password) return { score: 0, label: "" };
  let score = 0;
  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password) || /[^A-Za-z0-9]/.test(password)) score += 1;
  const labels = ["Too short", "Weak", "Fair", "Good", "Strong"];
  return { score, label: labels[score] };
};

const strengthColors = ["#C4314B", "#C4314B", "#C9A86C", "#14B8A6", "#0F7B6F"];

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
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const password = watch("password", "");
  const strength = getPasswordStrength(password);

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
          {password && (
            <div className="mt-2">
              <div className="flex gap-1">
                {[1, 2, 3, 4].map((step) => (
                  <div
                    key={step}
                    className="h-0.5 flex-1 rounded-full transition-colors duration-200"
                    style={{
                      backgroundColor:
                        strength.score >= step
                          ? strengthColors[strength.score]
                          : "#E5E3DC",
                    }}
                  />
                ))}
              </div>
              <p
                className="mt-1 text-[11px] font-sans font-light"
                style={{ color: strengthColors[strength.score] }}
              >
                {strength.label}
              </p>
            </div>
          )}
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
