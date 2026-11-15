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
  Eye,
} from "lucide-react";
import { InviteWithEmail, MembershipWithUser } from "./types";
import { EditRoleDialog } from "./EditRoleDialog";
import { SuspendUserDialog } from "./SuspendUserDialog";
import { RemoveUserDialog } from "./RemoveUserDialog";
import { Role } from "@/interface/role";
import { useState } from "react";
import { useRouter } from "next/navigation";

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
          <DropdownMenuSeparator />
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
            className="gap-2 text-destructive focus:text-destructive"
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
  roles,
  refetch,
}: {
  status: string;
  onEditRole?: () => void;
  onSuspend?: () => void;
  onReactivate?: () => void;
  onRemove?: () => void;
  member: MembershipWithUser;
  roles: Role[];
  refetch: () => void;
}) {
  const router = useRouter();
  const isActive = status?.toLowerCase() === "active";
  const [menuOpen, setMenuOpen] = useState(false);

  const handleActionSuccess = () => {
    refetch();
    setMenuOpen(false);
  };

  return (
    <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon">
          <MoreVertical className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem
          className="gap-2"
          onClick={() => router.push(`/dashboard/${member.id}`)} // adjust to your actual route
        >
          <Eye className="h-4 w-4" />
          View more
        </DropdownMenuItem>
        <EditRoleDialog
          member={member}
          roles={roles}
          onSuccess={handleActionSuccess}
          trigger={
            <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
              Edit role
            </DropdownMenuItem>
          }
        />
        <SuspendUserDialog
          member={member}
          onSuccess={handleActionSuccess}
          trigger={
            <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
              {member.status === "SUSPENDED" ? "Reactivate" : "Suspend"}
            </DropdownMenuItem>
          }
        />
        <RemoveUserDialog
          member={member}
          onSuccess={handleActionSuccess}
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
