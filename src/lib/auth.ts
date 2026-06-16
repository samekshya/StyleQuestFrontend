import api from "./api";
import Cookies from "js-cookie";
import type { AuthResponse, User, UserPreferences } from "@/types";

export const login = async (
  email: string,
  password: string
): Promise<AuthResponse> => {
  const response = await api.post<AuthResponse>("/auth/login", {
    email,
    password,
  });
  const { token, user } = response.data;
  Cookies.set("token", token, { expires: 7, sameSite: "strict" });
  return { token, user };
};

export const signup = async (data: {
  name: string;
  email: string;
  password: string;
  phone?: string;
  occupation?: string;
}): Promise<AuthResponse> => {
  const response = await api.post<AuthResponse>("/auth/signup", data);
  const { token, user } = response.data;
  Cookies.set("token", token, { expires: 7, sameSite: "strict" });
  return { token, user };
};

export const googleAuth = async (token: string): Promise<AuthResponse> => {
  const response = await api.post<AuthResponse>("/auth/google", { token });
  const { token: authToken, user } = response.data;
  Cookies.set("token", authToken, { expires: 7, sameSite: "strict" });
  return { token: authToken, user };
};

export const logout = (): void => {
  Cookies.remove("token");
};

export const getToken = (): string | undefined => {
  return Cookies.get("token");
};

export const getCurrentUser = async (): Promise<User> => {
  const response = await api.get<User>("/auth/me");
  return response.data;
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
