// Shared types between frontend and backend

export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
  createdAt: string;
}

export interface Workspace {
  id: string;
  name: string;
  slug: string;
  ownerId: string;
  businessType: string;
  gstin?: string;
  pan?: string;
  address?: string;
  phone?: string;
  website?: string;
  currency: string;
  defaultTaxRate: number;
  invoicePrefix: string;
  quotationPrefix: string;
  nextInvoiceNumber: number;
  nextQuotationNumber: number;
  createdAt: string;
}

export interface Client {
  id: string;
  workspaceId: string;
  name: string;
  contactName?: string;
  email: string;
  phone?: string;
  address?: string;
  gstin?: string;
  pan?: string;
  website?: string;
  color: string;
  status: string;
  notes?: string;
  createdAt: string;
  // Computed fields
  totalRevenue?: number;
  outstanding?: number;
  projectCount?: number;
  invoiceCount?: number;
  // Legacy compat
  contact?: string;
  initials?: string;
  projects?: number;
  invoices?: number;
  lastContact?: string;
  totalRevenue_?: number;
}

export interface LineItem {
  id: string;
  description: string;
  quantity: number;
  rate: number;
  taxPct: number;
  amount: number;
  sortOrder?: number;
  // Legacy compat
  qty?: number;
}

export interface Quotation {
  id: string;
  workspaceId: string;
  clientId: string;
  client?: string;
  projectId?: string;
  number: string;
  description: string;
  items: LineItem[];
  subtotal: number;
  taxAmount: number;
  discount: number;
  total: number;
  status: string;
  notes?: string;
  terms?: string;
  validUntil?: string;
  createdAt: string;
  updatedAt: string;
  // Legacy compat
  expiry?: string;
  created?: string;
  amount?: number;
}

export interface Invoice {
  id: string;
  workspaceId: string;
  clientId: string;
  client?: string;
  projectId?: string;
  quotationId?: string;
  number: string;
  items: LineItem[];
  subtotal: number;
  taxAmount: number;
  discount: number;
  total: number;
  amountPaid: number;
  balanceDue: number;
  status: string;
  paymentMethod?: string;
  issueDate: string;
  dueDate: string;
  notes?: string;
  terms?: string;
  createdAt: string;
  updatedAt: string;
  // Legacy compat
  issued?: string;
  due?: string;
  amount?: number;
}

export interface Payment {
  id: string;
  workspaceId: string;
  invoiceId: string;
  invoice?: string;
  client?: string;
  amount: number;
  paymentDate: string;
  method: string;
  reference?: string;
  notes?: string;
  status: string;
  createdAt: string;
  // Legacy compat
  date?: string;
  ref?: string;
}

export interface Project {
  id: string;
  workspaceId: string;
  clientId: string;
  client?: string;
  name: string;
  description?: string;
  budget: number;
  spent: number;
  status: string;
  progress: number;
  deadline?: string;
  startDate?: string;
  createdAt: string;
  updatedAt: string;
  // Legacy compat
  team?: string[];
  outstanding?: number;
}

export interface Notification {
  id: string;
  workspaceId: string;
  userId: string;
  category: string;
  title: string;
  body: string;
  icon: string;
  isRead: boolean;
  link?: string;
  createdAt: string;
  // Legacy compat
  time?: string;
  read?: boolean;
}

export interface ActivityLog {
  id: string;
  workspaceId: string;
  userId: string;
  action: string;
  entityType: string;
  entityId?: string;
  entityName?: string;
  details?: string;
  icon: string;
  createdAt: string;
  // Legacy compat
  message?: string;
  time?: string;
}

export interface AIAnalysis {
  id: string;
  workspaceId: string;
  requirementText: string;
  analysisResult?: {
    summary: string;
    businessGoal: string;
    deliverables: string[];
    features: string[];
    technicalRequirements: string[];
    estimatedComplexity: string;
    potentialRisks: string[];
    questionsForClient: string[];
    suggestedTimeline: string;
    suggestedMilestones: string[];
    suggestedPricingMin: number;
    suggestedPricingMax: number;
    recommendedTechnology: string[];
    confidence: string;
  };
  status: string;
  createdAt: string;
}

// API Response types
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
  };
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  total?: number;
  page?: number;
  limit?: number;
}

// Analytics types
export interface AnalyticsData {
  revenueThisMonth: number;
  revenueLastMonth: number;
  revenueTrend: number;
  revenueYTD: number;
  outstanding: number;
  overdue: number;
  overdueCount: number;
  collectionRate: number;
  quoteConversion: number;
  avgInvoiceValue: number;
  activeProjects: number;
  totalClients: number;
  newClientsThisMonth: number;
  pendingQuotations: number;
  revenueByMonth: { month: string; revenue: number; expenses: number; profit: number }[];
  paymentMethods: { name: string; value: number; color: string }[];
  topClients: { id: string; name: string; totalRevenue: number; color: string }[];
}
