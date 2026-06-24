import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect, useCallback } from "react";
import { Users, Search, CheckCircle2, XCircle, Ban, Trash2, Shield, ChevronLeft, ChevronRight } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/layouts/AppShell";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { adminService } from "@/services/adminService";
import type { User } from "@/context/AuthContext";

export const Route = createFileRoute("/admin/users")({
  head: () => ({ meta: [{ title: "User Management — RTI Vote Connect" }] }),
  component: () => (
    <ProtectedRoute requireAdmin>
      <UsersPage />
    </ProtectedRoute>
  ),
});

const STATUS_FILTERS = ["All", "Pending Approval", "Active", "Suspended", "Blocked"] as const;

function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const limit = 20;

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params: any = { page, limit };
      if (statusFilter !== "All") params.status = statusFilter;
      if (search.trim()) params.search = search.trim();
      const res = await adminService.getUsers(params);
      setUsers(res.users);
      setTotal(res.total);
    } catch {
      toast.error("Failed to load users");
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter, search]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  useEffect(() => {
    setPage(1);
    setSelected(new Set());
  }, [statusFilter, search]);

  const handleStatus = async (id: string, status: string) => {
    try {
      await adminService.updateUserStatus(id, status);
      toast.success(`User status updated to ${status}`);
      fetchUsers();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to update status");
    }
  };

  const handleRole = async (id: string, role: string) => {
    try {
      await adminService.updateUserRole(id, role);
      toast.success(`Role updated to ${role}`);
      fetchUsers();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to update role");
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Permanently delete user "${name}"? This cannot be undone.`)) return;
    try {
      await adminService.deleteUser(id);
      toast.success("User deleted");
      fetchUsers();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to delete user");
    }
  };

  const handleBulkApprove = async () => {
    const ids = Array.from(selected);
    if (!ids.length) return;
    for (const id of ids) {
      try {
        await adminService.updateUserStatus(id, "Active");
      } catch {}
    }
    toast.success(`${ids.length} users approved`);
    setSelected(new Set());
    fetchUsers();
  };

  const toggleSelect = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleAll = () => {
    if (selected.size === users.length) setSelected(new Set());
    else setSelected(new Set(users.map((u) => u.id)));
  };

  const statusBadge = (status: string) => {
    const map: Record<string, string> = {
      Active: "bg-green-100 text-green-700",
      "Pending Approval": "bg-amber-100 text-amber-700",
      Suspended: "bg-red-100 text-red-700",
      Blocked: "bg-purple-100 text-purple-700 border-purple-200",
    };
    return map[status] || "bg-gray-100 text-gray-600";
  };

  const totalPages = Math.ceil(total / limit);

  return (
    <AppShell>
      <section className="bg-maroon text-white py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="text-xs uppercase tracking-widest text-amber-gold font-semibold">Admin</div>
          <h1 className="mt-1 serif-display text-3xl font-bold flex items-center gap-3">
            <Users className="h-8 w-8" /> User Management
          </h1>
          <p className="mt-1 text-white/75 text-sm">Manage registered voters. Deny or restore access as needed.</p>
        </div>
      </section>

      <section className="py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-6">
          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
            <div className="flex gap-2 flex-wrap">
              {STATUS_FILTERS.map((f) => (
                <button
                  key={f}
                  onClick={() => setStatusFilter(f)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    statusFilter === f ? "bg-maroon text-white" : "bg-white border border-border text-charcoal/70 hover:bg-input-gray"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
            <div className="relative w-full sm:w-72">
              <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-charcoal/40" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name, ID, or email..."
                className="pl-9 bg-white"
              />
            </div>
          </div>

          {/* Bulk Actions */}
          {selected.size > 0 && (
            <div className="flex items-center gap-3 p-3 bg-amber-50 border border-amber-200 rounded-xl">
              <span className="text-sm font-semibold text-amber-800">{selected.size} selected</span>
              <Button size="sm" className="bg-green-600 hover:bg-green-700 text-white" onClick={handleBulkApprove}>
                <CheckCircle2 className="h-3.5 w-3.5 mr-1" /> Approve All
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setSelected(new Set())}>
                Clear
              </Button>
            </div>
          )}

          {/* Table */}
          <div className="bg-white border border-border rounded-2xl overflow-hidden">
            {loading ? (
              <div className="p-12 text-center text-charcoal/50">Loading users…</div>
            ) : users.length === 0 ? (
              <div className="p-12 text-center text-charcoal/50">No users found matching your criteria.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-input-gray/50">
                      <th className="px-4 py-3 text-left">
                        <input type="checkbox" checked={selected.size === users.length && users.length > 0} onChange={toggleAll} className="rounded" />
                      </th>
                      <th className="px-4 py-3 text-left font-semibold text-charcoal/70">Student ID</th>
                      <th className="px-4 py-3 text-left font-semibold text-charcoal/70">Name</th>
                      <th className="px-4 py-3 text-left font-semibold text-charcoal/70">Email</th>
                      <th className="px-4 py-3 text-left font-semibold text-charcoal/70">Role</th>
                      <th className="px-4 py-3 text-left font-semibold text-charcoal/70">Status</th>
                      <th className="px-4 py-3 text-left font-semibold text-charcoal/70">Joined</th>
                      <th className="px-4 py-3 text-right font-semibold text-charcoal/70">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/50">
                    {users.map((u) => (
                      <tr key={u.id} className="hover:bg-input-gray/30 transition-colors">
                        <td className="px-4 py-3">
                          <input type="checkbox" checked={selected.has(u.id)} onChange={() => toggleSelect(u.id)} className="rounded" />
                        </td>
                        <td className="px-4 py-3 font-mono text-xs">{u.studentId}</td>
                        <td className="px-4 py-3 font-medium">{u.name}</td>
                        <td className="px-4 py-3 text-charcoal/60">{u.email}</td>
                        <td className="px-4 py-3">
                          <select
                            value={u.role}
                            onChange={(e) => handleRole(u.id, e.target.value)}
                            className="text-xs border border-border rounded px-2 py-1 bg-white"
                          >
                            {["student", "staff", "Voter", "Observer", "Election Manager", "Admin", "Super Admin"].map((r) => (
                              <option key={r} value={r}>{r}</option>
                            ))}
                          </select>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`text-[10px] uppercase tracking-widest font-semibold px-2 py-0.5 rounded ${statusBadge(u.status)}`}>
                            {u.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-charcoal/50 text-xs">
                          {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "—"}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1 justify-end">
                            {u.status === "Active" && (
                              <Button
                                size="sm"
                                variant="ghost"
                                className="text-red-600 border border-red-200 hover:bg-red-50 h-8 px-2 text-xs font-semibold"
                                onClick={() => handleStatus(u.id, "Suspended")}
                                title="Deny access — suspends this user"
                              >
                                <Ban className="h-3.5 w-3.5 mr-1" /> Suspend
                              </Button>
                            )}
                            {(u.status === "Suspended" || u.status === "Blocked") && (
                              <Button
                                size="sm"
                                variant="ghost"
                                className="text-green-600 border border-green-200 hover:bg-green-50 h-8 px-2 text-xs font-semibold"
                                onClick={() => handleStatus(u.id, "Active")}
                                title="Restore access — re-enables this user"
                              >
                                <CheckCircle2 className="h-3.5 w-3.5 mr-1" /> Restore
                              </Button>
                            )}
                            {u.status !== "Blocked" ? (
                              <Button
                                size="sm"
                                variant="ghost"
                                className="text-red-700 border border-red-300 hover:bg-red-50 h-8 px-2 text-xs font-semibold"
                                onClick={() => handleStatus(u.id, "Blocked")}
                                title="Block this user permanently"
                              >
                                <XCircle className="h-3.5 w-3.5 mr-1" /> Block
                              </Button>
                            ) : null}
                            {u.status === "Pending Approval" && (
                              <Button
                                size="sm"
                                variant="ghost"
                                className="text-green-600 border border-green-200 hover:bg-green-50 h-8 px-2 text-xs font-semibold"
                                onClick={() => handleStatus(u.id, "Active")}
                              >
                                <CheckCircle2 className="h-3.5 w-3.5 mr-1" /> Approve
                              </Button>
                            )}
                            <Button size="sm" variant="ghost" className="text-red-500 h-8 px-2" onClick={() => handleDelete(u.id, u.name)} title="Permanently delete user">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between">
              <p className="text-xs text-charcoal/50">
                Showing {(page - 1) * limit + 1}–{Math.min(page * limit, total)} of {total}
              </p>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <span className="text-sm px-3 py-1">{page} / {totalPages}</span>
                <Button size="sm" variant="outline" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </div>
      </section>
    </AppShell>
  );
}
