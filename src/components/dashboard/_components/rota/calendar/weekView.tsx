import { useMemo, type ReactNode } from "react";
import { Clock } from "lucide-react";
import { Card } from "@/components/ui/card";
import {
    EMPTY_DAY,
    WEEKDAY_NAMES,
    getWeekDays,
    staffPrefix,
    timeRange,
    type DayItems,
    type SelectedItem,
} from "./calendar-utils";

function WeekCard({
    color,
    tint,
    onClick,
    children,
}: {
    color: string;
    tint?: string;
    onClick: () => void;
    children: ReactNode;
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            className={`w-full space-y-1 rounded-lg border p-2.5 text-left text-xs shadow-xs transition-all hover:border-primary ${tint ?? ""}`}
            style={{ borderLeftWidth: 4, borderLeftColor: color }}
        >
            {children}
        </button>
    );
}

interface Props {
    cursor: Date;
    itemsByDate: Map<string, DayItems>;
    mine: boolean;
    todayKey: string;
    onSelect: (s: SelectedItem) => void;
}

export function WeekView({ cursor, itemsByDate, mine, todayKey, onSelect }: Props) {
    const days = useMemo(() => getWeekDays(cursor), [cursor]);

    return (
        <Card className="overflow-hidden border-border shadow-xs">
            <div className="overflow-x-auto">
                <div className="grid min-w-[840px] grid-cols-7 divide-x divide-border/60">
                    {days.map(({ date, dateStr }) => {
                        const items = itemsByDate.get(dateStr) ?? EMPTY_DAY;
                        const isToday = dateStr === todayKey;

                        return (
                            <div key={dateStr} className="flex min-h-[350px] flex-col p-3">
                                <div
                                    className={`mb-2 border-b pb-2 text-center ${isToday ? "font-bold text-primary" : "text-muted-foreground"
                                        }`}
                                >
                                    <p className="text-xs uppercase tracking-wider">
                                        {WEEKDAY_NAMES[date.getUTCDay()]}
                                    </p>
                                    <p
                                        className={`text-lg font-bold ${isToday
                                            ? "mx-auto mt-0.5 flex h-7 w-7 items-center justify-center rounded-full bg-primary text-primary-foreground"
                                            : "text-foreground"
                                            }`}
                                    >
                                        {date.getUTCDate()}
                                    </p>
                                </div>

                                <div className="flex-1 space-y-2 overflow-y-auto">
                                    {items.shifts.map((s) => (
                                        <WeekCard
                                            key={s.id}
                                            color={s.color || "#3B82F6"}
                                            onClick={() => onSelect({ type: "SHIFT", item: s })}
                                        >
                                            <p className="truncate font-bold text-foreground">
                                                {staffPrefix(mine, s.staffName, " · ")}
                                                {s.title}
                                            </p>
                                            <p className="flex items-center gap-1 text-xs text-muted-foreground">
                                                <Clock className="h-3 w-3" />
                                                {timeRange(s.startsAt, s.endsAt)}
                                            </p>
                                            {s.departmentName && (
                                                <p className="truncate text-xs text-muted-foreground">
                                                    {s.departmentName}
                                                </p>
                                            )}
                                        </WeekCard>
                                    ))}

                                    {items.leaves.map((l) => (
                                        <WeekCard
                                            key={l.id}
                                            color={l.color || "#F59E0B"}
                                            tint="bg-warning-subtle"
                                            onClick={() => onSelect({ type: "LEAVE", item: l })}
                                        >
                                            <p className="truncate font-bold text-foreground">
                                                {staffPrefix(mine, l.staffName, " · ")}
                                                {l.title}
                                            </p>
                                            <p className="text-xs font-semibold text-warning dark:text-warning">
                                                {l.daysCount} days · {l.status}
                                            </p>
                                        </WeekCard>
                                    ))}

                                    {items.events.map((e) => (
                                        <WeekCard
                                            key={e.id}
                                            color="#8B5CF6"
                                            tint="bg-info-subtle"
                                            onClick={() => onSelect({ type: "EVENT", item: e })}
                                        >
                                            <p className="truncate font-bold text-foreground">{e.title}</p>
                                        </WeekCard>
                                    ))}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </Card>
    );
}