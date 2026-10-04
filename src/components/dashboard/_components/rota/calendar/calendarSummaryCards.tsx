import { Card } from "@/components/ui/card";

type Scope = "all" | "mine" | "facility";

const CARDS: {
    key: string;
    label: string;
    scope: Scope;
    tone?: string;
    suffix?: string;
}[] = [
        { key: "totalShifts", label: "Total Shifts", scope: "all" },
        { key: "scheduledShifts", label: "Upcoming Shifts", scope: "mine", tone: "text-sky-600 dark:text-sky-400" },
        { key: "completedShifts", label: "Completed Shifts", scope: "mine", tone: "text-emerald-600 dark:text-emerald-400" },
        { key: "approvedLeaveDays", label: "Approved Leave", scope: "mine", tone: "text-emerald-600 dark:text-emerald-400", suffix: "days" },
        { key: "pendingLeaveDays", label: "Pending Leave", scope: "mine", tone: "text-amber-600 dark:text-amber-400", suffix: "days" },
        { key: "totalLeaves", label: "Staff on Leave", scope: "facility", tone: "text-emerald-600 dark:text-emerald-400" },
        { key: "totalEvents", label: "Facility Events", scope: "facility", tone: "text-purple-600 dark:text-purple-400" },
    ];

export function CalendarSummaryCards({
    summary,
    mine,
}: {
    summary: object;
    mine: boolean;
}) {
    const values = summary as Record<string, number | undefined>;
    const scope: Scope = mine ? "mine" : "facility";
    const cards = CARDS.filter(
        (c) => (c.scope === "all" || c.scope === scope) && c.key in values,
    );

    return (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {cards.map((c) => (
                <Card key={c.key} className="border-border/70 p-3.5 shadow-xs">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                        {c.label}
                    </p>
                    <p className={`mt-1 text-xl font-bold ${c.tone ?? "text-foreground"}`}>
                        {values[c.key] ?? 0}
                        {c.suffix && (
                            <span className="ml-1 text-xs font-normal text-muted-foreground">
                                {c.suffix}
                            </span>
                        )}
                    </p>
                </Card>
            ))}
        </div>
    );
}