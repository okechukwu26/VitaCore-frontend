import { memo } from "react";

interface EmptyChartStateProps {
  label: string;
}

function EmptyChartStateImpl({ label }: EmptyChartStateProps) {
  return (
    <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
      {label}
    </div>
  );
}

export const EmptyChartState = memo(EmptyChartStateImpl);
