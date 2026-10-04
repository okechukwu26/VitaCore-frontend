import {
    AlertCircle,
    CheckCircle2,
    Clock3,
    FileSpreadsheet,
    type LucideIcon,
} from "lucide-react";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";

export interface KpiCounts {
    total: number;
    submitted: number;
    approved: number;
    attention: number;
}

const CARDS: {
    key: keyof KpiCounts;
    title: string;
    hint: string;
    icon: LucideIcon;
    iconClass: string;
    valueClass: string;
}[] = [
        {
            key: "total",
            title: "Total Filtered",
            hint: "Timesheets in list",
            icon: FileSpreadsheet,
            iconClass: "text-muted-foreground",
            valueClass: "text-foreground",
        },
        {
            key: "submitted",
            title: "Awaiting Review",
            hint: "Pending supervisor",
            icon: Clock3,
            iconClass: "text-amber-600",
            valueClass: "text-amber-600 dark:text-amber-400",
        },
        {
            key: "approved",
            title: "Approved",
            hint: "Cleared for payroll",
            icon: CheckCircle2,
            iconClass: "text-emerald-600",
            valueClass: "text-emerald-600 dark:text-emerald-400",
        },
        {
            key: "attention",
            title: "Open / Rejected",
            hint: "Needs attention",
            icon: AlertCircle,
            iconClass: "text-rose-600",
            valueClass: "text-rose-600 dark:text-rose-400",
        },
    ];

export function SupervisorKpiCards({ counts }: { counts: KpiCounts }) {
    return (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {CARDS.map(({ key, title, hint, icon: Icon, iconClass, valueClass }) => (
                <Card key={key} className="border-border/60 shadow-xs">
                    <CardHeader className="p-4 pb-2">
                        <CardDescription className="flex items-center justify-between text-xs font-medium">
                            <span>{title}</span>
                            <Icon className={`h-4 w-4 ${iconClass}`} />
                        </CardDescription>
                        <CardTitle className={`text-2xl font-bold ${valueClass}`}>
                            {counts[key]}
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-4 pt-0">
                        <p className="text-xs text-muted-foreground">{hint}</p>
                    </CardContent>
                </Card>
            ))}
        </div>
    );
}