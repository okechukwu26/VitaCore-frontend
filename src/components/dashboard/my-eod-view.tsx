"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, FileText, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { RotaApi } from "@/lib/api/rota";

const PAGE_SIZE = 10;

export function MyEodView({ mine = false }: { mine?: boolean }) {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const { data, isLoading } = useQuery({
    queryKey: ["rota", mine ? "my-eod-reports" : "eod-reports", search, page],
    queryFn: () =>
      mine
        ? RotaApi.getMyEodReports({ search, page, pageSize: PAGE_SIZE })
        : RotaApi.getEodReportsPage({ search, page, pageSize: PAGE_SIZE }),
  });
  const reports = data?.items || [];
  const pageCount = Math.max(1, Math.ceil((data?.total || 0) / PAGE_SIZE));

  return (
    <div className="space-y-5">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
          <FileText className="h-6 w-6 text-primary" />
          {mine ? "My EOD reports" : "EOD reports"}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {mine
            ? "Your submitted end-of-duty handovers."
            : "Search submitted handovers across staff, duty notes, departments, and locations."}
        </p>
      </div>
      <Card>
        <CardHeader className="pb-3">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              className="pl-9"
              placeholder={
                mine
                  ? "Search your summary, duty, or notes…"
                  : "Search staff name, summary, duty, location, or notes…"
              }
            />
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {isLoading ? (
            <p className="py-10 text-center text-sm text-muted-foreground">
              Loading EOD reports…
            </p>
          ) : reports.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted-foreground">
              No EOD reports match your search.
            </p>
          ) : (
            reports.map((report) => (
              <article
                key={report.id}
                className="rounded-xl border border-border/70 p-4"
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <h2 className="font-semibold">
                      {!mine && `${report.authorName || "Staff member"} · `}
                      {report.shiftType || "Duty handover"}
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {report.departmentName ||
                        report.locationName ||
                        "Facility duty"}{" "}
                      ·{" "}
                      {report.createdAt
                        ? new Date(report.createdAt).toLocaleString()
                        : "Submitted"}
                    </p>
                  </div>
                  <span className="text-xs font-medium text-emerald-700">
                    Submitted
                  </span>
                </div>
                <p className="mt-3 text-sm leading-6">{report.summary}</p>
                {report.pendingTasks && (
                  <p className="mt-2 text-sm text-muted-foreground">
                    <span className="font-medium text-foreground">
                      Pending:
                    </span>{" "}
                    {report.pendingTasks}
                  </p>
                )}
              </article>
            ))
          )}
          <div className="flex items-center justify-between border-t pt-3 text-sm text-muted-foreground">
            <span>
              {data?.total || 0} report{(data?.total || 0) === 1 ? "" : "s"}
            </span>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((value) => value - 1)}
                disabled={page === 1}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span>
                Page {page} of {pageCount}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((value) => value + 1)}
                disabled={page >= pageCount}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
