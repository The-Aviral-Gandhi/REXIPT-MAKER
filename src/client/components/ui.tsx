import React, { useEffect } from "react";
import { X, AlertCircle, TrendingUp, TrendingDown } from "lucide-react";

// ─── Status Badge ──────────────────────────────────────────────────────────────

const STATUS_COLORS: Record<string, string> = {
  Paid: "text-green-700 bg-green-100 dark:text-green-400 dark:bg-green-900/30",
  Sent: "text-indigo-700 bg-indigo-100 dark:text-indigo-400 dark:bg-indigo-900/30",
  Viewed: "text-purple-700 bg-purple-100 dark:text-purple-400 dark:bg-purple-900/30",
  Draft: "text-gray-500 bg-gray-100 dark:text-gray-400 dark:bg-gray-800",
  Overdue: "text-red-700 bg-red-100 dark:text-red-400 dark:bg-red-900/30",
  Cancelled: "text-gray-400 bg-gray-100 dark:bg-gray-800",
  "Partially Paid": "text-amber-700 bg-amber-100 dark:text-amber-400 dark:bg-amber-900/30",
  Approved: "text-green-700 bg-green-100 dark:text-green-400 dark:bg-green-900/30",
  Rejected: "text-red-700 bg-red-100 dark:text-red-400 dark:bg-red-900/30",
  Expired: "text-gray-400 bg-gray-100 dark:bg-gray-800",
  "On Track": "text-green-700 bg-green-100 dark:text-green-400 dark:bg-green-900/30",
  "At Risk": "text-amber-700 bg-amber-100 dark:text-amber-400 dark:bg-amber-900/30",
  Delayed: "text-red-700 bg-red-100 dark:text-red-400 dark:bg-red-900/30",
  Completed: "text-green-700 bg-green-100 dark:text-green-400 dark:bg-green-900/30",
  Active: "text-green-700 bg-green-100 dark:text-green-400 dark:bg-green-900/30",
};

