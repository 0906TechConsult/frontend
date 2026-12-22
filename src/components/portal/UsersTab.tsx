"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";
import type {
  AuthUser,
  StaffInviteRecord,
  UserRole,
} from "@/lib/api/types";
import { cn } from "@/lib/cn";
import { validateStrictEmail } from "@/lib/validation";
import { PasswordStrengthMeter } from "@/components/ui/PasswordStrengthMeter";
import { adminApi } from "./portalApi";
import { ConfirmActionModal, PortalModal } from "./PortalModal";

const RBAC_ROLES: { value: UserRole; label: string }[] = [
  { value: "super_admin", label: "Super Admin" },
  { value: "admin", label: "Admin" },
  { value: "account_manager", label: "Account Manager" },
  { value: "support", label: "Customer Support" },
  { value: "staff", label: "Staff" },
  { value: "partner", label: "Partner" },
];

function extractInvites(
  res:
    | StaffInviteRecord[]
    | { invites?: StaffInviteRecord[]; staff_invites?: StaffInviteRecord[] }
    | null
    | undefined
): StaffInviteRecord[] {
  if (!res) return [];
  if (Array.isArray(res)) return res;
  if (Array.isArray(res.invites)) return res.invites;
  if (Array.isArray(res.staff_invites)) return res.staff_invites;
  return [];
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "09";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function UsersTab({
  currentUserRole,
  onError,
}: {
  currentUserRole: UserRole;
  onError: (msg: string) => void;
}) {
  const isSuperAdmin = currentUserRole === "super_admin";
  const assignableRoles = isSuperAdmin
    ? RBAC_ROLES
    : RBAC_ROLES.filter(
        (r) => r.value !== "super_admin" && r.value !== "admin"
      );

  const [users, setUsers] = useState<AuthUser[]>([]);
  const [invites, setInvites] = useState<StaffInviteRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "pending">(
    "all"
  );

  // Modals
  const [createOpen, setCreateOpen] = useState(false);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [toggleTarget, setToggleTarget] = useState<AuthUser | null>(null);

  // Create Member Form
  const [newUserEmail, setNewUserEmail] = useState("");
  const [newUserName, setNewUserName] = useState("");
  const [newUserPassword, setNewUserPassword] = useState("");
  const [newUserRole, setNewUserRole] = useState<UserRole>("staff");
  const [creatingUser, setCreatingUser] = useState(false);

  // Staff Invite Form
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<UserRole>("account_manager");
  const [generatingInvite, setGeneratingInvite] = useState(false);
  const [latestInviteCode, setLatestInviteCode] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const [updatingUserId, setUpdatingUserId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadUsers = useCallback(async () => {
    const uRes = await adminApi<{ users: AuthUser[] }>("users");
    setUsers(uRes.users ?? []);
  }, []);

  const loadInvites = useCallback(async () => {
    try {
      const res = await adminApi<
        | StaffInviteRecord[]
        | { invites?: StaffInviteRecord[]; staff_invites?: StaffInviteRecord[] }
      >("staff-invites");
      setInvites(extractInvites(res));
    } catch {
      setInvites([]);
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function init() {
      setLoading(true);
      try {
        await Promise.all([loadUsers(), loadInvites()]);
      } catch (err) {
        if (active) {
          onError(
            err instanceof Error ? err.message : "Failed to load team access."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void init();
    return () => {
      active = false;
    };
  }, [loadUsers, loadInvites, onError]);

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    const emailErr = validateStrictEmail(newUserEmail);
    if (emailErr) {
      onError(emailErr);
      return;
    }
    setCreatingUser(true);
    setNotice(null);
    try {
      await adminApi("users", {
        method: "POST",
        body: JSON.stringify({
          email: newUserEmail.trim().toLowerCase(),
          full_name: newUserName.trim(),
          password: newUserPassword,
          role: newUserRole,
        }),
      });
      setNewUserEmail("");
      setNewUserName("");
      setNewUserPassword("");
      setCreateOpen(false);
      await loadUsers();
      setNotice("Team member account created and activated.");
    } catch (err) {
      onError(
        err instanceof Error ? err.message : "Failed to create team account."
      );
    } finally {
      setCreatingUser(false);
    }
  };

  const handleUpdateUser = async (
    userId: string,
    patch: { role?: UserRole; is_active?: boolean }
  ) => {
    setUpdatingUserId(userId);
    setNotice(null);
    try {
      await adminApi(`users/${encodeURIComponent(userId)}`, {
        method: "PATCH",
        body: JSON.stringify(patch),
      });
      await loadUsers();
      setToggleTarget(null);
      setNotice("Team member permissions updated.");
    } catch (err) {
      onError(err instanceof Error ? err.message : "Failed to update user.");
    } finally {
      setUpdatingUserId(null);
    }
  };

  const handleGenerateInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    const emailErr = validateStrictEmail(inviteEmail);
    if (emailErr) {
      onError(emailErr);
      return;
    }
    setGeneratingInvite(true);
    setNotice(null);
    try {
      const res = await adminApi<
        StaffInviteRecord | { invite?: StaffInviteRecord; invite_code?: string }
      >("staff-invites", {
        method: "POST",
        body: JSON.stringify({
          email: inviteEmail.trim().toLowerCase(),
          role: inviteRole,
        }),
      });
      const code =
        "invite_code" in res && typeof res.invite_code === "string"
          ? res.invite_code
          : null;
      if (code) {
        setLatestInviteCode(code);
      }
      setInviteEmail("");
      await loadInvites();
      setNotice("Staff invitation email sent with one-time activation code.");
    } catch (err) {
      onError(
        err instanceof Error ? err.message : "Failed to generate invite code."
      );
    } finally {
      setGeneratingInvite(false);
    }
  };

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      setTimeout(() => {
        setCopiedCode((prev) => (prev === code ? null : prev));
      }, 2000);
    } catch {
      onError("Unable to copy invite code to clipboard.");
    }
  };

  const activeCount = users.filter((u) => u.is_active).length;
  const pendingCount = users.filter((u) => !u.is_active).length;

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      if (statusFilter === "active" && !u.is_active) return false;
      if (statusFilter === "pending" && u.is_active) return false;
      if (!q) return true;
      return (
        u.full_name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q)
      );
    });
  }, [users, search, statusFilter]);

  return (
    <div className="space-y-6">
      {/* Executive Governance KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-line bg-surface p-5">
          <p className="font-mono text-[10px] tracking-widest text-light-muted uppercase">
            Total Team
          </p>
          <p className="mt-2 text-2xl font-bold text-light">{users.length}</p>
          <p className="mt-1 font-mono text-[11px] text-light-muted">
            Provisioned accounts
          </p>
        </div>
        <div className="rounded-2xl border border-line bg-surface p-5">
          <p className="font-mono text-[10px] tracking-widest text-light-muted uppercase">
            Active Access
          </p>
          <p className="mt-2 text-2xl font-bold text-emerald">{activeCount}</p>
          <p className="mt-1 font-mono text-[11px] text-emerald">
            Verified &amp; enabled
          </p>
        </div>
        <div className="rounded-2xl border border-line bg-surface p-5">
          <p className="font-mono text-[10px] tracking-widest text-light-muted uppercase">
            Pending Approval
          </p>
          <p className="mt-2 text-2xl font-bold text-amber-400">
            {pendingCount}
          </p>
          <p className="mt-1 font-mono text-[11px] text-light-muted">
            Awaiting review
          </p>
        </div>
        <div className="rounded-2xl border border-line bg-surface p-5">
          <p className="font-mono text-[10px] tracking-widest text-light-muted uppercase">
            Issued Invites
          </p>
          <p className="mt-2 text-2xl font-bold text-signal">
            {invites.length}
          </p>
          <p className="mt-1 font-mono text-[11px] text-light-muted">
            Single-use staff codes
          </p>
        </div>
      </div>

      {notice && (
        <div className="rounded-xl border border-emerald/40 bg-emerald/10 px-4 py-3 text-xs text-emerald">
          {notice}
        </div>
      )}

      {/* Main Directory Card */}
      <section className="rounded-2xl border border-line bg-surface">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line p-5 sm:px-6">
          <div>
            <h2 className="text-base font-semibold text-light">
              Organization Directory
            </h2>
            <p className="mt-0.5 text-xs text-light-muted">
              Manage RBAC permissions, approve staff sign-ups, and issue invite
              codes.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setLatestInviteCode(null);
                setInviteOpen(true);
              }}
            >
              + Invite Staff
            </Button>
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={() => setCreateOpen(true)}
            >
              + Add Member
            </Button>
          </div>
        </div>

        {/* Search & Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-canvas/50 px-5 py-3 sm:px-6">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, or role..."
            className="min-h-9 w-full max-w-xs rounded-xl border border-line bg-surface px-3 py-1.5 text-xs text-light placeholder:text-light-muted focus:border-signal focus:outline-none"
          />
          <div className="flex rounded-xl border border-line bg-surface p-0.5 font-mono text-[11px]">
            {(["all", "active", "pending"] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setStatusFilter(f)}
                className={cn(
                  "cursor-pointer rounded-lg px-3 py-1 capitalize transition-colors",
                  statusFilter === f
                    ? "bg-signal text-white"
                    : "text-light-muted hover:text-light"
                )}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Directory List */}
        <div className="divide-y divide-line">
          {loading ? (
            <p className="p-8 text-center text-xs text-light-muted">
              Loading organization directory...
            </p>
          ) : filteredUsers.length === 0 ? (
            <p className="p-8 text-center text-xs text-light-muted">
              No team accounts match your filter.
            </p>
          ) : (
            filteredUsers.map((u) => {
              const isRowProtected =
                !isSuperAdmin &&
                (u.role === "super_admin" || u.role === "admin");
              return (
                <div
                  key={u.id}
                  className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-canvas/40 sm:px-6"
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line bg-canvas font-mono text-xs font-bold text-light">
                      {getInitials(u.full_name)}
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="truncate text-sm font-semibold text-light">
                          {u.full_name}
                        </p>
                        <span
                          className={cn(
                            "rounded-full border px-2 py-0.5 font-mono text-[9px] font-semibold uppercase",
                            u.is_active
                              ? "border-emerald/30 bg-emerald/10 text-emerald"
                              : "border-amber-500/30 bg-amber-500/10 text-amber-400"
                          )}
                        >
                          {u.is_active ? "Active" : "Pending"}
                        </span>
                      </div>
                      <p className="truncate font-mono text-[11px] text-light-muted">
                        {u.email}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <select
                      aria-label={`Role for ${u.full_name}`}
                      value={u.role}
                      disabled={updatingUserId === u.id || isRowProtected}
                      onChange={(e) =>
                        void handleUpdateUser(u.id, {
                          role: e.target.value as UserRole,
                          is_active: u.is_active,
                        })
                      }
                      className="min-h-9 cursor-pointer rounded-xl border border-line bg-canvas px-3 py-1.5 font-mono text-xs text-light disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {RBAC_ROLES.map((r) => (
                        <option
                          key={r.value}
                          value={r.value}
                          disabled={
                            !isSuperAdmin &&
                            (r.value === "super_admin" || r.value === "admin")
                          }
                        >
                          {r.label}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      disabled={updatingUserId === u.id || isRowProtected}
                      onClick={() => setToggleTarget(u)}
                      className={cn(
                        "min-h-9 cursor-pointer rounded-xl border px-3.5 py-1.5 font-mono text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50",
                        u.is_active
                          ? "border-line bg-canvas text-light-muted hover:border-rose-500/40 hover:text-rose-400"
                          : "border-emerald/40 bg-emerald/10 text-emerald hover:bg-emerald/20"
                      )}
                    >
                      {u.is_active ? "Deactivate" : "Approve"}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* Issued Invites Card (only shown when invites exist) */}
      {invites.length > 0 && (
        <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
          <h3 className="text-sm font-semibold text-light">
            Recent Staff Invitations ({invites.length})
          </h3>
          <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {invites.slice(0, 6).map((inv) => (
              <div
                key={inv.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-xs"
              >
                <div className="min-w-0">
                  <p className="truncate font-mono text-[11px] font-semibold text-light">
                    {inv.role.replace("_", " ").toUpperCase()}
                  </p>
                  <p className="font-mono text-[10px] text-light-muted">
                    Expires {new Date(inv.expires_at).toLocaleDateString()}
                  </p>
                </div>
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 font-mono text-[9px] font-semibold uppercase",
                    inv.used_at
                      ? "bg-surface-card text-light-muted"
                      : "bg-emerald/15 text-emerald"
                  )}
                >
                  {inv.used_at ? "Used" : "Active"}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Modal: Add Team Member */}
      <PortalModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        eyebrow="Team Provisioning"
        title="Add Team Member"
        description="Create an active CRM account with role-based permissions."
      >
        <form onSubmit={handleCreateUser} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-light">
              Full name
            </label>
            <input
              type="text"
              required
              placeholder="Jane Doe"
              value={newUserName}
              onChange={(e) => setNewUserName(e.target.value)}
              className="mt-1.5 block min-h-10 w-full rounded-xl border border-line-strong bg-canvas px-3.5 py-2 text-xs text-light focus:border-signal focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-light">
              Work email
            </label>
            <input
              type="email"
              required
              placeholder="name@company.com"
              value={newUserEmail}
              onChange={(e) => setNewUserEmail(e.target.value)}
              className="mt-1.5 block min-h-10 w-full rounded-xl border border-line-strong bg-canvas px-3.5 py-2 text-xs text-light focus:border-signal focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-light">
              Initial password (min 10 characters)
            </label>
            <input
              type="password"
              required
              minLength={12}
              placeholder="Minimum 12 characters"
              value={newUserPassword}
              onChange={(e) => setNewUserPassword(e.target.value)}
              className="mt-1.5 block min-h-10 w-full rounded-xl border border-line-strong bg-canvas px-3.5 py-2 text-xs text-light focus:border-signal focus:outline-none"
            />
            <PasswordStrengthMeter password={newUserPassword} />
          </div>
          <div>
            <label className="block text-xs font-medium text-light">
              Assign Role
            </label>
            <select
              value={newUserRole}
              onChange={(e) => setNewUserRole(e.target.value as UserRole)}
              className="mt-1.5 block min-h-10 w-full rounded-xl border border-line-strong bg-canvas px-3.5 py-2 text-xs text-light focus:border-signal focus:outline-none"
            >
              {assignableRoles.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-2.5 border-t border-line pt-4">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setCreateOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={creatingUser}
            >
              {creatingUser ? "Creating..." : "Create Member"}
            </Button>
          </div>
        </form>
      </PortalModal>

      {/* Modal: Send Staff Invite */}
      <PortalModal
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        eyebrow="One-Time Invitation"
        title="Invite Staff Member"
        description="Send a single-use invite code via email for instant account activation."
      >
        <form onSubmit={handleGenerateInvite} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-light">
              Staff Work Email
            </label>
            <input
              type="email"
              required
              placeholder="colleague@company.com"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              className="mt-1.5 block min-h-10 w-full rounded-xl border border-line-strong bg-canvas px-3.5 py-2 text-xs text-light focus:border-signal focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-light">
              Assigned Role
            </label>
            <select
              value={inviteRole}
              onChange={(e) => setInviteRole(e.target.value as UserRole)}
              className="mt-1.5 block min-h-10 w-full rounded-xl border border-line-strong bg-canvas px-3.5 py-2 text-xs text-light focus:border-signal focus:outline-none"
            >
              {assignableRoles.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>

          {latestInviteCode && (
            <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald/30 bg-emerald/10 p-3">
              <div className="min-w-0">
                <p className="font-mono text-[10px] text-emerald uppercase">
                  Generated Code (also emailed)
                </p>
                <p className="truncate font-mono text-xs font-semibold text-light">
                  {latestInviteCode}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void handleCopyCode(latestInviteCode)}
                className="shrink-0 cursor-pointer rounded-lg border border-emerald/40 bg-surface px-2.5 py-1 font-mono text-[11px] font-semibold text-emerald"
              >
                {copiedCode === latestInviteCode ? "Copied ✓" : "Copy"}
              </button>
            </div>
          )}

          <div className="flex justify-end gap-2.5 border-t border-line pt-4">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setInviteOpen(false)}
            >
              Close
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={generatingInvite}
            >
              {generatingInvite ? "Sending..." : "Generate & Email Invite"}
            </Button>
          </div>
        </form>
      </PortalModal>

      {/* Modal: Confirm Approve / Deactivate */}
      <ConfirmActionModal
        open={Boolean(toggleTarget)}
        onClose={() => setToggleTarget(null)}
        onConfirm={() => {
          if (!toggleTarget) return;
          return handleUpdateUser(toggleTarget.id, {
            role: toggleTarget.role,
            is_active: !toggleTarget.is_active,
          });
        }}
        loading={Boolean(updatingUserId)}
        title={
          toggleTarget?.is_active
            ? `Deactivate ${toggleTarget.full_name}?`
            : `Approve ${toggleTarget?.full_name ?? "account"}?`
        }
        description={
          toggleTarget?.is_active
            ? "This user will immediately lose access to the 0906 CRM Portal."
            : "This activates the account and sends an approval confirmation email."
        }
        confirmLabel={toggleTarget?.is_active ? "Deactivate" : "Approve Access"}
        tone={toggleTarget?.is_active ? "danger" : "primary"}
      />
    </div>
  );
}
