import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Role = "student" | "admin";

export interface User {
  id: string;
  studentId: string;
  name: string;
  email: string;
  role: Role;
  hasVotedIn: string[];
}

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (studentId: string, password: string) => Promise<User>;
  loginAsAdmin: () => Promise<User>;
  logout: () => void;
  markVoted: (electionId: string) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);
const STORAGE_KEY = "kr_vote_user";

const MOCK_USERS: Record<string, { password: string; user: User }> = {
  "RTI/2024/001": {
    password: "vote2026",
    user: {
      id: "u_001",
      studentId: "RTI/2024/001",
      name: "Amani Otieno",
      email: "amani.o@students.rti.ac.ke",
      role: "student",
      hasVotedIn: [],
    },
  },
  "ADMIN": {
    password: "admin",
    user: {
      id: "u_admin",
      studentId: "ADMIN",
      name: "Returning Officer",
      email: "admin@rti.ac.ke",
      role: "admin",
      hasVotedIn: [],
    },
  },
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setUser(JSON.parse(raw));
    } catch {/* ignore */}
    setLoading(false);
  }, []);

  const persist = (u: User | null) => {
    setUser(u);
    if (typeof window !== "undefined") {
      if (u) localStorage.setItem(STORAGE_KEY, JSON.stringify(u));
      else localStorage.removeItem(STORAGE_KEY);
    }
  };

  const login = async (studentId: string, password: string) => {
    await new Promise((r) => setTimeout(r, 350));
    const record = MOCK_USERS[studentId.trim().toUpperCase()];
    if (!record || record.password !== password) {
      throw new Error("Invalid credentials. Try RTI/2024/001 / vote2026");
    }
    const fresh = { ...record.user, hasVotedIn: [...record.user.hasVotedIn] };
    persist(fresh);
    return fresh;
  };

  const loginAsAdmin = async () => {
    await new Promise((r) => setTimeout(r, 200));
    const fresh = { ...MOCK_USERS["ADMIN"].user };
    persist(fresh);
    return fresh;
  };

  const logout = () => persist(null);

  const markVoted = (electionId: string) => {
    if (!user) return;
    if (user.hasVotedIn.includes(electionId)) return;
    persist({ ...user, hasVotedIn: [...user.hasVotedIn, electionId] });
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, loginAsAdmin, logout, markVoted }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
