import { CalendarOff, Loader2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { LeaveRequestRecord } from "@/lib/api/leave";
import { MyLeaveCard } from "./myLeaveCard";

interface Props {
    leaves: LeaveRequestRecord[];
    loading: boolean;
    onApply: () => void;
    onCancel: (leave: LeaveRequestRecord) => void;
}

export function MyLeaveList({ leaves, loading, onApply, onCancel }: Props) {
    if (loading) {
        return (
            <div
                role="status"
                className="flex items-center justify-center gap-2 rounded-lg border bg-card py-12 text-sm text-muted-foreground"
            >
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                Loading your leave requests…
            </div>
        );
    }

    if (leaves.length === 0) {
        return (
            <div className="flex flex-col items-center rounded-lg border bg-card px-6 py-12 text-center">
                <div className="flex size-10 items-center justify-center rounded-md bg-muted text-muted-foreground">
                    <CalendarOff className="size-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 text-base font-semibold">No leave requests</h3>
                <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                    Nothing matches the current filters. Apply for leave to create a new
                    request.
                </p>
                <Button onClick={onApply} className="mt-5 h-10">
                    <Plus className="size-4" aria-hidden="true" />
                    Apply for leave
                </Button>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {leaves.map((leave) => (
                <MyLeaveCard key={leave.id} leave={leave} onCancel={onCancel} />
            ))}
        </div>
    );
}