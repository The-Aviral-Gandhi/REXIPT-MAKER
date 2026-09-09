/**
 * REXIPT MAKER — Business Lifecycle Visualization
 *
 * Animated interactive component showing the full client-to-payment lifecycle.
 * Drop into any page or dashboard in the REXIPT MAKER project.
 *
 * Dependencies: Tailwind CSS (already in project), Lucide React
 * Install: npm install lucide-react  (if not already present)
 *
 * Usage:
 *   import BusinessLifecycle from './components/BusinessLifecycle';
 *   <BusinessLifecycle />
 */

import { useState, useEffect, useRef } from "react";
import {
  Target,
  User,
  FileText,
  Bot,
  FileCheck,
  BadgeDollarSign,
  CheckCircle2,
  PenLine,
  LayoutDashboard,
  Receipt,
  CreditCard,
  FileCheck2,
  BarChart3,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
  Info,
} from "lucide-react";

const STAGES = [
  {
    id: "lead",
    num: "01",
    icon: Target,
    label: "Lead",
    desc: "Capture every prospect from the moment they reach out.",
    input: "Initial contact or inquiry",
    output: "Qualified lead record",
    feature: "Lead Management",
    colorClass: "text-slate-600",
    bgClass: "bg-slate-100",
    borderClass: "border-slate-300",
    dotColor: "#64748B",
  },
  {
    id: "client",
    num: "02",
    icon: User,
    label: "Client",
    desc: "Convert leads into clients with full contact and history tracking.",
    input: "Qualified lead",
    output: "Active client profile",
    feature: "Client Management",
    colorClass: "text-blue-700",
    bgClass: "bg-blue-50",
    borderClass: "border-blue-300",
    dotColor: "#1D4ED8",
  },
  {
    id: "requirement",
    num: "03",
    icon: FileText,
    label: "Requirement",
    desc: "Document exactly what the client needs before work begins.",
    input: "Client conversations, briefs",
    output: "Structured requirement document",
    feature: "Requirement Capture",
    colorClass: "text-teal-700",
    bgClass: "bg-teal-50",
    borderClass: "border-teal-300",
    dotColor: "#0D9488",
  },
  {
    id: "ai-analysis",
    num: "04",
    icon: Bot,
    label: "AI analysis",
    desc: "AI reads the requirement and extracts structured project intelligence.",
    input: "Raw client requirement text",
    output: "Scope, risks, and feature list",
    feature: "AI Engine",
    colorClass: "text-violet-700",
    bgClass: "bg-violet-50",
    borderClass: "border-violet-300",
    dotColor: "#6D28D9",
  },
  {
    id: "proposal",
    num: "05",
    icon: FileCheck,
    label: "Proposal",
    desc: "Build a polished proposal the client can review and approve.",
    input: "Analysed scope and features",
    output: "Professional proposal document",
    feature: "Proposal Builder",
    colorClass: "text-teal-700",
    bgClass: "bg-teal-50",
    borderClass: "border-teal-300",
    dotColor: "#0D9488",
  },
  {
    id: "quotation",
    num: "06",
    icon: BadgeDollarSign,
    label: "Quotation",
    desc: "Generate itemised quotes with pricing, tax, discount, and PDF export.",
    input: "Proposal details and line items",
    output: "Itemised quote with totals",
    feature: "Quotation Engine",
    colorClass: "text-amber-700",
    bgClass: "bg-amber-50",
    borderClass: "border-amber-300",
    dotColor: "#B45309",
  },
  {
    id: "approval",
    num: "07",
    icon: CheckCircle2,
    label: "Approval",
    desc: "Track approval status and manage revision cycles in one place.",
    input: "Submitted quotation",
    output: "Approved or negotiated quote",
    feature: "Approval Workflow",
    colorClass: "text-pink-700",
    bgClass: "bg-pink-50",
    borderClass: "border-pink-300",
    dotColor: "#BE185D",
  },
  {
    id: "contract",
    num: "08",
    icon: PenLine,
    label: "Contract",
    desc: "Formalise the engagement with a structured contract record.",
    input: "Approved quotation",
    output: "Signed contract",
    feature: "Contract Management",
    colorClass: "text-pink-700",
    bgClass: "bg-pink-50",
    borderClass: "border-pink-300",
    dotColor: "#BE185D",
  },
  {
    id: "project",
    num: "09",
    icon: LayoutDashboard,
    label: "Project",
    desc: "Manage delivery milestones and keep the project on track.",
    input: "Contract and project scope",
    output: "Active project with milestones",
    feature: "Project Tracking",
    colorClass: "text-green-700",
    bgClass: "bg-green-50",
    borderClass: "border-green-300",
    dotColor: "#15803D",
  },
  {
    id: "invoice",
    num: "10",
    icon: Receipt,
    label: "Invoice",
    desc: "Create professional invoices with one click and track their status.",
    input: "Completed work or milestone",
    output: "PDF invoice sent to client",
    feature: "Invoice Generator",
    colorClass: "text-orange-700",
    bgClass: "bg-orange-50",
    borderClass: "border-orange-300",
    dotColor: "#C2410C",
  },
  {
    id: "payment",
    num: "11",
    icon: CreditCard,
    label: "Payment",
    desc: "Log payments and monitor outstanding balances across all clients.",
    input: "Issued invoice",
    output: "Recorded payment",
    feature: "Payment Tracking",
    colorClass: "text-lime-700",
    bgClass: "bg-lime-50",
    borderClass: "border-lime-300",
    dotColor: "#4D7C0F",
  },
  {
    id: "receipt",
    num: "12",
    icon: FileCheck2,
    label: "Receipt",
    desc: "Issue receipts instantly and build a complete payment audit trail.",
    input: "Confirmed payment",
    output: "Downloadable receipt PDF",
    feature: "Receipt Generator",
    colorClass: "text-teal-700",
    bgClass: "bg-teal-50",
    borderClass: "border-teal-300",
    dotColor: "#0D9488",
  },
  {
    id: "analytics",
    num: "13",
    icon: BarChart3,
    label: "Analytics",
    desc: "Surface revenue trends, performance, and business health at a glance.",
    input: "All lifecycle data",
    output: "Revenue and client insights",
    feature: "Analytics Dashboard",
    colorClass: "text-violet-700",
    bgClass: "bg-violet-50",
    borderClass: "border-violet-300",
    dotColor: "#6D28D9",
  },
  {
    id: "repeat",
    num: "14",
    icon: RefreshCw,
    label: "Repeat business",
    desc: "Turn one-time clients into long-term relationships.",
    input: "Client relationship data",
    output: "Next lead or opportunity",
    feature: "Client Intelligence",
    colorClass: "text-blue-700",
    bgClass: "bg-blue-50",
    borderClass: "border-blue-300",
    dotColor: "#1D4ED8",
  },
];

