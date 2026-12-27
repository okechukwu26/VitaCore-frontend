import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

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

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

import {
  UserPlus,
  User,
  Mail,
  ShieldCheck,
  BriefcaseBusiness,
  MapPin,
  Building2,
  Users,
  ChevronDown,
} from "lucide-react";

import { Role } from "@/interface/role";
import { MembershipType, sendInviteSchema } from "./invite.schema";
import { useGetAllLocations, useGetLocations } from "@/hooks/query/location";
import {
  useGetDepartment,
  useGetDepartmentByLocationId,
} from "@/hooks/query/department";
import { useCreateInvite } from "@/hooks/mutation/invite";

interface Location {
  id: string;
  name: string;
}

interface Department {
  id: string;
  name: string;
  locationId: string;
}

export interface SendInviteInput {
  email: string;
  roleId: string;
  locationId?: string;
  departmentId?: string;
  firstName: string;
  lastName: string;
  type: MembershipType;
}

const membershipTypeOptions = Object.values(MembershipType);

export function InviteUserDialog({
  roles,

  disabled,
  onInvite,
  refetch,
}: {
  roles: Role[];
  refetch: () => void;
  disabled: boolean;
  onInvite: (values: SendInviteInput) => void;
}) {
  const form = useForm<SendInviteInput>({
    resolver: zodResolver(sendInviteSchema),
    defaultValues: {
      email: "",
      firstName: "",
      lastName: "",
      roleId: "",
      type: undefined,
      locationId: undefined,
      departmentId: undefined,
    },
  });

  const { mutate: createInvite, isPending } = useCreateInvite({
    onSuccess() {
      setIsOpen(false);
      form.reset();
      refetch();
    },
  });
  const { data: locations, isLoading } = useGetLocations();

  const [isOpen, setIsOpen] = useState(false);

  const selectedLocationId = form.watch("locationId");
  const { data: department } = useGetDepartmentByLocationId(
    selectedLocationId!,
  );

  const handleSubmit = form.handleSubmit((values) => {
    if (isPending) return;
    createInvite(values);
  });

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open && isPending) return;
        setIsOpen(open);
      }}
    >
      {/* <DialogTrigger asChild>
        <span
          title={
            disabled ? "You've reached your plan's staff seat limit" : undefined
          }
        >
          <Button
            disabled={disabled}
            className="h-10 gap-2 rounded-lg px-4 shadow-sm"
          >
            <UserPlus className="h-4 w-4" />
            Invite user
          </Button>
        </span>
      </DialogTrigger> */}
      {disabled ? (
        <span title="You've reached your plan's staff seat limit">
          <Button
            type="button"
            disabled
            className="h-10 gap-2 rounded-lg px-4 shadow-sm"
          >
            <UserPlus className="h-4 w-4" />
            Invite user
          </Button>
        </span>
      ) : (
        <DialogTrigger asChild>
          <Button
            type="button"
            className="h-10 gap-2 rounded-lg px-4 shadow-sm"
          >
            <UserPlus className="h-4 w-4" />
            Invite user
          </Button>
        </DialogTrigger>
      )}

      <DialogContent className="w-[95vw]  overflow-hidden rounded-lg p-0 sm:w-full">
        <DialogHeader className="border-b bg-muted/20 px-6 py-5">
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-accent text-primary">
              <UserPlus className="h-5 w-5" />
            </div>

            <div>
              <DialogTitle className="text-lg font-semibold">
                Invite a user
              </DialogTitle>

              <DialogDescription className="mt-1 text-sm">
                Add a team member and configure their access to your workspace.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={handleSubmit}>
            <div className="max-h-[70vh] space-y-6 overflow-y-auto px-6 py-6">
              <section>
                <div className="mb-4 flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-muted">
                    <User className="h-4 w-4 text-muted-foreground" />
                  </div>

                  <div>
                    <h3 className="text-sm font-semibold">
                      Personal information
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      Basic information about the person you're inviting.
                    </p>
                  </div>
                </div>

                <div className="rounded-lg border bg-card p-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <FormField
                      control={form.control}
                      name="firstName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>First name</FormLabel>

                          <FormControl>
                            <div className="relative">
                              <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

                              <Input
                                {...field}
                                placeholder="John"
                                className="h-10 rounded-lg pl-9"
                              />
                            </div>
                          </FormControl>

                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="lastName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Last name</FormLabel>

                          <FormControl>
                            <div className="relative">
                              <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

                              <Input
                                {...field}
                                placeholder="Doe"
                                className="h-10 rounded-lg pl-9"
                              />
                            </div>
                          </FormControl>

                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="mt-4">
                    <FormField
                      control={form.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email address</FormLabel>

                          <FormControl>
                            <div className="relative">
                              <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

                              <Input
                                type="email"
                                placeholder="john@company.com"
                                className="h-10 rounded-lg pl-9"
                                {...field}
                              />
                            </div>
                          </FormControl>

                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
              </section>

              <section>
                <div className="mb-4 flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-muted">
                    <ShieldCheck className="h-4 w-4 text-muted-foreground" />
                  </div>

                  <div>
                    <h3 className="text-sm font-semibold">
                      Access & membership
                    </h3>

                    <p className="text-xs text-muted-foreground">
                      Define what this user can access.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 rounded-lg border bg-card p-4 sm:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="roleId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Role</FormLabel>

                        <Select
                          onValueChange={field.onChange}
                          value={field.value}
                        >
                          <FormControl>
                            <div className="relative">
                              <BriefcaseBusiness className="pointer-events-none absolute left-3 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

                              <SelectTrigger className="h-10 rounded-lg pl-9 pr-8">
                                <SelectValue placeholder="Select role" />
                              </SelectTrigger>
                            </div>
                          </FormControl>

                          <SelectContent>
                            {roles.map((role) => (
                              <SelectItem key={role.id} value={role.id}>
                                {role.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>

                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="type"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Membership type</FormLabel>

                        <Select
                          onValueChange={field.onChange}
                          value={field.value}
                        >
                          <FormControl>
                            <div className="relative">
                              <Users className="pointer-events-none absolute left-3 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

                              <SelectTrigger className="h-10 rounded-lg pl-9 pr-8">
                                <SelectValue placeholder="Select membership" />
                              </SelectTrigger>
                            </div>
                          </FormControl>

                          <SelectContent>
                            {membershipTypeOptions.map((type) => (
                              <SelectItem key={type} value={type}>
                                {type}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>

                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </section>

              <section>
                <div className="mb-4 flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-muted">
                    <Building2 className="h-4 w-4 text-muted-foreground" />
                  </div>

                  <div>
                    <h3 className="text-sm font-semibold">
                      Organization assignment
                    </h3>

                    <p className="text-xs text-muted-foreground">
                      Optionally assign the user to a location and department.
                    </p>
                  </div>
                </div>

                <div className="rounded-lg border bg-card p-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <FormField
                      control={form.control}
                      name="locationId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            Location
                            <span className="ml-1 text-xs font-normal text-muted-foreground">
                              (Optional)
                            </span>
                          </FormLabel>

                          <Select
                            onValueChange={field.onChange}
                            value={field.value ?? ""}
                          >
                            <FormControl>
                              <div className="relative">
                                <MapPin className="pointer-events-none absolute left-3 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

                                <SelectTrigger className="h-10 rounded-lg pl-9">
                                  <SelectValue placeholder="Select location" />
                                </SelectTrigger>
                              </div>
                            </FormControl>

                            <SelectContent>
                              {locations &&
                                locations.map((location) => (
                                  <SelectItem
                                    key={location.id}
                                    value={location.id}
                                  >
                                    {location.name}
                                  </SelectItem>
                                ))}
                            </SelectContent>
                          </Select>

                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="departmentId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            Department
                            <span className="ml-1 text-xs font-normal text-muted-foreground">
                              (Optional)
                            </span>
                          </FormLabel>

                          <Select
                            onValueChange={field.onChange}
                            value={field.value ?? ""}
                            disabled={!selectedLocationId}
                          >
                            <FormControl>
                              <div className="relative">
                                <Building2 className="pointer-events-none absolute left-3 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

                                <SelectTrigger className="h-10 rounded-lg pl-9">
                                  <SelectValue
                                    placeholder={
                                      selectedLocationId
                                        ? "Select department"
                                        : "Select location first"
                                    }
                                  />
                                </SelectTrigger>
                              </div>
                            </FormControl>

                            <SelectContent>
                              {department &&
                                department.map((department) => (
                                  <SelectItem
                                    key={department.id}
                                    value={department.id}
                                  >
                                    {department.name}
                                  </SelectItem>
                                ))}
                            </SelectContent>
                          </Select>

                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  {!selectedLocationId && (
                    <div className="mt-3 flex items-center gap-2 rounded-lg bg-muted/50 px-3 py-2 text-xs text-muted-foreground">
                      <MapPin className="h-3.5 w-3.5" />
                      Select a location to see the available departments.
                    </div>
                  )}
                </div>
              </section>
            </div>

            {/* Footer */}
            <DialogFooter className="border-t bg-muted/20 px-6 py-4">
              <Button
                type="button"
                variant="outline"
                className="h-10 rounded-lg"
                disabled={isPending}
                onClick={() => setIsOpen(false)}
              >
                Cancel
              </Button>

              <Button
                type="submit"
                loading={isPending}
                className="h-10 gap-2 rounded-lg px-5"
              >
                {!isPending && <Mail className="h-4 w-4" />}
                {isPending ? "Sending invitation..." : "Send invitation"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
