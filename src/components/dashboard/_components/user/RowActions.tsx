import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { IVerifyInviteResponse } from "@/interface/invite";
import { Loading } from "@hugeicons/core-free-icons";
import {
  MoreHorizontal,
  RotateCw,
  Link2,
  XCircle,
  UserX,
  UserCog,
  CheckCircle2,
  SplinePointer,
  Loader,
  Loader2,
  MoreVertical,
} from "lucide-react";
import { InviteWithEmail, MembershipWithUser } from "./types";
import { EditRoleDialog } from "./EditRoleDialog";
import { SuspendUserDialog } from "./SuspendUserDialog";
import { RemoveUserDialog } from "./RemoveUserDialog";

export function InviteActions({
  onResend,
  resendLoading,
  onCancel,
  cancelLoading,
  invite,
}: {
  onResend?: () => void;
  resendLoading: boolean;
  cancelLoading: boolean;
  invite: InviteWithEmail;
  onCancel?: () => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          className="shrink-0 rounded-lg border-slate-200"
        >
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      {invite.status !== "ACCEPTED" && (
        <DropdownMenuContent align="end" className="w-44">
          <DropdownMenuItem className="gap-2" onClick={onResend}>
            <RotateCw className="h-4 w-4" />
            {resendLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              "  Resend invite"
            )}
          </DropdownMenuItem>

          <DropdownMenuSeparator />
          <DropdownMenuItem
            className="gap-2 text-red-600 focus:text-red-600"
            onClick={onCancel}
          >
            <XCircle className="h-4 w-4" />
            {cancelLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              "Cancel invite"
            )}
          </DropdownMenuItem>
        </DropdownMenuContent>
      )}
    </DropdownMenu>
  );
}

export function UserActions({
  status,
  onEditRole,
  onSuspend,
  onReactivate,
  onRemove,
  member,
}: {
  status: string;
  onEditRole?: () => void;
  onSuspend?: () => void;
  onReactivate?: () => void;
  onRemove?: () => void;
  member: MembershipWithUser;
}) {
  const isActive = status?.toLowerCase() === "active";
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon">
          <MoreVertical className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <EditRoleDialog
          member={member}
          roles={member.roles}
          trigger={
            <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
              Edit role
            </DropdownMenuItem>
          }
        />
        <SuspendUserDialog
          member={member}
          trigger={
            <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
              {member.status === "SUSPENDED" ? "Reactivate" : "Suspend"}
            </DropdownMenuItem>
          }
        />
        <RemoveUserDialog
          member={member}
          trigger={
            <DropdownMenuItem
              onSelect={(e) => e.preventDefault()}
              className="text-destructive"
            >
              Remove
            </DropdownMenuItem>
          }
        />
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