export default function BusinessLifecycle() {
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(false);
  const timerRef = useRef(null);
  const activeRef = useRef(null);

  useEffect(() => {
    if (playing) {
      timerRef.current = setInterval(() => {
        setCurrent((prev) => {
          if (prev < STAGES.length - 1) return prev + 1;
          setPlaying(false);
          return prev;
        });
      }, 1800);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [playing]);

  useEffect(() => {
    if (activeRef.current) {
      activeRef.current.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }
  }, [current]);

  const move = (dir) => {
    setCurrent((prev) => Math.max(0, Math.min(STAGES.length - 1, prev + dir)));
  };

  const togglePlay = () => setPlaying((p) => !p);

  const stage = STAGES[current];
  const StageIcon = stage.icon;
  const progress = ((current + 1) / STAGES.length) * 100;

  return (
    <div className="w-full py-6 font-sans">
      {/* Header */}
      <div className="text-center mb-8">
        <p className="text-xs font-medium tracking-widest uppercase text-gray-400 mb-1">
          Business lifecycle
        </p>
        <h2 className="text-xl font-medium text-gray-900 dark:text-gray-100 mb-1.5">
          From first quote to final payment
        </h2>
        <p className="text-sm text-gray-500 max-w-md mx-auto">
          Every stage of your client journey, connected in one platform
        </p>
      </div>

      {/* Stage track */}
      <div className="max-w-lg mx-auto relative">
        {STAGES.map((s, i) => {
          const Icon = s.icon;
          const isActive = i === current;
          const isPassed = i < current;

          return (
            <div
              key={s.id}
              ref={isActive ? activeRef : null}
              className="flex items-stretch"
            >
              {/* Connector column */}
              <div className="w-10 flex-shrink-0 flex flex-col items-center">
                {/* Dot */}
                <button
                  onClick={() => setCurrent(i)}
                  className={`
                    w-3 h-3 rounded-full flex-shrink-0 mt-4 transition-all duration-300 z-10
                    ${isActive ? "w-3.5 h-3.5" : ""}
                    ${
                      isActive
                        ? "border-2"
                        : isPassed
                        ? "border-2 border-blue-400 bg-blue-100"
                        : "border-2 border-gray-300 bg-white dark:bg-gray-800"
                    }
                  `}
                  style={
                    isActive
                      ? { borderColor: s.dotColor, backgroundColor: s.dotColor }
                      : {}
                  }
                  aria-label={`Go to ${s.label}`}
                />
                {/* Connector line */}
                {i < STAGES.length - 1 && (
                  <div
                    className={`flex-1 w-0.5 my-0.5 transition-colors duration-400 ${
                      isPassed ? "bg-blue-300" : "bg-gray-200 dark:bg-gray-700"
                    }`}
                  />
                )}
              </div>

              {/* Stage card */}
              <div
                className={`
                  flex-1 mb-1 mt-1 ml-2 rounded-xl border transition-all duration-200 cursor-pointer
                  ${
                    isActive
                      ? `${s.bgClass} ${s.borderClass}`
                      : "bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 hover:border-gray-300"
                  }
                `}
                onClick={() => setCurrent(i)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === "Enter" && setCurrent(i)}
                aria-label={`${s.num} — ${s.label}`}
              >
                <div className="flex items-center gap-2.5 px-3 py-2.5">
                  <Icon
                    size={16}
                    className={`flex-shrink-0 ${
                      isActive ? s.colorClass : "text-gray-400"
                    } transition-colors duration-200`}
                    aria-hidden
                  />
                  <span
                    className={`flex-1 text-sm font-medium ${
                      isActive
                        ? "text-gray-900 dark:text-gray-100"
                        : "text-gray-700 dark:text-gray-300"
                    }`}
                  >
                    {s.label}
                  </span>
                  <span className="text-xs text-gray-400 font-medium tabular-nums">
                    {s.num}
                  </span>
                </div>
                {/* Expanded detail on active */}
                {isActive && (
                  <p className="text-xs text-gray-500 px-3 pb-2.5 pl-9">
                    {s.desc}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Progress bar */}
      <div className="max-w-lg mx-auto mt-4 h-1 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
        <div
          className="h-full bg-blue-500 rounded-full transition-all duration-400"
          style={{ width: `${progress}%` }}
        />
      </div>
      <p className="text-center text-xs text-gray-400 mt-1.5">
        Stage {current + 1} of {STAGES.length}
      </p>

      {/* Controls */}
      <div className="flex items-center justify-center gap-3 mt-4">
        <button
          onClick={() => move(-1)}
          disabled={current === 0}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-300 dark:border-gray-600 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          <ChevronLeft size={14} aria-hidden /> Prev
        </button>

        <button
          onClick={togglePlay}
          disabled={current === STAGES.length - 1 && !playing}
          className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg border border-gray-300 dark:border-gray-600 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          aria-label={playing ? "Pause lifecycle animation" : "Play lifecycle animation"}
        >
          {playing ? (
            <>
              <Pause size={14} aria-hidden /> Pause
            </>
          ) : (
            <>
              <Play size={14} aria-hidden /> Play
            </>
          )}
        </button>

        <button
          onClick={() => move(1)}
          disabled={current === STAGES.length - 1}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-300 dark:border-gray-600 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          Next <ChevronRight size={14} aria-hidden />
        </button>
      </div>

      {/* Info panel */}
      <div className="max-w-lg mx-auto mt-4 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl p-4">
        <div className="flex items-center gap-2 mb-3">
          <StageIcon
            size={15}
            className={stage.colorClass}
            aria-hidden
          />
          <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
            {stage.num} — {stage.label}
          </span>
          <span
            className={`ml-auto text-xs font-medium px-2 py-0.5 rounded-full ${stage.bgClass} ${stage.colorClass}`}
          >
            {stage.feature}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-400 mb-1">
              Input
            </p>
            <p className="text-xs text-gray-600 dark:text-gray-400">{stage.input}</p>
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-400 mb-1">
              Output
            </p>
            <p className="text-xs text-gray-600 dark:text-gray-400">{stage.output}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
