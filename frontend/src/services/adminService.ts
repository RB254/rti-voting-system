import api from "./api";
import { Election } from "../context/ElectionContext";

export const adminService = {
  createElection: async (electionData: Omit<Election, "id">): Promise<Election> => {
    const response = await api.post<Election>("/admin/elections", electionData);
    return response.data;
  },

  updateElection: async (id: string, electionData: Partial<Election>): Promise<Election> => {
    const response = await api.put<Election>(`/admin/elections/${id}`, electionData);
    return response.data;
  },

  deleteElection: async (id: string): Promise<void> => {
    await api.delete(`/admin/elections/${id}`);
  },

  getAuditLogs: async (): Promise<any[]> => {
    const response = await api.get<any[]>("/admin/audit-logs");
    return response.data;
  },

  getStudents: async (): Promise<any[]> => {
    const response = await api.get<any[]>("/admin/students");
    return response.data;
  }
};
