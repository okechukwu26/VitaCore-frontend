import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { CalendarViewMode } from "./calendar-utils";

const VIEW_OPTIONS: { value: CalendarViewMode; label: string }[] = [
    { value: "MONTH", label: "Month Grid" },
    { value: "WEEK", label: "Week View" },
    { value: "AGENDA", label: "Timeline Agenda" },
];

interface Props {
    label: string;
    viewMode: CalendarViewMode;
    onViewModeChange: (mode: CalendarViewMode) => void;
    onPrev: () => void;
    onNext: () => void;
    onToday: () => void;
}

export function CalendarToolbar({
    label,
    viewMode,
    onViewModeChange,
    onPrev,
    onNext,
    onToday,
}: Props) {
    return (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2">
                <Button
                    variant="outline"
                    size="icon"
                    onClick={onPrev}
                    aria-label="Previous"
                    className="h-8 w-8"
                >
                    <ChevronLeft className="h-4 w-4" />
                </Button>

                <h2 className="min-w-[160px] text-center text-base font-bold text-foreground">
                    {label}
                </h2>

                <Button
                    variant="outline"
                    size="icon"
                    onClick={onNext}
                    aria-label="Next"
                    className="h-8 w-8"
                >
                    <ChevronRight className="h-4 w-4" />
                </Button>

                <Button
                    variant="ghost"
                    size="sm"
                    onClick={onToday}
                    className="h-8 text-xs font-semibold text-primary"
                >
                    Today
                </Button>
            </div>

            <div className="flex items-center gap-1 self-start rounded-lg bg-muted/60 p-1 sm:self-auto">
                {VIEW_OPTIONS.map((o) => (
                    <button
                        key={o.value}
                        type="button"
                        aria-pressed={viewMode === o.value}
                        onClick={() => onViewModeChange(o.value)}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${viewMode === o.value
                            ? "bg-background text-foreground shadow-xs"
                            : "text-muted-foreground hover:text-foreground"
                            }`}
                    >
                        {o.label}
                    </button>
                ))}
            </div>
        </div>
    );
}