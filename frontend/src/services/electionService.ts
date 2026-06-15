import api from "./api";
import { Election } from "../context/ElectionContext";

export const electionService = {
  getActiveElections: async (): Promise<Election[]> => {
    const response = await api.get<Election[]>("/elections/active");
    return response.data;
  },

  getAllElections: async (): Promise<Election[]> => {
    const response = await api.get<Election[]>("/elections");
    return response.data;
  },

  getElectionById: async (id: string): Promise<Election> => {
    const response = await api.get<Election>(`/elections/${id}`);
    return response.data;
  }
};
