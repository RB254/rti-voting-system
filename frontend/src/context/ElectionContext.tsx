import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { electionService } from "../services/electionService";
import { voteService } from "../services/voteService";
import { adminService } from "../services/adminService";

export interface Candidate {
  id: string;
  name: string;
  manifesto: string;
  course: string;
}

export interface Position {
  id: string;
  title: string;
  candidates: Candidate[];
}

export type ElectionStatus = "upcoming" | "active" | "completed";

export interface Election {
  id: string;
  title: string;
  description: string;
  status: ElectionStatus;
  opensAt: string;
  closesAt: string;
  positions: Position[];
}

export interface VoteRecord {
  id: string;
  electionId: string;
  positionId: string;
  candidateId: string;
  timestamp: string;
}

interface ElectionContextValue {
  elections: Election[];
  votes: VoteRecord[];
  loading: boolean;
  castBallot: (args: {
    electionId: string;
    selections: Record<string, string>;
    hasVotedIn: string[];
  }) => Promise<VoteRecord[]>;
  addElection: (e: Omit<Election, "id" | "status">) => Promise<void>;
  resultsFor: (electionId: string) => Promise<Record<string, Record<string, number>>>;
  refreshElections: () => Promise<void>;
}

const ElectionContext = createContext<ElectionContextValue | null>(null);

export function ElectionProvider({ children }: { children: ReactNode }) {
  const [elections, setElections] = useState<Election[]>([]);
  const [votes, setVotes] = useState<VoteRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const refreshElections = async () => {
    try {
      const activeElections = await electionService.getAllElections();
      setElections(activeElections);
    } catch (err) {
      console.error("Failed to fetch elections", err);
    }
  };

  useEffect(() => {
    const initElections = async () => {
      await refreshElections();
      setLoading(false);
    };
    initElections();
  }, []);

  const castBallot: ElectionContextValue["castBallot"] = async ({ electionId, selections }) => {
    const newRecords = await voteService.castBallot(electionId, selections);
    setVotes((prev) => [...prev, ...newRecords]);
    return newRecords;
  };

  const addElection: ElectionContextValue["addElection"] = async (e) => {
    await adminService.createElection(e);
    await refreshElections();
  };

  const resultsFor = async (electionId: string) => {
    return await voteService.getResults(electionId);
  };

  return (
    <ElectionContext.Provider value={{ elections, votes, loading, castBallot, addElection, resultsFor, refreshElections }}>
      {children}
    </ElectionContext.Provider>
  );
}

export function useElections() {
  const ctx = useContext(ElectionContext);
  if (!ctx) throw new Error("useElections must be used within ElectionProvider");
  return ctx;
}
