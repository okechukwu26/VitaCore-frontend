"use client";

import { useRouter, useParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
// import { useGetMembershipById } from "@/hooks/query/membership"; // adjust to your actual hook name

export default function MemberDetailPage() {
  const router = useRouter();
  const { memberId } = useParams<{ memberId: string }>();

  //   const { data: member, isLoading } = useGetMembershipById(memberId);

  return (
    <div className="min-h-screen">
      <div className="rounded-3xl p-3 sm:p-5">
        <div className="rounded-2xl border border-black/5 bg-white p-4 shadow-sm sm:p-6">
          <Button
            type="button"
            variant="ghost"
            className="mb-4 gap-2"
            onClick={() => router.push("/dashboard")} // adjust to your actual users list route
          >
            <ArrowLeft className="h-4 w-4" />
            Back to users
          </Button>

          {/* {isLoading && <p className="text-sm text-muted-foreground">Loading...</p>}

          {!isLoading && !member && (
            <p className="text-sm text-muted-foreground">User not found.</p>
          )}

          {member && (
        
          )} */}
        </div>
      </div>
    </div>
  );
}
