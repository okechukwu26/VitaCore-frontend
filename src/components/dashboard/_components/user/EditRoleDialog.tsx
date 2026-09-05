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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2, ShieldCheck, PenLine } from "lucide-react";
import { toast } from "sonner";
import type { MembershipRole, Role } from "@/interface/role";
import type { MembershipWithUser } from "./types";
import { getMembershipName, getPrimaryRole } from "./util";
// import { useUpdateMemberRole } from "@/hooks/mutation/membership";

interface EditRoleDialogProps {
  member: MembershipWithUser;
  roles: MembershipRole[];
  trigger?: React.ReactNode;
  onSuccess?: () => void;
}

export function EditRoleDialog({
  member,
  roles,
  trigger,
  onSuccess,
}: EditRoleDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const currentRole = getPrimaryRole(member);
  const [selectedRoleId, setSelectedRoleId] = useState(currentRole?.id ?? "");

  //   const { mutate: updateRole, isPending } = useUpdateMemberRole({
  //     onSuccess: () => {
  //       toast.success("Role updated");
  //       setIsOpen(false);
  //       onSuccess?.();
  //     },
  //     onError: (error) => {
  //       toast.error(error.message ?? "Couldn't update role");
  //     },
  //   });

  const handleSubmit = () => {
    if (!selectedRoleId || selectedRoleId === currentRole?.id) {
      setIsOpen(false);
      return;
    }
    // updateRole({ membershipId: member.id, roleId: selectedRoleId });
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        setIsOpen(open);
        if (open) setSelectedRoleId(currentRole?.id ?? "");
      }}
    >
      <DialogTrigger asChild>
        {trigger ?? (
          <Button variant="ghost" size="sm" className="gap-2">
            <PenLine className="h-4 w-4" />
            Edit role
          </Button>
        )}
      </DialogTrigger>

      <DialogContent className="max-w-sm overflow-hidden rounded-2xl p-0">
        <DialogHeader className="border-b bg-muted/20 px-6 py-5">
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <DialogTitle className="text-lg font-semibold">
                Edit role
              </DialogTitle>
              <DialogDescription className="mt-1 text-sm">
                Change what {getMembershipName(member)} can access.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="px-6 py-6">
          <label className="mb-2 block text-sm font-medium text-slate-700">
            Role
          </label>
          <Select value={selectedRoleId} onValueChange={setSelectedRoleId}>
            <SelectTrigger className="h-10 rounded-lg">
              <SelectValue placeholder="Select role" />
            </SelectTrigger>
            <SelectContent>
              {roles.map((role) => (
                <SelectItem key={role.id} value={role.id}>
                  {role.role.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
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
            className="h-10 gap-2 rounded-lg px-5"
            onClick={handleSubmit}
            // disabled={isPending || !selectedRoleId}
          >
            {/* {isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
            )} */}
            "Save changes"
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
