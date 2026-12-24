"use client";

import Link from "next/link";
import {
  Ban,
  CheckCircle2,
  Loader2,
  RefreshCw,
  Search,
  Shield,
  Stethoscope,
  UsersRound,
} from "lucide-react";
import { useState } from "react";
import { useSelector } from "react-redux";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { getUserInitials } from "@/lib/auth";
import {
  useGetAdminMetaQuery,
  useGetUsersQuery,
  useUpdateUserRoleMutation,
  useUpdateUserStatusMutation,
} from "@/redux/features/adminDashboard/adminDashboardApi";
import { RootState } from "@/redux/store";
import {
  PlatformUser,
  PlatformUserRole,
  PlatformUserStatus,
} from "@/types/admin-dashboard";
import { formatDateTime, statusClass, totalPages } from "./utils";

function getErrorMessage(error: unknown, fallback: string) {
  const err = error as { data?: { message?: string }; error?: string };
  return err?.data?.message ?? err?.error ?? fallback;
}

const ROLES: PlatformUserRole[] = ["ADMIN", "DOCTOR", "PATIENT"];

function resolveUserDisplay(user: PlatformUser) {
  const profile = user.admin ?? user.doctor ?? user.patient;
  return {
    name: profile?.name ?? user.email.split("@")[0],
    contactNumber: profile?.contactNumber ?? "—",
    profilePhoto: profile?.profilePhoto ?? null,
  };
}

function roleBadgeClass(role: PlatformUserRole) {
  switch (role) {
    case "ADMIN":
      return "bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-200";
    case "DOCTOR":
      return "bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-200";
    case "PATIENT":
      return "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200";
    default:
      return "bg-slate-100 text-slate-700";
  }
}

