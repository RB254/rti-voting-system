import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { Vote, Plus, Edit3, Trash2, Play, Square, Archive, Users, ChevronRight } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/layouts/AppShell";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useElections, type Election } from "@/context/ElectionContext";
import { adminService } from "@/services/adminService";

export const Route = createFileRoute("/admin/elections")({
  head: () => ({ meta: [{ title: "Election Management — RTI Vote Connect" }] }),
  component: () => (
    <ProtectedRoute requireAdmin>
      <ElectionsPage />
    </ProtectedRoute>
  ),
});

function ElectionsPage() {
  const { elections, refreshElections, removeElectionFromState } = useElections();
  const navigate = useNavigate();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", opensAt: "", closesAt: "" });
  const [creating, setCreating] = useState(false);

  useEffect(() => { refreshElections(); }, []);

  const handleCreate = async () => {
    if (!form.title || !form.description || !form.opensAt || !form.closesAt) {
      toast.error("All fields are required");
      return;
    }
    setCreating(true);
    try {
      const created = await adminService.createElection({
        title: form.title,
        description: form.description,
        opensAt: form.opensAt,
        closesAt: form.closesAt,
        positions: [],
      });
      toast.success("Election created! Now add positions and candidates.");
      setShowForm(false);
      setForm({ title: "", description: "", opensAt: "", closesAt: "" });
      refreshElections();
      navigate({ to: "/admin/elections/$id", params: { id: created.id } });
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to create election");
    } finally {
      setCreating(false);
    }
  };

  const handleStatusChange = async (id: string, status: string) => {
    try {
      await adminService.updateElectionStatus(id, status);
      toast.success(`Election status changed to ${status}`);
      refreshElections();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Update failed");
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!window.confirm(`Delete "${title}"? All votes will be removed.`)) return;
    try {
      await adminService.deleteElection(id);
      removeElectionFromState(id);
      toast.success("Election deleted");
    } catch {
      toast.error("Failed to delete election");
    }
  };

  const statusBadge = (s: string) => {
    const map: Record<string, string> = {
      active: "bg-green-100 text-green-700 border-green-200",
      upcoming: "bg-amber-100 text-amber-700 border-amber-200",
      completed: "bg-blue-100 text-blue-700 border-blue-200",
      archived: "bg-purple-100 text-purple-700 border-purple-200",
    };
    return map[s] || "bg-gray-100 text-gray-600 border-gray-200";
  };

  return (
    <AppShell>
      <section className="bg-maroon text-white py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="text-xs uppercase tracking-widest text-amber-gold font-semibold">Admin</div>
          <h1 className="mt-1 serif-display text-3xl font-bold flex items-center gap-3">
            <Vote className="h-8 w-8" /> Election Management
          </h1>
          <p className="mt-1 text-white/75 text-sm">Create, configure, and manage elections.</p>
        </div>
      </section>

      <section className="py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-6">
          {/* Create Button */}
          <div className="flex justify-end">
            <Button className="bg-maroon hover:bg-maroon-deep text-white gap-2" onClick={() => setShowForm(!showForm)}>
              <Plus className="h-4 w-4" /> {showForm ? "Cancel" : "New Election"}
            </Button>
          </div>

          {/* Create Form */}
          {showForm && (
            <div className="bg-white border border-border rounded-2xl p-6 space-y-4">
              <h3 className="font-semibold text-lg">Create New Election</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wide text-charcoal/70">Title</label>
                  <Input className="mt-1 bg-white" value={form.title} onChange={(e) => setForm({...form, title: e.target.value})} placeholder="e.g., Student Council Election 2026" />
                </div>
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wide text-charcoal/70">Description</label>
                  <Input className="mt-1 bg-white" value={form.description} onChange={(e) => setForm({...form, description: e.target.value})} placeholder="Brief description of this election" />
                </div>
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wide text-charcoal/70">Opens At</label>
                  <Input type="datetime-local" className="mt-1 bg-white" value={form.opensAt} onChange={(e) => setForm({...form, opensAt: e.target.value})} />
                </div>
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wide text-charcoal/70">Closes At</label>
                  <Input type="datetime-local" className="mt-1 bg-white" value={form.closesAt} onChange={(e) => setForm({...form, closesAt: e.target.value})} />
                </div>
              </div>
              <Button className="bg-maroon hover:bg-maroon-deep text-white" disabled={creating} onClick={handleCreate}>
                {creating ? "Creating…" : "Create Election"}
              </Button>
            </div>
          )}

          {/* Elections List */}
          <div className="space-y-3">
            {elections.length === 0 ? (
              <div className="bg-white border border-dashed border-border rounded-2xl p-12 text-center text-charcoal/50">
                No elections yet. Click "New Election" to get started.
              </div>
            ) : (
              elections.map((e) => (
                <div key={e.id} className="bg-white border border-border rounded-2xl p-5">
                  <div className="flex items-start gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className={`text-[10px] uppercase tracking-widest font-semibold px-2 py-0.5 rounded border ${statusBadge(e.status)}`}>
                          {e.status}
                        </span>
                        <h3 className="font-semibold text-lg">{e.title}</h3>
                      </div>
                      <p className="text-sm text-charcoal/60">{e.description}</p>
                      <div className="mt-2 flex items-center gap-4 text-xs text-charcoal/50">
                        <span>{e.positions.length} position(s)</span>
                        <span>{e.positions.reduce((sum, p) => sum + p.candidates.length, 0)} candidate(s)</span>
                        <span>Opens: {new Date(e.opensAt).toLocaleString()}</span>
                        <span>Closes: {new Date(e.closesAt).toLocaleString()}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 flex-wrap justify-end">
                      {e.status === "upcoming" && (
                        <Button size="sm" className="bg-green-600 hover:bg-green-700 text-white gap-1" onClick={() => handleStatusChange(e.id, "active")}>
                          <Play className="h-3.5 w-3.5" /> Open Voting
                        </Button>
                      )}
                      {e.status === "active" && (
                        <Button size="sm" className="bg-red-600 hover:bg-red-700 text-white gap-1" onClick={() => handleStatusChange(e.id, "completed")}>
                          <Square className="h-3.5 w-3.5" /> Close
                        </Button>
                      )}
                      {e.status === "completed" && (
                        <>
                          <Link to="/results/$electionId" params={{ electionId: e.id }}>
                            <Button size="sm" variant="outline" className="gap-1">Results</Button>
                          </Link>
                          <Button size="sm" variant="outline" className="gap-1" onClick={() => handleStatusChange(e.id, "archived")}>
                            <Archive className="h-3.5 w-3.5" /> Archive
                          </Button>
                        </>
                      )}
                      <Link to="/admin/elections/$id" params={{ id: e.id }}>
                        <Button size="sm" variant="outline" className="gap-1">
                          <Edit3 className="h-3.5 w-3.5" /> Edit
                        </Button>
                      </Link>
                      <Button size="sm" variant="ghost" className="text-red-500" onClick={() => handleDelete(e.id, e.title)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>
    </AppShell>
  );
}
