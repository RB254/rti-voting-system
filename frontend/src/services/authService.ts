import api from "./api";
import { User } from "../context/AuthContext";

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

interface LoginData {
  token: string;
  user: User;
}

export const authService = {
  register: async (userData: {
    studentId: string;
    name: string;
    email: string;
    password: string;
    role?: string;
    gender?: string;
    organization?: string;
  }): Promise<{ message: string }> => {
    const response = await api.post<ApiResponse<any>>("/auth/register", userData);
    return { message: response.data.message || "Registration successful" };
  },

  login: async (studentId: string, password: string): Promise<User> => {
    const response = await api.post<ApiResponse<LoginData>>("/auth/login", {
      studentId: studentId.trim().toUpperCase(),
      password,
    });
    localStorage.setItem("jwt_token", response.data.data.token);
    localStorage.setItem("token", response.data.data.token);
    return response.data.data.user;
  },

  getProfile: async (): Promise<User> => {
    const response = await api.get<ApiResponse<User>>("/auth/profile");
    return response.data.data;
  },

  logout: async (): Promise<void> => {
    try {
      const token = localStorage.getItem("jwt_token") || localStorage.getItem("token");
      if (token) {
        await api.post("/auth/logout");
      }
    } catch (error) {
      console.error("Logout call failed", error);
    } finally {
      localStorage.removeItem("jwt_token");
      localStorage.removeItem("token");
    }
  },
};
