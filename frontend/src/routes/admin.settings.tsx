import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { Settings, Save, Sliders, Info, ShieldAlert } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/layouts/AppShell";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { adminService } from "@/services/adminService";

export const Route = createFileRoute("/admin/settings")({
  head: () => ({ meta: [{ title: "System Settings — RTI Vote Connect" }] }),
  component: () => (
    <ProtectedRoute requireAdmin>
      <SettingsPage />
    </ProtectedRoute>
  ),
});

function SettingsPage() {
  const [maxCandidates, setMaxCandidates] = useState<number>(10);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const settings = await adminService.getSettings();
        setMaxCandidates(settings.maxCandidatesPerPosition);
      } catch (err) {
        toast.error("Failed to load system settings");
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (maxCandidates < 1 || maxCandidates > 100) {
      toast.error("Maximum candidates must be between 1 and 100.");
      return;
    }
    setBusy(true);
    try {
      await adminService.updateSettings({ maxCandidatesPerPosition: maxCandidates });
      toast.success("Settings updated successfully!");
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to update settings");
    } finally {
      setBusy(false);
    }
  };

  return (
    <AppShell>
      {/* Header */}
      <section className="bg-maroon text-white py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="text-xs uppercase tracking-widest text-amber-gold font-semibold">Admin Panel</div>
          <h1 className="mt-1 serif-display text-3xl font-bold flex items-center gap-3">
            <Settings className="h-8 w-8" /> System Settings
          </h1>
          <p className="mt-1 text-white/75 text-sm">Configure election rules, institutional parameters, and platform controls.</p>
        </div>
      </section>

      {/* Main Settings Form */}
      <section className="py-8">
        <div className="mx-auto max-w-2xl px-4 sm:px-6">
          {loading ? (
            <div className="bg-white border border-border rounded-2xl p-8 text-center text-charcoal/50 animate-pulse">
              Loading settings parameters...
            </div>
          ) : (
            <form onSubmit={handleSave} className="space-y-6">
              <div className="bg-white border border-border rounded-2xl p-6 space-y-6 shadow-sm">
                <h2 className="serif-display text-xl font-bold flex items-center gap-2 text-maroon border-b border-border pb-3">
                  <Sliders className="h-5 w-5" /> Election Rules & Validation
                </h2>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-charcoal/80 block">
                    Maximum Candidates per Position
                  </label>
                  <p className="text-xs text-charcoal/50">
                    Restricts the number of candidates that can be added or approved for a single position in any election.
                  </p>
                  <div className="mt-2 flex gap-4 items-center">
                    <Input
                      type="number"
                      value={maxCandidates}
                      onChange={(e) => setMaxCandidates(Number(e.target.value))}
                      min={1}
                      max={100}
                      className="w-32 bg-white font-mono text-sm"
                      required
                    />
                    <span className="text-xs text-charcoal/40 font-semibold">Candidates</span>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex gap-3 items-start">
                  <Info className="h-4 w-4 shrink-0 mt-0.5 text-amber-600" />
                  <div>
                    <p className="font-semibold mb-0.5">Enforcement Policy</p>
                    <p>
                      This setting takes effect immediately. Validations are enforced in real time during the registration
                      or approval of new candidates.
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white border border-border rounded-2xl p-6 space-y-4 shadow-sm">
                <h2 className="serif-display text-xl font-bold flex items-center gap-2 text-maroon border-b border-border pb-3">
                  <ShieldAlert className="h-5 w-5" /> Security & Session Controls
                </h2>
                <div className="text-xs text-charcoal/50 space-y-2">
                  <p>• Token Authentication: JWT Bearer Token (24h expiration)</p>
                  <p>• Account Status: Instant fallback block list validation active</p>
                </div>
              </div>

              <div className="flex justify-end">
                <Button disabled={busy} type="submit" className="bg-maroon hover:bg-maroon-deep text-white gap-2 h-11 px-6 rounded-xl font-semibold">
                  {busy ? (
                    <div className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}
                  Save Configurations
                </Button>
              </div>
            </form>
          )}
        </div>
      </section>
    </AppShell>
  );
}
