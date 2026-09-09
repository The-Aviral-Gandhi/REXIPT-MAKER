import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, FileText, UserPlus, AlertTriangle } from "lucide-react";
import { cn, formatCurrency } from "@/lib/utils";
import { recentInvoices, activityFeed } from "@/config/mock-data";

const toneIcon = {
  success: CheckCircle2,
  info: FileText,
  accent: UserPlus,
  warning: AlertTriangle,
};

const toneClass = {
  success: "bg-success/10 text-success",
  info: "bg-info/10 text-info",
  accent: "bg-accent/15 text-accent-foreground",
  warning: "bg-warning/10 text-warning",
};

const invoiceStatusVariant = {
  Paid: "success",
  Pending: "warning",
  Overdue: "destructive",
} as const;

export function InvoicesList() {
  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Recent Invoices</CardTitle>
          <CardDescription>Latest activity</CardDescription>
        </div>
      </CardHeader>
      <div className="space-y-1 px-3 pb-4">
        {recentInvoices.map((inv) => (
          <div
            key={inv.id}
            className="flex items-center justify-between rounded-lg px-2 py-2 text-sm hover:bg-surface-muted"
          >
            <div className="min-w-0">
              <p className="truncate font-medium">{inv.client}</p>
              <p className="truncate text-xs text-muted-foreground">
                {inv.id} · Due {inv.due}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <span className="tabular text-sm font-medium">
                {formatCurrency(inv.amount)}
              </span>
              <Badge variant={invoiceStatusVariant[inv.status]}>{inv.status}</Badge>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

export function ActivityFeed() {
  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Activity</CardTitle>
          <CardDescription>Live feed</CardDescription>
        </div>
      </CardHeader>
      <div className="space-y-4 px-5 pb-5">
        {activityFeed.map((a) => {
          const Icon = toneIcon[a.tone];
          return (
            <div key={a.id} className="flex gap-3">
              <div
                className={cn(
                  "flex size-7 shrink-0 items-center justify-center rounded-full",
                  toneClass[a.tone]
                )}
              >
                <Icon className="size-3.5" />
              </div>
              <div className="min-w-0">
                <p className="text-sm leading-snug">{a.text}</p>
                <p className="text-xs text-muted-foreground">{a.time}</p>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
