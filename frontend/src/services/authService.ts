import api from "./api";
import { User } from "../context/AuthContext";

interface LoginResponse {
  token: string;
  user: User;
}

export const authService = {
  login: async (studentId: string, password: string): Promise<User> => {
    const response = await api.post<LoginResponse>("/auth/login", { studentId, password });
    localStorage.setItem("jwt_token", response.data.token);
    return response.data.user;
  },
  
  getProfile: async (): Promise<User> => {
    const response = await api.get<User>("/auth/profile");
    return response.data;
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
