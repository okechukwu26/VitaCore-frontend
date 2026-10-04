import { useMemo } from "react";
import { Card } from "@/components/ui/card";
import {
    EMPTY_DAY,
    WEEKDAY_NAMES,
    getMonthDays,
    staffPrefix,
    type DayItems,
    type SelectedItem,
} from "./calendar-utils";

const EVENT_COLOR = "#9333EA";

function ItemChip({
    label,
    tag,
    color,
    onClick,
}: {
    label: string;
    tag?: string;
    color: string;
    onClick: () => void;
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            className="flex w-full items-center justify-between truncate rounded px-1.5 py-0.5 text-left text-[10px] font-semibold text-white shadow-2xs transition-all hover:opacity-90"
            style={{ backgroundColor: color }}
        >
            <span className="truncate">{label}</span>
            {tag && <span className="ml-1 shrink-0 text-[9px] opacity-80">{tag}</span>}
        </button>
    );
}

function DayCell({
    date,
    isCurrentMonth,
    isToday,
    items,
    mine,
    onSelect,
}: {
    date: Date;
    isCurrentMonth: boolean;
    isToday: boolean;
    items: DayItems;
    mine: boolean;
    onSelect: (s: SelectedItem) => void;
}) {
    const count = items.shifts.length + items.leaves.length + items.events.length;

    return (
        <div
            className={`flex min-h-[110px] flex-col justify-between p-2 transition-colors ${isCurrentMonth
                ? "bg-card hover:bg-muted/10"
                : "bg-muted/10 text-muted-foreground/50"
                } ${isToday ? "bg-primary/5 ring-1 ring-inset ring-primary/40" : ""}`}
        >
            <div className="flex items-center justify-between">
                <span
                    className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${isToday
                        ? "bg-primary font-extrabold text-primary-foreground"
                        : isCurrentMonth
                            ? "text-foreground"
                            : "text-muted-foreground/40"
                        }`}
                >
                    {date.getUTCDate()}
                </span>
                {count > 0 && (
                    <span className="text-[10px] font-bold text-muted-foreground">
                        {count} {count === 1 ? "item" : "items"}
                    </span>
                )}
            </div>

            <div className="mt-1 max-h-[80px] space-y-1 overflow-y-auto">
                {items.shifts.map((s) => (
                    <ItemChip
                        key={s.id}
                        label={`${staffPrefix(mine, s.staffName)}${s.title}`}
                        tag={s.shiftType[0]}
                        color={s.color || "#3B82F6"}
                        onClick={() => onSelect({ type: "SHIFT", item: s })}
                    />
                ))}
                {items.leaves.map((l) => (
                    <ItemChip
                        key={l.id}
                        label={`${staffPrefix(mine, l.staffName)}${l.title}`}
                        tag="LV"
                        color={l.color || "#F59E0B"}
                        onClick={() => onSelect({ type: "LEAVE", item: l })}
                    />
                ))}
                {items.events.map((e) => (
                    <ItemChip
                        key={e.id}
                        label={e.title}
                        color={EVENT_COLOR}
                        onClick={() => onSelect({ type: "EVENT", item: e })}
                    />
                ))}
            </div>
        </div>
    );
}

interface Props {
    year: number;
    month: number;
    itemsByDate: Map<string, DayItems>;
    mine: boolean;
    todayKey: string;
    onSelect: (s: SelectedItem) => void;
}

export function MonthView({ year, month, itemsByDate, mine, todayKey, onSelect }: Props) {
    const days = useMemo(() => getMonthDays(year, month), [year, month]);

    return (
        <Card className="overflow-hidden border-border/70 shadow-xs">
            <div className="overflow-x-auto">
                <div className="min-w-[700px]">
                    <div className="grid grid-cols-7 border-b bg-muted/40 py-2.5 text-center text-xs font-bold text-muted-foreground">
                        {WEEKDAY_NAMES.map((w) => (
                            <div key={w}>{w}</div>
                        ))}
                    </div>

                    <div className="grid grid-cols-7 divide-x divide-y divide-border/60 bg-card">
                        {days.map((d) => (
                            <DayCell
                                key={d.dateStr}
                                date={d.date}
                                isCurrentMonth={d.isCurrentMonth}
                                isToday={d.dateStr === todayKey}
                                items={itemsByDate.get(d.dateStr) ?? EMPTY_DAY}
                                mine={mine}
                                onSelect={onSelect}
                            />
                        ))}
                    </div>
                </div>
            </div>
        </Card>
    );
}