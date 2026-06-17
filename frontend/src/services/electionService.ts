import api from "./api";
import { Election } from "../context/ElectionContext";

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

export const electionService = {
  getActiveElections: async (): Promise<Election[]> => {
    const response = await api.get<ApiResponse<Election[]>>("/elections/active");
    return response.data.data;
  },

  getAllElections: async (): Promise<Election[]> => {
    const response = await api.get<ApiResponse<Election[]>>("/elections");
    return response.data.data;
  },

  getElectionById: async (id: string): Promise<Election> => {
    const response = await api.get<ApiResponse<Election>>(`/elections/${id}`);
    return response.data.data;
  }
};
