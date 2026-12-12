"use client";

import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import type { AuthUser, SubscriberRecord, UserRole } from "@/lib/api/types";
import { adminApi } from "./portal-api";

export function UsersSubscribersPanel({
  currentUser,
  onError,
}: {
  currentUser: AuthUser;
  onError: (msg: string) => void;
}) {
  const [users, setUsers] = useState<AuthUser[]>([]);
  const [subscribers, setSubscribers] = useState<SubscriberRecord[]>([]);
  const [newUserEmail, setNewUserEmail] = useState("");
  const [newUserName, setNewUserName] = useState("");
  const [newUserPassword, setNewUserPassword] = useState("");
  const [newUserRole, setNewUserRole] = useState<UserRole>("staff");

  const reload = useCallback(async () => {
    try {
      const [uRes, sRes] = await Promise.all([
        adminApi<{ users: AuthUser[] }>("users?limit=100"),
        adminApi<{ subscribers: SubscriberRecord[] }>("subscribers?limit=100"),
      ]);
      setUsers(uRes.users ?? []);
      setSubscribers(sRes.subscribers ?? []);
    } catch (err) {
      onError(err instanceof Error ? err.message : "Failed to load users.");
    }
  }, [onError]);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [uRes, sRes] = await Promise.all([
          adminApi<{ users: AuthUser[] }>("users?limit=100"),
          adminApi<{ subscribers: SubscriberRecord[] }>(
            "subscribers?limit=100"
          ),
        ]);
        if (active) {
          setUsers(uRes.users ?? []);
          setSubscribers(sRes.subscribers ?? []);
        }
      } catch (err) {
        if (active) {
          onError(err instanceof Error ? err.message : "Failed to load users.");
        }
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [onError]);

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserEmail.trim() || !newUserName.trim() || !newUserPassword) return;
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
      await reload();
    } catch (err) {
      onError(err instanceof Error ? err.message : "Create user failed.");
    }
  };

  const handleUpdateUser = async (
    u: AuthUser,
    role: UserRole,
    isActive: boolean
  ) => {
    try {
      await adminApi(`users/${u.id}`, {
        method: "PATCH",
        body: JSON.stringify({ role, is_active: isActive }),
      });
      await reload();
    } catch (err) {
      onError(err instanceof Error ? err.message : "Update user failed.");
    }
  };

  const handleExportCsv = () => {
    const header = "email,subscriber_type,status,created_at";
    const rows = subscribers.map(
      (s) =>
        `"${s.email.replace(/"/g, '""')}","${s.subscriber_type}","${s.status}","${s.created_at}"`
    );
    const blob = new Blob([[header, ...rows].join("\n")], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "0906-subscribers.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <section className="rounded-xl border border-line bg-surface p-6">
        <h2 className="text-lg font-semibold text-light">
          Team Accounts ({users.length})
        </h2>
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
              className="rounded-lg border border-line bg-canvas px-3 py-2 font-mono text-xs text-light"
            >
              <option value="staff">staff</option>
              <option value="partner">partner</option>
              <option value="admin">admin</option>
            </select>
          </div>
          <Button type="submit" variant="primary" size="sm">
            Create Account
          </Button>
        </form>

        <ul className="mt-5 divide-y divide-line border-t border-line">
          {users.map((u) => {
            const isSelf = u.id === currentUser.id;
            return (
              <li
                key={u.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs"
              >
                <div>
                  <p className="font-semibold text-light">
                    {u.full_name}{" "}
                    {isSelf && (
                      <span className="font-mono text-[10px] text-signal">
                        (you)
                      </span>
                    )}
                  </p>
                  <p className="font-mono text-[11px] text-light-muted">
                    {u.email}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    aria-label={`Role for ${u.email}`}
                    disabled={isSelf}
                    value={u.role}
                    onChange={(e) =>
                      void handleUpdateUser(
                        u,
                        e.target.value as UserRole,
                        u.is_active
                      )
                    }
                    className="rounded-lg border border-line bg-canvas px-2 py-1 font-mono text-[11px] text-light disabled:opacity-50"
                  >
                    <option value="staff">staff</option>
                    <option value="partner">partner</option>
                    <option value="admin">admin</option>
                  </select>
                  <button
                    type="button"
                    disabled={isSelf}
                    onClick={() =>
                      void handleUpdateUser(u, u.role, !u.is_active)
                    }
                    className={
                      u.is_active
                        ? "rounded-full border border-emerald/40 bg-emerald/10 px-2.5 py-0.5 font-mono text-[10px] uppercase text-emerald disabled:opacity-50"
                        : "rounded-full border border-rose-400/40 bg-rose-500/10 px-2.5 py-0.5 font-mono text-[10px] uppercase text-rose-400 disabled:opacity-50"
                    }
                  >
                    {u.is_active ? "Active" : "Disabled"}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="rounded-xl border border-line bg-surface p-6">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-light">
            Subscribers ({subscribers.length})
          </h2>
          {subscribers.length > 0 && (
            <Button onClick={handleExportCsv} variant="outline" size="sm">
              Export CSV
            </Button>
          )}
        </div>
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
  );
}
