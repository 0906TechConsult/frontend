"use client";

import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import type { FaqRecord, ProjectRecord, ServiceRecord } from "@/lib/api/types";
import { cn } from "@/lib/cn";
import { adminApi } from "./portalApi";
import { ConfirmActionModal, PortalModal } from "./PortalModal";

type CmsSection = "services" | "faqs" | "projects";

export function CmsTab({ onError }: { onError: (msg: string) => void }) {
  const [section, setSection] = useState<CmsSection>("services");
  const [services, setServices] = useState<ServiceRecord[]>([]);
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [faqs, setFaqs] = useState<FaqRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const [serviceModalOpen, setServiceModalOpen] = useState(false);
  const [newServiceTitle, setNewServiceTitle] = useState("");
  const [newServiceSlug, setNewServiceSlug] = useState("");
  const [newServiceSummary, setNewServiceSummary] = useState("");
  const [savingService, setSavingService] = useState(false);

  const [faqModalOpen, setFaqModalOpen] = useState(false);
  const [newFaqQuestion, setNewFaqQuestion] = useState("");
  const [newFaqAnswer, setNewFaqAnswer] = useState("");
  const [savingFaq, setSavingFaq] = useState(false);

  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [projTitle, setProjTitle] = useState("");
  const [projSlug, setProjSlug] = useState("");
  const [projClient, setProjClient] = useState("");
  const [projIndustry, setProjIndustry] = useState("Real Estate");
  const [projSummary, setProjSummary] = useState("");
  const [projOutcomes, setProjOutcomes] = useState("");
  const [projFeatured, setProjFeatured] = useState(true);
  const [savingProject, setSavingProject] = useState(false);

  const [pendingDelete, setPendingDelete] = useState<{
    type: "services" | "faqs" | "projects";
    id: string;
    label: string;
  } | null>(null);

  const loadCms = useCallback(async () => {
    setLoading(true);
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
      onError(err instanceof Error ? err.message : "Failed to load content.");
    } finally {
      setLoading(false);
    }
  }, [onError]);

  useEffect(() => {
    let active = true;
    Promise.all([
      adminApi<{ services: ServiceRecord[] }>("services"),
      adminApi<{ projects: ProjectRecord[] }>("projects"),
      adminApi<{ faqs: FaqRecord[] }>("faqs"),
    ])
      .then(([svcRes, projRes, faqRes]) => {
        if (!active) return;
        setServices(svcRes.services ?? []);
        setProjects(projRes.projects ?? []);
        setFaqs(faqRes.faqs ?? []);
      })
      .catch((err) => {
        if (active) {
          onError(
            err instanceof Error ? err.message : "Failed to load content."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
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
    setSavingService(true);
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
      setServiceModalOpen(false);
      await loadCms();
    } catch (err) {
      onError(err instanceof Error ? err.message : "Failed to add service.");
    } finally {
      setSavingService(false);
    }
  };

  const handleCreateFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFaqQuestion.trim() || !newFaqAnswer.trim()) return;
    setSavingFaq(true);
    try {
      await adminApi("faqs", {
        method: "POST",
        body: JSON.stringify({
          question: newFaqQuestion.trim(),
          answer: newFaqAnswer.trim(),
          is_published: true,
          sort_order: faqs.length + 1,
        }),
      });
      setNewFaqQuestion("");
      setNewFaqAnswer("");
      setFaqModalOpen(false);
      await loadCms();
    } catch (err) {
      onError(err instanceof Error ? err.message : "Failed to add FAQ.");
    } finally {
      setSavingFaq(false);
    }
  };

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projTitle.trim() || !projSlug.trim() || !projSummary.trim()) return;
    setSavingProject(true);
    try {
      const outcomes = projOutcomes
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      await adminApi("projects", {
        method: "POST",
        body: JSON.stringify({
          slug: projSlug.trim().toLowerCase(),
          title: projTitle.trim(),
          client_name: projClient.trim(),
          industry: projIndustry.trim(),
          summary: projSummary.trim(),
          outcomes: outcomes.length > 0 ? outcomes : ["Launched successfully"],
          is_featured: projFeatured,
          is_published: true,
          sort_order: projects.length + 1,
        }),
      });
      setProjTitle("");
      setProjSlug("");
      setProjClient("");
      setProjSummary("");
      setProjOutcomes("");
      setProjectModalOpen(false);
      await loadCms();
    } catch (err) {
      onError(err instanceof Error ? err.message : "Failed to add project.");
    } finally {
      setSavingProject(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    try {
      await adminApi(`${pendingDelete.type}/${pendingDelete.id}`, {
        method: "DELETE",
      });
      setPendingDelete(null);
      await loadCms();
    } catch (err) {
      onError(err instanceof Error ? err.message : "Delete failed.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-line bg-surface p-5">
          <p className="font-mono text-[11px] uppercase tracking-wider text-light-muted">
            Services
          </p>
          <p className="mt-2 text-2xl font-semibold text-light">
            {services.length}
          </p>
          <p className="mt-1 text-xs text-light-muted">
            Synced to your public website
          </p>
        </div>
        <div className="rounded-2xl border border-line bg-surface p-5">
          <p className="font-mono text-[11px] uppercase tracking-wider text-light-muted">
            FAQs
          </p>
          <p className="mt-2 text-2xl font-semibold text-light">{faqs.length}</p>
          <p className="mt-1 text-xs text-light-muted">
            Published on the homepage FAQ
          </p>
        </div>
        <div className="rounded-2xl border border-line bg-surface p-5">
          <p className="font-mono text-[11px] uppercase tracking-wider text-light-muted">
            Published Projects
          </p>
          <p className="mt-2 text-2xl font-semibold text-light">
            {projects.length}
          </p>
          <p className="mt-1 text-xs text-light-muted">
            Live portfolio showcases
          </p>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5 rounded-xl border border-line bg-canvas p-1">
          {(
            [
              { id: "services", label: `Services (${services.length})` },
              { id: "faqs", label: `FAQs (${faqs.length})` },
              { id: "projects", label: `Projects (${projects.length})` },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSection(t.id)}
              className={cn(
                "cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium transition-colors",
                section === t.id
                  ? "bg-signal text-white"
                  : "text-light-muted hover:text-light"
              )}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => void loadCms()}
            disabled={loading}
          >
            {loading ? "Refreshing..." : "Refresh"}
          </Button>
          {section === "services" && (
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={() => setServiceModalOpen(true)}
            >
              + Add Service
            </Button>
          )}
          {section === "faqs" && (
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={() => setFaqModalOpen(true)}
            >
              + Add FAQ
            </Button>
          )}
          {section === "projects" && (
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={() => setProjectModalOpen(true)}
            >
              + Add Project
            </Button>
          )}
        </div>
      </div>

      {/* Services View */}
      {section === "services" && (
        <section className="overflow-hidden rounded-2xl border border-line bg-surface">
          {services.length === 0 ? (
            <div className="p-10 text-center">
              <p className="text-sm font-medium text-light">
                No services published yet
              </p>
              <p className="mt-1 text-xs text-light-muted">
                Click <strong>+ Add Service</strong> to publish a service to
                your website.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-line">
              {services.map((svc) => (
                <div
                  key={svc.id}
                  className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="text-sm font-semibold text-light">
                      {svc.title}
                    </p>
                    <p className="mt-0.5 text-xs text-light-muted">
                      {svc.summary}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() =>
                      setPendingDelete({
                        type: "services",
                        id: svc.id,
                        label: svc.title,
                      })
                    }
                  >
                    Remove
                  </Button>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* FAQs View */}
      {section === "faqs" && (
        <section className="overflow-hidden rounded-2xl border border-line bg-surface">
          {faqs.length === 0 ? (
            <div className="p-10 text-center">
              <p className="text-sm font-medium text-light">
                No FAQs published yet
              </p>
              <p className="mt-1 text-xs text-light-muted">
                Questions added here appear live on the homepage FAQ section.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-line">
              {faqs.map((faq) => (
                <div
                  key={faq.id}
                  className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="max-w-3xl">
                    <p className="text-sm font-semibold text-light">
                      {faq.question}
                    </p>
                    <p className="mt-1 text-xs text-light-muted">
                      {faq.answer}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() =>
                      setPendingDelete({
                        type: "faqs",
                        id: faq.id,
                        label: faq.question,
                      })
                    }
                  >
                    Remove
                  </Button>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Projects View */}
      {section === "projects" && (
        <section className="overflow-hidden rounded-2xl border border-line bg-surface">
          {projects.length === 0 ? (
            <div className="p-10 text-center">
              <p className="text-sm font-medium text-light">
                No published projects yet
              </p>
              <p className="mt-1 text-xs text-light-muted">
                Published portfolio items sync automatically with your public
                Projects page.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-line">
              {projects.map((p) => (
                <div
                  key={p.id}
                  className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="text-sm font-semibold text-light">
                      {p.title}
                    </p>
                    <p className="mt-0.5 text-xs text-light-muted">
                      {p.industry || "Client Project"} &bull; {p.summary}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() =>
                      setPendingDelete({
                        type: "projects",
                        id: p.id,
                        label: p.title,
                      })
                    }
                  >
                    Remove
                  </Button>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Add Service Modal */}
      <PortalModal
        open={serviceModalOpen}
        onClose={() => setServiceModalOpen(false)}
        eyebrow="Website Content"
        title="Add New Service"
        description="Published immediately to your public website."
      >
        <form
          onSubmit={(e) => void handleCreateService(e)}
          className="space-y-4"
        >
          <label className="block space-y-1">
            <span className="text-xs font-medium text-light">Service Name</span>
            <input
              type="text"
              required
              value={newServiceTitle}
              onChange={(e) => setNewServiceTitle(e.target.value)}
              placeholder="e.g. Cloud Infrastructure Audit"
              className="w-full rounded-xl border border-line bg-canvas px-3 py-2 text-xs text-light focus:border-signal focus:outline-none"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-medium text-light">URL Name</span>
            <input
              type="text"
              required
              value={newServiceSlug}
              onChange={(e) => setNewServiceSlug(e.target.value)}
              placeholder="e.g. cloud-audit"
              className="w-full rounded-xl border border-line bg-canvas px-3 py-2 text-xs text-light focus:border-signal focus:outline-none"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-medium text-light">Summary</span>
            <textarea
              rows={3}
              required
              value={newServiceSummary}
              onChange={(e) => setNewServiceSummary(e.target.value)}
              placeholder="Short description shown on the website..."
              className="w-full rounded-xl border border-line bg-canvas px-3 py-2 text-xs text-light focus:border-signal focus:outline-none"
            />
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setServiceModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={savingService}
            >
              {savingService ? "Publishing..." : "Publish Service"}
            </Button>
          </div>
        </form>
      </PortalModal>

      {/* Add FAQ Modal */}
      <PortalModal
        open={faqModalOpen}
        onClose={() => setFaqModalOpen(false)}
        eyebrow="Website Content"
        title="Add New FAQ"
        description="Published immediately to your homepage FAQ section."
      >
        <form onSubmit={(e) => void handleCreateFaq(e)} className="space-y-4">
          <label className="block space-y-1">
            <span className="text-xs font-medium text-light">Question</span>
            <input
              type="text"
              required
              value={newFaqQuestion}
              onChange={(e) => setNewFaqQuestion(e.target.value)}
              placeholder="e.g. How long does a custom portal take?"
              className="w-full rounded-xl border border-line bg-canvas px-3 py-2 text-xs text-light focus:border-signal focus:outline-none"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-medium text-light">Answer</span>
            <textarea
              rows={4}
              required
              value={newFaqAnswer}
              onChange={(e) => setNewFaqAnswer(e.target.value)}
              placeholder="Clear, plain-English answer..."
              className="w-full rounded-xl border border-line bg-canvas px-3 py-2 text-xs text-light focus:border-signal focus:outline-none"
            />
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setFaqModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={savingFaq}
            >
              {savingFaq ? "Publishing..." : "Publish FAQ"}
            </Button>
          </div>
        </form>
      </PortalModal>

      {/* Add Project Modal */}
      <PortalModal
        open={projectModalOpen}
        onClose={() => setProjectModalOpen(false)}
        eyebrow="Website Content"
        title="Add New Project"
        description="Published immediately to your public Projects page."
        maxWidthClass="max-w-lg"
      >
        <form
          onSubmit={(e) => void handleCreateProject(e)}
          className="space-y-4"
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block space-y-1">
              <span className="text-xs font-medium text-light">
                Project Title
              </span>
              <input
                type="text"
                required
                value={projTitle}
                onChange={(e) => setProjTitle(e.target.value)}
                placeholder="e.g. Dexta Africa Portal"
                className="w-full rounded-xl border border-line bg-canvas px-3 py-2 text-xs text-light focus:border-signal focus:outline-none"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-light">URL Name</span>
              <input
                type="text"
                required
                value={projSlug}
                onChange={(e) => setProjSlug(e.target.value)}
                placeholder="e.g. dexta-africa"
                className="w-full rounded-xl border border-line bg-canvas px-3 py-2 text-xs text-light focus:border-signal focus:outline-none"
              />
            </label>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block space-y-1">
              <span className="text-xs font-medium text-light">
                Client Name
              </span>
              <input
                type="text"
                value={projClient}
                onChange={(e) => setProjClient(e.target.value)}
                placeholder="e.g. Dexta Africa"
                className="w-full rounded-xl border border-line bg-canvas px-3 py-2 text-xs text-light focus:border-signal focus:outline-none"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-light">Industry</span>
              <input
                type="text"
                value={projIndustry}
                onChange={(e) => setProjIndustry(e.target.value)}
                placeholder="e.g. Real Estate"
                className="w-full rounded-xl border border-line bg-canvas px-3 py-2 text-xs text-light focus:border-signal focus:outline-none"
              />
            </label>
          </div>
          <label className="block space-y-1">
            <span className="text-xs font-medium text-light">Summary</span>
            <textarea
              rows={3}
              required
              value={projSummary}
              onChange={(e) => setProjSummary(e.target.value)}
              placeholder="Short overview of what we built and why it mattered..."
              className="w-full rounded-xl border border-line bg-canvas px-3 py-2 text-xs text-light focus:border-signal focus:outline-none"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-medium text-light">
              Key Results (comma-separated)
            </span>
            <input
              type="text"
              value={projOutcomes}
              onChange={(e) => setProjOutcomes(e.target.value)}
              placeholder="Modern website, Client portal, Email marketing"
              className="w-full rounded-xl border border-line bg-canvas px-3 py-2 text-xs text-light focus:border-signal focus:outline-none"
            />
          </label>
          <label className="flex cursor-pointer items-center gap-2 text-xs text-light">
            <input
              type="checkbox"
              checked={projFeatured}
              onChange={(e) => setProjFeatured(e.target.checked)}
              className="h-4 w-4 accent-signal"
            />
            Feature this project on the website
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setProjectModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={savingProject}
            >
              {savingProject ? "Publishing..." : "Publish Project"}
            </Button>
          </div>
        </form>
      </PortalModal>

      <ConfirmActionModal
        open={Boolean(pendingDelete)}
        onClose={() => setPendingDelete(null)}
        onConfirm={handleConfirmDelete}
        title="Remove this item?"
        description={
          pendingDelete
            ? `This will remove "${pendingDelete.label}" from your website immediately.`
            : ""
        }
        confirmLabel="Remove"
      />
    </div>
  );
}