export function Badge({ status }: { status: string }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[status] || "text-gray-500 bg-gray-100"}`}>
      {status}
    </span>
  );
}

// ─── Avatar ───────────────────────────────────────────────────────────────────

export function Avatar({ initials, color, size = "sm" }: { initials: string; color: string; size?: "sm" | "md" | "lg" }) {
  const sz = size === "sm" ? "w-8 h-8 text-xs" : size === "md" ? "w-10 h-10 text-sm" : "w-12 h-12 text-base";
  return (
    <div className={`${sz} rounded-full flex items-center justify-center font-semibold text-white flex-shrink-0`} style={{ backgroundColor: color }}>
      {initials}
    </div>
  );
}

// ─── KPI Card ─────────────────────────────────────────────────────────────────

export function KPICard({
  title, value, sub, trend, trendUp, loading,
}: {
  title: string;
  value: string;
  sub?: string;
  trend?: string;
  trendUp?: boolean;
  loading?: boolean;
}) {
  if (loading) {
    return (
      <div className="bg-white dark:bg-gray-900 rounded-xl p-5 border border-gray-200 dark:border-gray-800 shadow-sm">
        <div className="skeleton h-4 w-24 mb-3" />
        <div className="skeleton h-7 w-32 mb-2" />
        <div className="skeleton h-3 w-20" />
      </div>
    );
  }
  return (
    <div className="bg-white dark:bg-gray-900 rounded-xl p-5 border border-gray-200 dark:border-gray-800 shadow-sm hover:shadow-md transition-shadow">
      <p className="text-sm text-gray-500 font-medium">{title}</p>
      <p className="font-display text-2xl font-bold mt-1 tracking-tight">{value}</p>
      {trend && (
        <div className={`flex items-center gap-1 mt-2 text-xs font-medium ${trendUp ? "text-green-600" : "text-red-500"}`}>
          {trendUp ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
          {trend}
        </div>
      )}
      {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
    </div>
  );
}

// ─── Modal Shell ──────────────────────────────────────────────────────────────

export function ModalShell({
  title, onClose, children, wide,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  wide?: boolean;
}) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 px-4 pb-4 overflow-y-auto bg-black/40 backdrop-blur-sm" onClick={onClose}>
      <div
        className={`animate-scale-in bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl shadow-xl w-full ${wide ? "max-w-2xl" : "max-w-lg"} mb-4`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-800">
          <h3 className="font-display font-semibold">{title}</h3>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors">
            <X size={16} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

// ─── Delete Confirm Modal ─────────────────────────────────────────────────────

export function DeleteModal({ label, onConfirm, onClose }: { label: string; onConfirm: () => void; onClose: () => void }) {
  return (
    <ModalShell title="Confirm deletion" onClose={onClose}>
      <div className="px-6 py-5">
        <p className="text-sm text-gray-500 leading-relaxed">
          Are you sure you want to delete <strong className="text-gray-900 dark:text-gray-100">{label}</strong>? This action cannot be undone.
        </p>
      </div>
      <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-100 dark:border-gray-800">
        <button onClick={onClose} className="px-4 py-2 text-sm text-gray-500 hover:text-gray-700 transition-colors">Cancel</button>
        <button onClick={() => { onConfirm(); onClose(); }} className="px-5 py-2.5 bg-red-600 text-white rounded-lg text-sm font-semibold hover:bg-red-700 transition-all active:scale-95">
          Delete
        </button>
      </div>
    </ModalShell>
  );
}

// ─── Form Field ───────────────────────────────────────────────────────────────

export function FormField({ label, error, children, optional }: { label: string; error?: string; children: React.ReactNode; optional?: boolean }) {
  return (
    <div>
      <label className="text-sm font-medium block mb-1.5">
        {label} {optional && <span className="text-gray-400 font-normal">(optional)</span>}
      </label>
      {children}
      {error && (
        <p className="flex items-center gap-1.5 text-xs text-red-500 mt-1">
          <AlertCircle size={11} />{error}
        </p>
      )}
    </div>
  );
}

// ─── Input ────────────────────────────────────────────────────────────────────

export function Input({
  value, onChange, placeholder, type = "text", error, mono, disabled,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
  error?: boolean;
  mono?: boolean;
  disabled?: boolean;
}) {
  return (
    <input
      type={type}
      disabled={disabled}
      className={`w-full px-3 py-2.5 bg-gray-50 dark:bg-gray-800 border rounded-lg text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 transition-all ${mono ? "font-mono" : ""} ${disabled ? "opacity-60 cursor-not-allowed" : ""} ${error ? "border-red-400 focus:ring-red-200" : "border-gray-200 dark:border-gray-700 focus:ring-indigo-200 focus:border-indigo-500"}`}
      placeholder={placeholder}
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}

// ─── Select ───────────────────────────────────────────────────────────────────

export function Select({
  value, onChange, children, error,
}: {
  value: string;
  onChange: (v: string) => void;
  children: React.ReactNode;
  error?: boolean;
}) {
  return (
    <select
      className={`w-full px-3 py-2.5 bg-gray-50 dark:bg-gray-800 border rounded-lg text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 transition-all ${error ? "border-red-400 focus:ring-red-200" : "border-gray-200 dark:border-gray-700 focus:ring-indigo-200 focus:border-indigo-500"}`}
      value={value}
      onChange={(e) => onChange(e.target.value)}
    >
      {children}
    </select>
  );
}

// ─── Save Button ──────────────────────────────────────────────────────────────

import { Loader2, Check as CheckIcon } from "lucide-react";

export function SaveBtn({ onClick, loading, success, label = "Save", disabled }: { onClick: () => void; loading?: boolean; success?: boolean; label?: string; disabled?: boolean }) {
  return (
    <button
      onClick={onClick}
      disabled={loading || success || disabled}
      className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-all active:scale-95 disabled:opacity-70 ${success ? "bg-green-600 text-white" : "bg-indigo-600 text-white hover:bg-indigo-700"}`}
    >
      {loading && <Loader2 size={14} className="animate-spin" />}
      {success && <CheckIcon size={14} />}
      {success ? "Saved!" : loading ? "Saving..." : label}
    </button>
  );
}

// ─── Format helpers ───────────────────────────────────────────────────────────

export function fmt(n: number) {
  if (!n || isNaN(n)) return "₹0";
  if (n >= 100000) return `₹${(n / 100000).toFixed(n % 100000 === 0 ? 0 : 1)}L`;
  if (n >= 1000) return `₹${(n / 1000).toFixed(n % 1000 === 0 ? 0 : 1)}K`;
  return `₹${n.toLocaleString("en-IN")}`;
}

export function fmtFull(n: number) {
  if (!n || isNaN(n)) return "₹0";
  return `₹${Math.round(n).toLocaleString("en-IN")}`;
}

export function initials(name: string) {
  return name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase() || "??";
}
