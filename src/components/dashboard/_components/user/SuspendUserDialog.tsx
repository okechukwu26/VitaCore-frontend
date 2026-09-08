import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Loader2, UserX, UserCheck } from "lucide-react";
import { toast } from "sonner";
import type { MembershipWithUser } from "./types";
import { getMembershipName } from "./util";
import {
  useReactivateMember,
  useSuspendMember,
} from "@/hooks/mutation/memberRole";
import { AxiosError } from "axios";
// import { useSuspendMember, useReactivateMember } from "@/hooks/mutation/membership";

interface SuspendUserDialogProps {
  member: MembershipWithUser;
  trigger?: React.ReactNode;
  onSuccess?: () => void;
}

export function SuspendUserDialog({
  member,
  trigger,
  onSuccess,
}: SuspendUserDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const isSuspended = member.status === "SUSPENDED";
  const { mutate: suspend, isPending } = useSuspendMember({
    onSuccess: () => {
      toast.success(`${getMembershipName(member)} has been suspended`);
      setIsOpen(false);
      onSuccess?.();
    },
  });
  const { mutate: reactivate, isPending: activateLoading } =
    useReactivateMember({
      onSuccess: () => {
        toast.success(`${getMembershipName(member)} has been reactivated`);
        setIsOpen(false);
        onSuccess?.();
      },
    });

  //   const { mutate: suspend, isPending: isSuspending } = useSuspendMember({

  //   });

  //   const { mutate: reactivate, isPending: isReactivating } = useReactivateMember({
  //     onSuccess: () => {
  //       toast.success(`${getMembershipName(member)} has been reactivated`);
  //       setIsOpen(false);
  //       onSuccess?.();
  //     },
  //     onError: (error) => {
  //       toast.error(error.message ?? "Couldn't reactivate user");
  //     },
  //   });

  //   const isPending = isSuspending || isReactivating;

  const handleConfirm = () => {
    if (isSuspended) {
      reactivate(member.id);
    } else {
      suspend(member.id);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {trigger ?? (
          <Button variant="ghost" size="sm" className="gap-2">
            {isSuspended ? (
              <UserCheck className="h-4 w-4" />
            ) : (
              <UserX className="h-4 w-4" />
            )}
            {isSuspended ? "Reactivate" : "Suspend"}
          </Button>
        )}
      </DialogTrigger>

      <DialogContent className="max-w-sm overflow-hidden rounded-2xl p-0">
        <DialogHeader className="border-b bg-muted/20 px-6 py-5">
          <div className="flex items-start gap-4">
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                isSuspended
                  ? "bg-emerald-500/10 text-emerald-600"
                  : "bg-amber-500/10 text-amber-600"
              }`}
            >
              {isSuspended ? (
                <UserCheck className="h-5 w-5" />
              ) : (
                <UserX className="h-5 w-5" />
              )}
            </div>
            <div>
              <DialogTitle className="text-lg font-semibold">
                {isSuspended ? "Reactivate user" : "Suspend user"}
              </DialogTitle>
              <DialogDescription className="mt-1 text-sm">
                {isSuspended
                  ? `${getMembershipName(member)} will regain access to the workspace.`
                  : `${getMembershipName(member)} will immediately lose access to the workspace. You can reactivate them later.`}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <DialogFooter className="border-t bg-muted/20 px-6 py-4">
          <Button
            type="button"
            variant="outline"
            className="h-10 rounded-lg"
            onClick={() => setIsOpen(false)}
            disabled={isPending || activateLoading}
          >
            Cancel
          </Button>
          <Button
            className="h-10 gap-2 rounded-lg px-5"
            variant={isSuspended ? "default" : "destructive"}
            onClick={handleConfirm}
            disabled={isPending || activateLoading}
          >
            {isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : isSuspended ? (
              "Reactivate"
            ) : (
              "Suspend"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
