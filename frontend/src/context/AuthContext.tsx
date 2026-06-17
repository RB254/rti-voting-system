import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { authService } from "../services/authService";

export type Role = "Super Admin" | "Admin" | "Election Manager" | "Observer" | "Voter" | "student" | "staff" | "organization user";

export interface User {
  id: string;
  studentId: string;
  name: string;
  email: string;
  role: Role;
  status: "Pending Approval" | "Active" | "Suspended";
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

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem("jwt_token");
      if (token) {
        try {
          const profile = await authService.getProfile();
          setUser(profile);
        } catch (err) {
          console.error("Failed to restore session", err);
          localStorage.removeItem("jwt_token");
        }
      }
      setLoading(false);
    };
    initAuth();
  }, []);

  const login = async (studentId: string, password: string) => {
    const profile = await authService.login(studentId, password);
    setUser(profile);
    return profile;
  };

  const loginAsAdmin = async () => {
    const profile = await authService.login("ADMIN", "admin");
    setUser(profile);
    return profile;
  };

  const logout = async () => {
    await authService.logout();
    setUser(null);
  };

  const markVoted = (electionId: string) => {
    if (!user) return;
    if (user.hasVotedIn.includes(electionId)) return;
    setUser({ ...user, hasVotedIn: [...user.hasVotedIn, electionId] });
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
