"use client";

import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import type { FaqRecord, ProjectRecord, ServiceRecord } from "@/lib/api/types";
import { adminApi } from "./portalApi";

export function CmsTab({ onError }: { onError: (msg: string) => void }) {
  const [services, setServices] = useState<ServiceRecord[]>([]);
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [faqs, setFaqs] = useState<FaqRecord[]>([]);
  const [newServiceTitle, setNewServiceTitle] = useState("");
  const [newServiceSlug, setNewServiceSlug] = useState("");
  const [newServiceSummary, setNewServiceSummary] = useState("");
  const [newFaqQuestion, setNewFaqQuestion] = useState("");
  const [newFaqAnswer, setNewFaqAnswer] = useState("");

  const loadCms = useCallback(async () => {
    try {
      const [svcRes, projRes, faqRes] = await Promise.all([
        adminApi<{ services: ServiceRecord[] }>("services"),
        adminApi<{ projects: ProjectRecord[] }>("projects"),
        adminApi<{ faqs: FaqRecord[] }>("faqs"),
      ]);
      setServices(svcRes.services ?? []);
      setProjects(projRes.projects ?? []);
      setFaqs(faqRes.faqs ?? []);
    } catch (err) {
      onError(err instanceof Error ? err.message : "Failed to load CMS.");
    }
  }, [onError]);

  useEffect(() => {
    let active = true;
    async function run() {
      try {
        const [svcRes, projRes, faqRes] = await Promise.all([
          adminApi<{ services: ServiceRecord[] }>("services"),
          adminApi<{ projects: ProjectRecord[] }>("projects"),
          adminApi<{ faqs: FaqRecord[] }>("faqs"),
        ]);
        if (active) {
          setServices(svcRes.services ?? []);
          setProjects(projRes.projects ?? []);
          setFaqs(faqRes.faqs ?? []);
        }
      } catch (err) {
        if (active) {
          onError(err instanceof Error ? err.message : "Failed to load CMS.");
        }
      }
    }
    void run();
    return () => {
      active = false;
    };
  }, [onError]);

  const handleCreateService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !newServiceSlug.trim() ||
      !newServiceTitle.trim() ||
      !newServiceSummary.trim()
    ) {
      return;
    }
    try {
      await adminApi("services", {
        method: "POST",
        body: JSON.stringify({
          slug: newServiceSlug.trim().toLowerCase(),
          title: newServiceTitle.trim(),
          summary: newServiceSummary.trim(),
          deliverables: ["Architecture & Delivery"],
          is_published: true,
          sort_order: services.length + 1,
        }),
      });
      setNewServiceSlug("");
      setNewServiceTitle("");
      setNewServiceSummary("");
      await loadCms();
    } catch (err) {
      onError(err instanceof Error ? err.message : "Create service failed.");
    }
  };

  const handleDeleteService = async (id: string) => {
    try {
      await adminApi(`services/${id}`, { method: "DELETE" });
      await loadCms();
    } catch (err) {
      onError(err instanceof Error ? err.message : "Delete service failed.");
    }
  };

  const handleCreateFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFaqQuestion.trim() || !newFaqAnswer.trim()) return;
    try {
      await adminApi("faqs", {
        method: "POST",
        body: JSON.stringify({
          category: "general",
          question: newFaqQuestion.trim(),
          answer: newFaqAnswer.trim(),
          is_published: true,
          sort_order: faqs.length + 1,
        }),
      });
      setNewFaqQuestion("");
      setNewFaqAnswer("");
      await loadCms();
    } catch (err) {
      onError(err instanceof Error ? err.message : "Create FAQ failed.");
    }
  };

  const handleDeleteFaq = async (id: string) => {
    try {
      await adminApi(`faqs/${id}`, { method: "DELETE" });
      await loadCms();
    } catch (err) {
      onError(err instanceof Error ? err.message : "Delete FAQ failed.");
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <section className="rounded-xl border border-line bg-surface p-6">
        <h2 className="text-lg font-semibold text-light">
          Services ({services.length})
        </h2>
        <form onSubmit={handleCreateService} className="mt-4 space-y-3">
          <div className="grid gap-2 sm:grid-cols-2">
            <input
              type="text"
              placeholder="slug (e.g. cloud-audit)"
              value={newServiceSlug}
              onChange={(e) => setNewServiceSlug(e.target.value)}
              className="rounded-lg border border-line bg-canvas px-3 py-2 text-xs text-light"
            />
            <input
              type="text"
              placeholder="Service title"
              value={newServiceTitle}
              onChange={(e) => setNewServiceTitle(e.target.value)}
              className="rounded-lg border border-line bg-canvas px-3 py-2 text-xs text-light"
            />
          </div>
          <input
            type="text"
            placeholder="Summary description"
            value={newServiceSummary}
            onChange={(e) => setNewServiceSummary(e.target.value)}
            className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-xs text-light"
          />
          <Button type="submit" variant="primary" size="sm">
            Add Service
          </Button>
        </form>

        <ul className="mt-5 divide-y divide-line border-t border-line">
          {services.map((svc) => (
            <li
              key={svc.id}
              className="flex items-center justify-between gap-3 py-3 text-xs"
            >
              <div>
                <p className="font-semibold text-light">{svc.title}</p>
                <p className="font-mono text-[11px] text-light-muted">
                  /{svc.slug}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void handleDeleteService(svc.id)}
                className="font-mono text-rose-400 hover:underline"
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      </section>

      <div className="space-y-8">
        <section className="rounded-xl border border-line bg-surface p-6">
          <h2 className="text-lg font-semibold text-light">
            FAQs ({faqs.length})
          </h2>
          <form onSubmit={handleCreateFaq} className="mt-4 space-y-3">
            <input
              type="text"
              placeholder="Question"
              value={newFaqQuestion}
              onChange={(e) => setNewFaqQuestion(e.target.value)}
              className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-xs text-light"
            />
            <textarea
              rows={2}
              placeholder="Answer"
              value={newFaqAnswer}
              onChange={(e) => setNewFaqAnswer(e.target.value)}
              className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-xs text-light"
            />
            <Button type="submit" variant="primary" size="sm">
              Add FAQ
            </Button>
          </form>

          <ul className="mt-5 divide-y divide-line border-t border-line">
            {faqs.map((f) => (
              <li
                key={f.id}
                className="flex items-start justify-between gap-3 py-3 text-xs"
              >
                <p className="font-medium text-light">{f.question}</p>
                <button
                  type="button"
                  onClick={() => void handleDeleteFaq(f.id)}
                  className="shrink-0 font-mono text-rose-400 hover:underline"
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-xl border border-line bg-surface p-6">
          <h2 className="text-lg font-semibold text-light">
            Published Projects ({projects.length})
          </h2>
          <ul className="mt-4 divide-y divide-line">
            {projects.map((p) => (
              <li key={p.id} className="py-2.5 text-xs">
                <p className="font-semibold text-light">{p.title}</p>
                <p className="font-mono text-[11px] text-light-muted">
                  /projects/{p.slug} • {p.industry || "Enterprise"}
                </p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
