import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Loader2, Trash2, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import type { MembershipWithUser } from "./types";
import { getMembershipName, getMembershipEmail } from "./util";
// import { useRemoveMember } from "@/hooks/mutation/membership";

interface RemoveUserDialogProps {
  member: MembershipWithUser;
  trigger?: React.ReactNode;
  onSuccess?: () => void;
}

export function RemoveUserDialog({
  member,
  trigger,
  onSuccess,
}: RemoveUserDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [confirmText, setConfirmText] = useState("");
  const name = getMembershipName(member);

  //   const { mutate: removeMember, isPending } = useRemoveMember({
  //     onSuccess: () => {
  //       toast.success(`${name} has been removed`);
  //       setIsOpen(false);
  //       onSuccess?.();
  //     },
  //     onError: (error) => {
  //       toast.error(error.message ?? "Couldn't remove user");
  //     },
  //   });

  const isConfirmed =
    confirmText.trim().toLowerCase() === name.trim().toLowerCase();

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        setIsOpen(open);
        if (!open) setConfirmText("");
      }}
    >
      <DialogTrigger asChild>
        {trigger ?? (
          <Button variant="ghost" size="sm" className="gap-2 text-destructive">
            <Trash2 className="h-4 w-4" />
            Remove
          </Button>
        )}
      </DialogTrigger>

      <DialogContent className="max-w-sm overflow-hidden rounded-2xl p-0">
        <DialogHeader className="border-b bg-muted/20 px-6 py-5">
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <DialogTitle className="text-lg font-semibold">
                Remove user
              </DialogTitle>
              <DialogDescription className="mt-1 text-sm">
                This will permanently remove {name} (
                {getMembershipEmail(member)}) from the workspace. This can't be
                undone.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="px-6 py-6">
          <label className="mb-2 block text-sm font-medium text-slate-700">
            Type <span className="font-semibold">{name}</span> to confirm
          </label>
          <Input
            value={confirmText}
            onChange={(e) => setConfirmText(e.target.value)}
            placeholder={name}
            className="h-10 rounded-lg"
          />
        </div>

        <DialogFooter className="border-t bg-muted/20 px-6 py-4">
          <Button
            type="button"
            variant="outline"
            className="h-10 rounded-lg"
            onClick={() => setIsOpen(false)}
            // disabled={isPending}
          >
            Cancel
          </Button>
          <Button
            variant="destructive"
            className="h-10 gap-2 rounded-lg px-5"
            // onClick={() => removeMember(member.id)}
            // disabled={isPending || !isConfirmed}
          >
            {/* {isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
            )} */}
            "Remove user"
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
