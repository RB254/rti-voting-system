import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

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

/** A de-identified ballot record — no studentId attached. */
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
  /** Atomic ballot cast: validates hasVotedIn, then commits all records or rolls back. */
  castBallot: (args: {
    electionId: string;
    selections: Record<string, string>; // positionId -> candidateId
    hasVotedIn: string[];
  }) => Promise<VoteRecord[]>;
  addElection: (e: Omit<Election, "id" | "status">) => void;
  resultsFor: (electionId: string) => Record<string, Record<string, number>>;
}

const ElectionContext = createContext<ElectionContextValue | null>(null);
const VOTES_KEY = "kr_vote_records";
const ELECTIONS_KEY = "kr_vote_elections";

const SEED_ELECTIONS: Election[] = [
  {
    id: "el_2026_guild",
    title: "2026 Students' Guild Elections",
    description: "Elect your Guild leadership for the 2026/27 academic year.",
    status: "active",
    opensAt: "2026-06-10T08:00:00Z",
    closesAt: "2026-06-20T17:00:00Z",
    positions: [
      {
        id: "pos_president",
        title: "Guild President",
        candidates: [
          { id: "c_p1", name: "Brian Kiprotich", course: "Diploma in Railway Operations", manifesto: "Modernise hostels and expand the library hours." },
          { id: "c_p2", name: "Faith Wanjiru", course: "BSc Transport Engineering", manifesto: "Affordable meals and reliable Wi-Fi across campus." },
          { id: "c_p3", name: "Mohamed Hassan", course: "Diploma in Signalling", manifesto: "Restore the inter-class football league and student welfare fund." },
        ],
      },
      {
        id: "pos_secretary",
        title: "Secretary General",
        candidates: [
          { id: "c_s1", name: "Aisha Njeri", course: "Certificate in Locomotive Tech", manifesto: "Transparent council minutes — published weekly." },
          { id: "c_s2", name: "Kevin Omondi", course: "Diploma in Permanent Way", manifesto: "Digitise all council communication." },
        ],
      },
      {
        id: "pos_academics",
        title: "Academics Director",
        candidates: [
          { id: "c_a1", name: "Diana Cherono", course: "BSc Railway Engineering", manifesto: "Past-paper repository and peer tutoring labs." },
          { id: "c_a2", name: "Joseph Mutua", course: "Diploma in Rolling Stock", manifesto: "Industry mentorship from Kenya Railways engineers." },
        ],
      },
    ],
  },
  {
    id: "el_2026_class_rep",
    title: "Class Representatives — Trimester II",
    description: "Choose your class representatives for the second trimester.",
    status: "upcoming",
    opensAt: "2026-07-01T08:00:00Z",
    closesAt: "2026-07-05T17:00:00Z",
    positions: [],
  },
  {
    id: "el_2025_sports",
    title: "Sports Captains 2025",
    description: "Concluded — captains for football, athletics & rugby.",
    status: "completed",
    opensAt: "2025-09-01T08:00:00Z",
    closesAt: "2025-09-05T17:00:00Z",
    positions: [],
  },
];

export function ElectionProvider({ children }: { children: ReactNode }) {
  const [elections, setElections] = useState<Election[]>(SEED_ELECTIONS);
  const [votes, setVotes] = useState<VoteRecord[]>([]);

  useEffect(() => {
    try {
      const v = localStorage.getItem(VOTES_KEY);
      if (v) setVotes(JSON.parse(v));
      const e = localStorage.getItem(ELECTIONS_KEY);
      if (e) setElections(JSON.parse(e));
    } catch {/* ignore */}
  }, []);

  const persistVotes = (v: VoteRecord[]) => {
    setVotes(v);
    if (typeof window !== "undefined") localStorage.setItem(VOTES_KEY, JSON.stringify(v));
  };
  const persistElections = (e: Election[]) => {
    setElections(e);
    if (typeof window !== "undefined") localStorage.setItem(ELECTIONS_KEY, JSON.stringify(e));
  };

  const castBallot: ElectionContextValue["castBallot"] = async ({ electionId, selections, hasVotedIn }) => {
    // Simulate atomic transaction
    await new Promise((r) => setTimeout(r, 600));
    if (hasVotedIn.includes(electionId)) {
      throw new Error("Ballot rejected: this voter has already voted in this election.");
    }
    const election = elections.find((e) => e.id === electionId);
    if (!election) throw new Error("Election not found.");
    const newRecords: VoteRecord[] = [];
    try {
      for (const position of election.positions) {
        const candidateId = selections[position.id];
        if (!candidateId) throw new Error(`No selection for ${position.title}`);
        newRecords.push({
          id: `v_${Math.random().toString(36).slice(2, 10)}`,
          electionId,
          positionId: position.id,
          candidateId,
          timestamp: new Date().toISOString(),
        });
      }
      persistVotes([...votes, ...newRecords]);
      return newRecords;
    } catch (err) {
      // Rollback — do not persist any partial records
      throw err;
    }
  };

  const addElection: ElectionContextValue["addElection"] = (e) => {
    const id = `el_${Date.now()}`;
    persistElections([...elections, { ...e, id, status: "upcoming" }]);
  };

  const resultsFor = (electionId: string) => {
    const out: Record<string, Record<string, number>> = {};
    for (const v of votes.filter((v) => v.electionId === electionId)) {
      out[v.positionId] ??= {};
      out[v.positionId][v.candidateId] = (out[v.positionId][v.candidateId] ?? 0) + 1;
    }
    return out;
  };

  return (
    <ElectionContext.Provider value={{ elections, votes, castBallot, addElection, resultsFor }}>
      {children}
    </ElectionContext.Provider>
  );
}

export function useElections() {
  const ctx = useContext(ElectionContext);
  if (!ctx) throw new Error("useElections must be used within ElectionProvider");
  return ctx;
}
