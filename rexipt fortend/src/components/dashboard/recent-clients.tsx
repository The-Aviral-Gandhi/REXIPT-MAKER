import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/utils";
import { recentClients } from "@/config/mock-data";

export function RecentClients() {
  return (
    <Card className="col-span-1 xl:col-span-2">
      <CardHeader>
        <div>
          <CardTitle>Recent Clients</CardTitle>
          <CardDescription>Newest onboarded accounts</CardDescription>
        </div>
        <Button variant="ghost" size="sm">
          View all
        </Button>
      </CardHeader>
      <div className="px-2 pb-2">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-muted-foreground">
              <th className="px-3 pb-2 font-medium">Client</th>
              <th className="px-3 pb-2 font-medium">Revenue</th>
              <th className="px-3 pb-2 font-medium">Status</th>
              <th className="px-3 pb-2 font-medium">Joined</th>
            </tr>
          </thead>
          <tbody>
            {recentClients.map((c) => (
              <tr key={c.id} className="border-t border-border/60">
                <td className="px-3 py-2.5">
                  <div className="flex items-center gap-2.5">
                    <Avatar className="size-7 text-[10px]">{c.avatar}</Avatar>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{c.name}</p>
                      <p className="truncate text-xs text-muted-foreground">{c.company}</p>
                    </div>
                  </div>
                </td>
                <td className="px-3 py-2.5 tabular font-medium">
                  {formatCurrency(c.revenue)}
                </td>
                <td className="px-3 py-2.5">
                  <Badge variant={c.status === "Active" ? "success" : "outline"}>
                    {c.status}
                  </Badge>
                </td>
                <td className="px-3 py-2.5 text-muted-foreground">{c.joined}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
