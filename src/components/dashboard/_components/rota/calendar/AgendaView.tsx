import { useMemo } from "react";
import { CalendarOff, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import type {
    CalendarLeaveItem,
    CalendarShiftItem,
} from "@/lib/api/calendar";
import {
    MONTH_NAMES,
    buildAgenda,
    fmtDay,
    staffPrefix,
    timeRange,
    type AgendaEntry,
    type SelectedItem,
} from "./calendar-utils";

function AgendaRow({
    entry,
    mine,
    onSelect,
}: {
    entry: AgendaEntry;
    mine: boolean;
    onSelect: (s: SelectedItem) => void;
}) {
    const view =
        entry.kind === "SHIFT"
            ? {
                color: entry.item.color || "#3B82F6",
                Icon: Clock,
                badge: entry.item.shiftType,
                dates: fmtDay(entry.item.date),
                right: timeRange(entry.item.startsAt, entry.item.endsAt),
                rightClass: "text-primary",
            }
            : {
                color: entry.item.color || "#F59E0B",
                Icon: CalendarOff,
                badge: entry.item.status,
                dates: `${fmtDay(entry.item.startDate)} → ${fmtDay(entry.item.endDate)}`,
                right: `${entry.item.daysCount} working days`,
                rightClass: "text-amber-700 dark:text-amber-400",
            };

    const { item } = entry;

    return (
        <button
            type="button"
            onClick={() =>
                onSelect(
                    entry.kind === "SHIFT"
                        ? { type: "SHIFT", item: entry.item }
                        : { type: "LEAVE", item: entry.item },
                )
            }
            className="flex w-full flex-col justify-between gap-3 rounded-xl border border-border/70 bg-card p-3.5 text-left transition-all hover:bg-muted/20 sm:flex-row sm:items-center"
        >
            <div className="flex items-start gap-3">
                <div
                    className="shrink-0 rounded-xl p-2.5 text-white"
                    style={{ backgroundColor: view.color }}
                >
                    <view.Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                        <h4 className="text-sm font-bold text-foreground">
                            {staffPrefix(mine, item.staffName, " — ")}
                            {item.title}
                        </h4>
                        <Badge variant="outline" className="text-[10px] font-semibold">
                            {view.badge}
                        </Badge>
                    </div>
                    <p className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
                        <span>{view.dates}</span>
                        {item.departmentName && <span>• {item.departmentName}</span>}
                        {item.locationName && <span>• {item.locationName}</span>}
                    </p>
                </div>
            </div>

            {view.right && (
                <span className={`text-xs font-semibold sm:text-right ${view.rightClass}`}>
                    {view.right}
                </span>
            )}
        </button>
    );
}

interface Props {
    shifts: CalendarShiftItem[];
    leaves: CalendarLeaveItem[];
    year: number;
    month: number;
    mine: boolean;
    onSelect: (s: SelectedItem) => void;
}

export function AgendaView({ shifts, leaves, year, month, mine, onSelect }: Props) {
    const entries = useMemo(
        () => buildAgenda(shifts, leaves, year, month),
        [shifts, leaves, year, month],
    );

    return (
        <Card className="border-border/70 shadow-xs">
            <CardHeader className="p-4 pb-2">
                <CardTitle className="text-base font-bold">
                    Timeline Agenda ({MONTH_NAMES[month]} {year})
                </CardTitle>
                <CardDescription className="text-xs">
                    Chronological schedule of shifts and leave
                </CardDescription>
            </CardHeader>
            <CardContent className="p-4 pt-2">
                {entries.length === 0 ? (
                    <div className="py-12 text-center text-sm text-muted-foreground">
                        No calendar entries recorded for this period.
                    </div>
                ) : (
                    <div className="space-y-3 pt-2">
                        {entries.map((e) => (
                            <AgendaRow key={e.key} entry={e} mine={mine} onSelect={onSelect} />
                        ))}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}