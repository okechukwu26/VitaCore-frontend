import { Building2, ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { Ward } from "@/lib/api/wards-beds";

interface WardCardProps {
  ward: Ward;
  onClick?: () => void;
}

export function WardCard({ ward, onClick }: WardCardProps) {
  return (
    <Card
      onClick={onClick}
      className="glass-card border-border/60 bg-card/60 cursor-pointer transition-all hover:shadow-md hover:border-primary/40"
    >
      <CardContent className="p-4 space-y-2">
        <div className="flex items-start justify-between">
          <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Building2 className="size-4" />
          </div>
          <ChevronRight className="size-4 text-muted-foreground" />
        </div>
        <div>
          <p className="font-semibold text-sm text-foreground">{ward.name}</p>
          <p className="text-[11px] text-muted-foreground font-mono">
            {ward.code}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge
            variant="outline"
            className="text-[9px] px-1.5 font-bold uppercase"
          >
            {ward.wardType ?? "General"}
          </Badge>
          <span className="text-[10px] text-muted-foreground">
            Capacity {ward.capacity}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
