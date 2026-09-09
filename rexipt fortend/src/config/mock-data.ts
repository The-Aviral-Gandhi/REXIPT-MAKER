export const revenueData = [
  { month: "Jan", revenue: 42000, expenses: 18000 },
  { month: "Feb", revenue: 38500, expenses: 16000 },
  { month: "Mar", revenue: 55200, expenses: 21000 },
  { month: "Apr", revenue: 61800, expenses: 23500 },
  { month: "May", revenue: 49300, expenses: 19000 },
  { month: "Jun", revenue: 72400, expenses: 26000 },
  { month: "Jul", revenue: 68900, expenses: 24500 },
];

export const paymentStatusData = [
  { name: "Paid", value: 68, color: "var(--color-success)" },
  { name: "Pending", value: 19, color: "var(--color-warning)" },
  { name: "Overdue", value: 13, color: "var(--color-destructive)" },
];

export const recentClients = [
  { id: 1, name: "Arjun Mehta", company: "Nexus Digital", avatar: "AM", revenue: 12400, status: "Active" as const, joined: "Jul 18" },
  { id: 2, name: "Sofia Reyes", company: "Bloom Studio", avatar: "SR", revenue: 8750, status: "Active" as const, joined: "Jul 14" },
  { id: 3, name: "Liam Park", company: "CoreBuild Inc.", avatar: "LP", revenue: 21000, status: "Inactive" as const, joined: "Jun 28" },
  { id: 4, name: "Amara Osei", company: "Veritas Consult", avatar: "AO", revenue: 5300, status: "Active" as const, joined: "Jun 19" },
  { id: 5, name: "Noah Fischer", company: "PixelForge", avatar: "NF", revenue: 9600, status: "Active" as const, joined: "Jun 05" },
];

export const recentInvoices = [
  { id: "INV-2024-087", client: "Nexus Digital", amount: 4200, due: "Aug 05", status: "Pending" as const },
  { id: "INV-2024-086", client: "Bloom Studio", amount: 2800, due: "Jul 28", status: "Paid" as const },
  { id: "INV-2024-085", client: "CoreBuild Inc.", amount: 7500, due: "Jul 15", status: "Overdue" as const },
  { id: "INV-2024-084", client: "Veritas Consult", amount: 1900, due: "Jul 22", status: "Paid" as const },
  { id: "INV-2024-083", client: "PixelForge", amount: 3400, due: "Aug 12", status: "Pending" as const },
];

export const activityFeed = [
  { id: 1, text: "Payment received from Bloom Studio", time: "2m ago", tone: "success" as const },
  { id: 2, text: "Invoice INV-2024-087 sent to Nexus Digital", time: "1h ago", tone: "info" as const },
  { id: 3, text: "New client PixelForge onboarded", time: "3h ago", tone: "accent" as const },
  { id: 4, text: "Invoice INV-2024-085 is overdue", time: "5h ago", tone: "warning" as const },
];

export const kpis = [
  { label: "Total Revenue", value: 388900, delta: 12.4, kind: "currency" as const },
  { label: "Active Clients", value: 63, delta: 8.1, kind: "number" as const },
  { label: "Outstanding", value: 24800, delta: -4.2, kind: "currency" as const },
  { label: "Avg. Time to Paid", value: 6.2, delta: -14.5, kind: "days" as const },
];
