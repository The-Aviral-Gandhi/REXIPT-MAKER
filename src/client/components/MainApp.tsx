import React, { useState, useEffect, useCallback } from "react";
import {
  LayoutDashboard, FileText, Receipt, Users, FolderKanban,
  CreditCard, BarChart3, Bell, Settings, ChevronLeft,
  ChevronRight, Search, Plus, Moon, Sun, LogOut, Sparkles, X,
  TrendingUp, TrendingDown, Clock, CheckCircle, AlertCircle,
  Eye, Send, Download, Trash2, Check, User, Building2,
  Zap, Menu, Home, Briefcase, RotateCcw, Filter
} from "lucide-react";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell
} from "recharts";
import { AuthUser, WorkspaceContext } from "../App";
import { ToastProvider, useToast } from "../hooks/useToast";
import {
  clientsApi, projectsApi, quotationsApi, invoicesApi,
  paymentsApi, analyticsApi, notificationsApi, activityApi, aiApi
} from "../lib/api";
import { Badge, Avatar, KPICard, DeleteModal, fmt, fmtFull, initials } from "./ui";
import { ClientModal, ProjectModal, QuotationModal, InvoiceModal, PaymentModal } from "./Modals";
import { downloadInvoice, downloadQuotation, downloadReceipt } from "../lib/pdf";

type Page = "dashboard" | "ai" | "quotations" | "invoices" | "clients" | "projects" | "payments" | "analytics" | "notifications" | "settings";

// ─── Command Palette ──────────────────────────────────────────────────────────

function CommandPalette({ onClose, setPage, onModal }: { onClose: () => void; setPage: (p: Page) => void; onModal: (m: string) => void }) {
  const [query, setQuery] = useState("");
  const inputRef = React.useRef<HTMLInputElement>(null);

  useEffect(() => { inputRef.current?.focus(); }, []);

  const commands = [
    { label: "Go to Dashboard", icon: LayoutDashboard, action: () => { setPage("dashboard"); onClose(); } },
    { label: "AI Workspace", icon: Sparkles, action: () => { setPage("ai"); onClose(); } },
    { label: "Quotations", icon: FileText, action: () => { setPage("quotations"); onClose(); } },
    { label: "Invoices", icon: Receipt, action: () => { setPage("invoices"); onClose(); } },
    { label: "Clients", icon: Users, action: () => { setPage("clients"); onClose(); } },
    { label: "Projects", icon: FolderKanban, action: () => { setPage("projects"); onClose(); } },
    { label: "Payments", icon: CreditCard, action: () => { setPage("payments"); onClose(); } },
    { label: "Analytics", icon: BarChart3, action: () => { setPage("analytics"); onClose(); } },
    { label: "New Quotation", icon: Plus, action: () => { onModal("quotation"); onClose(); } },
    { label: "New Invoice", icon: Plus, action: () => { onModal("invoice"); onClose(); } },
    { label: "Add Client", icon: Plus, action: () => { onModal("client"); onClose(); } },
    { label: "New Project", icon: Plus, action: () => { onModal("project"); onClose(); } },
    { label: "Record Payment", icon: CreditCard, action: () => { onModal("payment"); onClose(); } },
  ];

  const filtered = commands.filter((c) => c.label.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-24 px-4 bg-black/40 backdrop-blur-sm" onClick={onClose}>
      <div className="animate-scale-in bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl shadow-xl w-full max-w-lg overflow-hidden" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-gray-100 dark:border-gray-800">
          <Search size={16} className="text-gray-400" />
          <input ref={inputRef} className="flex-1 bg-transparent text-sm text-gray-900 dark:text-gray-100 placeholder:text-gray-400 focus:outline-none" placeholder="Search commands..." value={query} onChange={(e) => setQuery(e.target.value)} />
          <kbd className="text-xs text-gray-400 px-1.5 py-0.5 bg-gray-100 dark:bg-gray-800 rounded border border-gray-200 dark:border-gray-700">Esc</kbd>
        </div>
        <div className="max-h-72 overflow-y-auto p-2">
          {filtered.map((cmd, i) => (
            <button key={i} onClick={cmd.action} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors text-left">
              <cmd.icon size={15} className="text-gray-400" />{cmd.label}
            </button>
          ))}
          {filtered.length === 0 && <p className="text-center text-sm text-gray-400 py-6">No results found</p>}
        </div>
        <div className="px-4 py-2 border-t border-gray-100 dark:border-gray-800">
          <p className="text-xs text-gray-400">↑↓ Navigate · Enter Select · Esc Close</p>
        </div>
      </div>
    </div>
  );
}

// ─── Quick Actions ────────────────────────────────────────────────────────────

function QuickActions({ setPage, onModal }: { setPage: (p: Page) => void; onModal: (m: string) => void }) {
  const actions = [
    { label: "New Quotation", icon: FileText, action: () => onModal("quotation"), primary: true },
    { label: "New Invoice", icon: Receipt, action: () => onModal("invoice") },
    { label: "Add Client", icon: Users, action: () => onModal("client") },
    { label: "New Project", icon: FolderKanban, action: () => onModal("project") },
    { label: "AI Analyzer", icon: Sparkles, action: () => setPage("ai"), ai: true },
    { label: "Record Payment", icon: CreditCard, action: () => onModal("payment") },
  ];
  return (
    <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
      {actions.map((a) => (
        <button key={a.label} onClick={a.action} className={`flex flex-col items-center gap-2 p-3 rounded-xl border transition-all hover:shadow-md active:scale-95 ${
          a.primary ? "bg-indigo-600 text-white border-indigo-600" :
          a.ai ? "bg-purple-50 border-purple-200 text-purple-600 hover:bg-purple-100 dark:bg-purple-900/20 dark:border-purple-700 dark:text-purple-400" :
          "bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-300 hover:border-indigo-300"
        }`}>
          <a.icon size={18} />
          <span className="text-xs font-medium text-center leading-tight">{a.label}</span>
        </button>
      ))}
    </div>
  );
}

// ─── Dashboard ────────────────────────────────────────────────────────────────

