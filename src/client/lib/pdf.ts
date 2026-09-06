// Client-side PDF/Print generation (preserved from original implementation)

function rupees(n: number) {
  return `₹${Math.round(n || 0).toLocaleString("en-IN")}`;
}

function printHTML(html: string) {
  const win = window.open("", "_blank");
  if (!win) { alert("Allow popups to download."); return; }
  win.document.write(html);
  win.document.close();
  win.focus();
  setTimeout(() => win.print(), 300);
}

const commonStyles = `
  * { margin:0; padding:0; box-sizing:border-box; }
  body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; font-size:14px; color:#111; padding:40px; max-width:760px; margin:0 auto; }
  .header { display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:40px; }
  .brand { font-weight:800; font-size:20px; letter-spacing:-0.5px; }
  .addresses { display:grid; grid-template-columns:1fr 1fr; gap:24px; margin-bottom:32px; padding:20px; background:#f8f9fb; border-radius:10px; }
  .address-label { font-size:11px; text-transform:uppercase; letter-spacing:.08em; color:#6B7280; margin-bottom:6px; font-weight:600; }
  .address-name { font-weight:700; font-size:15px; margin-bottom:4px; }
  .address-detail { font-size:13px; color:#6B7280; line-height:1.6; }
  table { width:100%; border-collapse:collapse; margin-bottom:24px; }
  thead tr { background:#f1f3f9; }
  thead th { padding:10px 12px; text-align:left; font-size:11px; text-transform:uppercase; letter-spacing:.06em; color:#6B7280; font-weight:600; }
  thead th:not(:first-child) { text-align:right; }
  tbody td { padding:10px 12px; border-bottom:1px solid #eee; }
  .total-section { border-top:2px solid #e5e7eb; padding-top:16px; float:right; min-width:260px; }
  .total-row { display:flex; justify-content:space-between; padding:5px 0; font-size:13px; }
  .notes { margin-top:40px; padding:16px; background:#f8f9fb; border-radius:8px; font-size:13px; color:#6B7280; }
  .footer { margin-top:32px; font-size:11px; color:#9CA3AF; text-align:center; }
  @media print { body { padding:20px; } }
`;

