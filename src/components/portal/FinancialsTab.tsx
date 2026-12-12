"use client";

import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";
import { CheckIcon } from "@/components/ui/Icons";
import type { FinancialRecord, FinancialStatus } from "@/lib/api/types";
import { cn } from "@/lib/cn";
import { adminApi } from "./portalApi";
import { RevenueTrendChart } from "./PortalCharts";

function formatMoney(cents: number, currency = "NGN") {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(cents / 100);
}

export function FinancialsTab({ onError }: { onError: (msg: string) => void }) {
  const [records, setRecords] = useState<FinancialRecord[]>([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [clientName, setClientName] = useState("");
  const [description, setDescription] = useState("");
  const [amountMajor, setAmountMajor] = useState("");
  const [currency, setCurrency] = useState<"NGN" | "USD">("NGN");
  const [dueDate, setDueDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const params = new URLSearchParams();
        if (statusFilter) params.set("status", statusFilter);
        const res = await adminApi<{ financials: FinancialRecord[] }>(
          `financials?${params.toString()}`
        );
        if (active) setRecords(res.financials ?? []);
      } catch (err) {
        if (active) {
          onError(
            err instanceof Error
              ? err.message
              : "Failed to load financial records."
          );
        }
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [statusFilter, onError]);

  const summary = useMemo(() => {
    let paid = 0;
    let pending = 0;
    let overdue = 0;
    for (const r of records) {
      if (r.status === "paid") paid += r.amount_cents;
      else if (r.status === "overdue") overdue += r.amount_cents;
      else pending += r.amount_cents;
    }
    const total = paid + pending + overdue;
    const rate = total > 0 ? Math.round((paid / total) * 100) : 0;
    return { paid, pending, overdue, total, rate };
  }, [records]);

  const chartData = useMemo(() => {
    return records.slice(0, 4).map((r) => ({
      label: r.client_name.split(" ")[0] || r.invoice_number,
      paid: r.status === "paid" ? r.amount_cents / 100 : 0,
      pending: r.status !== "paid" ? r.amount_cents / 100 : 0,
    }));
  }, [records]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(amountMajor);
    if (!clientName.trim() || !description.trim() || !Number.isFinite(num) || num <= 0) {
      onError("Enter valid client name, description, and positive amount.");
      return;
    }
    setCreating(true);
    try {
      const created = await adminApi<FinancialRecord>("financials", {
        method: "POST",
        body: JSON.stringify({
          client_name: clientName.trim(),
          description: description.trim(),
          currency,
          amount_cents: Math.round(num * 100),
          status: "pending",
          due_date: dueDate,
        }),
      });
      setRecords((prev) => [created, ...prev]);
      setClientName("");
      setDescription("");
      setAmountMajor("");
    } catch (err) {
      onError(
        err instanceof Error ? err.message : "Failed to create invoice."
      );
    } finally {
      setCreating(false);
    }
  };

  const handleStatusUpdate = async (id: string, status: FinancialStatus) => {
    try {
      const updated = await adminApi<FinancialRecord>(
        `financials/${id}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({ status }),
        }
      );
      setRecords((prev) => prev.map((r) => (r.id === id ? updated : r)));
    } catch (err) {
      onError(
        err instanceof Error ? err.message : "Failed to update invoice status."
      );
    }
  };

  const handleExportCsv = () => {
    const header = [
      "Invoice",
      "Client",
      "Description",
      "Currency",
      "Amount",
      "Status",
      "Due Date",
    ];
    const rows = records.map((r) => [
      r.invoice_number,
      `"${r.client_name.replace(/"/g, '""')}"`,
      `"${r.description.replace(/"/g, '""')}"`,
      r.currency,
      (r.amount_cents / 100).toFixed(2),
      r.status,
      r.due_date,
    ]);
    const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `0906-financials-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Financial KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-line bg-surface p-5">
          <p className="font-mono text-[11px] tracking-wider text-light-muted uppercase">
            Total Collected
          </p>
          <p className="mt-2 text-2xl font-bold text-light">
            {formatMoney(summary.paid)}
          </p>
          <p className="mt-1 font-mono text-[11px] text-emerald">
            Verified settled invoices
          </p>
        </div>

        <div className="rounded-2xl border border-line bg-surface p-5">
          <p className="font-mono text-[11px] tracking-wider text-light-muted uppercase">
            Outstanding / Pending
          </p>
          <p className="mt-2 text-2xl font-bold text-light">
            {formatMoney(summary.pending + summary.overdue)}
          </p>
          <p className="mt-1 font-mono text-[11px] text-signal">
            Awaiting settlement
          </p>
        </div>

        <div className="rounded-2xl border border-line bg-surface p-5">
          <p className="font-mono text-[11px] tracking-wider text-light-muted uppercase">
            Total Billed Volume
          </p>
          <p className="mt-2 text-2xl font-bold text-light">
            {formatMoney(summary.total)}
          </p>
          <p className="mt-1 font-mono text-[11px] text-light-muted">
            Across {records.length} invoices
          </p>
        </div>

        <div className="rounded-2xl border border-line bg-surface p-5">
          <p className="font-mono text-[11px] tracking-wider text-light-muted uppercase">
            Collection Rate
          </p>
          <p className="mt-2 text-2xl font-bold text-light">
            {summary.rate}%
          </p>
          <p className="mt-1 font-mono text-[11px] text-emerald">
            Payment realization
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Revenue & Cashflow Chart */}
        <section className="rounded-2xl border border-line bg-surface p-6 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-light">
                Client Billing &amp; Cashflow
              </h2>
              <p className="text-xs text-light-muted">
                Collected vs. pending amounts across recent client invoices.
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleExportCsv}
            >
              Export CSV
            </Button>
          </div>
          {chartData.length > 0 ? (
            <RevenueTrendChart data={chartData} />
          ) : (
            <p className="py-12 text-center text-xs text-light-muted">
              No financial records yet.
            </p>
          )}
        </section>

        {/* Create Invoice Form */}
        <form
          onSubmit={handleCreate}
          className="space-y-3 rounded-2xl border border-line bg-surface p-6 lg:col-span-5"
        >
          <div>
            <h2 className="text-base font-semibold text-light">
              Create Invoice / Payment
            </h2>
            <p className="mt-0.5 text-xs text-light-muted">
              Log a new client milestone invoice or retainer billing record.
            </p>
          </div>

          <input
            type="text"
            required
            placeholder="Client Name (e.g. MERP Services)"
            value={clientName}
            onChange={(e) => setClientName(e.target.value)}
            className="block min-h-10 w-full rounded-lg border border-line bg-canvas px-3 py-2 text-xs text-light"
          />
          <input
            type="text"
            required
            placeholder="Milestone / Service Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="block min-h-10 w-full rounded-lg border border-line bg-canvas px-3 py-2 text-xs text-light"
          />
          <div className="grid gap-2.5 sm:grid-cols-3">
            <select
              aria-label="Currency"
              value={currency}
              onChange={(e) => setCurrency(e.target.value as "NGN" | "USD")}
              className="block min-h-10 w-full rounded-lg border border-line bg-canvas px-3 py-2 font-mono text-xs text-light"
            >
              <option value="NGN">NGN</option>
              <option value="USD">USD</option>
            </select>
            <input
              type="number"
              min="1"
              step="any"
              required
              placeholder="Amount"
              value={amountMajor}
              onChange={(e) => setAmountMajor(e.target.value)}
              className="block min-h-10 w-full rounded-lg border border-line bg-canvas px-3 py-2 text-xs text-light"
            />
            <input
              type="date"
              required
              aria-label="Due Date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="block min-h-10 w-full rounded-lg border border-line bg-canvas px-3 py-2 text-xs text-light"
            />
          </div>
          <Button
            type="submit"
            variant="primary"
            size="sm"
            disabled={creating}
            className="w-full"
          >
            {creating ? "Creating..." : "Create Invoice Record"}
          </Button>
        </form>
      </div>

      {/* Invoices Ledger Table */}
      <section className="overflow-hidden rounded-2xl border border-line bg-surface">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-6 py-4">
          <h2 className="text-base font-semibold text-light">
            Invoices &amp; Ledger ({records.length})
          </h2>
          <select
            aria-label="Filter invoices by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-line bg-canvas px-2.5 py-1.5 font-mono text-xs text-light"
          >
            <option value="">All Statuses</option>
            <option value="paid">Paid</option>
            <option value="pending">Pending</option>
            <option value="overdue">Overdue</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-line bg-canvas font-mono text-[11px] text-light-muted uppercase">
              <tr>
                <th className="px-5 py-3">Invoice</th>
                <th className="px-5 py-3">Client</th>
                <th className="px-5 py-3">Description</th>
                <th className="px-5 py-3">Amount</th>
                <th className="px-5 py-3">Due Date</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {records.map((rec) => (
                <tr key={rec.id} className="hover:bg-hover-surface/40">
                  <td className="px-5 py-3.5 font-mono font-semibold text-light">
                    {rec.invoice_number}
                  </td>
                  <td className="px-5 py-3.5 font-medium text-light">
                    {rec.client_name}
                  </td>
                  <td className="px-5 py-3.5 text-light-muted">
                    {rec.description}
                  </td>
                  <td className="px-5 py-3.5 font-mono font-semibold text-light">
                    {formatMoney(rec.amount_cents, rec.currency)}
                  </td>
                  <td className="px-5 py-3.5 font-mono text-light-muted">
                    {rec.due_date}
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={cn(
                        "inline-flex rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase",
                        rec.status === "paid"
                          ? "border-emerald/40 bg-emerald/10 text-emerald"
                          : rec.status === "overdue"
                            ? "border-rose-400/40 bg-rose-500/10 text-rose-400"
                            : "border-signal/40 bg-signal-soft text-signal"
                      )}
                    >
                      {rec.status}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    {rec.status !== "paid" ? (
                      <button
                        type="button"
                        onClick={() => void handleStatusUpdate(rec.id, "paid")}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-emerald/40 bg-emerald/10 px-3 py-1 font-mono text-[10px] font-semibold text-emerald hover:bg-emerald hover:text-white"
                      >
                        <CheckIcon className="h-3 w-3" />
                        <span>Mark Paid</span>
                      </button>
                    ) : (
                      <span className="font-mono text-[11px] text-light-muted">
                        Settled
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