function Dashboard({ dark, setPage, onModal, user, workspace }: {
  dark: boolean; setPage: (p: Page) => void; onModal: (m: string) => void;
  user: AuthUser; workspace: WorkspaceContext;
}) {
  const [analytics, setAnalytics] = useState<any>(null);
  const [activity, setActivity] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      analyticsApi.get().catch(() => null),
      activityApi.list().catch(() => []),
    ]).then(([a, act]) => {
      setAnalytics(a);
      setActivity(Array.isArray(act) ? act.slice(0, 6) : []);
      setLoading(false);
    });
  }, []);

  const now = new Date();
  const hour = now.getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const name = user.displayName || "there";

  const activityIcons: Record<string, React.ReactNode> = {
    payment: <CreditCard size={14} className="text-green-500" />,
    send: <Send size={14} className="text-indigo-500" />,
    user: <User size={14} className="text-amber-500" />,
    project: <FolderKanban size={14} className="text-indigo-500" />,
    ai: <Sparkles size={14} className="text-purple-500" />,
    eye: <Eye size={14} className="text-indigo-500" />,
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="font-display text-2xl font-bold">{greeting}, {name.split(" ")[0]} 👋</h1>
        <p className="text-gray-500 text-sm mt-1">Here's what's happening with your business today.</p>
      </div>

      {/* AI Insight */}
      <div className="ai-border rounded-xl p-5 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-lg bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center flex-shrink-0">
            <Sparkles size={16} className="text-purple-600 dark:text-purple-400" />
          </div>
          <div className="flex-1">
            <span className="text-xs font-semibold text-purple-600 dark:text-purple-400 uppercase tracking-wider">AI Insight</span>
            <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed mt-1">
              {analytics ? (
                <>
                  {analytics.revenueTrend > 0 ? `Revenue is up ${analytics.revenueTrend}% this month. ` : analytics.revenueTrend < 0 ? `Revenue is down ${Math.abs(analytics.revenueTrend)}% this month. ` : "Revenue is steady this month. "}
                  {analytics.outstanding > 0 && <><strong>{fmtFull(analytics.outstanding)}</strong> outstanding across {analytics.outstandingCount} invoice(s). </>}
                  {analytics.overdueCount > 0 && <><strong className="text-red-500">{analytics.overdueCount} invoice{analytics.overdueCount > 1 ? "s are" : " is"} overdue.</strong></>}
                </>
              ) : loading ? "Loading insights..." : "Your workspace is ready. Create your first quotation to get started!"}
            </p>
            <div className="flex items-center gap-3 mt-3">
              <button onClick={() => setPage("invoices")} className="text-xs font-medium text-indigo-600 hover:underline">View invoices</button>
              <span className="text-gray-200 dark:text-gray-700">·</span>
              <button onClick={() => setPage("payments")} className="text-xs font-medium text-indigo-600 hover:underline">Record payment</button>
              <span className="text-gray-200 dark:text-gray-700">·</span>
              <button onClick={() => setPage("ai")} className="text-xs font-medium text-purple-600 hover:underline">AI Workspace</button>
            </div>
          </div>
        </div>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard title="Revenue this month" value={analytics ? fmt(analytics.revenueThisMonth) : "—"} trend={analytics && analytics.revenueTrend !== 0 ? `${analytics.revenueTrend > 0 ? "↑" : "↓"} ${Math.abs(analytics.revenueTrend)}% vs last month` : undefined} trendUp={analytics?.revenueTrend > 0} loading={loading} />
        <KPICard title="Outstanding" value={analytics ? fmt(analytics.outstanding) : "—"} sub={analytics ? `${analytics.outstandingCount} invoice(s)` : undefined} loading={loading} />
        <KPICard title="Active projects" value={analytics ? String(analytics.activeProjects) : "—"} loading={loading} />
        <KPICard title="Total clients" value={analytics ? String(analytics.totalClients) : "—"} trend={analytics?.newClientsThisMonth > 0 ? `↑ ${analytics.newClientsThisMonth} this month` : undefined} trendUp loading={loading} />
      </div>

      {/* Quick actions */}
      <div>
        <h2 className="font-display font-semibold text-sm text-gray-400 uppercase tracking-wider mb-3">Quick Actions</h2>
        <QuickActions setPage={setPage} onModal={onModal} />
      </div>

      {/* Revenue chart + activity */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-5">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="font-display font-semibold">Revenue Overview</h3>
              <p className="text-xs text-gray-400 mt-0.5">Last 6 months</p>
            </div>
          </div>
          {analytics?.revenueByMonth ? (
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={analytics.revenueByMonth} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4338CA" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#4338CA" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={dark ? "#1F2937" : "#F1F5F9"} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: dark ? "#9CA3AF" : "#6B7280" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: dark ? "#9CA3AF" : "#6B7280" }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v / 1000}K`} />
                <Tooltip contentStyle={{ background: dark ? "#111827" : "#fff", border: `1px solid ${dark ? "#1F2937" : "#E5E7EB"}`, borderRadius: 8, fontSize: 12 }} formatter={(v: number) => [fmtFull(v), "Revenue"]} />
                <Area type="monotone" dataKey="revenue" stroke="#4338CA" strokeWidth={2} fill="url(#revGrad)" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[220px] flex items-center justify-center text-gray-400 text-sm">
              {loading ? "Loading chart..." : "No revenue data yet. Create your first invoice to see trends here."}
            </div>
          )}
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-5">
          <h3 className="font-display font-semibold mb-4">Recent Activity</h3>
          {activity.length === 0 ? (
            <div className="text-center py-8 text-gray-400 text-sm">
              <Clock size={24} className="mx-auto mb-2 opacity-30" />
              <p>No activity yet</p>
            </div>
          ) : (
            <div className="space-y-4">
              {activity.map((a, i) => (
                <div key={a.id || i} className="flex items-start gap-3">
                  <div className="w-7 h-7 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center flex-shrink-0 mt-0.5">
                    {activityIcons[a.icon] || <CheckCircle size={14} className="text-gray-400" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-700 dark:text-gray-300 leading-snug">{a.message}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{a.time}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── AI Workspace ─────────────────────────────────────────────────────────────

function AIWorkspace({ onModal }: { onModal: (m: string) => void }) {
  const [tab, setTab] = useState<"analyze" | "chat">("analyze");
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<any>(null);
  const [error, setError] = useState("");
  const [chatMessages, setChatMessages] = useState<{ role: "user" | "ai"; content: string }[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const toast = useToast();

  const sampleReq = "I need a website for my restaurant with online ordering, table booking and an admin dashboard to manage orders and menu items.";

  async function handleAnalyze() {
    if (!input.trim()) { setInput(sampleReq); return; }
    setLoading(true);
    setError("");
    setAnalysis(null);
    try {
      const result = await aiApi.analyze(input.trim());
      setAnalysis(result.analysis);
    } catch (err: any) {
      if (err?.code === "CONFIG_ERROR") {
        setError("AI service not configured. Please add your AI_API_KEY in the .dev.vars file or Cloudflare environment variables.");
      } else {
        setError(err?.message || "AI analysis failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleChat() {
    if (!chatInput.trim()) return;
    const msg = chatInput.trim();
    setChatInput("");
    setChatMessages(prev => [...prev, { role: "user", content: msg }]);
    setChatLoading(true);
    try {
      const result = await aiApi.chat(msg);
      setChatMessages(prev => [...prev, { role: "ai", content: result.reply }]);
    } catch (err: any) {
      setChatMessages(prev => [...prev, { role: "ai", content: err?.code === "CONFIG_ERROR" ? "⚠️ AI service not configured. Please add AI_API_KEY to your environment variables." : "Sorry, I couldn't respond right now. Please try again." }]);
    } finally {
      setChatLoading(false);
    }
  }

  return (
    <div className="max-w-3xl space-y-6 animate-fade-in">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <div className="w-7 h-7 rounded-lg bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
            <Sparkles size={15} className="text-purple-600 dark:text-purple-400" />
          </div>
          <span className="text-xs font-semibold text-purple-600 dark:text-purple-400 uppercase tracking-wider">AI Workspace</span>
        </div>
        <h1 className="font-display text-2xl font-bold">Your intelligent business assistant.</h1>
        <p className="text-gray-500 text-sm mt-1">Analyze requirements, estimate pricing, and get professional communication help.</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 dark:bg-gray-800 rounded-lg p-1 w-fit">
        <button onClick={() => setTab("analyze")} className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors ${tab === "analyze" ? "bg-white dark:bg-gray-900 text-gray-900 dark:text-white shadow-sm" : "text-gray-500 hover:text-gray-700 dark:text-gray-400"}`}>
          Requirement Analyzer
        </button>
        <button onClick={() => setTab("chat")} className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors ${tab === "chat" ? "bg-white dark:bg-gray-900 text-gray-900 dark:text-white shadow-sm" : "text-gray-500 hover:text-gray-700 dark:text-gray-400"}`}>
          AI Assistant
        </button>
      </div>

      {tab === "analyze" && (
        <>
          <div className="ai-border rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-5">
            <label className="text-sm font-medium block mb-2">Client Requirement</label>
            <textarea
              className="w-full bg-gray-50 dark:bg-gray-800 rounded-lg p-4 text-sm resize-none border border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-500 transition-all placeholder:text-gray-400"
              rows={5}
              placeholder="Paste or type the client's requirement here..."
              value={input}
              onChange={(e) => { setInput(e.target.value); setError(""); }}
            />
            {error && <p className="text-xs text-red-500 flex items-center gap-1 mt-2"><AlertCircle size={11} />{error}</p>}
            <div className="flex items-center justify-between mt-3">
              <div className="flex gap-3">
                <button onClick={() => { setInput(sampleReq); setAnalysis(null); setError(""); }} className="text-xs text-gray-400 hover:text-gray-600 transition-colors">Try a sample →</button>
                {(analysis || input) && <button onClick={() => { setInput(""); setAnalysis(null); setError(""); }} className="text-xs text-gray-400 hover:text-gray-600 flex items-center gap-1"><RotateCcw size={11} />Reset</button>}
              </div>
              <button onClick={handleAnalyze} disabled={loading} className="flex items-center gap-2 px-5 py-2.5 bg-purple-600 text-white rounded-lg text-sm font-semibold hover:bg-purple-700 transition-all active:scale-95 disabled:opacity-70">
                {loading ? <><div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />Analyzing...</> : <><Sparkles size={15} />Analyze with AI</>}
              </button>
            </div>
          </div>

          {analysis && (
            <div className="space-y-4 animate-fade-in">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                  { label: "Complexity", value: analysis.estimatedComplexity },
                  { label: "Timeline", value: analysis.suggestedTimeline },
                  { label: "Confidence", value: analysis.confidence },
                  { label: "Technology", value: analysis.recommendedTechnology?.slice(0, 2).join(", ") || "See analysis" },
                ].map((item) => (
                  <div key={item.label} className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-4">
                    <p className="text-xs text-gray-400 mb-1">{item.label}</p>
                    <p className="font-semibold text-sm">{item.value}</p>
                  </div>
                ))}
              </div>

              <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-5">
                <h3 className="font-display font-semibold mb-2">Summary</h3>
                <p className="text-sm text-gray-600 dark:text-gray-300">{analysis.summary}</p>
              </div>

              <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-5">
                <h3 className="font-display font-semibold mb-4">Recommended Scope</h3>
                <div className="grid sm:grid-cols-2 gap-2">
                  {(analysis.features || analysis.deliverables || []).slice(0, 8).map((item: string, i: number) => (
                    <div key={i} className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                      <CheckCircle size={14} className="text-green-500 flex-shrink-0" />{item}
                    </div>
                  ))}
                </div>
              </div>

              {analysis.questionsForClient?.length > 0 && (
                <div className="bg-amber-50 dark:bg-amber-900/20 rounded-xl border border-amber-200 dark:border-amber-800 p-5">
                  <h3 className="font-display font-semibold mb-3 text-amber-800 dark:text-amber-200">Questions to ask the client</h3>
                  <ul className="space-y-1.5">
                    {analysis.questionsForClient.map((q: string, i: number) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-amber-700 dark:text-amber-300">
                        <span className="flex-shrink-0 font-mono text-xs mt-0.5">{i + 1}.</span>{q}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-5">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-display font-semibold">Suggested Pricing</h3>
                  <span className="text-xs text-gray-400">Based on market rates</span>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="font-display text-3xl font-bold text-indigo-600">₹{(analysis.suggestedPricingMin || 0).toLocaleString("en-IN")}</span>
                  <span className="text-xl text-gray-300">–</span>
                  <span className="font-display text-3xl font-bold text-indigo-600">₹{(analysis.suggestedPricingMax || 0).toLocaleString("en-IN")}</span>
                </div>
                <p className="text-xs text-gray-400 mt-1">Excluding GST · AI confidence: {analysis.confidence}</p>
                <button onClick={() => onModal("quotation")} className="mt-4 w-full flex items-center justify-center gap-2 py-2.5 bg-indigo-600 text-white rounded-lg font-semibold text-sm hover:bg-indigo-700 transition-all active:scale-95">
                  <FileText size={15} />Generate Quote from This Analysis
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {tab === "chat" && (
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-5">
          <div className="min-h-64 max-h-96 overflow-y-auto space-y-4 mb-4">
            {chatMessages.length === 0 && (
              <div className="text-center py-8 text-gray-400">
                <Sparkles size={24} className="mx-auto mb-3 opacity-40" />
                <p className="text-sm font-medium">Your AI Business Assistant</p>
                <p className="text-xs mt-1">Ask about pricing, client communication, project scope, or anything business-related.</p>
                <div className="grid grid-cols-2 gap-2 mt-4 max-w-sm mx-auto">
                  {["Draft a payment reminder", "Help me estimate this project", "Write a proposal intro", "How to handle scope creep?"].map((s) => (
                    <button key={s} onClick={() => { setChatInput(s); }} className="text-left text-xs p-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg hover:border-indigo-300 transition-colors text-gray-600 dark:text-gray-400">
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {chatMessages.map((msg, i) => (
              <div key={i} className={`flex gap-3 ${msg.role === "user" ? "flex-row-reverse" : ""}`}>
                <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 text-xs ${msg.role === "user" ? "bg-indigo-600 text-white" : "bg-purple-100 dark:bg-purple-900/30"}`}>
                  {msg.role === "user" ? "U" : <Sparkles size={12} className="text-purple-600 dark:text-purple-400" />}
                </div>
                <div className={`max-w-[80%] px-4 py-2.5 rounded-xl text-sm leading-relaxed ${msg.role === "user" ? "bg-indigo-600 text-white" : "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300"}`}>
                  {msg.content}
                </div>
              </div>
            ))}
            {chatLoading && (
              <div className="flex gap-3">
                <div className="w-7 h-7 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center flex-shrink-0">
                  <Sparkles size={12} className="text-purple-600" />
                </div>
                <div className="bg-gray-100 dark:bg-gray-800 px-4 py-3 rounded-xl">
                  <div className="flex gap-1">
                    {[0, 1, 2].map((i) => (
                      <div key={i} className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
          <div className="flex gap-2 border-t border-gray-100 dark:border-gray-800 pt-4">
            <input
              className="flex-1 px-3 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-500 transition-all"
              placeholder="Ask anything about your business..."
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleChat(); } }}
            />
            <button onClick={handleChat} disabled={chatLoading || !chatInput.trim()} className="px-4 py-2.5 bg-purple-600 text-white rounded-lg text-sm font-semibold hover:bg-purple-700 transition-all disabled:opacity-50">
              <Send size={15} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Invoice List ─────────────────────────────────────────────────────────────

function InvoiceList({ clientList, workspace }: { clientList: any[]; workspace: WorkspaceContext }) {
  const [invoiceList, setInvoiceList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [modal, setModal] = useState<"add" | "edit" | "delete" | null>(null);
  const [selected, setSelected] = useState<any>(null);
  const toast = useToast();

  const statuses = ["All", "Draft", "Sent", "Viewed", "Paid", "Overdue", "Partially Paid", "Cancelled"];

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params: any = {};
      if (statusFilter !== "All") params.status = statusFilter;
      if (search) params.search = search;
      const data = await invoicesApi.list(params);
      setInvoiceList(Array.isArray(data) ? data : []);
    } catch { setInvoiceList([]); }
    setLoading(false);
  }, [search, statusFilter]);

  useEffect(() => { load(); }, [load]);

  const outstanding = invoiceList.filter(i => i.status !== "Paid" && i.status !== "Cancelled").reduce((s, i) => s + (i.balanceDue || i.total), 0);
  const nextId = `${workspace.invoicePrefix || "INV"}-${workspace.nextInvoiceNumber || 1001}`;

  async function handleAdd(data: any) {
    await invoicesApi.create(data);
    toast.success("Invoice created successfully");
    await load();
    setModal(null);
  }

  async function handleEdit(data: any) {
    await invoicesApi.update(selected.id, data);
    toast.success("Invoice updated");
    await load();
    setModal(null);
  }

  async function handleDelete() {
    await invoicesApi.delete(selected.id);
    toast.success("Invoice deleted");
    await load();
    setModal(null);
  }

  async function handleMarkPaid(id: string) {
    await invoicesApi.update(id, { status: "Paid" });
    toast.success("Invoice marked as paid");
    await load();
  }

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold">Invoices</h1>
          <p className="text-gray-500 text-sm mt-0.5">{invoiceList.length} invoices · {fmtFull(outstanding)} outstanding</p>
        </div>
        <button onClick={() => { setSelected(null); setModal("add"); }} className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-semibold hover:bg-indigo-700 transition-all active:scale-95">
          <Plus size={15} />New Invoice
        </button>
      </div>

      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-48 max-w-xs">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input className="w-full pl-9 pr-4 py-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-500 transition-all" placeholder="Search invoices..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="flex items-center gap-1.5 flex-wrap">
          {statuses.map((s) => (
            <button key={s} onClick={() => setStatusFilter(s)} className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors border ${statusFilter === s ? "bg-indigo-600 text-white border-indigo-600" : "bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"}`}>{s}</button>
          ))}
        </div>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-gray-400 text-sm">Loading invoices...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Invoice</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Client</th>
                  <th className="text-right px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Amount</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Due</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="text-right px-5 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
                {invoiceList.length === 0 && (
                  <tr><td colSpan={6} className="text-center py-16 text-gray-400 text-sm">
                    <Receipt size={32} className="mx-auto mb-3 opacity-20" />
                    <p className="font-medium">No invoices yet</p>
                    <p className="text-xs mt-1">Create your first invoice to get started.</p>
                  </td></tr>
                )}
                {invoiceList.map((inv) => (
                  <tr key={inv.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/30 transition-colors group">
                    <td className="px-5 py-4 font-mono font-semibold text-indigo-600">{inv.id}</td>
                    <td className="px-5 py-4 font-medium">{inv.client}</td>
                    <td className="px-5 py-4 text-right font-mono font-semibold">{fmtFull(inv.total)}</td>
                    <td className="px-5 py-4 text-gray-500">{inv.due || inv.dueDate}</td>
                    <td className="px-5 py-4"><Badge status={inv.status} /></td>
                    <td className="px-5 py-4 text-right">
                      <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button title="Download" onClick={() => downloadInvoice(inv, clientList.find(c => c.id === inv.clientId), workspace)} className="p-1.5 rounded hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-gray-700 transition-colors"><Download size={14} /></button>
                        {inv.status !== "Paid" && inv.status !== "Cancelled" && (
                          <button title="Mark paid" onClick={() => handleMarkPaid(inv.id)} className="p-1.5 rounded hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-green-500 transition-colors"><Check size={14} /></button>
                        )}
                        <button title="Edit" onClick={() => { setSelected(inv); setModal("edit"); }} className="p-1.5 rounded hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-gray-700 transition-colors"><Eye size={14} /></button>
                        <button title="Delete" onClick={() => { setSelected(inv); setModal("delete"); }} className="p-1.5 rounded hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-red-500 transition-colors"><Trash2 size={14} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {(modal === "add" || modal === "edit") && (
        <InvoiceModal existing={modal === "edit" ? selected : undefined} clients={clientList} nextId={nextId} onSave={modal === "edit" ? handleEdit : handleAdd} onClose={() => setModal(null)} />
      )}
      {modal === "delete" && selected && (
        <DeleteModal label={selected.id} onConfirm={handleDelete} onClose={() => setModal(null)} />
      )}
    </div>
  );
}

// ─── Quotation List ────────────────────────────────────────────────────────────

function QuotationList({ clientList, workspace }: { clientList: any[]; workspace: WorkspaceContext }) {
  const [quotationList, setQuotationList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [modal, setModal] = useState<"add" | "edit" | "delete" | null>(null);
  const [selected, setSelected] = useState<any>(null);
  const toast = useToast();

  const statuses = ["All", "Draft", "Sent", "Viewed", "Approved", "Rejected", "Expired"];

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params: any = {};
      if (statusFilter !== "All") params.status = statusFilter;
      if (search) params.search = search;
      const data = await quotationsApi.list(params);
      setQuotationList(Array.isArray(data) ? data : []);
    } catch { setQuotationList([]); }
    setLoading(false);
  }, [search, statusFilter]);

  useEffect(() => { load(); }, [load]);

  const nextId = `${workspace.quotationPrefix || "QT"}-${workspace.nextQuotationNumber || 201}`;

  async function handleAdd(data: any) {
    await quotationsApi.create(data);
    toast.success("Quotation created successfully");
    await load();
    setModal(null);
  }

  async function handleEdit(data: any) {
    await quotationsApi.update(selected.id, { ...data, status: selected.status });
    toast.success("Quotation updated");
    await load();
    setModal(null);
  }

  async function handleDelete() {
    await quotationsApi.delete(selected.id);
    toast.success("Quotation deleted");
    await load();
    setModal(null);
  }

  async function handleApprove(id: string) {
    await quotationsApi.update(id, { status: "Approved" });
    toast.success("Quotation approved!");
    await load();
  }

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold">Quotations</h1>
          <p className="text-gray-500 text-sm mt-0.5">{quotationList.length} quotations · {quotationList.filter(q => q.status === "Approved").length} approved</p>
        </div>
        <button onClick={() => { setSelected(null); setModal("add"); }} className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-semibold hover:bg-indigo-700 transition-all active:scale-95">
          <Plus size={15} />Create Quotation
        </button>
      </div>

      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-48 max-w-xs">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input className="w-full pl-9 pr-4 py-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-500 transition-all" placeholder="Search quotations..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="flex items-center gap-1.5 flex-wrap">
          {statuses.map((s) => (
            <button key={s} onClick={() => setStatusFilter(s)} className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors border ${statusFilter === s ? "bg-indigo-600 text-white border-indigo-600" : "bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 text-gray-500 hover:text-gray-700"}`}>{s}</button>
          ))}
        </div>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-gray-400 text-sm">Loading quotations...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Quote #</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Client</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Description</th>
                  <th className="text-right px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Amount</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Expiry</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="text-right px-5 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
                {quotationList.length === 0 && (
                  <tr><td colSpan={7} className="text-center py-16 text-gray-400 text-sm">
                    <FileText size={32} className="mx-auto mb-3 opacity-20" />
                    <p className="font-medium">No quotations yet</p>
                    <p className="text-xs mt-1">Create your first quotation or use the AI analyzer.</p>
                  </td></tr>
                )}
                {quotationList.map((q) => (
                  <tr key={q.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/30 transition-colors group">
                    <td className="px-5 py-4 font-mono font-semibold text-purple-600">{q.id}</td>
                    <td className="px-5 py-4 font-medium">{q.client}</td>
                    <td className="px-5 py-4 text-gray-500 max-w-xs truncate">{q.description}</td>
                    <td className="px-5 py-4 text-right font-mono font-semibold">{fmtFull(q.total || q.amount)}</td>
                    <td className="px-5 py-4 text-gray-500">{q.expiry || q.validUntil}</td>
                    <td className="px-5 py-4"><Badge status={q.status} /></td>
                    <td className="px-5 py-4 text-right">
                      <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button title="Download" onClick={() => downloadQuotation(q, clientList.find(c => c.id === q.clientId), workspace)} className="p-1.5 rounded hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-gray-700"><Download size={14} /></button>
                        {q.status === "Sent" || q.status === "Viewed" ? (
                          <button title="Mark Approved" onClick={() => handleApprove(q.id)} className="p-1.5 rounded hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-green-500"><Check size={14} /></button>
                        ) : null}
                        <button title="Edit" onClick={() => { setSelected(q); setModal("edit"); }} className="p-1.5 rounded hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-gray-700"><Eye size={14} /></button>
                        <button title="Delete" onClick={() => { setSelected(q); setModal("delete"); }} className="p-1.5 rounded hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-red-500"><Trash2 size={14} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {(modal === "add" || modal === "edit") && (
        <QuotationModal existing={modal === "edit" ? selected : undefined} clients={clientList} nextId={nextId} onSave={modal === "edit" ? handleEdit : handleAdd} onClose={() => setModal(null)} />
      )}
      {modal === "delete" && selected && (
        <DeleteModal label={selected.id} onConfirm={handleDelete} onClose={() => setModal(null)} />
      )}
    </div>
  );
}

// ─── Client List ──────────────────────────────────────────────────────────────

function ClientList({ clientList, setClientList }: { clientList: any[]; setClientList: (c: any[]) => void }) {
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState<"add" | "edit" | "delete" | null>(null);
  const [selected, setSelected] = useState<any>(null);
  const toast = useToast();

  const filtered = clientList.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    (c.email || "").toLowerCase().includes(search.toLowerCase()) ||
    (c.contactName || c.contact || "").toLowerCase().includes(search.toLowerCase())
  );

  const totalRevenue = clientList.reduce((s, c) => s + (c.totalRevenue || c.total_revenue || 0), 0);

  async function handleAdd(data: any) {
    const created = await clientsApi.create(data);
    toast.success("Client added successfully");
    const updated = await clientsApi.list();
    setClientList(Array.isArray(updated) ? updated : []);
    setModal(null);
  }

  async function handleEdit(data: any) {
    await clientsApi.update(selected.id, data);
    toast.success("Client updated");
    const updated = await clientsApi.list();
    setClientList(Array.isArray(updated) ? updated : []);
    setModal(null);
  }

  async function handleDelete() {
    await clientsApi.delete(selected.id);
    toast.success("Client deleted");
    const updated = await clientsApi.list();
    setClientList(Array.isArray(updated) ? updated : []);
    setModal(null);
  }

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold">Clients</h1>
          <p className="text-gray-500 text-sm mt-0.5">{clientList.length} clients · {fmtFull(totalRevenue)} total revenue</p>
        </div>
        <button onClick={() => { setSelected(null); setModal("add"); }} className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-semibold hover:bg-indigo-700 transition-all active:scale-95">
          <Plus size={15} />Add Client
        </button>
      </div>

      <div className="relative max-w-xs">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input className="w-full pl-9 pr-4 py-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-500 transition-all" placeholder="Search clients..." value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-16 text-gray-400">
          <Users size={32} className="mx-auto mb-3 opacity-20" />
          <p className="font-medium">{search ? "No clients match your search" : "No clients yet"}</p>
          <p className="text-sm mt-1">{search ? "Try a different search term." : "Add your first client to get started."}</p>
        </div>
      )}

      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((c) => (
          <div key={c.id} className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-5 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <Avatar initials={c.initials || initials(c.name)} color={c.color || "#4338CA"} size="md" />
                <div>
                  <p className="font-semibold leading-tight">{c.name}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{c.contactName || c.contact || c.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button onClick={() => { setSelected(c); setModal("edit"); }} className="p-1.5 rounded hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-gray-700 transition-colors"><Eye size={13} /></button>
                <button onClick={() => { setSelected(c); setModal("delete"); }} className="p-1.5 rounded hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-red-500 transition-colors"><Trash2 size={13} /></button>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-3 border-t border-gray-100 dark:border-gray-800">
              <div>
                <p className="text-xs text-gray-400">Total Revenue</p>
                <p className="font-mono font-semibold text-sm mt-0.5">{fmtFull(c.totalRevenue || c.total_revenue || 0)}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400">Outstanding</p>
                <p className={`font-mono font-semibold text-sm mt-0.5 ${(c.outstanding || 0) > 0 ? "text-red-500" : "text-green-600"}`}>
                  {(c.outstanding || 0) > 0 ? fmtFull(c.outstanding) : "₹0"}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-400">Projects</p>
                <p className="font-semibold text-sm mt-0.5">{c.projectCount || c.projects || 0}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400">Email</p>
                <p className="text-sm mt-0.5 truncate text-gray-600">{c.email}</p>
              </div>
            </div>
            {c.gstin && (
              <div className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-800">
                <p className="text-xs text-gray-400">GSTIN: <span className="font-mono text-gray-700 dark:text-gray-300">{c.gstin}</span></p>
              </div>
            )}
          </div>
        ))}
      </div>

      {modal === "add" && <ClientModal onSave={handleAdd} onClose={() => setModal(null)} />}
      {modal === "edit" && selected && <ClientModal existing={selected} onSave={handleEdit} onClose={() => setModal(null)} />}
      {modal === "delete" && selected && <DeleteModal label={selected.name} onConfirm={handleDelete} onClose={() => setModal(null)} />}
    </div>
  );
}

