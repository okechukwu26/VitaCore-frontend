"use client";

import { useState } from "react";
import { Microscope, Radio } from "lucide-react";
import { LaboratoryView } from "./laboratory-view";
import { RadiologyView } from "./radiology-view";

export function DiagnosticDashboardView({
  defaultTab = "laboratory",
}: {
  defaultTab?: "laboratory" | "radiology";
}) {
  const [activeTab, setActiveTab] = useState<"laboratory" | "radiology">(defaultTab);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 p-1 bg-muted/60 rounded-lg w-fit">
        <button
          type="button"
          onClick={() => setActiveTab("laboratory")}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
            activeTab === "laboratory"
              ? "bg-background text-foreground shadow-xs"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <Microscope className="size-3.5 text-warning" />
          Laboratory Suite
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("radiology")}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
            activeTab === "radiology"
              ? "bg-background text-foreground shadow-xs"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <Radio className="size-3.5 text-info" />
          Radiology & Imaging Suite
        </button>
      </div>

      {activeTab === "laboratory" ? <LaboratoryView /> : <RadiologyView />}
    </div>
  );
}
