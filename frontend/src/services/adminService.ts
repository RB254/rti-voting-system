import api from "./api";
import { Election } from "../context/ElectionContext";
import { User } from "../context/AuthContext";

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

export const adminService = {
  createElection: async (electionData: Omit<Election, "id">): Promise<Election> => {
    const response = await api.post<ApiResponse<Election>>("/admin/elections", electionData);
    return response.data.data;
  },

  updateElection: async (id: string, electionData: Partial<Election>): Promise<Election> => {
    const response = await api.put<ApiResponse<Election>>(`/admin/elections/${id}`, electionData);
    return response.data.data;
  },

  deleteElection: async (id: string): Promise<void> => {
    await api.delete(`/admin/elections/${id}`);
  },

  getAuditLogs: async (): Promise<any[]> => {
    const response = await api.get<ApiResponse<any[]>>("/admin/audit-logs");
    return response.data.data;
  },

  getUsers: async (): Promise<User[]> => {
    const response = await api.get<ApiResponse<User[]>>("/admin/users");
    return response.data.data;
  },

  updateUserStatus: async (id: string, status: string): Promise<User> => {
    const response = await api.put<ApiResponse<User>>(`/admin/users/${id}/status`, { status });
    return response.data.data;
  },

  updateUserRole: async (id: string, role: string): Promise<User> => {
    const response = await api.put<ApiResponse<User>>(`/admin/users/${id}/role`, { role });
    return response.data.data;
  }
};
