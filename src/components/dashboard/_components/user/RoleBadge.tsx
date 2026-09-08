import { Badge } from "@/components/ui/badge";
import { Shield } from "lucide-react";

export function RoleBadge({ name }: { name: string }) {
  return (
    <Badge
      variant="outline"
      className="gap-1 whitespace-nowrap rounded-full border-slate-200 bg-slate-100 px-2.5 py-1 font-medium text-slate-700"
    >
      <Shield className="h-3 w-3" />
      {name}
    </Badge>
  );
}
