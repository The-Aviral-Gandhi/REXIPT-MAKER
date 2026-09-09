"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { paymentStatusData } from "@/config/mock-data";

export function PaymentStatusChart() {
  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Payment Status</CardTitle>
          <CardDescription>This month</CardDescription>
        </div>
      </CardHeader>
      <div className="h-48 px-2">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={paymentStatusData}
              dataKey="value"
              nameKey="name"
              innerRadius={48}
              outerRadius={68}
              paddingAngle={3}
              strokeWidth={0}
            >
              {paymentStatusData.map((entry) => (
                <Cell key={entry.name} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                background: "var(--color-popover)",
                border: "1px solid var(--color-border)",
                borderRadius: 8,
                fontSize: 12,
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="flex justify-center gap-4 px-5 pb-5">
        {paymentStatusData.map((d) => (
          <div key={d.name} className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span className="size-2 rounded-full" style={{ background: d.color }} />
            {d.name}
            <span className="font-medium text-foreground">{d.value}%</span>
          </div>
        ))}
      </div>
    </Card>
  );
}
