"use client";

import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import type { AuthUser, SubscriberRecord, UserRole } from "@/lib/api/types";
import { adminApi } from "./portalApi";

export function UsersTab({ onError }: { onError: (msg: string) => void }) {
  const [users, setUsers] = useState<AuthUser[]>([]);
  const [subscribers, setSubscribers] = useState<SubscriberRecord[]>([]);
  const [newUserEmail, setNewUserEmail] = useState("");
  const [newUserName, setNewUserName] = useState("");
  const [newUserPassword, setNewUserPassword] = useState("");
  const [newUserRole, setNewUserRole] = useState<UserRole>("staff");

  const load = useCallback(async () => {
    try {
      const [uRes, sRes] = await Promise.all([
        adminApi<{ users: AuthUser[] }>("users"),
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
      } catch (err) {
        if (active) {
          onError(err instanceof Error ? err.message : "Failed to load users.");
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
          {users.map((u) => (
            <li
              key={u.id}
              className="flex items-center justify-between py-2.5 text-xs"
            >
              <div>
                <p className="font-semibold text-light">{u.full_name}</p>
                <p className="font-mono text-[11px] text-light-muted">
                  {u.email}
                </p>
              </div>
              <span className="rounded-full border border-line px-2 py-0.5 font-mono text-[10px] uppercase text-signal">
                {u.role}
              </span>
            </li>
          ))}
        </ul>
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
  );
}
