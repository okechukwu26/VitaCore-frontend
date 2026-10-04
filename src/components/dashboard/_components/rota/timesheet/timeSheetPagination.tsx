import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Props {
    page: number;
    pageSize: number;
    total: number;
    loading: boolean;
    onPageChange: (page: number) => void;
}

export function TimesheetPagination({
    page,
    pageSize,
    total,
    loading,
    onPageChange,
}: Props) {
    const pageCount = Math.max(1, Math.ceil(total / pageSize));
    const strong = "font-semibold text-foreground";

    return (
        <div className="flex flex-col items-center justify-between gap-3 border-t border-border/60 pt-4 text-xs text-muted-foreground sm:flex-row">
            <span>
                Showing <span className={strong}>{(page - 1) * pageSize + 1}</span> to{" "}
                <span className={strong}>{Math.min(page * pageSize, total)}</span> of{" "}
                <span className={strong}>{total}</span> timesheets
            </span>

            <div className="flex items-center gap-2">
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onPageChange(Math.max(1, page - 1))}
                    disabled={page === 1 || loading}
                    className="h-8 gap-1 px-2.5 text-xs"
                >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    Previous
                </Button>

                <div className="px-2 font-medium">
                    Page {page} of {pageCount}
                </div>

                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onPageChange(Math.min(pageCount, page + 1))}
                    disabled={page >= pageCount || loading}
                    className="h-8 gap-1 px-2.5 text-xs"
                >
                    Next
                    <ChevronRight className="h-3.5 w-3.5" />
                </Button>
            </div>
        </div>
    );
}