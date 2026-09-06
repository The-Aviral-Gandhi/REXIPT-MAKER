import React, { useState } from "react";
import { Receipt, ChevronLeft, ChevronRight, Check, ArrowRight, Sparkles, Loader2 } from "lucide-react";
import { workspaceApi } from "../lib/api";
import { WorkspaceContext, AuthUser } from "../App";
import { isFirebaseConfigured } from "../lib/firebase";

interface OnboardingProps {
  user: AuthUser | null;
  onComplete: (workspace: WorkspaceContext) => void;
  dark: boolean;
}

const BUSINESS_TYPES = ["Freelancer", "Agency", "Consultant", "Startup", "Small business", "Other"];
const STEPS = ["Welcome", "Business type", "Business details", "GST & payments", "Done"];

export default function OnboardingFlow({ user, onComplete }: OnboardingProps) {
  const [step, setStep] = useState(0);
  const [bizType, setBizType] = useState("");
  const [bizName, setBizName] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [gstin, setGstin] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const progress = (step / (STEPS.length - 1)) * 100;

  async function handleFinish() {
    setLoading(true);
    setError("");
    try {
      let workspace;
      if (isFirebaseConfigured()) {
        workspace = await workspaceApi.create({
          name: bizName.trim() || `${user?.displayName || "My"} Workspace`,
          businessType: bizType || "Freelancer",
          gstin: gstin.trim() || undefined,
          address: address.trim() || undefined,
          phone: phone.trim() || undefined,
        });
      } else {
        // Demo mode
        await new Promise(r => setTimeout(r, 1200));
        workspace = {
          id: "demo-workspace",
          name: bizName.trim() || "Demo Workspace",
          gstin: gstin.trim(),
          invoicePrefix: "INV",
          quotationPrefix: "QT",
          nextInvoiceNumber: 1001,
          nextQuotationNumber: 201,
          businessType: bizType || "Freelancer",
          currency: "INR",
          defaultTaxRate: 18,
        };
      }
      setStep(4);
      setTimeout(() => onComplete(workspace), 500);
    } catch (err: any) {
      setError(err?.message || "Failed to create workspace. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex h-full flex-col bg-gray-50 dark:bg-gray-950">
      {/* Progress bar */}
      <div className="h-1 bg-gray-200 dark:bg-gray-800">
        <div className="h-full bg-indigo-600 transition-all duration-500" style={{ width: `${progress}%` }} />
      </div>

      <div className="flex-1 flex items-center justify-center px-6 py-10">
        <div className="w-full max-w-lg">
          {/* Step indicators */}
          {step < STEPS.length - 1 && (
            <div className="flex items-center justify-center gap-2 mb-8">
              {STEPS.slice(0, -1).map((s, i) => (
                <div key={s} className="flex items-center gap-2">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold transition-all ${i < step ? "bg-green-500 text-white" : i === step ? "bg-indigo-600 text-white" : "bg-gray-200 dark:bg-gray-700 text-gray-500"}`}>
                    {i < step ? <Check size={12} /> : i + 1}
                  </div>
                  {i < STEPS.length - 2 && <div className={`w-8 h-px ${i < step ? "bg-green-400" : "bg-gray-200 dark:bg-gray-700"}`} />}
                </div>
              ))}
            </div>
          )}

          {/* Step 0: Welcome */}
          {step === 0 && (
            <div className="text-center animate-fade-in">
              <div className="w-16 h-16 rounded-2xl bg-indigo-600 mx-auto flex items-center justify-center mb-6">
                <Receipt size={28} className="text-white" />
              </div>
              <h1 className="font-display text-3xl font-bold">Welcome to REXIPT MAKER</h1>
              <p className="text-gray-500 mt-2 leading-relaxed">Let's set up your workspace in a few quick steps. It takes less than 2 minutes.</p>
              {user?.displayName && <p className="text-sm text-gray-400 mt-1">Hello, {user.displayName} 👋</p>}
              <button onClick={() => setStep(1)} className="mt-8 flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-xl font-semibold text-sm hover:bg-indigo-700 transition-all mx-auto active:scale-95">
                Get started <ArrowRight size={16} />
              </button>
            </div>
          )}

          {/* Step 1: Business type */}
          {step === 1 && (
            <div className="animate-fade-in">
              <h2 className="font-display text-2xl font-bold text-center">Tell us about your business</h2>
              <p className="text-gray-500 text-center text-sm mt-1 mb-8">We'll tailor your workspace to how you work.</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {BUSINESS_TYPES.map((t) => (
                  <button key={t} onClick={() => setBizType(t)} className={`p-4 rounded-xl border text-sm font-medium text-left transition-all hover:shadow-sm ${bizType === t ? "bg-indigo-50 border-indigo-400 text-indigo-700 dark:bg-indigo-950 dark:border-indigo-500 dark:text-indigo-300" : "bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:text-gray-900"}`}>
                    {t}
                  </button>
                ))}
              </div>
              <div className="flex justify-between mt-8">
                <button onClick={() => setStep(0)} className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-gray-600 transition-colors">
                  <ChevronLeft size={15} />Back
                </button>
                <button onClick={() => setStep(2)} disabled={!bizType} className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white rounded-lg font-semibold text-sm hover:bg-indigo-700 transition-all disabled:opacity-50">
                  Continue <ChevronRight size={15} />
                </button>
              </div>
            </div>
          )}

          {/* Step 2: Business details */}
          {step === 2 && (
            <div className="animate-fade-in">
              <h2 className="font-display text-2xl font-bold text-center">Business details</h2>
              <p className="text-gray-500 text-center text-sm mt-1 mb-8">Used on your invoices and quotations.</p>
              <div className="space-y-4 max-w-md mx-auto">
                {[
                  { label: "Business name *", placeholder: "Sharma Digital Studio", value: bizName, onChange: setBizName },
                  { label: "Address", placeholder: "Mumbai, Maharashtra", value: address, onChange: setAddress },
                  { label: "Phone number", placeholder: "+91 98765 43210", value: phone, onChange: setPhone },
                ].map((f) => (
                  <div key={f.label}>
                    <label className="text-sm font-medium block mb-1.5">{f.label}</label>
                    <input type="text" placeholder={f.placeholder} value={f.value} onChange={(e) => f.onChange(e.target.value)} className="w-full px-3 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-500 transition-all" />
                  </div>
                ))}
              </div>
              <div className="flex justify-between mt-8 max-w-md mx-auto">
                <button onClick={() => setStep(1)} className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-gray-600">
                  <ChevronLeft size={15} />Back
                </button>
                <button onClick={() => setStep(3)} className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white rounded-lg font-semibold text-sm hover:bg-indigo-700">
                  Continue <ChevronRight size={15} />
                </button>
              </div>
            </div>
          )}

          {/* Step 3: GST */}
          {step === 3 && (
            <div className="animate-fade-in">
              <h2 className="font-display text-2xl font-bold text-center">GST & payment preferences</h2>
              <p className="text-gray-500 text-center text-sm mt-1 mb-8">You can always update these later in Settings.</p>
              <div className="space-y-4 max-w-md mx-auto">
                <div>
                  <label className="text-sm font-medium block mb-1.5">GSTIN <span className="text-gray-400 font-normal">(optional)</span></label>
                  <input type="text" placeholder="27AAPCS1234A1Z5" value={gstin} onChange={(e) => setGstin(e.target.value.toUpperCase())} className="w-full px-3 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm font-mono placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-500 transition-all" />
                  <p className="text-xs text-gray-400 mt-1">Add GSTIN to auto-apply GST on invoices.</p>
                </div>
              </div>

              {error && (
                <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">{error}</div>
              )}

              <div className="flex justify-between mt-8 max-w-md mx-auto">
                <button onClick={() => setStep(2)} className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-gray-600">
                  <ChevronLeft size={15} />Back
                </button>
                <button onClick={handleFinish} disabled={loading} className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white rounded-lg font-semibold text-sm hover:bg-indigo-700 disabled:opacity-70">
                  {loading && <Loader2 size={14} className="animate-spin" />}
                  {loading ? "Setting up..." : "Finish setup"}
                </button>
              </div>
            </div>
          )}

          {/* Step 4: Done */}
          {step === 4 && (
            <div className="text-center animate-fade-in">
              <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
                <Check size={28} className="text-green-600" />
              </div>
              <h1 className="font-display text-3xl font-bold">Your workspace is ready.</h1>
              <p className="text-gray-500 mt-2 text-sm leading-relaxed">Everything is set up. Create your first quotation and start winning clients.</p>
              <div className="mt-8">
                <button onClick={() => onComplete({ id: "setup", name: bizName || "My Workspace", invoicePrefix: "INV", quotationPrefix: "QT", currency: "INR", defaultTaxRate: 18 } as any)} className="w-full max-w-xs flex items-center justify-center gap-2 py-3 bg-indigo-600 text-white rounded-xl font-semibold text-sm hover:bg-indigo-700 mx-auto">
                  <Sparkles size={15} />Open your workspace
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
