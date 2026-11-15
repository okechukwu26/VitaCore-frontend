import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useRequestLeaveMutation } from "@/hooks/mutation/leave";
import type { CreateLeaveRequestPayload, LeaveType } from "@/lib/api/leave";
import { LEAVE_TYPE_LABELS, addDaysKey, localDateKey } from "./leave-utils";

// Mount only while open: the form (and its default dates) is fresh every time
export function RequestLeaveDialog({ onClose }: { onClose: () => void }) {
    const request = useRequestLeaveMutation();
    const [form, setForm] = useState<CreateLeaveRequestPayload>(() => {
        const today = localDateKey();
        return {
            leaveType: "ANNUAL",
            startDate: today,
            endDate: addDaysKey(today, 1),
            reason: "",
        };
    });

    const rangeInvalid = form.endDate < form.startDate;
    const canSubmit = !!form.startDate && !!form.endDate && !rangeInvalid;

    const handleStartChange = (startDate: string) =>
        setForm((p) => ({
            ...p,
            startDate,
            // keep the range valid when the start moves past the end
            endDate: p.endDate < startDate ? startDate : p.endDate,
        }));

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!canSubmit) return;
        request.mutate(
            { ...form, reason: form.reason?.trim() || undefined },
            { onSuccess: onClose },
        );
    };

    return (
        <Dialog
            open
            onOpenChange={(open) => !open && !request.isPending && onClose()}
        >
            <DialogContent className="max-w-lg">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-lg font-bold">
                        <Plus className="h-5 w-5 text-primary" />
                        <span>Submit Leave Application</span>
                    </DialogTitle>
                    <DialogDescription className="text-xs">
                        Request formal leave clearance. Once submitted, your supervisor will
                        review or adjust the requested dates.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4 pt-2">
                    <div className="space-y-1.5">
                        <Label className="text-xs font-semibold">
                            Leave Category <span className="text-destructive">*</span>
                        </Label>
                        <Select
                            value={form.leaveType}
                            onValueChange={(v) =>
                                setForm((p) => ({ ...p, leaveType: v as LeaveType }))
                            }
                        >
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {Object.entries(LEAVE_TYPE_LABELS).map(([key, { label }]) => (
                                    <SelectItem key={key} value={key}>
                                        {label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="space-y-1.5">
                            <Label className="text-xs font-semibold">
                                Start Date <span className="text-destructive">*</span>
                            </Label>
                            <Input
                                type="date"
                                value={form.startDate}
                                onChange={(e) => handleStartChange(e.target.value)}
                                required
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label className="text-xs font-semibold">
                                End Date <span className="text-destructive">*</span>
                            </Label>
                            <Input
                                type="date"
                                value={form.endDate}
                                min={form.startDate}
                                onChange={(e) => setForm((p) => ({ ...p, endDate: e.target.value }))}
                                required
                            />
                        </div>
                    </div>
                    {rangeInvalid && (
                        <p className="text-xs text-destructive">
                            End date can't be before the start date.
                        </p>
                    )}

                    <div className="space-y-1.5">
                        <Label className="text-xs font-semibold">Reason & Handover Notes</Label>
                        <Textarea
                            placeholder="Provide context, coverage details, or reasons for this leave request…"
                            value={form.reason ?? ""}
                            onChange={(e) => setForm((p) => ({ ...p, reason: e.target.value }))}
                            maxLength={1000}
                            className="min-h-[80px]"
                        />
                    </div>

                    <DialogFooter className="pt-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onClose}
                            disabled={request.isPending}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            disabled={!canSubmit || request.isPending}
                            className="font-semibold"
                        >
                            {request.isPending ? "Submitting…" : "Submit Application"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}