// ─── Project List ─────────────────────────────────────────────────────────────

function ProjectList({ clientList }: { clientList: any[] }) {
  const [projectList, setProjectList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [modal, setModal] = useState<"add" | "edit" | "delete" | null>(null);
  const [selected, setSelected] = useState<any>(null);
  const toast = useToast();

  const statuses = ["All", "On Track", "At Risk", "Delayed", "Completed"];

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await projectsApi.list({ search, status: statusFilter !== "All" ? statusFilter : undefined });
      setProjectList(Array.isArray(data) ? data : []);
    } catch { setProjectList([]); }
    setLoading(false);
  }, [search, statusFilter]);

  useEffect(() => { load(); }, [load]);

  const healthBg = (s: string) => s === "On Track" ? "bg-green-500" : s === "At Risk" ? "bg-amber-500" : s === "Delayed" ? "bg-red-500" : "bg-gray-400";

  async function handleAdd(data: any) {
    await projectsApi.create(data);
    toast.success("Project created");
    await load();
    setModal(null);
  }

  async function handleEdit(data: any) {
    await projectsApi.update(selected.id, data);
    toast.success("Project updated");
    await load();
    setModal(null);
  }

  async function handleDelete() {
    await projectsApi.delete(selected.id);
    toast.success("Project deleted");
    await load();
    setModal(null);
  }

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold">Projects</h1>
          <p className="text-gray-500 text-sm mt-0.5">{projectList.length} projects · {projectList.filter(p => p.status === "Delayed").length} delayed</p>
        </div>
        <button onClick={() => { setSelected(null); setModal("add"); }} className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-semibold hover:bg-indigo-700 transition-all active:scale-95">
          <Plus size={15} />New Project
        </button>
      </div>

      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-48 max-w-xs">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input className="w-full pl-9 pr-4 py-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-200 transition-all" placeholder="Search projects..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="flex items-center gap-1.5 flex-wrap">
          {statuses.map((s) => (
            <button key={s} onClick={() => setStatusFilter(s)} className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors border ${statusFilter === s ? "bg-indigo-600 text-white border-indigo-600" : "bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 text-gray-500 hover:text-gray-700"}`}>{s}</button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {[1,2,3].map(i => (
            <div key={i} className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-5 space-y-3">
              <div className="skeleton h-5 w-48" />
              <div className="skeleton h-4 w-24" />
              <div className="skeleton h-2 w-full" />
            </div>
          ))}
        </div>
      ) : projectList.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <FolderKanban size={32} className="mx-auto mb-3 opacity-20" />
          <p className="font-medium">No projects found</p>
          <p className="text-sm mt-1">Create your first project or try a different filter.</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {projectList.map((p) => (
            <div key={p.id} className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-5 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1 min-w-0 pr-2">
                  <p className="font-semibold leading-tight">{p.name}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{p.client || p.client_name}</p>
                </div>
                <div className="flex items-center gap-1 flex-shrink-0">
                  <button onClick={() => { setSelected(p); setModal("edit"); }} className="p-1.5 rounded hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-gray-700"><Eye size={13} /></button>
                  <button onClick={() => { setSelected(p); setModal("delete"); }} className="p-1.5 rounded hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-red-500"><Trash2 size={13} /></button>
                </div>
              </div>
              <Badge status={p.status} />
              <div className="mt-3 mb-3">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs text-gray-400">Progress</span>
                  <span className="text-xs font-semibold">{p.progress || 0}%</span>
                </div>
                <div className="h-1.5 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                  <div className={`h-full rounded-full transition-all ${healthBg(p.status)}`} style={{ width: `${p.progress || 0}%` }} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 pt-3 border-t border-gray-100 dark:border-gray-800 text-sm">
                <div>
                  <p className="text-xs text-gray-400">Budget</p>
                  <p className="font-mono font-semibold mt-0.5">{fmt(p.budget)}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">Deadline</p>
                  <p className="mt-0.5 text-gray-700 dark:text-gray-300">{p.deadline || "—"}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {modal === "add" && <ProjectModal clients={clientList} onSave={handleAdd} onClose={() => setModal(null)} />}
      {modal === "edit" && selected && <ProjectModal existing={selected} clients={clientList} onSave={handleEdit} onClose={() => setModal(null)} />}
      {modal === "delete" && selected && <DeleteModal label={selected.name} onConfirm={handleDelete} onClose={() => setModal(null)} />}
    </div>
  );
}

// ─── Payments Page ────────────────────────────────────────────────────────────

function PaymentsPage({ invoiceList }: { invoiceList: any[] }) {
  const [paymentList, setPaymentList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const toast = useToast();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await paymentsApi.list();
      setPaymentList(Array.isArray(data) ? data : []);
    } catch { setPaymentList([]); }
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const total = paymentList.reduce((s, p) => s + (p.amount || 0), 0);
  const pending = invoiceList.filter(i => i.status !== "Paid" && i.status !== "Cancelled").reduce((s, i) => s + (i.balanceDue || i.total), 0);
  const overdueAmt = invoiceList.filter(i => i.status === "Overdue").reduce((s, i) => s + (i.balanceDue || i.total), 0);

  async function handlePayment(data: any) {
    await paymentsApi.create(data);
    toast.success("Payment recorded successfully!");
    await load();
    setModal(false);
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold">Payments</h1>
          <p className="text-gray-500 text-sm mt-0.5">Track collections, pending dues, and payment history.</p>
        </div>
        <button onClick={() => setModal(true)} className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-semibold hover:bg-indigo-700 transition-all active:scale-95">
          <Plus size={15} />Record Payment
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard title="Collected" value={fmt(total)} trendUp />
        <KPICard title="Pending" value={fmt(pending)} sub={`${invoiceList.filter(i => i.status !== "Paid" && i.status !== "Cancelled").length} invoices`} />
        <KPICard title="Overdue" value={fmt(overdueAmt)} sub={`${invoiceList.filter(i => i.status === "Overdue").length} invoice(s)`} />
        <KPICard title="Transactions" value={String(paymentList.length)} />
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 dark:border-gray-800">
          <h3 className="font-display font-semibold">Payment History</h3>
        </div>
        {loading ? (
          <div className="p-12 text-center text-gray-400 text-sm">Loading payments...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Payment ID</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Invoice</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Client</th>
                  <th className="text-right px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Amount</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Date</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Method</th>
                  <th className="text-right px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Receipt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
                {paymentList.length === 0 && (
                  <tr><td colSpan={7} className="text-center py-16 text-gray-400 text-sm">
                    <CreditCard size={32} className="mx-auto mb-3 opacity-20" />
                    <p className="font-medium">No payments recorded yet</p>
                    <p className="text-xs mt-1">Record your first payment when an invoice is paid.</p>
                  </td></tr>
                )}
                {paymentList.map((p) => (
                  <tr key={p.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/30 transition-colors group">
                    <td className="px-5 py-4 font-mono font-semibold text-xs text-green-600">{p.id}</td>
                    <td className="px-5 py-4 font-mono text-indigo-600 text-xs">{p.invoice || p.invoice_number}</td>
                    <td className="px-5 py-4 font-medium">{p.client || p.client_name}</td>
                    <td className="px-5 py-4 text-right font-mono font-semibold">{fmtFull(p.amount)}</td>
                    <td className="px-5 py-4 text-gray-500">{p.date || p.paymentDate || p.payment_date}</td>
                    <td className="px-5 py-4">
                      <span className="px-2 py-0.5 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 rounded text-xs font-medium">{p.method}</span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button onClick={() => downloadReceipt(p)} className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-gray-700" title="Download receipt">
                        <Download size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modal && (
        <PaymentModal invoices={invoiceList} onSave={handlePayment} onClose={() => setModal(false)} />
      )}
    </div>
  );
}

// ─── Analytics Page ───────────────────────────────────────────────────────────

function AnalyticsPage({ dark, clientList }: { dark: boolean; clientList: any[] }) {
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState("6M");

  useEffect(() => {
    analyticsApi.get().then(setAnalytics).catch(() => null).finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold">Analytics</h1>
          <p className="text-gray-500 text-sm mt-0.5">Your business performance at a glance.</p>
        </div>
        <div className="flex gap-1 bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
          {["1M", "3M", "6M", "1Y"].map((p) => (
            <button key={p} onClick={() => setPeriod(p)} className={`px-3 py-1 text-xs rounded-md font-medium transition-colors ${period === p ? "bg-white dark:bg-gray-900 text-gray-900 dark:text-white shadow-sm" : "text-gray-500 hover:text-gray-700 dark:text-gray-400"}`}>{p}</button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard title="Total revenue (YTD)" value={analytics ? fmt(analytics.revenueYTD) : "—"} loading={loading} />
        <KPICard title="Collection rate" value={analytics ? `${analytics.collectionRate}%` : "—"} loading={loading} />
        <KPICard title="Quote conversion" value={analytics ? `${analytics.quoteConversion}%` : "—"} sub={analytics ? `${analytics.pendingQuotations} quotes total` : undefined} loading={loading} />
        <KPICard title="Avg invoice value" value={analytics ? fmt(analytics.avgInvoiceValue) : "—"} loading={loading} />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-5">
          <h3 className="font-display font-semibold mb-4">Revenue & Collections</h3>
          {analytics?.revenueByMonth && analytics.revenueByMonth.some((m: any) => m.revenue > 0) ? (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={analytics.revenueByMonth} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" stroke={dark ? "#1F2937" : "#F1F5F9"} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: dark ? "#9CA3AF" : "#6B7280" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: dark ? "#9CA3AF" : "#6B7280" }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v / 1000}K`} />
                <Tooltip contentStyle={{ background: dark ? "#111827" : "#fff", border: `1px solid ${dark ? "#1F2937" : "#E5E7EB"}`, borderRadius: 8, fontSize: 12 }} formatter={(v: number, name: string) => [fmtFull(v), name === "revenue" ? "Revenue" : "Profit"]} />
                <Bar dataKey="revenue" fill="#4338CA" radius={[4, 4, 0, 0]} />
                <Bar dataKey="profit" fill="#059669" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[240px] flex items-center justify-center text-gray-400 text-sm">
              {loading ? "Loading chart..." : "No revenue data yet. Record payments to see your analytics."}
            </div>
          )}
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-5">
          <h3 className="font-display font-semibold mb-4">Payment Methods</h3>
          {analytics?.paymentMethods && analytics.paymentMethods[0]?.value > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie data={analytics.paymentMethods} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={3} dataKey="value">
                    {analytics.paymentMethods.map((_: any, i: number) => <Cell key={i} fill={analytics.paymentMethods[i].color} />)}
                  </Pie>
                  <Tooltip formatter={(v: number) => fmtFull(v)} contentStyle={{ background: dark ? "#111827" : "#fff", border: `1px solid ${dark ? "#1F2937" : "#E5E7EB"}`, borderRadius: 8, fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2 mt-2">
                {analytics.paymentMethods.map((m: any) => (
                  <div key={m.name} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: m.color }} />
                      <span className="text-gray-500">{m.name}</span>
                    </div>
                    <span className="font-mono font-semibold">{fmt(m.value)}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="h-[200px] flex items-center justify-center text-gray-400 text-sm text-center">
              {loading ? "Loading..." : "No payment data yet."}
            </div>
          )}
        </div>
      </div>

      {analytics?.topClients?.length > 0 && (
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-5">
          <h3 className="font-display font-semibold mb-4">Top Clients by Revenue</h3>
          <div className="space-y-4">
            {analytics.topClients.map((c: any, i: number) => {
              const max = Math.max(...analytics.topClients.map((x: any) => x.totalRevenue));
              return (
                <div key={c.id} className="flex items-center gap-4">
                  <span className="text-xs text-gray-400 w-4 font-mono">{i + 1}</span>
                  <Avatar initials={c.initials || initials(c.name)} color={c.color || "#4338CA"} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-sm font-medium truncate">{c.name}</span>
                      <span className="font-mono text-sm font-semibold ml-4">{fmtFull(c.totalRevenue)}</span>
                    </div>
                    <div className="h-1.5 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${max > 0 ? (c.totalRevenue / max) * 100 : 0}%`, backgroundColor: c.color || "#4338CA" }} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Notifications Page ───────────────────────────────────────────────────────

function NotificationsPage() {
  const [notifList, setNotifList] = useState<any[]>([]);
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  useEffect(() => {
    notificationsApi.list().then(data => {
      setNotifList(Array.isArray(data) ? data : []);
    }).catch(() => setNotifList([])).finally(() => setLoading(false));
  }, []);

  const categories = ["All", "Payments", "Clients", "Projects", "AI", "System"];
  const filtered = filter === "All" ? notifList : notifList.filter((n) => n.category === filter);
  const unread = notifList.filter(n => !n.isRead && !n.read).length;

  async function markAllRead() {
    await notificationsApi.markAllRead();
    setNotifList(prev => prev.map(n => ({ ...n, isRead: true, read: true })));
    toast.info("All notifications marked as read");
  }

  function timeAgo(dateStr: string) {
    const d = new Date(dateStr);
    const seconds = Math.floor((Date.now() - d.getTime()) / 1000);
    if (seconds < 60) return "Just now";
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    return `${Math.floor(seconds / 86400)}d ago`;
  }

  return (
    <div className="max-w-2xl space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold">Notifications</h1>
          <p className="text-gray-500 text-sm mt-0.5">{unread} unread</p>
        </div>
        {unread > 0 && (
          <button onClick={markAllRead} className="text-sm text-indigo-600 font-medium hover:underline">Mark all read</button>
        )}
      </div>
      <div className="flex gap-2 flex-wrap">
        {categories.map((cat) => (
          <button key={cat} onClick={() => setFilter(cat)} className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${filter === cat ? "bg-indigo-600 text-white" : "bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-gray-500 hover:text-gray-700"}`}>{cat}</button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-2">
          {[1,2,3].map(i => <div key={i} className="skeleton h-20 rounded-xl" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <Bell size={32} className="mx-auto mb-3 opacity-20" />
          <p className="font-medium">No notifications</p>
          <p className="text-sm mt-1">You're all caught up!</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((n) => (
            <div key={n.id} className={`flex items-start gap-4 p-4 rounded-xl border transition-colors cursor-pointer hover:border-indigo-300 ${(!n.isRead && !n.read) ? "bg-white dark:bg-gray-900 border-indigo-200 dark:border-indigo-800 shadow-sm" : "bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800"}`}>
              <div className="w-9 h-9 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-base flex-shrink-0">{n.icon || "🔔"}</div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="font-semibold text-sm">{n.title}</p>
                  {(!n.isRead && !n.read) && <div className="w-1.5 h-1.5 rounded-full bg-indigo-600 flex-shrink-0" />}
                </div>
                <p className="text-sm text-gray-500 mt-0.5 leading-snug">{n.body}</p>
                <p className="text-xs text-gray-400 mt-1.5">{timeAgo(n.createdAt || n.created_at || new Date().toISOString())}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Settings Page ────────────────────────────────────────────────────────────

function SettingsPage({ user, workspace, onWorkspaceUpdate }: { user: AuthUser; workspace: WorkspaceContext; onWorkspaceUpdate: (ws: WorkspaceContext) => void }) {
  const [active, setActive] = useState("Profile");
  const [saved, setSaved] = useState(false);
  const [wsName, setWsName] = useState(workspace.name || "");
  const [gstin, setGstin] = useState(workspace.gstin || "");
  const [loading, setLoading] = useState(false);
  const toast = useToast();

  const sections = ["Profile", "Business", "Invoice Settings", "GST & Taxes", "Team"];

  async function handleSaveWorkspace() {
    setLoading(true);
    try {
      const { workspaceApi } = await import("../lib/api");
      const updated = await workspaceApi.update({ name: wsName, gstin });
      onWorkspaceUpdate(updated);
      setSaved(true);
      setTimeout(() => setSaved(false), 1800);
      toast.success("Settings saved");
    } catch (err) {
      toast.error("Failed to save settings");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="animate-fade-in">
      <h1 className="font-display text-2xl font-bold mb-6">Settings</h1>
      <div className="flex gap-6">
        <div className="w-48 flex-shrink-0 hidden sm:block">
          <nav className="space-y-0.5">
            {sections.map((s) => (
              <button key={s} onClick={() => setActive(s)} className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${active === s ? "bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 font-semibold" : "text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"}`}>{s}</button>
            ))}
          </nav>
        </div>
        <div className="flex-1 bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-6">
          <h2 className="font-display font-semibold text-lg mb-5">{active}</h2>

          {active === "Profile" && (
            <div className="space-y-5 max-w-lg">
              <div className="flex items-center gap-4">
                {user.photoURL ? (
                  <img src={user.photoURL} alt={user.displayName} className="w-16 h-16 rounded-full object-cover" />
                ) : (
                  <div className="w-16 h-16 rounded-full bg-indigo-600 flex items-center justify-center text-white text-xl font-bold font-display">
                    {(user.displayName || "U")[0].toUpperCase()}
                  </div>
                )}
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500 block mb-1.5">Display name</label>
                <input defaultValue={user.displayName} disabled className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm opacity-70 cursor-not-allowed" />
                <p className="text-xs text-gray-400 mt-1">Managed by Firebase Authentication</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500 block mb-1.5">Email</label>
                <input defaultValue={user.email} disabled className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm opacity-70 cursor-not-allowed" />
              </div>
            </div>
          )}

          {active === "Business" && (
            <div className="space-y-5 max-w-lg">
              {[
                { label: "Business name", value: wsName, onChange: setWsName },
                { label: "GSTIN", value: gstin, onChange: (v: string) => setGstin(v.toUpperCase()) },
              ].map((f) => (
                <div key={f.label}>
                  <label className="text-sm font-medium text-gray-500 block mb-1.5">{f.label}</label>
                  <input
                    value={f.value}
                    onChange={(e) => f.onChange(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-500 transition-all"
                  />
                </div>
              ))}
              <button onClick={handleSaveWorkspace} disabled={loading} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${saved ? "bg-green-600 text-white" : "bg-indigo-600 text-white hover:bg-indigo-700"} disabled:opacity-70`}>
                {saved && <Check size={14} />}
                {saved ? "Saved!" : loading ? "Saving..." : "Save changes"}
              </button>
            </div>
          )}

          {active !== "Profile" && active !== "Business" && (
            <p className="text-gray-400 text-sm">Configure your {active.toLowerCase()} preferences here.</p>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Nav config ───────────────────────────────────────────────────────────────

const navItems = [
  { id: "dashboard" as Page, label: "Overview", icon: LayoutDashboard },
  { id: "ai" as Page, label: "AI Workspace", icon: Sparkles, ai: true },
  { id: "quotations" as Page, label: "Quotations", icon: FileText },
  { id: "invoices" as Page, label: "Invoices", icon: Receipt },
  { id: "clients" as Page, label: "Clients", icon: Users },
  { id: "projects" as Page, label: "Projects", icon: FolderKanban },
  { id: "payments" as Page, label: "Payments", icon: CreditCard },
  { id: "analytics" as Page, label: "Analytics", icon: BarChart3 },
];

const bottomNavItems = [
  { id: "notifications" as Page, label: "Notifications", icon: Bell },
  { id: "settings" as Page, label: "Settings", icon: Settings },
];

// ─── Main App ─────────────────────────────────────────────────────────────────

interface MainAppProps {
  user: AuthUser;
  workspace: WorkspaceContext;
  dark: boolean;
  setDark: (v: boolean) => void;
  onLogout: () => void;
  onWorkspaceUpdate: (ws: WorkspaceContext) => void;
}

function MainAppInner({ user, workspace, dark, setDark, onLogout, onWorkspaceUpdate }: MainAppProps) {
  const [page, setPage] = useState<Page>("dashboard");
  const [collapsed, setCollapsed] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [globalModal, setGlobalModal] = useState<string | null>(null);
  const [clientList, setClientList] = useState<any[]>([]);
  const [invoiceList, setInvoiceList] = useState<any[]>([]);
  const [notifList, setNotifList] = useState<any[]>([]);
  const toast = useToast();

  // Load initial data
  useEffect(() => {
    clientsApi.list().then(data => setClientList(Array.isArray(data) ? data : [])).catch(() => {});
    invoicesApi.list().then(data => setInvoiceList(Array.isArray(data) ? data : [])).catch(() => {});
    notificationsApi.list().then(data => setNotifList(Array.isArray(data) ? data : [])).catch(() => {});
  }, []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") { e.preventDefault(); setCmdOpen(v => !v); }
      if (e.key === "Escape") { setCmdOpen(false); setNotifOpen(false); setProfileOpen(false); }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const unread = notifList.filter(n => !n.isRead && !n.read).length;

  function renderGlobalModal() {
    if (!globalModal) return null;
    const nextInvId = `${workspace.invoicePrefix || "INV"}-${workspace.nextInvoiceNumber || 1001}`;
    const nextQtId = `${workspace.quotationPrefix || "QT"}-${workspace.nextQuotationNumber || 201}`;

    if (globalModal === "client") return (
      <ClientModal onSave={async (data) => { await clientsApi.create(data); toast.success("Client added!"); const updated = await clientsApi.list(); setClientList(Array.isArray(updated) ? updated : []); setGlobalModal(null); }} onClose={() => setGlobalModal(null)} />
    );
    if (globalModal === "invoice") return (
      <InvoiceModal clients={clientList} nextId={nextInvId} onSave={async (data) => { await invoicesApi.create(data); toast.success("Invoice created!"); const updated = await invoicesApi.list(); setInvoiceList(Array.isArray(updated) ? updated : []); setGlobalModal(null); }} onClose={() => setGlobalModal(null)} />
    );
    if (globalModal === "quotation") return (
      <QuotationModal clients={clientList} nextId={nextQtId} onSave={async (data) => { await quotationsApi.create(data); toast.success("Quotation created!"); setGlobalModal(null); }} onClose={() => setGlobalModal(null)} />
    );
    if (globalModal === "project") return (
      <ProjectModal clients={clientList} onSave={async (data) => { await projectsApi.create(data); toast.success("Project created!"); setGlobalModal(null); }} onClose={() => setGlobalModal(null)} />
    );
    if (globalModal === "payment") return (
      <PaymentModal invoices={invoiceList} onSave={async (data) => { await paymentsApi.create(data); toast.success("Payment recorded!"); const updated = await invoicesApi.list(); setInvoiceList(Array.isArray(updated) ? updated : []); setGlobalModal(null); }} onClose={() => setGlobalModal(null)} />
    );
    return null;
  }

  return (
    <div className="flex h-full bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100">
      {/* Sidebar */}
      <aside className={`hidden md:flex flex-col flex-shrink-0 border-r border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 transition-all duration-300 ${collapsed ? "w-16" : "w-60"}`}>
        <div className={`flex items-center gap-3 px-4 py-5 border-b border-gray-100 dark:border-gray-800 ${collapsed ? "justify-center" : ""}`}>
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center flex-shrink-0">
            <Receipt size={16} className="text-white" />
          </div>
          {!collapsed && (
            <div>
              <p className="font-display font-bold text-sm leading-none">REXIPT</p>
              <p className="font-display font-bold text-sm leading-none text-indigo-600">MAKER</p>
            </div>
          )}
        </div>

        <nav className="flex-1 py-3 px-2 space-y-0.5 overflow-y-auto">
          {navItems.map((item) => {
            const active = page === item.id;
            return (
              <button key={item.id} onClick={() => setPage(item.id)} title={collapsed ? item.label : undefined}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  active
                    ? (("ai" in item && item.ai) ? "bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400" : "bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400")
                    : "text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800"
                } ${collapsed ? "justify-center" : ""}`}
              >
                <item.icon size={17} className="flex-shrink-0" />
                {!collapsed && <span>{item.label}</span>}
                {!collapsed && ("ai" in item && item.ai) && (
                  <span className="ml-auto text-[10px] font-bold bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 px-1.5 py-0.5 rounded-full">AI</span>
                )}
              </button>
            );
          })}

          <div className="my-2 border-t border-gray-100 dark:border-gray-800" />

          {bottomNavItems.map((item) => {
            const active = page === item.id;
            return (
              <button key={item.id} onClick={() => setPage(item.id)} title={collapsed ? item.label : undefined}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${active ? "bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400" : "text-gray-500 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800"} ${collapsed ? "justify-center" : ""}`}
              >
                <item.icon size={17} />
                {!collapsed && <span>{item.label}</span>}
                {!collapsed && item.id === "notifications" && unread > 0 && (
                  <span className="ml-auto w-5 h-5 rounded-full bg-indigo-600 text-white text-[10px] font-bold flex items-center justify-center">{unread}</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-2 border-t border-gray-100 dark:border-gray-800">
          <button onClick={() => setCollapsed(v => !v)} className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors ${collapsed ? "justify-center" : ""}`}>
            {collapsed ? <ChevronRight size={16} /> : <><ChevronLeft size={16} /><span>Collapse</span></>}
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex flex-col flex-1 min-w-0 h-full overflow-hidden">
        {/* Topbar */}
        <header className="flex items-center gap-4 px-4 md:px-6 py-3.5 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 flex-shrink-0">
          <button className="md:hidden p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors" onClick={() => setMobileNavOpen(true)}>
            <Menu size={18} />
          </button>

          <button onClick={() => setCmdOpen(true)} className="flex items-center gap-2 px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-400 hover:text-gray-600 transition-colors flex-1 max-w-sm">
            <Search size={14} />
            <span className="flex-1 text-left hidden sm:block">Search anything...</span>
            <kbd className="hidden sm:flex items-center text-[10px] text-gray-400/60">⌘K</kbd>
          </button>

          <div className="ml-auto flex items-center gap-2">
            <button onClick={() => setDark(!dark)} className="p-2 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
              {dark ? <Sun size={16} /> : <Moon size={16} />}
            </button>
            <button onClick={() => { setNotifOpen(v => !v); setProfileOpen(false); }} className="relative p-2 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
              <Bell size={16} />
              {unread > 0 && <span className="absolute top-1 right-1 w-2 h-2 bg-indigo-600 rounded-full" />}
            </button>
            <button onClick={() => { setProfileOpen(v => !v); setNotifOpen(false); }} className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
              {user.photoURL ? (
                <img src={user.photoURL} alt={user.displayName} className="w-7 h-7 rounded-full object-cover" />
              ) : (
                <div className="w-7 h-7 rounded-full bg-indigo-600 flex items-center justify-center text-white text-xs font-bold">{(user.displayName || "U")[0].toUpperCase()}</div>
              )}
              <span className="hidden sm:block text-sm font-medium">{user.displayName?.split(" ")[0] || "User"}</span>
            </button>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          {page === "dashboard" && <Dashboard dark={dark} setPage={setPage} onModal={setGlobalModal} user={user} workspace={workspace} />}
          {page === "ai" && <AIWorkspace onModal={setGlobalModal} />}
          {page === "quotations" && <QuotationList clientList={clientList} workspace={workspace} />}
          {page === "invoices" && <InvoiceList clientList={clientList} workspace={workspace} />}
          {page === "clients" && <ClientList clientList={clientList} setClientList={setClientList} />}
          {page === "projects" && <ProjectList clientList={clientList} />}
          {page === "payments" && <PaymentsPage invoiceList={invoiceList} />}
          {page === "analytics" && <AnalyticsPage dark={dark} clientList={clientList} />}
          {page === "notifications" && <NotificationsPage />}
          {page === "settings" && <SettingsPage user={user} workspace={workspace} onWorkspaceUpdate={onWorkspaceUpdate} />}
        </main>

        {/* Mobile bottom nav */}
        <nav className="md:hidden flex items-center border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 px-2 py-2">
          {[
            { id: "dashboard" as Page, label: "Home", icon: Home },
            { id: "clients" as Page, label: "Clients", icon: Users },
            { id: "invoices" as Page, label: "Invoices", icon: Receipt },
            { id: "projects" as Page, label: "Projects", icon: Briefcase },
            { id: "notifications" as Page, label: "More", icon: Bell },
          ].map((item) => (
            <button key={item.id} onClick={() => setPage(item.id)} className={`flex-1 flex flex-col items-center gap-1 py-1.5 rounded-lg transition-colors ${page === item.id ? "text-indigo-600" : "text-gray-400"}`}>
              <item.icon size={20} />
              <span className="text-[10px] font-medium">{item.label}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* Mobile drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setMobileNavOpen(false)} />
          <aside className="absolute left-0 top-0 bottom-0 w-64 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 flex flex-col animate-slide-in">
            <div className="flex items-center justify-between px-4 py-5 border-b border-gray-100 dark:border-gray-800">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
                  <Receipt size={16} className="text-white" />
                </div>
                <div>
                  <p className="font-display font-bold text-sm leading-none">REXIPT</p>
                  <p className="font-display font-bold text-sm leading-none text-indigo-600">MAKER</p>
                </div>
              </div>
              <button onClick={() => setMobileNavOpen(false)} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"><X size={16} /></button>
            </div>
            <nav className="flex-1 py-3 px-2 space-y-0.5">
              {[...navItems, ...bottomNavItems].map((item) => (
                <button key={item.id} onClick={() => { setPage(item.id); setMobileNavOpen(false); }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${page === item.id ? "bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600" : "text-gray-500 hover:text-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800"}`}
                >
                  <item.icon size={17} /><span>{item.label}</span>
                </button>
              ))}
            </nav>
          </aside>
        </div>
      )}

      {/* Notification dropdown */}
      {notifOpen && (
        <div className="fixed top-14 right-4 z-30 w-80 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl shadow-lg animate-scale-in overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 dark:border-gray-800">
            <p className="font-semibold text-sm">Notifications</p>
            <button onClick={() => setNotifOpen(false)}><X size={14} className="text-gray-400" /></button>
          </div>
          <div className="max-h-80 overflow-y-auto">
            {notifList.length === 0 ? (
              <div className="p-6 text-center text-gray-400 text-sm">No notifications yet</div>
            ) : (
              notifList.slice(0, 5).map((n) => (
                <div key={n.id} className={`flex gap-3 px-4 py-3 border-b border-gray-50 dark:border-gray-800 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800/50 cursor-pointer ${(!n.isRead && !n.read) ? "bg-indigo-50/50 dark:bg-indigo-900/10" : ""}`}>
                  <div className="text-base flex-shrink-0 mt-0.5">{n.icon || "🔔"}</div>
                  <div>
                    <p className="text-sm font-medium leading-tight">{n.title}</p>
                    <p className="text-xs text-gray-400 mt-0.5 leading-snug">{n.body}</p>
                  </div>
                </div>
              ))
            )}
          </div>
          <button onClick={() => { setNotifOpen(false); setPage("notifications"); }} className="w-full text-center py-2.5 text-xs text-indigo-600 font-medium hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
            View all notifications
          </button>
        </div>
      )}

      {/* Profile dropdown */}
      {profileOpen && (
        <div className="fixed top-14 right-4 z-30 w-56 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl shadow-lg animate-scale-in overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-800">
            <p className="font-semibold text-sm">{user.displayName || "User"}</p>
            <p className="text-xs text-gray-400">{user.email}</p>
          </div>
          {[{ label: "Profile", icon: User }, { label: "Business settings", icon: Building2 }, { label: "Keyboard shortcuts", icon: Zap }].map((item) => (
            <button key={item.label} onClick={() => { setProfileOpen(false); setPage("settings"); }} className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-500 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
              <item.icon size={14} />{item.label}
            </button>
          ))}
          <div className="border-t border-gray-100 dark:border-gray-800">
            <button onClick={() => { setProfileOpen(false); onLogout(); }} className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
              <LogOut size={14} />Sign out
            </button>
          </div>
        </div>
      )}

      {/* Command palette */}
      {cmdOpen && <CommandPalette onClose={() => setCmdOpen(false)} setPage={setPage} onModal={setGlobalModal} />}

      {/* Global modals */}
      {renderGlobalModal()}
    </div>
  );
}

export default function MainApp(props: MainAppProps) {
  return (
    <ToastProvider>
      <MainAppInner {...props} />
    </ToastProvider>
  );
}
