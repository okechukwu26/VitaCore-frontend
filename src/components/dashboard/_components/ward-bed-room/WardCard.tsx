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
      className="border-border bg-card cursor-pointer transition-all hover:border-primary"
    >
      <CardContent className="p-4 space-y-2">
        <div className="flex items-start justify-between">
          <div className="flex size-8 items-center justify-center rounded-lg bg-accent text-primary">
            <Building2 className="size-4" />
          </div>
          <ChevronRight className="size-4 text-muted-foreground" />
        </div>
        <div>
          <p className="font-semibold text-sm text-foreground">{ward.name}</p>
          <p className="text-xs text-muted-foreground font-mono">
            {ward.code}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge
            variant="outline"
            className="text-xs px-1.5 font-bold uppercase"
          >
            {ward.wardType ?? "General"}
          </Badge>
          <span className="text-xs text-muted-foreground">
            Capacity {ward.capacity}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
