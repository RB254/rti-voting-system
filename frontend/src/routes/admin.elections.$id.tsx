import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { Plus, Trash2, Save, ArrowLeft, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/layouts/AppShell";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { electionService } from "@/services/electionService";
import { adminService } from "@/services/adminService";
import type { Election, Position, Candidate } from "@/context/ElectionContext";

export const Route = createFileRoute("/admin/elections/$id")({
  head: () => ({ meta: [{ title: "Edit Election — RTI Vote Connect" }] }),
  component: () => (
    <ProtectedRoute requireAdmin>
      <ElectionEditorPage />
    </ProtectedRoute>
  ),
});

function ElectionEditorPage() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const [election, setElection] = useState<Election | null>(null);
  const [loading, setLoading] = useState(true);
  const [posTitle, setPosTitle] = useState("");
  const [candForms, setCandForms] = useState<Record<string, { name: string; course: string; manifesto: string }>>({});

  useEffect(() => {
    const load = async () => {
      try {
        const e = await electionService.getElectionById(id);
        setElection(e);
      } catch {
        toast.error("Election not found");
        navigate({ to: "/admin/elections" });
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const addPosition = async () => {
    if (!posTitle.trim()) {
      toast.error("Position title is required");
      return;
    }
    try {
      const updated = await adminService.addPosition(id, posTitle.trim());
      setElection(updated);
      setPosTitle("");
      toast.success("Position added");
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to add position");
    }
  };

  const deletePosition = async (positionId: string) => {
    if (!window.confirm("Delete this position and all its candidates?")) return;
    try {
      const updated = await adminService.deletePosition(id, positionId);
      setElection(updated);
      toast.success("Position removed");
    } catch {
      toast.error("Failed to delete position");
    }
  };

  const getCandForm = (posId: string) =>
    candForms[posId] || { name: "", course: "", manifesto: "" };

  const setCandField = (posId: string, field: string, value: string) => {
    setCandForms((prev) => ({
      ...prev,
      [posId]: { ...getCandForm(posId), [field]: value },
    }));
  };

  const addCandidate = async (positionId: string) => {
    const form = getCandForm(positionId);
    if (!form.name || !form.course || !form.manifesto) {
      toast.error("All candidate fields are required");
      return;
    }
    try {
      const updated = await adminService.addCandidate(id, positionId, form);
      setElection(updated);
      setCandForms((prev) => ({ ...prev, [positionId]: { name: "", course: "", manifesto: "" } }));
      toast.success("Candidate added");
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to add candidate");
    }
  };

  const deleteCandidate = async (positionId: string, candidateId: string) => {
    try {
      const updated = await adminService.deleteCandidate(id, positionId, candidateId);
      setElection(updated);
      toast.success("Candidate removed");
    } catch {
      toast.error("Failed to delete candidate");
    }
  };

  const handleUpdateElection = async () => {
    if (!election) return;
    try {
      const updated = await adminService.updateElection(id, {
        title: election.title,
        description: election.description,
        opensAt: election.opensAt,
        closesAt: election.closesAt,
      });
      setElection(updated);
      toast.success("Election updated");
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to update");
    }
  };

  if (loading) {
    return (
      <AppShell>
        <div className="min-h-[50vh] grid place-items-center">
          <div className="h-8 w-8 rounded-full border-4 border-maroon border-t-transparent animate-spin" />
        </div>
      </AppShell>
    );
  }

  if (!election) return null;

  return (
    <AppShell>
      <section className="bg-maroon text-white py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <button onClick={() => navigate({ to: "/admin/elections" })} className="flex items-center gap-1 text-white/70 hover:text-white text-sm mb-2">
            <ArrowLeft className="h-4 w-4" /> Back to Elections
          </button>
          <h1 className="serif-display text-3xl font-bold">{election.title}</h1>
          <p className="mt-1 text-white/75 text-sm">Configure positions, candidates, and election details.</p>
        </div>
      </section>

      <section className="py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-8">
          {/* Election Details */}
          <div className="bg-white border border-border rounded-2xl p-6 space-y-4">
            <h2 className="font-semibold text-lg">Election Details</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold uppercase tracking-wide text-charcoal/70">Title</label>
                <Input className="mt-1" value={election.title} onChange={(e) => setElection({ ...election, title: e.target.value })} />
              </div>
              <div>
                <label className="text-xs font-semibold uppercase tracking-wide text-charcoal/70">Description</label>
                <Input className="mt-1" value={election.description} onChange={(e) => setElection({ ...election, description: e.target.value })} />
              </div>
              <div>
                <label className="text-xs font-semibold uppercase tracking-wide text-charcoal/70">Opens At</label>
                <Input type="datetime-local" className="mt-1" value={election.opensAt?.slice(0, 16)} onChange={(e) => setElection({ ...election, opensAt: e.target.value })} />
              </div>
              <div>
                <label className="text-xs font-semibold uppercase tracking-wide text-charcoal/70">Closes At</label>
                <Input type="datetime-local" className="mt-1" value={election.closesAt?.slice(0, 16)} onChange={(e) => setElection({ ...election, closesAt: e.target.value })} />
              </div>
            </div>
            <Button className="bg-maroon hover:bg-maroon-deep text-white gap-2" onClick={handleUpdateElection}>
              <Save className="h-4 w-4" /> Save Changes
            </Button>
          </div>

          {/* Positions */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-lg">Positions ({election.positions.length})</h2>
            </div>

            {/* Add Position */}
            <div className="bg-white border border-dashed border-border rounded-2xl p-4 flex items-center gap-3">
              <Input value={posTitle} onChange={(e) => setPosTitle(e.target.value)} placeholder="e.g., President, Secretary, Treasurer" className="flex-1" onKeyDown={(e) => e.key === "Enter" && addPosition()} />
              <Button className="bg-maroon hover:bg-maroon-deep text-white gap-2 shrink-0" onClick={addPosition}>
                <Plus className="h-4 w-4" /> Add Position
              </Button>
            </div>

            {/* Position Cards */}
            {election.positions.map((pos) => (
              <div key={pos.id} className="bg-white border border-border rounded-2xl overflow-hidden">
                <div className="px-6 py-4 bg-input-gray/50 border-b border-border flex items-center justify-between">
                  <h3 className="font-semibold">{pos.title}</h3>
                  <Button size="sm" variant="ghost" className="text-red-500" onClick={() => deletePosition(pos.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>

                <div className="p-6 space-y-4">
                  {/* Existing Candidates */}
                  {pos.candidates.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                      {pos.candidates.map((c) => (
                        <div key={c.id} className="border border-border rounded-xl p-4 relative group">
                          <button
                            onClick={() => deleteCandidate(pos.id, c.id)}
                            className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity text-red-400 hover:text-red-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                          <div className="h-10 w-10 rounded-full bg-maroon/10 text-maroon grid place-items-center text-sm font-bold mb-2">
                            {c.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)}
                          </div>
                          <h4 className="font-semibold text-sm">{c.name}</h4>
                          <p className="text-xs text-charcoal/50">{c.course}</p>
                          <p className="text-xs text-charcoal/60 mt-1 line-clamp-2">{c.manifesto}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-charcoal/40 italic">No candidates yet. Add one below.</p>
                  )}

                  {/* Add Candidate Form */}
                  <div className="border-t border-border pt-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-charcoal/50 mb-2">
                      <UserPlus className="h-3.5 w-3.5 inline mr-1" /> Add Candidate
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                      <Input placeholder="Full Name" value={getCandForm(pos.id).name} onChange={(e) => setCandField(pos.id, "name", e.target.value)} />
                      <Input placeholder="Course / Department" value={getCandForm(pos.id).course} onChange={(e) => setCandField(pos.id, "course", e.target.value)} />
                      <Input placeholder="Manifesto / Slogan" value={getCandForm(pos.id).manifesto} onChange={(e) => setCandField(pos.id, "manifesto", e.target.value)} />
                    </div>
                    <Button size="sm" className="mt-2 bg-terracotta hover:bg-amber-gold text-white gap-1" onClick={() => addCandidate(pos.id)}>
                      <Plus className="h-3.5 w-3.5" /> Add Candidate
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </AppShell>
  );
}