export function UserManagement() {
  const { toast } = useToast();
  const currentUser = useSelector((state: RootState) => state.auth.user);

  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [busyRoleId, setBusyRoleId] = useState<string | null>(null);
  const [busyStatusId, setBusyStatusId] = useState<string | null>(null);

  const { data: metaData } = useGetAdminMetaQuery();
  const { data, isFetching, isError, refetch } = useGetUsersQuery({
    page,
    limit: 10,
    searchTerm: searchTerm.trim() || undefined,
    role: roleFilter || undefined,
    status: statusFilter || undefined,
    sortBy: "createdAt",
    sortOrder: "desc",
  });

  const [updateUserRole] = useUpdateUserRoleMutation();
  const [updateUserStatus] = useUpdateUserStatusMutation();

  const meta = metaData?.data;
  const users = data?.data ?? [];
  const totalUsers = data?.meta?.total ?? users.length;
  const pages = totalPages(data?.meta?.total, data?.meta?.limit ?? 10);

  const handleRoleChange = async (user: PlatformUser, nextRole: PlatformUserRole) => {
    if (nextRole === user.role) return;
    setBusyRoleId(user.id);
    try {
      await updateUserRole({ id: user.id, role: nextRole }).unwrap();
      toast({
        title: "Role updated",
        description: `${user.email} is now ${nextRole}.`,
        variant: "success",
      });
    } catch (error) {
      toast({
        title: "Failed to change role",
        description: getErrorMessage(error, "Unable to change user role."),
        variant: "error",
      });
    } finally {
      setBusyRoleId(null);
    }
  };

  const handleStatusToggle = async (
    user: PlatformUser,
    nextStatus: PlatformUserStatus,
  ) => {
    setBusyStatusId(user.id);
    try {
      await updateUserStatus({ id: user.id, status: nextStatus }).unwrap();
      toast({
        title: nextStatus === "BLOCKED" ? "User blocked" : "User activated",
        description: `${user.email} status set to ${nextStatus}.`,
        variant: "success",
      });
    } catch (error) {
      toast({
        title: "Failed to update status",
        description: getErrorMessage(error, "Unable to update user status."),
        variant: "error",
      });
    } finally {
      setBusyStatusId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Quick Role Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Link href="/dashboard/admin/doctors">
          <Card className="h-full rounded-2xl transition-colors hover:border-emerald-200 hover:bg-emerald-50/40 dark:border-slate-800 dark:bg-slate-900">
            <CardContent className="flex items-center gap-4 p-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300">
                <Stethoscope className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Doctors</p>
                <p className="text-xl font-bold text-slate-950 dark:text-white">
                  {meta?.doctorCount ?? 0}
                </p>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link href="/dashboard/admin/patients">
          <Card className="h-full rounded-2xl transition-colors hover:border-emerald-200 hover:bg-emerald-50/40 dark:border-slate-800 dark:bg-slate-900">
            <CardContent className="flex items-center gap-4 p-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                <UsersRound className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Patients</p>
                <p className="text-xl font-bold text-slate-950 dark:text-white">
                  {meta?.patientCount ?? 0}
                </p>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Card className="h-full rounded-2xl dark:border-slate-800 dark:bg-slate-900">
          <CardContent className="flex items-center gap-4 p-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300">
              <Shield className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Admins / Total Users
              </p>
              <p className="text-xl font-bold text-slate-950 dark:text-white">
                {meta?.adminCount ?? 0}{" "}
                <span className="text-sm font-normal text-slate-400">
                  / {totalUsers} shown
                </span>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters Toolbar */}
      <Card className="rounded-2xl border-slate-200/90 bg-white dark:border-slate-800 dark:bg-slate-900">
        <CardContent className="flex flex-col gap-3 p-4 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <Input
              value={searchTerm}
              onChange={(event) => {
                setSearchTerm(event.target.value);
                setPage(1);
              }}
              placeholder="Search users by name or email..."
              className="pl-9"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter by role"
              className="h-10 rounded-md border border-slate-200 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              value={roleFilter}
              onChange={(event) => {
                setRoleFilter(event.target.value);
                setPage(1);
              }}
            >
              <option value="">All roles</option>
              <option value="ADMIN">ADMIN</option>
              <option value="DOCTOR">DOCTOR</option>
              <option value="PATIENT">PATIENT</option>
            </select>

            <select
              aria-label="Filter by status"
              className="h-10 rounded-md border border-slate-200 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              value={statusFilter}
              onChange={(event) => {
                setStatusFilter(event.target.value);
                setPage(1);
              }}
            >
              <option value="">All status</option>
              <option value="ACTIVE">ACTIVE</option>
              <option value="BLOCKED">BLOCKED</option>
              <option value="DELETED">DELETED</option>
            </select>

            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-10 rounded-md"
              onClick={() => refetch()}
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Refresh
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Users Table */}
      <Card className="overflow-hidden rounded-2xl border-slate-200/90 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <CardContent className="p-0">
          {isFetching && users.length === 0 ? (
            <div className="space-y-3 p-6">
              {Array.from({ length: 5 }).map((_, index) => (
                <div
                  key={index}
                  className="h-14 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800"
                />
              ))}
            </div>
          ) : isError ? (
            <div className="p-8 text-center">
              <p className="font-semibold text-slate-950 dark:text-white">
                Failed to load users
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-3 rounded-xl"
                onClick={() => refetch()}
              >
                Retry
              </Button>
            </div>
          ) : users.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
              No users matched your search or filter criteria.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
                  <tr>
                    <th className="px-4 py-3.5">User</th>
                    <th className="px-4 py-3.5">Contact</th>
                    <th className="px-4 py-3.5">Role</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-4 py-3.5">Joined</th>
                    <th className="px-4 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {users.map((user) => {
                    const display = resolveUserDisplay(user);
                    const isSelf =
                      Boolean(currentUser?.email) &&
                      currentUser?.email?.toLowerCase() === user.email.toLowerCase();
                    const isBlocked = user.status === "BLOCKED";
                    const isActive = user.status === "ACTIVE";
                    const isRoleUpdating = busyRoleId === user.id;
                    const isStatusUpdating = busyStatusId === user.id;

                    return (
                      <tr
                        key={user.id}
                        className="transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                      >
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-3">
                            <Avatar className="h-9 w-9 shrink-0">
                              {display.profilePhoto ? (
                                <AvatarImage src={display.profilePhoto} alt={display.name} />
                              ) : null}
                              <AvatarFallback className="bg-emerald-100 text-xs font-semibold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                                {getUserInitials(display.name)}
                              </AvatarFallback>
                            </Avatar>
                            <div className="min-w-0">
                              <p className="truncate font-semibold text-slate-950 dark:text-white">
                                {display.name}
                                {isSelf ? (
                                  <span className="ml-1.5 text-xs font-normal text-emerald-600">
                                    (You)
                                  </span>
                                ) : null}
                              </p>
                              <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                                {user.email}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-4 py-3.5 text-xs text-slate-600 dark:text-slate-300">
                          {display.contactNumber}
                        </td>

                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-2">
                            <Badge className={roleBadgeClass(user.role)}>
                              {user.role}
                            </Badge>
                          </div>
                        </td>

                        <td className="px-4 py-3.5">
                          <Badge className={statusClass(user.status)}>
                            {user.status}
                          </Badge>
                        </td>

                        <td className="px-4 py-3.5 text-xs text-slate-500 dark:text-slate-400">
                          {formatDateTime(user.createdAt)}
                        </td>

                        <td className="px-4 py-3.5">
                          <div className="flex items-center justify-end gap-2">
                            <select
                              aria-label={`Change role for ${user.email}`}
                              disabled={isSelf || isRoleUpdating}
                              value={user.role}
                              onChange={(event) =>
                                handleRoleChange(
                                  user,
                                  event.target.value as PlatformUserRole,
                                )
                              }
                              className="h-8 rounded-md border border-slate-200 bg-white px-2 text-xs font-medium text-slate-800 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                            >
                              {ROLES.map((roleOption) => (
                                <option key={roleOption} value={roleOption}>
                                  {roleOption}
                                </option>
                              ))}
                            </select>

                            {isActive ? (
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                disabled={isSelf || isStatusUpdating}
                                className="h-8 rounded-md border-red-200 px-2.5 text-xs text-red-700 hover:bg-red-50 hover:text-red-800 dark:border-red-900 dark:text-red-300 dark:hover:bg-red-950/60"
                                onClick={() => handleStatusToggle(user, "BLOCKED")}
                              >
                                {isStatusUpdating ? (
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                ) : (
                                  <Ban className="h-3.5 w-3.5" />
                                )}
                                Block
                              </Button>
                            ) : (
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                disabled={isSelf || isStatusUpdating}
                                className="h-8 rounded-md border-emerald-200 px-2.5 text-xs text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800 dark:border-emerald-900 dark:text-emerald-300 dark:hover:bg-emerald-950/60"
                                onClick={() => handleStatusToggle(user, "ACTIVE")}
                              >
                                {isStatusUpdating ? (
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                ) : (
                                  <CheckCircle2 className="h-3.5 w-3.5" />
                                )}
                                {isBlocked ? "Unblock" : "Activate"}
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Pagination */}
      {users.length > 0 ? (
        <div className="flex items-center justify-between gap-3">
          <Button
            type="button"
            variant="outline"
            className="rounded-xl"
            disabled={page <= 1}
            onClick={() => setPage((current) => Math.max(1, current - 1))}
          >
            Previous
          </Button>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Page {page} of {pages} ({totalUsers} users)
          </p>
          <Button
            type="button"
            variant="outline"
            className="rounded-xl"
            disabled={page >= pages}
            onClick={() => setPage((current) => Math.min(pages, current + 1))}
          >
            Next
          </Button>
        </div>
      ) : null}
    </div>
  );
}
