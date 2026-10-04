import { CalendarDays, CalendarOff } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Props {
    mine: boolean;
    onApplyLeave: () => void;
}

export function CalendarHeader({ mine, onApplyLeave }: Props) {
    return (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
                <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-foreground">
                    <CalendarDays className="h-6 w-6 text-primary" />
                    <span>{mine ? "My Staff Member Calendar" : "Facility Master Calendar"}</span>
                </h1>
                <p className="mt-1 text-sm text-muted-foreground">
                    {mine
                        ? "Centralized view of your rostered clinical shifts, leave approvals, and schedule events."
                        : "Overview of all active shifts, leaves, and departmental duties across facility locations."}
                </p>
            </div>

            {mine && (
                <Button onClick={onApplyLeave} className="gap-2 font-semibold shadow-xs">
                    <CalendarOff className="h-4 w-4" />
                    <span>Apply for Leave</span>
                </Button>
            )}
        </div>
    );
}