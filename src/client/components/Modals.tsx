import React, { useState } from "react";
import { ModalShell, FormField, Input, Select, SaveBtn } from "./ui";
import LineItemsEditor, { LineItem, calcTotals } from "./LineItemsEditor";
import { AlertCircle } from "lucide-react";

// ─── Helpers ───────────────────────────────────────────────────────────────────

const CLIENT_COLORS = ["#4338CA", "#059669", "#7C3AED", "#D97706", "#DC2626", "#0891B2", "#DB2777", "#EA580C"];

function addDays(n: number) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().split("T")[0];
}

// ─── Client Modal ─────────────────────────────────────────────────────────────

interface ClientData { id?: string; name?: string; contactName?: string; email?: string; phone?: string; address?: string; gstin?: string; color?: string; }

export function ClientModal({ existing, onSave, onClose }: { existing?: ClientData; onSave: (data: ClientData) => Promise<void>; onClose: () => void }) {
  const [name, setName] = useState(existing?.name || "");
  const [contactName, setContactName] = useState(existing?.contactName || "");
  const [email, setEmail] = useState(existing?.email || "");
  const [phone, setPhone] = useState(existing?.phone || "");
  const [address, setAddress] = useState(existing?.address || "");
  const [gstin, setGstin] = useState(existing?.gstin || "");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  function validate() {
    const e: Record<string, string> = {};
    if (!name.trim()) e.name = "Business name is required.";
    if (!email.trim() || !/\S+@\S+\.\S+/.test(email)) e.email = "Valid email is required.";
    return e;
  }

  async function handleSave() {
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;
    setLoading(true);
    try {
      await onSave({
        id: existing?.id,
        name: name.trim(),
        contactName: contactName.trim() || undefined,
        email: email.trim(),
        phone: phone.trim() || undefined,
        address: address.trim() || undefined,
        gstin: gstin.trim().toUpperCase() || undefined,
        color: existing?.color || CLIENT_COLORS[Math.floor(Math.random() * CLIENT_COLORS.length)],
      });
      setSuccess(true);
      setTimeout(onClose, 600);
    } catch (err: any) {
      setErrors({ submit: err?.message || "Failed to save" });
    } finally {
      setLoading(false);
    }
  }

  return (
    <ModalShell title={existing ? "Edit Client" : "Add Client"} onClose={onClose}>
      <div className="px-6 py-5 space-y-4">
        {errors.submit && <p className="text-xs text-red-500 flex items-center gap-1"><AlertCircle size={11} />{errors.submit}</p>}
        <div className="grid grid-cols-2 gap-4">
          <FormField label="Business name" error={errors.name}>
            <Input value={name} onChange={setName} placeholder="Sharma Digital Studio" error={!!errors.name} />
          </FormField>
          <FormField label="Contact name" optional>
            <Input value={contactName} onChange={setContactName} placeholder="Rajesh Sharma" />
          </FormField>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <FormField label="Email" error={errors.email}>
            <Input type="email" value={email} onChange={setEmail} placeholder="rajesh@sharma.in" error={!!errors.email} />
          </FormField>
          <FormField label="Phone" optional>
            <Input value={phone} onChange={setPhone} placeholder="+91 98765 43210" />
          </FormField>
        </div>
        <FormField label="Address" optional>
          <Input value={address} onChange={setAddress} placeholder="Mumbai, Maharashtra" />
        </FormField>
        <FormField label="GSTIN" optional>
          <Input value={gstin} onChange={(v) => setGstin(v.toUpperCase())} placeholder="27AAPCS1234A1Z5" mono />
        </FormField>
      </div>
      <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-100 dark:border-gray-800">
        <button onClick={onClose} className="px-4 py-2 text-sm text-gray-500 hover:text-gray-700 transition-colors">Cancel</button>
        <SaveBtn onClick={handleSave} loading={loading} success={success} label={existing ? "Save changes" : "Add client"} />
      </div>
    </ModalShell>
  );
}

// ─── Project Modal ────────────────────────────────────────────────────────────

interface ProjectData { id?: string; name?: string; clientId?: string; description?: string; budget?: number; spent?: number; status?: string; progress?: number; deadline?: string; }

