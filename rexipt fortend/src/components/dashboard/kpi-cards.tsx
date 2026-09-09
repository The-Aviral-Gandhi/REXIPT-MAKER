import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn, formatCurrency } from "@/lib/utils";
import { kpis } from "@/config/mock-data";

function formatValue(kind: "currency" | "number" | "days", value: number) {
  if (kind === "currency") return formatCurrency(value);
  if (kind === "days") return `${value}d`;
  return value.toLocaleString();
}

export function KpiCards() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {kpis.map((k) => {
        const positive = k.delta >= 0;
        return (
          <Card key={k.label} className="p-5">
            <p className="text-xs font-medium text-muted-foreground">{k.label}</p>
            <div className="mt-2 flex items-end justify-between">
              <p className="text-2xl font-semibold tabular tracking-tight">
                {formatValue(k.kind, k.value)}
              </p>
              <span
                className={cn(
                  "flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[11px] font-medium",
                  positive
                    ? "bg-success/10 text-success"
                    : "bg-destructive/10 text-destructive"
                )}
              >
                {positive ? (
                  <ArrowUpRight className="size-3" />
                ) : (
                  <ArrowDownRight className="size-3" />
                )}
                {Math.abs(k.delta)}%
              </span>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
