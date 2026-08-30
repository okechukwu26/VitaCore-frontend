"use client";

import { useState } from "react";
import { Building2, MapPin } from "lucide-react";
import { LocationsSection } from "./_components/location/locationSection";
import { DepartmentsSection } from "./_components/department/departmentSection";

type Tab = "locations" | "departments";

export function LocationsDepartmentsView() {
  const [tab, setTab] = useState<Tab>("locations");

  return (
    <div className="space-y-6 pb-10">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl text-foreground">
          Locations & Departments
        </h1>
        <p className="text-xs sm:text-sm text-muted-foreground">
          Manage facility locations and the departments operating within them.
        </p>
      </div>

      <div className="inline-flex rounded-xl border border-border/60 bg-muted/40 p-1">
        <button
          type="button"
          onClick={() => setTab("locations")}
          className={`flex items-center rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
            tab === "locations"
              ? "bg-background text-foreground shadow-xs"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <MapPin className="size-3.5 mr-1.5" />
          Locations
        </button>
        <button
          type="button"
          onClick={() => setTab("departments")}
          className={`flex items-center rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
            tab === "departments"
              ? "bg-background text-foreground shadow-xs"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <Building2 className="size-3.5 mr-1.5" />
          Departments
        </button>
      </div>

      {tab === "locations" ? <LocationsSection /> : <DepartmentsSection />}
    </div>
  );
}
