import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard,
  Users,
  FolderKanban,
  FileText,
  Receipt,
  CreditCard,
  FileSignature,
  Sparkles,
  BarChart3,
  Users2,
  Bell,
  Settings,
  HelpCircle,
} from "lucide-react";

export type NavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  badge?: number;
};

export type NavSection = {
  title?: string;
  items: NavItem[];
};

export const navSections: NavSection[] = [
  {
    items: [{ label: "Dashboard", href: "/dashboard", icon: LayoutDashboard }],
  },
  {
    title: "Workspace",
    items: [
      { label: "Clients", href: "/clients", icon: Users },
      { label: "Projects", href: "/projects", icon: FolderKanban },
      { label: "Proposals", href: "/proposals", icon: FileText },
      { label: "Quotations", href: "/quotations", icon: Receipt },
      { label: "Invoices", href: "/invoices", icon: Receipt, badge: 3 },
      { label: "Payments", href: "/payments", icon: CreditCard },
      { label: "Contracts", href: "/contracts", icon: FileSignature },
    ],
  },
  {
    title: "Intelligence",
    items: [
      { label: "AI Assistant", href: "/ai", icon: Sparkles },
      { label: "Analytics", href: "/analytics", icon: BarChart3 },
    ],
  },
  {
    title: "Organization",
    items: [
      { label: "Team", href: "/team", icon: Users2 },
      { label: "Notifications", href: "/notifications", icon: Bell, badge: 5 },
      { label: "Settings", href: "/settings", icon: Settings },
      { label: "Help Center", href: "/help", icon: HelpCircle },
    ],
  },
];
