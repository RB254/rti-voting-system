import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  FileText, Download, ArrowLeft, Users, BarChart3,
  TrendingUp, CheckCircle2, Clock, Trophy, ChevronRight, RefreshCw
} from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/layouts/AppShell";
import { Button } from "@/components/ui/button";
import { useElections } from "@/context/ElectionContext";
import { adminService, type ElectionReport } from "@/services/adminService";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export const Route = createFileRoute("/admin/reports")({
  head: () => ({ meta: [{ title: "Reports — RTI Vote Connect" }] }),
  component: ReportsPage,
});

function downloadCSV(data: string[][], filename: string) {
  const csv = data.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function ReportsPage() {
  const { elections } = useElections();
  const [selectedId, setSelectedId] = useState("");
  const [report, setReport] = useState<ElectionReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<"election" | "users">("election");
  const [usersReport, setUsersReport] = useState<any>(null);
  const [usersLoading, setUsersLoading] = useState(false);

  const generateElectionReport = async () => {
    if (!selectedId) {
      toast.error("Select an election first");
      return;
    }
    setLoading(true);
    try {
      const r = await adminService.getElectionReport(selectedId);
      setReport(r);
      toast.success("Report generated successfully");
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to generate report");
    } finally {
      setLoading(false);
    }
  };

  const generateUsersReport = async () => {
    setUsersLoading(true);
    try {
      const r = await adminService.getUsersReport();
      setUsersReport(r);
      toast.success("Users report generated");
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to generate users report");
    } finally {
      setUsersLoading(false);
    }
  };

  const exportCSV = () => {
    if (!report) return;
    const rows: string[][] = [["Position", "Candidate", "Course", "Votes", "Percentage", "Winner"]];
    report.positions.forEach((pos) => {
      pos.candidates.forEach((c, i) => {
        rows.push([pos.title, c.name, c.course, String(c.votes), `${c.percentage}%`, i === 0 ? "✓ Winner" : ""]);
      });
    });
    rows.push([]);
    rows.push(["Statistic", "Value"]);
    rows.push(["Total Votes", String(report.statistics.totalVotes)]);
    rows.push(["Approved Voters", String(report.statistics.approvedVoters)]);
    rows.push(["Voters Who Voted", String(report.statistics.votersWhoVoted)]);
    rows.push(["Turnout", `${report.statistics.turnout}%`]);
    if (report.statistics.gender) {
      rows.push(["Male Voters", String(report.statistics.gender.male)]);
      rows.push(["Female Voters", String(report.statistics.gender.female)]);
      rows.push(["Other Voters", String(report.statistics.gender.other)]);
    }
    downloadCSV(rows, `${report.election.title.replace(/\s+/g, "_")}_report.csv`);
    toast.success("CSV downloaded");
  };

  const exportUsersCSV = () => {
    if (!usersReport) return;
    const rows: string[][] = [["Name", "Student ID", "Email", "Role", "Gender", "Organization", "Status", "Joined"]];
    usersReport.users.forEach((u: any) => {
      rows.push([u.name, u.studentId, u.email, u.role, u.gender || "Male", u.organization || "General", u.status, new Date(u.createdAt).toLocaleDateString()]);
    });
    downloadCSV(rows, `RTI_Users_Report_${new Date().toISOString().split("T")[0]}.csv`);
    toast.success("Users CSV downloaded");
  };

  const handlePrintUsersPDF = () => {
    if (!usersReport) return;
    const doc = new jsPDF();

    // Cover Header
    doc.setFillColor(166, 26, 17);
    doc.rect(0, 0, 210, 40, "F");
    doc.setFontSize(20);
    doc.setTextColor(255, 255, 255);
    doc.text("RTI Vote Connect", 14, 16);
    doc.setFontSize(11);
    doc.setTextColor(255, 200, 100);
    doc.text("Official User Demographics & Registration Report", 14, 24);
    doc.setFontSize(9);
    doc.setTextColor(255, 255, 255);
    doc.text(`Generated: ${new Date().toLocaleString()}  ·  Total Users: ${usersReport.stats.total}`, 14, 34);

    // Stats Overview
    doc.setFillColor(248, 248, 248);
    doc.roundedRect(14, 50, 182, 28, 3, 3, "F");
    doc.setFontSize(10);
    const stats = [
      ["Total Users", String(usersReport.stats.total)],
      ["Active", String(usersReport.stats.active)],
      ["Blocked", String(usersReport.stats.blocked || 0)],
      ["Suspended", String(usersReport.stats.suspended)],
    ];
    stats.forEach(([label, value], i) => {
      const x = 14 + (i * 47);
      doc.setFontSize(8);
      doc.setTextColor(120, 120, 120);
      doc.text(label, x, 59);
      doc.setFontSize(14);
      doc.setTextColor(166, 26, 17);
      doc.text(value, x, 70);
    });

    let y = 90;
    
    // Gender Breakdown in PDF
    if (usersReport.stats.gender) {
      doc.setFontSize(12);
      doc.setTextColor(166, 26, 17);
      doc.text("Gender Comparison & Demographics", 14, y);
      y += 6;
      doc.setFontSize(9);
      doc.setTextColor(80);
      doc.text(`Male: ${usersReport.stats.gender.male}  |  Female: ${usersReport.stats.gender.female}  |  Other: ${usersReport.stats.gender.other}`, 14, y);
      y += 12;
    }

    const tableData = usersReport.users.map((u: any) => [
      u.name,
      u.studentId,
      u.email,
      u.role,
      u.gender || "Male",
      u.status,
    ]);

    autoTable(doc, {
      startY: y,
      head: [["Name", "Student ID", "Email", "Role", "Gender", "Status"]],
      body: tableData,
      headStyles: { fillColor: [166, 26, 17], textColor: [255, 255, 255], fontSize: 9 },
      bodyStyles: { fontSize: 8 },
      alternateRowStyles: { fillColor: [252, 248, 248] },
      theme: "striped",
      margin: { left: 14, right: 14 },
    });

    // Footer on all pages
    const pageCount = (doc as any).internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(7);
      doc.setTextColor(160);
      doc.text(
        `RTI Vote Connect  ·  User Registration Audit Report  ·  Page ${i} of ${pageCount}`,
        14,
        290
      );
    }

    doc.save(`RTI_Users_Report_${new Date().toISOString().split("T")[0]}.pdf`);
    toast.success("Users PDF report downloaded");
  };

  const handlePrintPDF = () => {
    if (!report) return;
    const doc = new jsPDF();

    // Cover Header
    doc.setFillColor(166, 26, 17);
    doc.rect(0, 0, 210, 40, "F");
    doc.setFontSize(20);
    doc.setTextColor(255, 255, 255);
    doc.text("RTI Vote Connect", 14, 16);
    doc.setFontSize(11);
    doc.setTextColor(255, 200, 100);
    doc.text("Official Election Results Report", 14, 24);
    doc.setFontSize(9);
    doc.setTextColor(255, 255, 255);
    doc.text(`Generated: ${new Date().toLocaleString()}  ·  By: ${report.generatedBy.name}`, 14, 34);

    // Election Title
    doc.setFontSize(18);
    doc.setTextColor(166, 26, 17);
    doc.text(report.election.title, 14, 55);

    doc.setFontSize(10);
    doc.setTextColor(80, 80, 80);
    doc.text(report.election.description || "Official Election Results", 14, 63);

    // Stats Overview
    doc.setFillColor(248, 248, 248);
    doc.roundedRect(14, 70, 182, 28, 3, 3, "F");
    doc.setFontSize(10);
    doc.setTextColor(0);
    const stats = [
      ["Total Votes", String(report.statistics.totalVotes)],
      ["Turnout", `${report.statistics.turnout}%`],
      ["Approved Voters", String(report.statistics.approvedVoters)],
      ["Participated", String(report.statistics.votersWhoVoted)],
    ];
    stats.forEach(([label, value], i) => {
      const x = 14 + (i * 47);
      doc.setFontSize(8);
      doc.setTextColor(120, 120, 120);
      doc.text(label, x, 79);
      doc.setFontSize(14);
      doc.setTextColor(166, 26, 17);
      doc.text(value, x, 90);
    });

    let y = 110;

    // Gender breakdown in PDF
    if (report.statistics.gender) {
      doc.setFontSize(10);
      doc.setTextColor(100);
      doc.text("Voter Demographics (Gender Distribution):", 14, y);
      y += 6;
      doc.setFontSize(9);
      doc.setTextColor(50);
      doc.text(`Male Voters: ${report.statistics.gender.male}    |    Female Voters: ${report.statistics.gender.female}    |    Other Voters: ${report.statistics.gender.other}`, 14, y);
      y += 12;
    }

    // Position Results Tables
    report.positions.forEach((pos) => {
      if (y > 240) {
        doc.addPage();
        y = 20;
      }

      doc.setFontSize(13);
      doc.setTextColor(166, 26, 17);
      doc.text(pos.title, 14, y);
      doc.setFontSize(9);
      doc.setTextColor(100);
      doc.text(`${pos.totalVotes} votes cast`, 14, y + 6);
      y += 10;

      const tableData = pos.candidates.map((c, i) => [
        `${i + 1}. ${c.name}${pos.winner?.id === c.id ? " ★" : ""}`,
        c.course,
        String(c.votes),
        `${c.percentage}%`,
      ]);

      autoTable(doc, {
        startY: y,
        head: [["Candidate", "Course / Dept.", "Votes", "%"]],
        body: tableData,
        headStyles: { fillColor: [166, 26, 17], textColor: [255, 255, 255], fontSize: 9 },
        bodyStyles: { fontSize: 9 },
        alternateRowStyles: { fillColor: [252, 248, 248] },
        theme: "striped",
        margin: { left: 14, right: 14 },
      });

      y = (doc as any).lastAutoTable.finalY + 12;
    });

    // Footer on all pages
    const pageCount = (doc as any).internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(7);
      doc.setTextColor(160);
      doc.text(
        `RTI Vote Connect  ·  Generated ${new Date().toLocaleString()}  ·  Page ${i} of ${pageCount}`,
        14,
        290
      );
    }

    doc.save(`${report.election.title.replace(/\s+/g, "_")}_Report.pdf`);
    toast.success("PDF report downloaded");
  };

  return (
    <AppShell>
      {/* Page Header */}
      <section className="bg-maroon text-white py-6">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <Link to="/admin/" className="flex items-center gap-1 text-white/70 hover:text-white text-sm mb-4 w-fit">
            <ArrowLeft className="h-4 w-4" /> Back to Dashboard
          </Link>
          <div className="text-xs uppercase tracking-widest text-amber-gold font-semibold">Admin Workspace</div>
          <h1 className="mt-1 serif-display text-3xl font-bold flex items-center gap-3">
            <FileText className="h-8 w-8" /> Reports
          </h1>
          <p className="mt-1 text-white/75 text-sm">Generate and export professional election & voter reports.</p>
        </div>
      </section>

      <section className="py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-6">

          {/* Tab selector */}
          <div className="flex gap-2 border-b border-border">
            {[
              { key: "election", label: "Election Report", icon: BarChart3 },
              { key: "users", label: "Users Report", icon: Users },
            ].map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => setActiveTab(key as any)}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 -mb-px transition-colors ${
                  activeTab === key
                    ? "border-maroon text-maroon"
                    : "border-transparent text-charcoal/50 hover:text-charcoal"
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            ))}
          </div>

          {/* ── ELECTION REPORT TAB ── */}
          {activeTab === "election" && (
            <div className="space-y-6">
              {/* Generator Card */}
              <div className="bg-white border border-border rounded-2xl p-6">
                <h2 className="font-semibold text-lg mb-1">Generate Election Report</h2>
                <p className="text-sm text-charcoal/50 mb-4">Select an election to pull live results from the database.</p>
                <div className="flex flex-col sm:flex-row gap-3">
                  <select
                    value={selectedId}
                    onChange={(e) => { setSelectedId(e.target.value); setReport(null); }}
                    className="flex-1 border border-border rounded-lg px-3 py-2 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-maroon/20"
                  >
                    <option value="">— Select an election —</option>
                    {elections.map((e) => (
                      <option key={e.id} value={e.id}>{e.title} ({e.status})</option>
                    ))}
                  </select>
                  <Button
                    className="bg-maroon hover:bg-maroon-deep text-white gap-2 min-w-[160px]"
                    onClick={generateElectionReport}
                    disabled={loading || !selectedId}
                  >
                    {loading ? (
                      <><div className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" /> Generating…</>
                    ) : (
                      <><RefreshCw className="h-4 w-4" /> Generate Report</>
                    )}
                  </Button>
                </div>
              </div>

              {/* Empty state */}
              {!report && !loading && (
                <div className="bg-white border border-dashed border-border rounded-2xl p-16 text-center">
                  <BarChart3 className="h-12 w-12 text-charcoal/20 mx-auto mb-4" />
                  <p className="text-charcoal/50 font-medium">No report generated yet</p>
                  <p className="text-sm text-charcoal/30 mt-1">Select an election above and click Generate Report</p>
                </div>
              )}

              {/* Report Display */}
              {report && (
                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                  {/* Report Header Card */}
                  <div className="bg-white border border-border rounded-2xl overflow-hidden">
                    <div className="bg-maroon/5 border-b border-border px-6 py-4 flex items-start justify-between gap-4 flex-wrap">
                      <div>
                        <div className="text-xs uppercase tracking-widest text-maroon font-semibold mb-1">Election Report</div>
                        <h2 className="text-xl font-bold serif-display">{report.election.title}</h2>
                        <p className="text-sm text-charcoal/50 mt-0.5">{report.election.description}</p>
                      </div>
                      <div className="flex gap-2 flex-wrap">
                        <Button variant="outline" className="gap-2 text-sm" onClick={exportCSV}>
                          <Download className="h-4 w-4" /> Export CSV
                        </Button>
                        <Button className="gap-2 text-sm bg-maroon hover:bg-maroon-deep text-white" onClick={handlePrintPDF}>
                          <FileText className="h-4 w-4" /> Download PDF
                        </Button>
                      </div>
                    </div>

                    {/* Stats Strip */}
                    <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-border">
                      {[
                        { icon: TrendingUp, label: "Total Votes", value: report.statistics.totalVotes, color: "text-maroon" },
                        { icon: CheckCircle2, label: "Turnout", value: `${report.statistics.turnout}%`, color: "text-green-600" },
                        { icon: Users, label: "Eligible Voters", value: report.statistics.approvedVoters, color: "text-blue-600" },
                        { icon: Clock, label: "Participated", value: report.statistics.votersWhoVoted, color: "text-amber-600" },
                      ].map(({ icon: Icon, label, value, color }) => (
                        <div key={label} className="p-5 text-center">
                          <Icon className={`h-5 w-5 mx-auto mb-1 ${color}`} />
                          <div className={`serif-display text-2xl font-bold ${color}`}>{value}</div>
                          <div className="text-xs text-charcoal/50 mt-0.5">{label}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Voter Gender Distribution Widget */}
                  {report.statistics.gender && (
                    <div className="bg-white border border-border rounded-2xl p-6">
                      <h3 className="font-semibold text-base mb-1">Voter Gender Distribution</h3>
                      <p className="text-xs text-charcoal/50 mb-4">Demographic breakdown of voters who participated in this election.</p>
                      <div className="grid grid-cols-3 gap-4 text-center">
                        <div className="bg-blue-50 border border-blue-100 rounded-xl p-4">
                          <span className="text-[10px] text-blue-600 font-semibold uppercase tracking-wider">Male Voters</span>
                          <div className="serif-display text-2xl font-bold text-blue-700 mt-1">{report.statistics.gender.male}</div>
                        </div>
                        <div className="bg-pink-50 border border-pink-100 rounded-xl p-4">
                          <span className="text-[10px] text-pink-600 font-semibold uppercase tracking-wider">Female Voters</span>
                          <div className="serif-display text-2xl font-bold text-pink-700 mt-1">{report.statistics.gender.female}</div>
                        </div>
                        <div className="bg-purple-50 border border-purple-100 rounded-xl p-4">
                          <span className="text-[10px] text-purple-600 font-semibold uppercase tracking-wider">Other / Non-disclosed</span>
                          <div className="serif-display text-2xl font-bold text-purple-700 mt-1">{report.statistics.gender.other}</div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Position Results */}
                  {report.positions.map((pos, posIdx) => (
                    <div key={pos.id} className="bg-white border border-border rounded-2xl overflow-hidden">
                      <div className="px-6 py-4 bg-input-gray/50 border-b border-border flex items-center justify-between">
                        <div>
                          <h3 className="font-semibold">{pos.title}</h3>
                          <p className="text-xs text-charcoal/50 mt-0.5">{pos.totalVotes} vote{pos.totalVotes !== 1 ? "s" : ""} cast</p>
                        </div>
                        {pos.winner && (
                          <div className="flex items-center gap-2 bg-green-50 border border-green-200 rounded-full px-3 py-1 text-xs text-green-700 font-semibold">
                            <Trophy className="h-3.5 w-3.5" />
                            Winner: {pos.winner.name}
                          </div>
                        )}
                      </div>
                      <div className="p-6 space-y-4">
                        {pos.candidates.map((c, i) => (
                          <div key={c.id} className="flex items-center gap-4">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-sm font-bold ${
                              i === 0 ? "bg-maroon text-white" : "bg-input-gray text-charcoal/40"
                            }`}>
                              {i === 0 ? <Trophy className="h-4 w-4" /> : i + 1}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-semibold text-sm">{c.name}</span>
                                {pos.winner?.id === c.id && (
                                  <span className="text-[10px] uppercase tracking-widest font-semibold px-2 py-0.5 rounded-full bg-green-100 text-green-700">
                                    Winner
                                  </span>
                                )}
                              </div>
                              <div className="text-xs text-charcoal/50 mb-1.5">{c.course}</div>
                              <div className="h-2 bg-input-gray rounded-full overflow-hidden">
                                <div
                                  className="h-full rounded-full transition-all duration-700"
                                  style={{
                                    width: `${c.percentage}%`,
                                    background: i === 0 ? "#A61A11" : i === 1 ? "#E0663B" : "#E68A19",
                                  }}
                                />
                              </div>
                            </div>
                            <div className="text-right shrink-0 min-w-[60px]">
                              <div className="text-lg font-bold">{c.votes}</div>
                              <div className="text-xs text-charcoal/50">{c.percentage}%</div>
                            </div>
                          </div>
                        ))}
                        {pos.candidates.length === 0 && (
                          <p className="text-sm text-charcoal/40 text-center py-4">No candidates registered for this position.</p>
                        )}
                      </div>
                    </div>
                  ))}

                  {/* Meta footer */}
                  <div className="text-xs text-charcoal/40 text-center py-2">
                    Report generated on {new Date(report.generatedAt).toLocaleString()} by {report.generatedBy.name} ({report.generatedBy.studentId})
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ── USERS REPORT TAB ── */}
          {activeTab === "users" && (
            <div className="space-y-6">
              <div className="bg-white border border-border rounded-2xl p-6">
                <h2 className="font-semibold text-lg mb-1">Generate Users Report</h2>
                <p className="text-sm text-charcoal/50 mb-4">Pull a full snapshot of all registered users and their approval status.</p>
                <Button
                  className="bg-maroon hover:bg-maroon-deep text-white gap-2"
                  onClick={generateUsersReport}
                  disabled={usersLoading}
                >
                  {usersLoading ? (
                    <><div className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" /> Generating…</>
                  ) : (
                    <><Users className="h-4 w-4" /> Generate Users Report</>
                  )}
                </Button>
              </div>

              {!usersReport && !usersLoading && (
                <div className="bg-white border border-dashed border-border rounded-2xl p-16 text-center">
                  <Users className="h-12 w-12 text-charcoal/20 mx-auto mb-4" />
                  <p className="text-charcoal/50 font-medium">No users report generated yet</p>
                  <p className="text-sm text-charcoal/30 mt-1">Click "Generate Users Report" above to begin</p>
                </div>
              )}

              {usersReport && (
                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                  {/* Users stats */}
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                    {[
                      { label: "Total Users", value: usersReport.stats.total, color: "text-maroon" },
                      { label: "Active", value: usersReport.stats.active, color: "text-green-600" },
                      { label: "Pending", value: usersReport.stats.pending, color: "text-amber-600" },
                      { label: "Suspended", value: usersReport.stats.suspended, color: "text-red-600" },
                      { label: "Blocked", value: usersReport.stats.blocked || 0, color: "text-purple-600" },
                    ].map(({ label, value, color }) => (
                      <div key={label} className="bg-white border border-border rounded-2xl p-5 text-center">
                        <div className={`serif-display text-3xl font-bold ${color}`}>{value}</div>
                        <div className="text-xs text-charcoal/50 mt-1">{label}</div>
                      </div>
                    ))}
                  </div>

                  {/* Gender breakdown card */}
                  {usersReport.stats.gender && (
                    <div className="bg-white border border-border rounded-2xl p-6 shadow-sm">
                      <h3 className="font-semibold text-base mb-1">User Demographics (Gender)</h3>
                      <p className="text-xs text-charcoal/50 mb-4">Distribution of genders among all registered users in the platform.</p>
                      <div className="grid grid-cols-3 gap-4 text-center">
                        <div className="bg-blue-50 border border-blue-100 rounded-xl p-4">
                          <span className="text-[10px] text-blue-600 font-semibold uppercase tracking-wider font-sans">Male</span>
                          <div className="serif-display text-2xl font-bold text-blue-700 mt-1">{usersReport.stats.gender.male}</div>
                        </div>
                        <div className="bg-pink-50 border border-pink-100 rounded-xl p-4">
                          <span className="text-[10px] text-pink-600 font-semibold uppercase tracking-wider font-sans">Female</span>
                          <div className="serif-display text-2xl font-bold text-pink-700 mt-1">{usersReport.stats.gender.female}</div>
                        </div>
                        <div className="bg-purple-50 border border-purple-100 rounded-xl p-4">
                          <span className="text-[10px] text-purple-600 font-semibold uppercase tracking-wider font-sans">Other</span>
                          <div className="serif-display text-2xl font-bold text-purple-700 mt-1">{usersReport.stats.gender.other}</div>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="bg-white border border-border rounded-2xl overflow-hidden">
                    <div className="px-6 py-4 border-b border-border flex items-center justify-between">
                      <h3 className="font-semibold">All Registered Users</h3>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" className="gap-2" onClick={exportUsersCSV}>
                          <Download className="h-4 w-4" /> Export CSV
                        </Button>
                        <Button className="gap-2 text-sm bg-maroon hover:bg-maroon-deep text-white animate-in fade-in" size="sm" onClick={handlePrintUsersPDF}>
                          <FileText className="h-4 w-4" /> Download PDF
                        </Button>
                      </div>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead className="bg-input-gray/50 border-b border-border">
                          <tr>
                            {["Name", "Student ID", "Email", "Role", "Gender", "Status", "Joined"].map((h) => (
                              <th key={h} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-charcoal/50">{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border/50">
                          {usersReport.users.map((u: any) => (
                            <tr key={u._id} className="hover:bg-input-gray/30 transition-colors">
                              <td className="px-4 py-3 font-medium">{u.name}</td>
                              <td className="px-4 py-3 font-mono text-xs">{u.studentId}</td>
                              <td className="px-4 py-3 text-charcoal/60">{u.email}</td>
                              <td className="px-4 py-3">
                                <span className="text-[10px] uppercase tracking-wide font-semibold px-2 py-0.5 rounded bg-maroon/10 text-maroon">
                                  {u.role}
                                </span>
                              </td>
                              <td className="px-4 py-3 text-charcoal/60 text-xs">{u.gender || "Male"}</td>
                              <td className="px-4 py-3">
                                <span className={`text-[10px] uppercase tracking-wide font-semibold px-2 py-0.5 rounded ${
                                  u.status === "Active" ? "bg-green-100 text-green-700" :
                                  u.status === "Suspended" ? "bg-red-100 text-red-700" :
                                  u.status === "Blocked" ? "bg-purple-100 text-purple-700 border-purple-200" :
                                  "bg-amber-100 text-amber-700"
                                }`}>
                                  {u.status}
                                </span>
                              </td>
                              <td className="px-4 py-3 text-charcoal/50 text-xs">{new Date(u.createdAt).toLocaleDateString()}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="text-xs text-charcoal/40 text-center">
                    Report generated on {new Date(usersReport.generatedAt).toLocaleString()} · {usersReport.stats.total} total users
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </AppShell>
  );
}
