import { AppShell } from "@/components/layout/app-shell";
import { KpiCards } from "@/components/dashboard/kpi-cards";
import { RevenueChart } from "@/components/dashboard/revenue-chart";
import { PaymentStatusChart } from "@/components/dashboard/payment-status-chart";
import { RecentClients } from "@/components/dashboard/recent-clients";
import { InvoicesList, ActivityFeed } from "@/components/dashboard/activity-panel";

export default function DashboardPage() {
  return (
    <AppShell title="Dashboard">
      <div className="space-y-6">
        <KpiCards />
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
          <RevenueChart />
          <PaymentStatusChart />
        </div>
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
          <RecentClients />
          <InvoicesList />
        </div>
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
          <ActivityFeed />
        </div>
      </div>
    </AppShell>
  );
}
