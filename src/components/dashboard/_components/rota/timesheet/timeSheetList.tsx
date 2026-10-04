import { FileSpreadsheet } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import type { TimesheetRecord } from "@/lib/api/timesheet";
import { TimesheetCard } from "./timeSheetCard";
import { TimesheetPagination } from "./timeSheetPagination";
import { PAGE_SIZE_OPTIONS } from "./timesheet-utils";

interface Props {
    mine: boolean;
    timesheets: TimesheetRecord[];
    total: number;
    isLoading: boolean;
    page: number;
    pageSize: number;
    onPageChange: (page: number) => void;
    onPageSizeChange: (size: number) => void;
    submitting: boolean;
    onSubmit: (id: string) => void;
    onReview: (timesheet: TimesheetRecord) => void;
    onDetails: (timesheet: TimesheetRecord) => void;
}

export function TimesheetList({
    mine,
    timesheets,
    total,
    isLoading,
    page,
    pageSize,
    onPageChange,
    onPageSizeChange,
    submitting,
    onSubmit,
    onReview,
    onDetails,
}: Props) {
    return (
        <Card className="border-border/60 shadow-xs">
            <CardHeader className="flex flex-row items-center justify-between p-4 pb-3">
                <CardTitle className="text-base font-bold text-foreground">
                    {mine ? "Historical Pay Period Records" : "Staff Timesheet Records"}
                </CardTitle>
                <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">Rows per page:</span>
                    <Select
                        value={String(pageSize)}
                        onValueChange={(v) => onPageSizeChange(Number(v))}
                    >
                        <SelectTrigger className="h-8 w-20 text-xs">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {PAGE_SIZE_OPTIONS.map((opt) => (
                                <SelectItem key={opt} value={String(opt)}>
                                    {opt}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </CardHeader>

            <CardContent className="space-y-3 p-4 pt-0">
                {isLoading ? (
                    <div className="animate-pulse py-16 text-center text-sm text-muted-foreground">
                        Loading timesheets…
                    </div>
                ) : timesheets.length === 0 ? (
                    <div className="rounded-xl border border-dashed p-8 py-16 text-center text-sm text-muted-foreground">
                        <FileSpreadsheet className="mx-auto h-8 w-8 text-muted-foreground/60" />
                        <p className="mt-3 font-semibold text-foreground">No timesheets found</p>
                        <p className="mt-1 text-xs">
                            Try adjusting your search query, location, or status filters.
                        </p>
                    </div>
                ) : (
                    timesheets.map((ts) => (
                        <TimesheetCard
                            key={ts.id}
                            timesheet={ts}
                            mine={mine}
                            submitting={submitting}
                            onSubmit={onSubmit}
                            onReview={onReview}
                            onDetails={onDetails}
                        />
                    ))
                )}

                {total > 0 && (
                    <TimesheetPagination
                        page={page}
                        pageSize={pageSize}
                        total={total}
                        loading={isLoading}
                        onPageChange={onPageChange}
                    />
                )}
            </CardContent>
        </Card>
    );
}