export function downloadInvoice(inv: any, client?: any, workspace?: any) {
  const rows = (inv.items || []).map((i: any) => `
    <tr>
      <td>${i.description || "—"}</td>
      <td style="text-align:right;">${i.qty || i.quantity || 1}</td>
      <td style="text-align:right;">${rupees(i.rate)}</td>
      <td style="text-align:right;">${i.taxPct}%</td>
      <td style="text-align:right;font-weight:600;">${rupees((i.qty || i.quantity || 1) * i.rate)}</td>
    </tr>`).join("");

  const biz = workspace || {};

  printHTML(`<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8"/>
  <title>${inv.id || inv.number}</title>
  <style>${commonStyles}
    .brand span { color:#4338CA; }
    .inv-number { font-size:22px; font-weight:700; color:#4338CA; }
    .badge { display:inline-block; padding:4px 12px; border-radius:20px; font-size:12px; font-weight:600; background:${inv.status === "Paid" ? "#d1fae5" : inv.status === "Overdue" ? "#fee2e2" : "#e0e7ff"}; color:${inv.status === "Paid" ? "#059669" : inv.status === "Overdue" ? "#DC2626" : "#4338CA"}; margin-top:6px; }
    .total-row.final { border-top:2px solid #4338CA; margin-top:8px; padding-top:10px; font-size:18px; font-weight:700; color:#4338CA; }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <div class="brand">REXIPT <span>MAKER</span></div>
      ${biz.name ? `<div style="font-size:13px;color:#6B7280;margin-top:4px;">${biz.name}</div>` : ""}
      ${biz.gstin ? `<div style="font-size:12px;color:#9CA3AF;">GSTIN: ${biz.gstin}</div>` : ""}
    </div>
    <div style="text-align:right;">
      <div class="inv-number">${inv.id || inv.number}</div>
      <div class="badge">${inv.status}</div>
      <div style="font-size:12px;color:#6B7280;margin-top:8px;">Issued: ${inv.issued || inv.issueDate || inv.issue_date}<br/>Due: ${inv.due || inv.dueDate || inv.due_date}</div>
    </div>
  </div>
  <div class="addresses">
    <div>
      <div class="address-label">Bill To</div>
      <div class="address-name">${inv.client}</div>
      ${client ? `<div class="address-detail">${client.email || ""}<br/>${client.phone || ""}${client.gstin ? "<br/>GSTIN: " + client.gstin : ""}</div>` : ""}
    </div>
    <div>
      <div class="address-label">Payment</div>
      <div class="address-name">${inv.paymentMethod || inv.payment_method || "Pending"}</div>
    </div>
  </div>
  <table>
    <thead><tr><th>Description</th><th style="text-align:right;">Qty</th><th style="text-align:right;">Rate</th><th style="text-align:right;">GST</th><th style="text-align:right;">Amount</th></tr></thead>
    <tbody>${rows || `<tr><td colspan="5" style="padding:20px;text-align:center;color:#6B7280;">No line items</td></tr>`}</tbody>
  </table>
  <div class="total-section">
    <div class="total-row"><span>Subtotal</span><span>${rupees(inv.subtotal)}</span></div>
    <div class="total-row"><span>GST</span><span>${rupees(inv.taxAmount || inv.tax_amount)}</span></div>
    ${(inv.discount || 0) > 0 ? `<div class="total-row" style="color:#DC2626;"><span>Discount (${inv.discount}%)</span><span>−${rupees(inv.subtotal * inv.discount / 100)}</span></div>` : ""}
    <div class="total-row final"><span>Total</span><span>${rupees(inv.total)}</span></div>
    ${(inv.amountPaid || 0) > 0 && inv.status !== "Paid" ? `<div class="total-row" style="color:#059669;"><span>Amount Paid</span><span>${rupees(inv.amountPaid || inv.amount_paid)}</span></div><div class="total-row" style="color:#D97706;font-weight:700;"><span>Balance Due</span><span>${rupees(inv.balanceDue || inv.balance_due)}</span></div>` : ""}
  </div>
  <div style="clear:both;"></div>
  ${inv.notes ? `<div class="notes"><strong>Notes:</strong> ${inv.notes}</div>` : ""}
  <div class="footer">Generated by REXIPT MAKER · rexiptmaker.com</div>
</body>
</html>`);
}

export function downloadQuotation(q: any, client?: any, workspace?: any) {
  const rows = (q.items || []).map((i: any) => `
    <tr>
      <td>${i.description || "—"}</td>
      <td style="text-align:right;">${i.qty || i.quantity || 1}</td>
      <td style="text-align:right;">${rupees(i.rate)}</td>
      <td style="text-align:right;">${i.taxPct}%</td>
      <td style="text-align:right;font-weight:600;">${rupees((i.qty || i.quantity || 1) * i.rate)}</td>
    </tr>`).join("");

  const biz = workspace || {};

  printHTML(`<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8"/>
  <title>${q.id || q.number}</title>
  <style>${commonStyles}
    .brand span { color:#7C3AED; }
    .q-number { font-size:22px; font-weight:700; color:#7C3AED; }
    .badge { display:inline-block; padding:4px 12px; border-radius:20px; font-size:12px; font-weight:600; background:#ede9fe; color:#7C3AED; margin-top:6px; }
    .total-row.final { border-top:2px solid #7C3AED; margin-top:8px; padding-top:10px; font-size:18px; font-weight:700; color:#7C3AED; }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <div class="brand">REXIPT <span>MAKER</span></div>
      ${biz.name ? `<div style="font-size:13px;color:#6B7280;margin-top:4px;">${biz.name}</div>` : ""}
      <div style="font-size:12px;color:#6B7280;margin-top:2px;">Quotation</div>
    </div>
    <div style="text-align:right;">
      <div class="q-number">${q.id || q.number}</div>
      <div class="badge">${q.status}</div>
      <div style="font-size:12px;color:#6B7280;margin-top:8px;">Created: ${q.created || q.createdAt?.split("T")[0]}<br/>Valid until: ${q.expiry || q.validUntil || q.valid_until}</div>
    </div>
  </div>
  <div class="addresses">
    <div>
      <div class="address-label">Prepared For</div>
      <div class="address-name">${q.client}</div>
      ${client ? `<div class="address-detail">${client.email || ""}<br/>${client.phone || ""}</div>` : ""}
    </div>
    <div>
      <div class="address-label">Project</div>
      <div class="address-name">${q.description}</div>
    </div>
  </div>
  <table>
    <thead><tr><th>Description</th><th style="text-align:right;">Qty</th><th style="text-align:right;">Rate</th><th style="text-align:right;">GST</th><th style="text-align:right;">Amount</th></tr></thead>
    <tbody>${rows || `<tr><td colspan="5" style="padding:20px;text-align:center;color:#6B7280;">No line items</td></tr>`}</tbody>
  </table>
  <div class="total-section">
    <div class="total-row"><span>Subtotal</span><span>${rupees(q.subtotal)}</span></div>
    <div class="total-row"><span>GST</span><span>${rupees(q.taxAmount || q.tax_amount)}</span></div>
    ${(q.discount || 0) > 0 ? `<div class="total-row" style="color:#DC2626;"><span>Discount (${q.discount}%)</span><span>−${rupees(q.subtotal * q.discount / 100)}</span></div>` : ""}
    <div class="total-row final"><span>Total</span><span>${rupees(q.total)}</span></div>
  </div>
  <div style="clear:both;"></div>
  ${q.notes ? `<div class="notes"><strong>Notes:</strong> ${q.notes}</div>` : ""}
  <div class="footer">Generated by REXIPT MAKER · rexiptmaker.com</div>
</body>
</html>`);
}

