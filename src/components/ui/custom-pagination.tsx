"use client";

import { ChevronLeft, ChevronRight, MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface CustomPaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  /** How many page numbers to show on each side of the current page. Default 1. */
  siblingCount?: number;
  className?: string;
}

type PageToken = number | "ellipsis-start" | "ellipsis-end";

function buildPageTokens(
  page: number,
  totalPages: number,
  siblingCount: number,
): PageToken[] {
  // +5 accounts for: first page, last page, current page, and both ellipses
  const totalVisible = siblingCount * 2 + 5;

  if (totalPages <= totalVisible) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const leftSibling = Math.max(page - siblingCount, 1);
  const rightSibling = Math.min(page + siblingCount, totalPages);

  const showLeftEllipsis = leftSibling > 2;
  const showRightEllipsis = rightSibling < totalPages - 1;

  const tokens: PageToken[] = [1];

  if (showLeftEllipsis) tokens.push("ellipsis-start");

  for (
    let p = Math.max(leftSibling, 2);
    p <= Math.min(rightSibling, totalPages - 1);
    p++
  ) {
    tokens.push(p);
  }

  if (showRightEllipsis) tokens.push("ellipsis-end");

  if (totalPages > 1) tokens.push(totalPages);

  return tokens;
}

export function CustomPagination({
  page,
  totalPages,
  onPageChange,
  siblingCount = 1,
  className,
}: CustomPaginationProps) {
  if (totalPages <= 1) return null;

  const tokens = buildPageTokens(page, totalPages, siblingCount);

  const goTo = (target: number) => {
    if (target < 1 || target > totalPages || target === page) return;
    onPageChange(target);
  };

  return (
    <nav
      role="navigation"
      aria-label="Pagination"
      className={cn("flex items-center justify-center gap-1", className)}
    >
      <Button
        variant="outline"
        size="icon"
        className="h-8 w-8"
        disabled={page <= 1}
        onClick={() => goTo(page - 1)}
        aria-label="Previous page"
      >
        <ChevronLeft className="h-4 w-4" />
      </Button>

      {tokens.map((token, index) =>
        typeof token === "number" ? (
          <Button
            key={token}
            variant={token === page ? "default" : "outline"}
            size="icon"
            className="h-8 w-8 text-xs"
            onClick={() => goTo(token)}
            aria-current={token === page ? "page" : undefined}
          >
            {token}
          </Button>
        ) : (
          <span
            key={token + index}
            className="flex h-8 w-8 items-center justify-center text-muted-foreground"
          >
            <MoreHorizontal className="h-4 w-4" />
          </span>
        ),
      )}

      <Button
        variant="outline"
        size="icon"
        className="h-8 w-8"
        disabled={page >= totalPages}
        onClick={() => goTo(page + 1)}
        aria-label="Next page"
      >
        <ChevronRight className="h-4 w-4" />
      </Button>
    </nav>
  );
}
