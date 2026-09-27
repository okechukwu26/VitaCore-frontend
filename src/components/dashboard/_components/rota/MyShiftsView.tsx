// components/rota/MyShiftsView.tsx
"use client";

import { UserCheck } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { MyShiftRow } from "./MyShiftRow";
import type { StaffShift } from "@/lib/api/rota";

interface MyShiftsViewProps {
  myShifts: StaffShift[];
  onSelectShift: (shift: StaffShift) => void;
}

export function MyShiftsView({ myShifts, onSelectShift }: MyShiftsViewProps) {
  return (
    <Card className="border shadow-xs rounded-2xl">
      <CardHeader className="p-5 border-b flex flex-row items-center justify-between">
        <div>
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-primary" />
            <span>My Duty Schedule</span>
          </CardTitle>
          <CardDescription className="text-xs">
            Your assigned clinical duty roster. You can confirm your shifts or
            request a shift swap.
          </CardDescription>
        </div>
      </CardHeader>

      <CardContent className="p-5 space-y-3">
        {myShifts.length === 0 ? (
          <div className="p-12 text-center text-muted-foreground">
            You have no upcoming duty shifts scheduled.
          </div>
        ) : (
          myShifts.map((shift) => (
            <MyShiftRow
              key={shift.id}
              shift={shift}
              onSelectShift={onSelectShift}
            />
          ))
        )}
      </CardContent>
    </Card>
  );
}
