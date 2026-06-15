import api from "./api";
import { VoteRecord } from "../context/ElectionContext";

export const voteService = {
  castBallot: async (electionId: string, selections: Record<string, string>): Promise<VoteRecord[]> => {
    // selections is a map of positionId -> candidateId
    const response = await api.post<VoteRecord[]>("/votes/cast", {
      electionId,
      selections
    });
    return response.data;
  },

  getResults: async (electionId: string): Promise<Record<string, Record<string, number>>> => {
    const response = await api.get<Record<string, Record<string, number>>>(`/votes/results/${electionId}`);
    return response.data;
  }
};