export function ProjectModal({ existing, clients, onSave, onClose }: { existing?: ProjectData; clients: any[]; onSave: (data: ProjectData) => Promise<void>; onClose: () => void }) {
  const [name, setName] = useState(existing?.name || "");
  const [clientId, setClientId] = useState(existing?.clientId || (clients[0]?.id || ""));
  const [description, setDescription] = useState(existing?.description || "");
  const [budget, setBudget] = useState(String(existing?.budget || ""));
  const [deadline, setDeadline] = useState(existing?.deadline || addDays(30));
  const [status, setStatus] = useState(existing?.status || "On Track");
  const [progress, setProgress] = useState(String(existing?.progress || 0));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  function validate() {
    const e: Record<string, string> = {};
    if (!name.trim()) e.name = "Project name is required.";
    if (!clientId) e.client = "Select a client.";
    if (!budget || isNaN(Number(budget)) || Number(budget) <= 0) e.budget = "Enter a valid budget.";
    return e;
  }

  async function handleSave() {
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;
    setLoading(true);
    try {
      await onSave({ id: existing?.id, name: name.trim(), clientId, description: description.trim() || undefined, budget: Math.round(Number(budget)), deadline, status, progress: Number(progress) });
      setSuccess(true);
      setTimeout(onClose, 600);
    } catch (err: any) {
      setErrors({ submit: err?.message || "Failed to save" });
    } finally {
      setLoading(false);
    }
  }

  return (
    <ModalShell title={existing ? "Edit Project" : "New Project"} onClose={onClose}>
      <div className="px-6 py-5 space-y-4">
        {errors.submit && <p className="text-xs text-red-500 flex items-center gap-1"><AlertCircle size={11} />{errors.submit}</p>}
        <FormField label="Project name" error={errors.name}>
          <Input value={name} onChange={setName} placeholder="Website Redesign" error={!!errors.name} />
        </FormField>
        <FormField label="Description" optional>
          <Input value={description} onChange={setDescription} placeholder="Brief description of the project" />
        </FormField>
        <div className="grid grid-cols-2 gap-4">
          <FormField label="Client" error={errors.client}>
            <Select value={clientId} onChange={setClientId} error={!!errors.client}>
              <option value="">Select client</option>
              {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </Select>
          </FormField>
          <FormField label="Budget (₹)" error={errors.budget}>
            <Input type="number" value={budget} onChange={setBudget} placeholder="50000" mono error={!!errors.budget} />
          </FormField>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <FormField label="Deadline">
            <Input type="date" value={deadline} onChange={setDeadline} placeholder={addDays(30)} />
          </FormField>
          <FormField label="Status">
            <Select value={status} onChange={setStatus}>
              {["On Track", "At Risk", "Delayed", "Completed"].map((s) => <option key={s}>{s}</option>)}
            </Select>
          </FormField>
        </div>
        {existing && (
          <FormField label={`Progress: ${progress}%`}>
            <input type="range" min="0" max="100" value={progress} onChange={(e) => setProgress(e.target.value)} className="w-full accent-indigo-600" />
          </FormField>
        )}
      </div>
      <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-100 dark:border-gray-800">
        <button onClick={onClose} className="px-4 py-2 text-sm text-gray-500 hover:text-gray-700 transition-colors">Cancel</button>
        <SaveBtn onClick={handleSave} loading={loading} success={success} label={existing ? "Save changes" : "Create project"} />
      </div>
    </ModalShell>
  );
}

// ─── Quotation Modal ──────────────────────────────────────────────────────────

interface QuotationData { clientId?: string; description?: string; items?: LineItem[]; discount?: number; notes?: string; }

export function QuotationModal({ existing, clients, nextId, onSave, onClose }: { existing?: any; clients: any[]; nextId: string; onSave: (data: QuotationData) => Promise<void>; onClose: () => void }) {
  const [clientId, setClientId] = useState(existing?.clientId || (clients[0]?.id || ""));
  const [description, setDescription] = useState(existing?.description || "");
  const [items, setItems] = useState<LineItem[]>(existing?.items?.map((i: any) => ({ ...i, qty: i.qty || i.quantity || 1 })) || [
    { id: crypto.randomUUID(), description: "", qty: 1, rate: 0, taxPct: 18 }
  ]);
  const [discount, setDiscount] = useState(existing?.discount || 0);
  const [notes, setNotes] = useState(existing?.notes || "");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  function validate() {
    const e: Record<string, string> = {};
    if (!clientId) e.client = "Select a client.";
    if (!description.trim()) e.description = "Description is required.";
    if (items.length === 0) e.items = "Add at least one line item.";
    if (items.some((i) => !i.description.trim())) e.items = "Each item needs a description.";
    return e;
  }

  async function handleSave() {
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;
    setLoading(true);
    try {
      await onSave({ clientId, description: description.trim(), items, discount, notes: notes.trim() || undefined });
      setSuccess(true);
      setTimeout(onClose, 600);
    } catch (err: any) {
      setErrors({ submit: err?.message || "Failed to save" });
    } finally {
      setLoading(false);
    }
  }

  return (
    <ModalShell title={existing ? `Edit ${existing.id}` : `New Quotation — ${nextId}`} onClose={onClose} wide>
      <div className="px-6 py-5 space-y-5 max-h-[70vh] overflow-y-auto">
        {errors.submit && <p className="text-xs text-red-500 flex items-center gap-1"><AlertCircle size={11} />{errors.submit}</p>}
        <div className="grid grid-cols-2 gap-4">
          <FormField label="Client" error={errors.client}>
            <Select value={clientId} onChange={setClientId} error={!!errors.client}>
              <option value="">Select client</option>
              {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </Select>
          </FormField>
          <FormField label="Project description" error={errors.description}>
            <Input value={description} onChange={setDescription} placeholder="E-Commerce Website Design" error={!!errors.description} />
          </FormField>
        </div>
        {errors.items && <p className="text-xs text-red-500 flex items-center gap-1.5"><AlertCircle size={11} />{errors.items}</p>}
        <LineItemsEditor items={items} onChange={setItems} discount={discount} onDiscountChange={setDiscount} />
        <FormField label="Notes" optional>
          <textarea className="w-full px-3 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-200 transition-all resize-none" rows={2} placeholder="Payment terms, validity notes..." value={notes} onChange={(e) => setNotes(e.target.value)} />
        </FormField>
      </div>
      <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-100 dark:border-gray-800">
        <button onClick={onClose} className="px-4 py-2 text-sm text-gray-500 hover:text-gray-700 transition-colors">Cancel</button>
        <SaveBtn onClick={handleSave} loading={loading} success={success} label={existing ? "Save changes" : "Save quotation"} />
      </div>
    </ModalShell>
  );
}

// ─── Invoice Modal ────────────────────────────────────────────────────────────

interface InvoiceData { clientId?: string; items?: LineItem[]; discount?: number; notes?: string; dueDate?: string; }

export function InvoiceModal({ existing, clients, nextId, onSave, onClose }: { existing?: any; clients: any[]; nextId: string; onSave: (data: InvoiceData) => Promise<void>; onClose: () => void }) {
  const [clientId, setClientId] = useState(existing?.clientId || (clients[0]?.id || ""));
  const [items, setItems] = useState<LineItem[]>(existing?.items?.map((i: any) => ({ ...i, qty: i.qty || i.quantity || 1 })) || [
    { id: crypto.randomUUID(), description: "", qty: 1, rate: 0, taxPct: 18 }
  ]);
  const [discount, setDiscount] = useState(existing?.discount || 0);
  const [notes, setNotes] = useState(existing?.notes || "");
  const [dueDate, setDueDate] = useState(existing?.due || addDays(15));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  function validate() {
    const e: Record<string, string> = {};
    if (!clientId) e.client = "Select a client.";
    if (items.length === 0) e.items = "Add at least one line item.";
    if (items.some((i) => !i.description.trim())) e.items = "Each item needs a description.";
    return e;
  }

  async function handleSave() {
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;
    setLoading(true);
    try {
      await onSave({ clientId, items, discount, notes: notes.trim() || undefined, dueDate });
      setSuccess(true);
      setTimeout(onClose, 600);
    } catch (err: any) {
      setErrors({ submit: err?.message || "Failed to save" });
    } finally {
      setLoading(false);
    }
  }

  return (
    <ModalShell title={existing ? `Edit ${existing.id}` : `New Invoice — ${nextId}`} onClose={onClose} wide>
      <div className="px-6 py-5 space-y-5 max-h-[70vh] overflow-y-auto">
        {errors.submit && <p className="text-xs text-red-500 flex items-center gap-1"><AlertCircle size={11} />{errors.submit}</p>}
        <div className="grid grid-cols-2 gap-4">
          <FormField label="Client" error={errors.client}>
            <Select value={clientId} onChange={setClientId} error={!!errors.client}>
              <option value="">Select client</option>
              {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </Select>
          </FormField>
          <FormField label="Due date">
            <Input type="date" value={dueDate} onChange={setDueDate} />
          </FormField>
        </div>
        {errors.items && <p className="text-xs text-red-500 flex items-center gap-1.5"><AlertCircle size={11} />{errors.items}</p>}
        <LineItemsEditor items={items} onChange={setItems} discount={discount} onDiscountChange={setDiscount} />
        <FormField label="Notes" optional>
          <textarea className="w-full px-3 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-200 transition-all resize-none" rows={2} placeholder="Payment instructions, thank you note..." value={notes} onChange={(e) => setNotes(e.target.value)} />
        </FormField>
      </div>
      <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-100 dark:border-gray-800">
        <button onClick={onClose} className="px-4 py-2 text-sm text-gray-500 hover:text-gray-700 transition-colors">Cancel</button>
        <SaveBtn onClick={handleSave} loading={loading} success={success} label={existing ? "Save changes" : "Save invoice"} />
      </div>
    </ModalShell>
  );
}

// ─── Payment Modal ────────────────────────────────────────────────────────────

interface PaymentData { invoiceId: string; amount: number; method: string; reference?: string; notes?: string; paymentDate?: string; }

export function PaymentModal({ invoices, onSave, onClose }: { invoices: any[]; onSave: (data: PaymentData) => Promise<void>; onClose: () => void }) {
  const unpaid = invoices.filter((i) => i.status !== "Paid" && i.status !== "Cancelled");
  const [invoiceId, setInvoiceId] = useState(unpaid[0]?.id || "");
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("UPI");
  const [reference, setReference] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const { fmtFull } = require("./ui");
  const selected = invoices.find((i) => i.id === invoiceId);

  function validate() {
    const e: Record<string, string> = {};
    if (!invoiceId) e.invoice = "Select an invoice.";
    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) e.amount = "Enter a valid amount.";
    if (selected && Number(amount) > selected.total) e.amount = `Max payable: ₹${Math.round(selected.balanceDue || selected.total).toLocaleString("en-IN")}`;
    return e;
  }

  async function handleSave() {
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;
    setLoading(true);
    try {
      await onSave({ invoiceId, amount: Math.round(Number(amount)), method, reference: reference.trim() || undefined });
      setSuccess(true);
      setTimeout(onClose, 600);
    } catch (err: any) {
      setErrors({ submit: err?.message || "Failed to record payment" });
    } finally {
      setLoading(false);
    }
  }

  function fmtFull_(n: number) { return `₹${Math.round(n || 0).toLocaleString("en-IN")}`; }

  return (
    <ModalShell title="Record Payment" onClose={onClose}>
      <div className="px-6 py-5 space-y-4">
        {errors.submit && <p className="text-xs text-red-500 flex items-center gap-1"><AlertCircle size={11} />{errors.submit}</p>}
        <FormField label="Invoice" error={errors.invoice}>
          <Select value={invoiceId} onChange={setInvoiceId} error={!!errors.invoice}>
            <option value="">Select invoice</option>
            {unpaid.map((i) => (
              <option key={i.id} value={i.id}>{i.id} — {i.client} ({fmtFull_(i.balanceDue || i.total)})</option>
            ))}
          </Select>
        </FormField>
        {selected && (
          <div className="flex items-center justify-between bg-gray-50 dark:bg-gray-800 rounded-lg px-4 py-3 text-sm">
            <span className="text-gray-500">Balance due</span>
            <span className="font-mono font-semibold">{fmtFull_(selected.balanceDue || selected.total)}</span>
          </div>
        )}
        <FormField label="Amount received (₹)" error={errors.amount}>
          <Input type="number" value={amount} onChange={setAmount} placeholder="Enter amount" mono error={!!errors.amount} />
        </FormField>
        <div className="grid grid-cols-2 gap-4">
          <FormField label="Payment method">
            <Select value={method} onChange={setMethod}>
              {["UPI", "NEFT", "Bank Transfer", "Cash", "Card", "Payment Link"].map((m) => <option key={m}>{m}</option>)}
            </Select>
          </FormField>
          <FormField label="Reference" optional>
            <Input value={reference} onChange={setReference} placeholder="UTR / transaction ID" mono />
          </FormField>
        </div>
      </div>
      <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-100 dark:border-gray-800">
        <button onClick={onClose} className="px-4 py-2 text-sm text-gray-500 hover:text-gray-700 transition-colors">Cancel</button>
        <SaveBtn onClick={handleSave} loading={loading} success={success} label="Record payment" />
      </div>
    </ModalShell>
  );
}
