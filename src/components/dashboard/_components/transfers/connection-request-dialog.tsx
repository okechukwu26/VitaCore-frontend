"use client";

import { useState } from "react";
import { Building2, CheckCircle2, Globe, Mail, Phone, Plus, Search } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAvailableTenantsDirectoryQuery } from "@/hooks/query/transfers";
import { useSendTenantConnectionMutation } from "@/hooks/mutation/transfers";
import { useAuthStore } from "@/stores/auth-store";
import type { AvailableTenantDirectoryItem } from "@/lib/api/transfers";

interface ConnectionRequestDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ConnectionRequestDialog({
  open,
  onOpenChange,
}: ConnectionRequestDialogProps) {
  const [search, setSearch] = useState("");
  const [selectedTenant, setSelectedTenant] =
    useState<AvailableTenantDirectoryItem | null>(null);
  const [notes, setNotes] = useState("");

  const currentTenantId = useAuthStore((state) => state.tenant?.id);
  const { data: directory = [], isLoading } = useAvailableTenantsDirectoryQuery(
    search
  );
  const sendRequestMutation = useSendTenantConnectionMutation();

  const filteredDirectory = directory.filter((t) => t.id !== currentTenantId);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedTenant) {
      toast.error("Please select a facility from the directory");
      return;
    }

    sendRequestMutation.mutate(
      {
        receiverTenantId: selectedTenant.id,
        receiverTenantSlug: selectedTenant.slug,
        notes: notes || undefined,
      },
      {
        onSuccess: () => {
          onOpenChange(false);
          setSelectedTenant(null);
          setNotes("");
          setSearch("");
        },
      }
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-lg font-bold">
              <Building2 className="size-5 text-teal-600" />
              Connect Partner Health Facility
            </DialogTitle>
            <DialogDescription className="text-xs">
              Establish a secure inter-tenant bilateral transfer connection with another hospital on the VitalCore network.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {/* Search directory */}
            <div className="space-y-1.5">
              <Label className="text-xs font-bold">Search Hospital Directory</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                <Input
                  placeholder="Search by facility name, slug, or city..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9 rounded-xl h-9 text-xs"
                />
              </div>
            </div>

            {/* Directory Results List */}
            <div className="border border-border/70 rounded-xl max-h-56 overflow-y-auto divide-y divide-border/60">
              {isLoading ? (
                <div className="p-6 text-center text-xs text-muted-foreground">
                  Searching directory...
                </div>
              ) : filteredDirectory.length === 0 ? (
                <div className="p-6 text-center text-xs text-muted-foreground">
                  No health facilities found matching your search.
                </div>
              ) : (
                filteredDirectory.map((tenant) => {
                  const isSelected = selectedTenant?.id === tenant.id;
                  return (
                    <div
                      key={tenant.id}
                      onClick={() => setSelectedTenant(tenant)}
                      className={`p-3 flex items-center justify-between cursor-pointer text-xs transition-colors ${
                        isSelected
                          ? "bg-teal-500/10 border-l-4 border-teal-500"
                          : "hover:bg-muted/30"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="size-9 rounded-xl bg-teal-500/20 text-teal-700 dark:text-teal-300 flex items-center justify-center font-bold">
                          <Building2 className="size-4" />
                        </div>
                        <div>
                          <p className="font-semibold text-foreground">
                            {tenant.name}
                          </p>
                          <p className="text-[11px] text-muted-foreground font-mono">
                            @{tenant.slug}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {tenant.email && (
                          <span className="text-[11px] text-muted-foreground hidden sm:inline">
                            {tenant.email}
                          </span>
                        )}
                        {isSelected && (
                          <CheckCircle2 className="size-4 text-teal-600 shrink-0" />
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {selectedTenant && (
              <div className="p-3 rounded-xl bg-teal-500/10 border border-teal-500/30 text-xs text-teal-900 dark:text-teal-200">
                <span className="font-semibold">Selected Facility: </span>
                <span>{selectedTenant.name} (@{selectedTenant.slug})</span>
              </div>
            )}

            {/* Partnership Notes */}
            <div className="space-y-1.5">
              <Label className="text-xs">Partnership Proposal / Transfer Note</Label>
              <Textarea
                placeholder="Describe inter-facility transfer arrangements, specialized clinical capabilities, or contact officer..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                className="rounded-xl text-xs"
              />
            </div>
          </div>

          <DialogFooter className="pt-3 border-t border-border/60">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onOpenChange(false)}
              className="rounded-xl"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={!selectedTenant || sendRequestMutation.isPending}
              className="rounded-xl bg-gradient-to-r from-teal-600 to-sky-600 text-white font-semibold"
            >
              {sendRequestMutation.isPending ? "Sending Request..." : "Send Connection Request"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
