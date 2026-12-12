"use client";

import { useEffect, useState } from "react";
import type { AuditLogRecord } from "@/lib/api/types";
import { adminApi } from "./portalApi";

export function AuditTab({ onError }: { onError: (msg: string) => void }) {
  const [auditLogs, setAuditLogs] = useState<AuditLogRecord[]>([]);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await adminApi<{ audit_logs: AuditLogRecord[] }>(
          "audit-logs?limit=50"
        );
        if (active) setAuditLogs(res.audit_logs ?? []);
      } catch (err) {
        if (active) {
          onError(
            err instanceof Error ? err.message : "Failed to load audit logs."
          );
        }
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [onError]);

  return (
    <section className="overflow-hidden rounded-xl border border-line bg-surface">
      <div className="border-b border-line px-6 py-4">
        <h2 className="text-lg font-semibold text-light">
          Immutable Audit Trail
        </h2>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-line bg-canvas font-mono text-[11px] uppercase text-light-muted">
            <tr>
              <th className="px-4 py-3">Timestamp</th>
              <th className="px-4 py-3">Action</th>
              <th className="px-4 py-3">Resource</th>
              <th className="px-4 py-3">IP Address</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {auditLogs.map((log) => (
              <tr key={log.id} className="hover:bg-hover-surface/50">
                <td className="px-4 py-3 font-mono text-light-muted">
                  {new Date(log.created_at).toLocaleString()}
                </td>
                <td className="px-4 py-3 font-mono text-signal">
                  {log.action}
                </td>
                <td className="px-4 py-3 font-mono text-light">
                  {log.resource_type}:{log.resource_id}
                </td>
                <td className="px-4 py-3 font-mono text-light-muted">
                  {log.ip_address || "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
