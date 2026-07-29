// SECURITY: HttpOnly cookie auth - this module no longer stores tokens with
// js-cookie. The backend sets the session as an HttpOnly cookie on
// login/signup/MFA validation, so an XSS payload cannot exfiltrate it.
import api from "./api";
import Cookies from "js-cookie";
import type { AuthResponse, LoginResult, User, UserPreferences } from "@/types";

// One-time cleanup: remove the legacy JS-readable token cookie left behind by
// earlier versions of the app so no stale credential remains in the browser.
const clearLegacyTokenCookie = (): void => {
  if (Cookies.get("token")) {
    Cookies.remove("token");
  }
};

export const login = async (
  email: string,
  password: string
): Promise<LoginResult> => {
  const response = await api.post<LoginResult>("/auth/login", {
    email,
    password,
  });
  clearLegacyTokenCookie();
  return response.data;
};

export const signup = async (data: {
  name: string;
  email: string;
  password: string;
  phone?: string;
  occupation?: string;
}): Promise<AuthResponse> => {
  const response = await api.post<AuthResponse>("/auth/signup", data);
  clearLegacyTokenCookie();
  return response.data;
};

export const googleAuth = async (token: string): Promise<AuthResponse> => {
  const response = await api.post<AuthResponse>("/auth/google", { token });
  clearLegacyTokenCookie();
  return response.data;
};

export const logout = async (): Promise<void> => {
  clearLegacyTokenCookie();
  try {
    // SECURITY: the HttpOnly cookie can only be cleared by the server.
    await api.post("/auth/logout");
  } catch {
    // Even if the request fails, local state is cleared by the caller.
  }
};

export const getCurrentUser = async (): Promise<User> => {
  // Backend wraps the payload as { success, user }; the raw Mongoose document
  // inside it does not always serialize its "id" virtual, so fall back to _id.
  const response = await api.get<{ success: boolean; user: User & { _id?: string } }>(
    "/auth/me"
  );
  const rawUser = response.data.user;
  return { ...rawUser, id: rawUser.id ?? rawUser._id ?? "" };
};

// SECURITY: TOTP MFA endpoints
export const mfaSetup = async (): Promise<{ qrCode: string; secret: string }> => {
  const response = await api.post<{ qrCode: string; secret: string }>(
    "/mfa/setup"
  );
  return response.data;
};

export const mfaVerify = async (token: string): Promise<void> => {
  await api.post("/mfa/verify", { token });
};

export const mfaValidate = async (
  token: string,
  tempToken: string
): Promise<AuthResponse> => {
  const response = await api.post<AuthResponse>("/mfa/validate", {
    token,
    tempToken,
  });
  return response.data;
};

export const mfaDisable = async (password: string): Promise<void> => {
  await api.delete("/mfa/disable", { data: { password } });
};

export const savePreferences = async (
  preferences: UserPreferences
): Promise<void> => {
  await api.post("/user/preferences", preferences);
};

export const updateProfile = async (
  data: Partial<User>
): Promise<User> => {
  const response = await api.put<User>("/user/profile", data);
  return response.data;
};
