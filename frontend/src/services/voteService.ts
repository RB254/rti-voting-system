import api from "./api";
import { VoteRecord } from "../context/ElectionContext";

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

export const voteService = {
  castBallot: async (electionId: string, selections: Record<string, string>): Promise<VoteRecord[]> => {
    const response = await api.post<ApiResponse<VoteRecord[]>>("/votes/cast", {
      electionId,
      selections
    });
    return response.data.data;
  },

  getResults: async (electionId: string): Promise<Record<string, Record<string, number>>> => {
    const response = await api.get<ApiResponse<Record<string, Record<string, number>>>>(`/votes/results/${electionId}`);
    return response.data.data;
  }
};
