"use client";

import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import type {
  AuthUser,
  StaffInviteRecord,
  SubscriberRecord,
  UserRole,
} from "@/lib/api/types";
import { adminApi } from "./portalApi";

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
  const [subscribers, setSubscribers] = useState<SubscriberRecord[]>([]);
  const [invites, setInvites] = useState<StaffInviteRecord[]>([]);

  const [newUserEmail, setNewUserEmail] = useState("");
  const [newUserName, setNewUserName] = useState("");
  const [newUserPassword, setNewUserPassword] = useState("");
  const [newUserRole, setNewUserRole] = useState<UserRole>("staff");

  const [inviteRole, setInviteRole] = useState<UserRole>("account_manager");
  const [generatingInvite, setGeneratingInvite] = useState(false);
  const [latestInviteCode, setLatestInviteCode] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [updatingUserId, setUpdatingUserId] = useState<string | null>(null);

  const loadInvites = useCallback(async () => {
    try {
      const invRes = await adminApi<
        | StaffInviteRecord[]
        | { invites?: StaffInviteRecord[]; staff_invites?: StaffInviteRecord[] }
      >("staff-invites");
      setInvites(extractInvites(invRes));
    } catch {
      // Invite list endpoint may not be populated yet; keep UI functional
    }
  }, []);

  const load = useCallback(async () => {
    try {
      const [uRes, sRes] = await Promise.all([
        adminApi<{ users: AuthUser[] }>("users"),
        adminApi<{ subscribers: SubscriberRecord[] }>("subscribers?limit=100"),
      ]);
      setUsers(uRes.users ?? []);
      setSubscribers(sRes.subscribers ?? []);
      await loadInvites();
    } catch (err) {
      onError(err instanceof Error ? err.message : "Failed to load users.");
    }
  }, [loadInvites, onError]);

  useEffect(() => {
    let active = true;
    async function run() {
      try {
        const [uRes, sRes] = await Promise.all([
          adminApi<{ users: AuthUser[] }>("users"),
          adminApi<{ subscribers: SubscriberRecord[] }>("subscribers?limit=100"),
        ]);
        if (active) {
          setUsers(uRes.users ?? []);
          setSubscribers(sRes.subscribers ?? []);
        }
        try {
          const invRes = await adminApi<
            | StaffInviteRecord[]
            | {
                invites?: StaffInviteRecord[];
                staff_invites?: StaffInviteRecord[];
              }
          >("staff-invites");
          if (active) {
            setInvites(extractInvites(invRes));
          }
        } catch {
          // Invite list endpoint may not be populated yet; keep UI functional
        }
      } catch (err) {
        if (active) {
          onError(
            err instanceof Error ? err.message : "Failed to load users."
          );
        }
      }
    }
    void run();
    return () => {
      active = false;
    };
  }, [onError]);

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !newUserEmail.trim() ||
      !newUserName.trim() ||
      newUserPassword.length < 10
    ) {
      onError("Provide email, full name, and password (min 10 characters).");
      return;
    }
    try {
      await adminApi("users", {
        method: "POST",
        body: JSON.stringify({
          email: newUserEmail.trim(),
          full_name: newUserName.trim(),
          password: newUserPassword,
          role: newUserRole,
        }),
      });
      setNewUserEmail("");
      setNewUserName("");
      setNewUserPassword("");
      await load();
    } catch (err) {
      onError(err instanceof Error ? err.message : "Create user failed.");
    }
  };

  const handleUpdateUser = async (
    userId: string,
    patch: { role?: UserRole; is_active?: boolean }
  ) => {
    setUpdatingUserId(userId);
    try {
      await adminApi(`users/${encodeURIComponent(userId)}`, {
        method: "PATCH",
        body: JSON.stringify(patch),
      });
      await load();
    } catch (err) {
      onError(err instanceof Error ? err.message : "Failed to update user.");
    } finally {
      setUpdatingUserId(null);
    }
  };

  const handleGenerateInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setGeneratingInvite(true);
    try {
      const res = await adminApi<
        StaffInviteRecord | { invite?: StaffInviteRecord; code?: string }
      >("staff-invites", {
        method: "POST",
        body: JSON.stringify({ role: inviteRole }),
      });
      const code =
        "code" in res && typeof res.code === "string"
          ? res.code
          : "invite" in res && res.invite?.code
            ? res.invite.code
            : null;
      if (code) {
        setLatestInviteCode(code);
      }
      await loadInvites();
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

  const pendingCount = users.filter((u) => !u.is_active).length;

  return (
    <div className="space-y-8">
      <div className="grid gap-8 lg:grid-cols-12">
        <section className="rounded-xl border border-line bg-surface p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-semibold text-light">
              Team Accounts ({users.length})
            </h2>
            {pendingCount > 0 && (
              <span className="rounded-full border border-amber-400/40 bg-amber-500/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-amber-300 uppercase">
                {pendingCount} Pending Approval
              </span>
            )}
          </div>

          <form onSubmit={handleCreateUser} className="mt-4 space-y-3">
            <div className="grid gap-2 sm:grid-cols-2">
              <input
                type="text"
                placeholder="Full name"
                value={newUserName}
                onChange={(e) => setNewUserName(e.target.value)}
                className="rounded-lg border border-line bg-canvas px-3 py-2 text-xs text-light"
              />
              <input
                type="email"
                placeholder="Email"
                value={newUserEmail}
                onChange={(e) => setNewUserEmail(e.target.value)}
                className="rounded-lg border border-line bg-canvas px-3 py-2 text-xs text-light"
              />
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              <input
                type="password"
                placeholder="Initial password (min 10 chars)"
                value={newUserPassword}
                onChange={(e) => setNewUserPassword(e.target.value)}
                className="rounded-lg border border-line bg-canvas px-3 py-2 text-xs text-light"
              />
              <select
                value={newUserRole}
                onChange={(e) => setNewUserRole(e.target.value as UserRole)}
                aria-label="New user role"
                className="rounded-lg border border-line bg-canvas px-3 py-2 font-mono text-xs text-light"
              >
                {RBAC_ROLES.map((r) => (
                  <option key={r.value} value={r.value}>
                    {r.label}
                  </option>
                ))}
              </select>
            </div>
            <Button type="submit" variant="primary" size="sm">
              Create Account
            </Button>
          </form>

          <ul className="mt-5 divide-y divide-line border-t border-line">
            {users.map((u) => {
              const busy = updatingUserId === u.id;
              return (
                <li
                  key={u.id}
                  className="flex flex-col gap-3 py-3 text-xs sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate font-semibold text-light">
                        {u.full_name}
                      </p>
                      <span
                        className={`rounded-full border px-2 py-0.5 font-mono text-[9px] font-semibold uppercase ${
                          u.is_active
                            ? "border-emerald/40 bg-emerald/10 text-emerald"
                            : "border-amber-400/40 bg-amber-500/10 text-amber-300"
                        }`}
                      >
                        {u.is_active ? "Active" : "Pending"}
                      </span>
                    </div>
                    <p className="truncate font-mono text-[11px] text-light-muted">
                      {u.email}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={u.role}
                      disabled={busy}
                      aria-label={`Role for ${u.full_name}`}
                      onChange={(e) =>
                        void handleUpdateUser(u.id, {
                          role: e.target.value as UserRole,
                        })
                      }
                      className="rounded-lg border border-line bg-canvas px-2.5 py-1.5 font-mono text-[11px] text-light disabled:opacity-50"
                    >
                      {assignableRoles.map((r) => (
                        <option key={r.value} value={r.value}>
                          {r.label}
                        </option>
                      ))}
                    </select>

                    {!u.is_active ? (
                      <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        disabled={busy}
                        onClick={() =>
                          void handleUpdateUser(u.id, { is_active: true })
                        }
                      >
                        {busy ? "Updating..." : "Approve & Activate"}
                      </Button>
                    ) : (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={busy}
                        onClick={() =>
                          void handleUpdateUser(u.id, { is_active: false })
                        }
                      >
                        {busy ? "Updating..." : "Deactivate"}
                      </Button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        <div className="space-y-8 lg:col-span-5">
          <section className="rounded-xl border border-line bg-surface p-6">
            <h2 className="text-lg font-semibold text-light">
              Staff Invite Codes
            </h2>
            <p className="mt-1 text-xs text-light-muted">
              Generate one-time invite codes for instant staff activation during
              sign-up.
            </p>

            <form
              onSubmit={handleGenerateInvite}
              className="mt-4 flex flex-wrap items-center gap-2"
            >
              <select
                value={inviteRole}
                onChange={(e) => setInviteRole(e.target.value as UserRole)}
                aria-label="Invite code role"
                className="min-w-40 flex-1 rounded-lg border border-line bg-canvas px-3 py-2 font-mono text-xs text-light"
              >
                {RBAC_ROLES.map((r) => (
                  <option key={r.value} value={r.value}>
                    {r.label}
                  </option>
                ))}
              </select>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={generatingInvite}
              >
                {generatingInvite ? "Generating..." : "Generate Code"}
              </Button>
            </form>

            {latestInviteCode && (
              <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-signal/40 bg-signal-soft p-3.5">
                <div className="min-w-0">
                  <p className="font-mono text-[10px] font-semibold text-signal uppercase">
                    New One-Time Code
                  </p>
                  <p className="mt-0.5 truncate font-mono text-sm font-bold text-light">
                    {latestInviteCode}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => void handleCopyCode(latestInviteCode)}
                >
                  {copiedCode === latestInviteCode ? "Copied!" : "Copy Code"}
                </Button>
              </div>
            )}

            {invites.length > 0 && (
              <ul className="mt-4 divide-y divide-line border-t border-line">
                {invites.slice(0, 6).map((inv) => {
                  const isUsed = Boolean(inv.used_at);
                  return (
                    <li
                      key={inv.id}
                      className="flex items-center justify-between gap-2 py-2.5 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-mono font-semibold text-light">
                          {inv.code}
                        </p>
                        <p className="font-mono text-[10px] text-light-muted uppercase">
                          {inv.role} • {isUsed ? "Used" : "Available"}
                        </p>
                      </div>
                      {!isUsed && (
                        <button
                          type="button"
                          onClick={() => void handleCopyCode(inv.code)}
                          className="cursor-pointer rounded-full border border-line bg-canvas px-2.5 py-1 font-mono text-[10px] text-light transition-colors hover:border-signal hover:text-signal"
                        >
                          {copiedCode === inv.code ? "Copied!" : "Copy"}
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section className="rounded-xl border border-line bg-surface p-6">
            <h2 className="text-lg font-semibold text-light">
              Subscribers ({subscribers.length})
            </h2>
            <ul className="mt-4 divide-y divide-line">
              {subscribers.map((s) => (
                <li
                  key={s.id}
                  className="flex items-center justify-between py-2.5 text-xs"
                >
                  <span className="font-mono text-light">{s.email}</span>
                  <span className="rounded-full border border-line px-2 py-0.5 font-mono text-[10px] uppercase text-light-muted">
                    {s.subscriber_type}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