export function downloadReceipt(payment: any, invoice?: any, client?: any, workspace?: any) {
  const biz = workspace || {};
  printHTML(`<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8"/>
  <title>${payment.id || payment.paymentNumber}</title>
  <style>
    * { margin:0; padding:0; box-sizing:border-box; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; font-size:14px; color:#111; padding:40px; max-width:560px; margin:0 auto; }
    .brand { font-weight:800; font-size:20px; letter-spacing:-0.5px; margin-bottom:4px; }
    .brand span { color:#059669; }
    .receipt-num { font-size:22px; font-weight:700; color:#059669; margin:24px 0 8px; }
    .success { display:inline-flex; align-items:center; gap:8px; background:#d1fae5; color:#059669; padding:8px 16px; border-radius:20px; font-weight:600; font-size:14px; margin-bottom:28px; }
    .row { display:flex; justify-content:space-between; padding:10px 0; border-bottom:1px solid #f1f3f9; font-size:13px; }
    .label { color:#6B7280; }
    .value { font-weight:600; }
    .amount-big { font-size:32px; font-weight:800; color:#059669; margin:20px 0; letter-spacing:-1px; }
    .footer { margin-top:32px; font-size:11px; color:#9CA3AF; text-align:center; }
    @media print { body { padding:20px; } }
  </style>
</head>
<body>
  <div class="brand">REXIPT <span>MAKER</span></div>
  <div style="font-size:12px;color:#6B7280;">${biz.name || "Payment Receipt"}</div>
  <div class="receipt-num">${payment.receiptNumber || payment.id}</div>
  <div class="success">✓ Payment Received</div>
  <div class="amount-big">₹${Math.round(payment.amount).toLocaleString("en-IN")}</div>
  <div class="row"><span class="label">Invoice</span><span class="value">${payment.invoice || (invoice?.id || invoice?.number) || "—"}</span></div>
  <div class="row"><span class="label">Client</span><span class="value">${payment.client || client?.name || "—"}</span></div>
  <div class="row"><span class="label">Date</span><span class="value">${payment.date || payment.paymentDate || payment.payment_date}</span></div>
  <div class="row"><span class="label">Method</span><span class="value">${payment.method}</span></div>
  <div class="row"><span class="label">Reference</span><span class="value" style="font-family:monospace;">${payment.ref || payment.reference || "—"}</span></div>
  ${invoice ? `<div class="row"><span class="label">Invoice total</span><span class="value">₹${Math.round(invoice.total).toLocaleString("en-IN")}</span></div>` : ""}
  <div class="footer">Generated by REXIPT MAKER · rexiptmaker.com</div>
</body>
</html>`);
}
