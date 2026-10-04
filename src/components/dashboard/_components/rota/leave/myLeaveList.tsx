import { CalendarOff, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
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
            <div className="py-12 text-center text-sm text-muted-foreground">
                Loading your leave requests…
            </div>
        );
    }

    if (leaves.length === 0) {
        return (
            <Card className="border-dashed p-12 text-center shadow-xs">
                <CalendarOff className="mx-auto h-10 w-10 text-muted-foreground/60" />
                <h3 className="mt-3 font-semibold text-foreground">No leave requests found</h3>
                <p className="mx-auto mt-1 max-w-sm text-xs text-muted-foreground">
                    You have not submitted any leave requests matching the current filters.
                </p>
                <Button onClick={onApply} className="mt-4 gap-2 font-medium" size="sm">
                    <Plus className="h-4 w-4" />
                    Apply for Leave
                </Button>
            </Card>
        );
    }

    return (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {leaves.map((leave) => (
                <MyLeaveCard key={leave.id} leave={leave} onCancel={onCancel} />
            ))}
        </div>
    );
}