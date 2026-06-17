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
  register: async (userData: any): Promise<void> => {
    await api.post("/auth/register", userData);
  },

  login: async (studentId: string, password: string): Promise<User> => {
    const response = await api.post<ApiResponse<LoginData>>("/auth/login", { studentId, password });
    localStorage.setItem("jwt_token", response.data.data.token);
    return response.data.data.user;
  },
  
  getProfile: async (): Promise<User> => {
    const response = await api.get<ApiResponse<User>>("/auth/profile");
    return response.data.data;
  },
  
  logout: async (): Promise<void> => {
    try {
      await api.post("/auth/logout");
    } catch (error) {
      console.error("Logout failed on server", error);
    } finally {
      localStorage.removeItem("jwt_token");
    }
  }
};
