import api from "./api";
import { Election, Position } from "../context/ElectionContext";
import { User } from "../context/AuthContext";

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
  pagination?: { page: number; limit: number; total: number; pages: number };
}

export interface DashboardStats {
  elections: { total: number; active: number; completed: number; upcoming: number };
  users: { total: number; active: number; pending: number; suspended: number; blocked: number };
  votes: { total: number };
  turnout: number;
  recentActivity: AuditLog[];
}

export interface AuditLog {
  _id: string;
  actor: { name: string; studentId: string } | null;
  action: string;
  metadata: Record<string, any>;
  timestamp: string;
  createdAt: string;
}

export interface ElectionReport {
  election: {
    id: string;
    title: string;
    description: string;
    status: string;
    opensAt: string;
    closesAt: string;
    createdBy: { name: string; studentId: string } | null;
    createdAt: string;
  };
  statistics: {
    totalVotes: number;
    approvedVoters: number;
    votersWhoVoted: number;
    turnout: number;
    gender?: { male: number; female: number; other: number };
  };
  positions: Array<{
    id: string;
    title: string;
    totalVotes: number;
    candidates: Array<{
      id: string;
      name: string;
      course: string;
      manifesto: string;
      votes: number;
      percentage: number;
    }>;
    winner: { id: string; name: string; votes: number; percentage: number } | null;
  }>;
  generatedAt: string;
  generatedBy: { name: string; studentId: string };
}

export interface SystemSettings {
  maxCandidatesPerPosition: number;
}

export const adminService = {
  // Dashboard
  getDashboardStats: async (): Promise<DashboardStats> => {
    const response = await api.get<ApiResponse<DashboardStats>>("/admin/stats");
    return response.data.data;
  },

  // Elections
  createElection: async (electionData: Omit<Election, "id" | "status">): Promise<Election> => {
    const response = await api.post<ApiResponse<Election>>("/admin/elections", electionData);
    return response.data.data;
  },

  updateElection: async (id: string, electionData: Partial<Election>): Promise<Election> => {
    const response = await api.put<ApiResponse<Election>>(`/admin/elections/${id}`, electionData);
    return response.data.data;
  },

  updateElectionStatus: async (id: string, status: string): Promise<Election> => {
    const response = await api.put<ApiResponse<Election>>(`/admin/elections/${id}/status`, { status });
    return response.data.data;
  },

  deleteElection: async (id: string): Promise<void> => {
    await api.delete(`/admin/elections/${id}`);
  },

  // Positions
  addPosition: async (electionId: string, title: string): Promise<Election> => {
    const response = await api.post<ApiResponse<Election>>(`/admin/elections/${electionId}/positions`, { title });
    return response.data.data;
  },

  updatePosition: async (electionId: string, positionId: string, title: string): Promise<Election> => {
    const response = await api.put<ApiResponse<Election>>(`/admin/elections/${electionId}/positions/${positionId}`, { title });
    return response.data.data;
  },

  deletePosition: async (electionId: string, positionId: string): Promise<Election> => {
    const response = await api.delete<ApiResponse<Election>>(`/admin/elections/${electionId}/positions/${positionId}`);
    return response.data.data;
  },

  // Candidates
  addCandidate: async (electionId: string, positionId: string, candidate: { name: string; manifesto: string; course: string }): Promise<Election> => {
    const response = await api.post<ApiResponse<Election>>(
      `/admin/elections/${electionId}/positions/${positionId}/candidates`,
      candidate
    );
    return response.data.data;
  },

  updateCandidate: async (electionId: string, positionId: string, candidateId: string, data: { name?: string; manifesto?: string; course?: string }): Promise<Election> => {
    const response = await api.put<ApiResponse<Election>>(
      `/admin/elections/${electionId}/positions/${positionId}/candidates/${candidateId}`,
      data
    );
    return response.data.data;
  },

  deleteCandidate: async (electionId: string, positionId: string, candidateId: string): Promise<Election> => {
    const response = await api.delete<ApiResponse<Election>>(
      `/admin/elections/${electionId}/positions/${positionId}/candidates/${candidateId}`
    );
    return response.data.data;
  },

  // Users
  getUsers: async (params?: { status?: string; search?: string; page?: number; limit?: number }): Promise<{ users: User[]; total: number }> => {
    const response = await api.get<ApiResponse<any[]>>("/admin/users", { params });
    const mappedUsers = response.data.data.map((u: any) => ({
      ...u,
      id: u.id || u._id,
    }));
    return {
      users: mappedUsers,
      total: response.data.pagination?.total ?? response.data.data.length,
    };
  },

  updateUserStatus: async (id: string, status: string): Promise<User> => {
    const response = await api.put<ApiResponse<User>>(`/admin/users/${id}/status`, { status });
    return response.data.data;
  },

  updateUserRole: async (id: string, role: string): Promise<User> => {
    const response = await api.put<ApiResponse<User>>(`/admin/users/${id}/role`, { role });
    return response.data.data;
  },

  deleteUser: async (id: string): Promise<void> => {
    await api.delete(`/admin/users/${id}`);
  },

  // Audit Logs
  getAuditLogs: async (page = 1, limit = 50): Promise<{ logs: AuditLog[]; total: number }> => {
    const response = await api.get<ApiResponse<AuditLog[]>>("/admin/audit-logs", { params: { page, limit } });
    return {
      logs: response.data.data,
      total: response.data.pagination?.total ?? response.data.data.length,
    };
  },

  // Reports
  getElectionReport: async (electionId: string): Promise<ElectionReport> => {
    const response = await api.get<ApiResponse<ElectionReport>>(`/admin/reports/election/${electionId}`);
    return response.data.data;
  },

  getUsersReport: async (): Promise<{
    users: User[];
    stats: {
      total: number;
      active: number;
      pending: number;
      suspended: number;
      blocked: number;
      gender: { male: number; female: number; other: number };
    };
    generatedAt: string;
  }> => {
    const response = await api.get<ApiResponse<any>>("/admin/reports/users");
    return response.data.data;
  },

  getSettings: async (): Promise<SystemSettings> => {
    const response = await api.get<ApiResponse<SystemSettings>>("/admin/settings");
    return response.data.data;
  },

  updateSettings: async (settings: SystemSettings): Promise<SystemSettings> => {
    const response = await api.put<ApiResponse<SystemSettings>>("/admin/settings", settings);
    return response.data.data;
  },
};
