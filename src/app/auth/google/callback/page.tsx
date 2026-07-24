"use client";

// SECURITY: Google OAuth callback.
//
// Preferred flow (implemented): the backend completes the OAuth exchange, sets
// the session as an HttpOnly cookie, and redirects here WITHOUT any token in
// the URL. This page simply confirms the session via /auth/me and forwards the
// user. Tokens in URLs leak through browser history, referrer headers, proxy
// and server logs, which is why this approach is more secure.
//
// Fallback flow (tolerated): if the backend redirects with ?token=..., the
// token is immediately exchanged server-side via POST /auth/google, which sets
// the HttpOnly cookie. The token is never persisted client-side and the URL is
// scrubbed with history.replaceState so it does not stay in history.

import React, { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { getCurrentUser, googleAuth } from "@/lib/auth";
import { useAuthContext } from "@/context/AuthContext";

const CallbackHandler = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setUser } = useAuthContext();
  const [failed, setFailed] = useState(false);
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;

    const complete = async () => {
      try {
        const urlToken = searchParams.get("token");
        if (urlToken) {
          // Scrub the token from the address bar and history immediately.
          window.history.replaceState({}, "", "/auth/google/callback");
          await googleAuth(urlToken);
        }
        const user = await getCurrentUser();
        setUser(user);
        router.replace(user.onboardingComplete ? "/dashboard" : "/onboarding");
      } catch {
        setFailed(true);
      }
    };
    complete();
  }, [router, searchParams, setUser]);

  if (failed) {
    return (
      <div className="min-h-screen bg-ivory flex flex-col items-center justify-center text-center px-6">
        <h1 className="font-serif italic text-[32px] text-obsidian mb-3">
          Sign in failed
        </h1>
        <p className="text-[13px] font-sans font-light text-stone mb-6">
          We could not complete Google sign-in. Please try again.
        </p>
        <button
          onClick={() => router.replace("/login")}
          className="h-12 px-6 bg-obsidian text-ivory text-[13px] font-sans font-medium tracking-[0.02em] rounded-lg hover:bg-obsidian/90 transition-colors"
        >
          Back to sign in
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ivory flex flex-col items-center justify-center">
      <div className="w-3 h-3 rounded-full bg-emerald animate-loading-dot" />
      <p className="font-serif italic text-[24px] text-obsidian mt-4">
        Signing you in
      </p>
    </div>
  );
};

export default function GoogleCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-ivory flex items-center justify-center">
          <div className="w-3 h-3 rounded-full bg-emerald animate-loading-dot" />
        </div>
      }
    >
      <CallbackHandler />
    </Suspense>
  );
}
