import { useCallback, useEffect, useState } from "react";
import { Plus } from "lucide-react";

import {
  deleteTableRow,
  requireSupabase,
  toggleTableStatus,
  updateTableSortOrder,
} from "../lib/adminApi";
import { formatZodErrors, serviceSchema, slugify } from "../lib/schemas";
import { ConfirmDeleteModal } from "../components/ConfirmDeleteModal";
import { ImageUploadField } from "../components/ImageUploadField";
import { SortableList } from "../components/SortableList";
import type { ContentStatus } from "@/types/content";
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Heading,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Skeleton,
  SmartImage,
  Tag,
  Textarea,
  toast,
} from "@/components/ui";

interface ServiceAdminRow {
  id: string;
  slug: string;
  service_number: string;
  title: string;
  summary: string;
  description: string;
  cover_image_url: string;
  cover_image_alt: string;
  deliverables: string[] | null;
  workflow_highlights: string[] | null;
  sort_order: number;
  status: ContentStatus;
}

interface ServiceFormState {
  service_number: string;
  title: string;
  slug: string;
  summary: string;
  description: string;
  cover_image_url: string;
  cover_image_alt: string;
  deliverablesText: string;
  workflowHighlightsText: string;
  status: ContentStatus;
}

const EMPTY_FORM: ServiceFormState = {
  service_number: "01",
  title: "",
  slug: "",
  summary: "",
  description: "",
  cover_image_url: "",
  cover_image_alt: "",
  deliverablesText: "",
  workflowHighlightsText: "",
  status: "published",
};

function parseLines(raw: string): string[] {
  return raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

export default function ServicesScreen() {
  const [items, setItems] = useState<ServiceAdminRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<ServiceFormState>(EMPTY_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<ServiceAdminRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchRows = useCallback(async () => {
    setLoading(true);
    try {
      const client = requireSupabase();
      const { data, error } = await client
        .from("services")
        .select("*")
        .order("sort_order", { ascending: true });
      if (error) throw new Error(error.message);
      setItems((data ?? []) as ServiceAdminRow[]);
    } catch (err) {
      toast.error("Failed to load services", {
        description: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    document.title = "Services — Studio Admin";
    void fetchRows();
  }, [fetchRows]);

  const openCreate = () => {
    const nextNumber = String(items.length + 1).padStart(2, "0");
    setEditingId(null);
    setForm({ ...EMPTY_FORM, service_number: nextNumber });
    setErrors({});
    setFormOpen(true);
  };

  const openEdit = (row: ServiceAdminRow) => {
    setEditingId(row.id);
    setForm({
      service_number: row.service_number,
      title: row.title,
      slug: row.slug,
      summary: row.summary,
      description: row.description,
      cover_image_url: row.cover_image_url ?? "",
      cover_image_alt: row.cover_image_alt ?? "",
      deliverablesText: (row.deliverables ?? []).join("\n"),
      workflowHighlightsText: (row.workflow_highlights ?? []).join("\n"),
      status: row.status,
    });
    setErrors({});
    setFormOpen(true);
  };

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();
    setErrors({});

    const payload = {
      service_number: form.service_number,
      title: form.title,
      slug: form.slug,
      summary: form.summary,
      description: form.description,
      cover_image_url: form.cover_image_url,
      cover_image_alt: form.cover_image_alt,
      deliverables: parseLines(form.deliverablesText),
      workflow_highlights: parseLines(form.workflowHighlightsText),
      status: form.status,
    };

    const parsed = serviceSchema.safeParse(payload);
    if (!parsed.success) {
      setErrors(formatZodErrors(parsed.error));
      toast.error("Please fix highlighted service fields.");
      return;
    }

    setSaving(true);
    try {
      const client = requireSupabase();
      if (editingId) {
        const { error } = await client
          .from("services")
          .update(parsed.data)
          .eq("id", editingId);
        if (error) throw new Error(error.message);
        toast.success("Service updated");
      } else {
        const { error } = await client.from("services").insert({
          ...parsed.data,
          sort_order: items.length + 1,
        });
        if (error) throw new Error(error.message);
        toast.success("Service created");
      }
      setFormOpen(false);
      await fetchRows();
    } catch (err) {
      toast.error("Could not save service", {
        description: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setSaving(false);
    }
  };

  const handleReorder = async (reordered: ServiceAdminRow[]) => {
    setItems(reordered);
    try {
      await updateTableSortOrder(
        "services",
        reordered.map((r) => r.id),
      );
      toast.success("Service order saved");
    } catch (err) {
      toast.error("Failed to reorder services", {
        description: err instanceof Error ? err.message : undefined,
      });
      void fetchRows();
    }
  };

  const handleToggleStatus = async (row: ServiceAdminRow) => {
    const next: ContentStatus = row.status === "published" ? "draft" : "published";
    try {
      await toggleTableStatus("services", row.id, next);
      setItems((prev) =>
        prev.map((item) => (item.id === row.id ? { ...item, status: next } : item)),
      );
      toast.success(`Service marked as ${next}`);
    } catch (err) {
      toast.error("Status update failed", {
        description: err instanceof Error ? err.message : undefined,
      });
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteTableRow("services", deleteTarget.id);
      toast.success("Service deleted");
      setDeleteTarget(null);
      await fetchRows();
    } catch (err) {
      toast.error("Delete failed", {
        description: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <Heading
          as="h1"
          size="h1"
          eyebrow="Capabilities"
          lead="Manage studio production units shown on Home and /services."
        >
          Services
        </Heading>

        <Button type="button" variant="primary" onClick={openCreate}>
          <Plus />
          New Service
        </Button>
      </div>

      {formOpen && (
        <Card variant="framed">
          <CardHeader>
            <CardTitle>
              {editingId ? "Edit Service Unit" : "Create Service Unit"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSave} noValidate className="flex flex-col gap-5">
              <div className="grid gap-4 sm:grid-cols-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-foreground">
                    Unit Number *
                  </label>
                  <Input
                    value={form.service_number}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        service_number: e.target.value,
                      }))
                    }
                    placeholder="01"
                    aria-invalid={Boolean(errors.service_number)}
                  />
                  {errors.service_number && (
                    <p className="text-xs text-destructive">
                      {errors.service_number}
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-1.5 sm:col-span-2">
                  <label className="text-xs font-medium text-foreground">
                    Service Title *
                  </label>
                  <Input
                    value={form.title}
                    onChange={(e) => {
                      const title = e.target.value;
                      setForm((prev) => ({
                        ...prev,
                        title,
                        slug: editingId ? prev.slug : slugify(title),
                      }));
                    }}
                    placeholder="Series & Film Production"
                    aria-invalid={Boolean(errors.title)}
                  />
                  {errors.title && (
                    <p className="text-xs text-destructive">{errors.title}</p>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-foreground">
                    Status
                  </label>
                  <Select
                    value={form.status}
                    onValueChange={(v) =>
                      setForm((prev) => ({ ...prev, status: v as ContentStatus }))
                    }
                  >
                    <SelectTrigger aria-label="Status">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="published">Published</SelectItem>
                      <SelectItem value="draft">Draft</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-foreground">
                    URL Slug *
                  </label>
                  <Input
                    value={form.slug}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, slug: e.target.value }))
                    }
                    placeholder="series-film-production"
                    aria-invalid={Boolean(errors.slug)}
                  />
                  {errors.slug && (
                    <p className="text-xs text-destructive">{errors.slug}</p>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-foreground">
                    Short Summary *
                  </label>
                  <Input
                    value={form.summary}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, summary: e.target.value }))
                    }
                    placeholder="Turnkey script-to-master production for episodic series and commercials."
                    aria-invalid={Boolean(errors.summary)}
                  />
                  {errors.summary && (
                    <p className="text-xs text-destructive">{errors.summary}</p>
                  )}
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-foreground">
                  Full Description *
                </label>
                <Textarea
                  value={form.description}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, description: e.target.value }))
                  }
                  className="min-h-24"
                  aria-invalid={Boolean(errors.description)}
                />
                {errors.description && (
                  <p className="text-xs text-destructive">{errors.description}</p>
                )}
              </div>

              <ImageUploadField
                label="Service Cover Image"
                folder="services"
                aspectRatio="16/9"
                url={form.cover_image_url}
                alt={form.cover_image_alt}
                onUrlChange={(url) =>
                  setForm((prev) => ({ ...prev, cover_image_url: url }))
                }
                onAltChange={(alt) =>
                  setForm((prev) => ({ ...prev, cover_image_alt: alt }))
                }
                urlError={errors.cover_image_url}
                altError={errors.cover_image_alt}
                helperText="Recommended 16:9 frame (compressed to WebP, max 2000px)."
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-foreground">
                    Deliverables (one per line)
                  </label>
                  <Textarea
                    value={form.deliverablesText}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        deliverablesText: e.target.value,
                      }))
                    }
                    placeholder={"4K / UHD Master\nSocial Cutdowns\nClean Split Tracks"}
                    className="min-h-28 font-mono text-xs"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-foreground">
                    Workflow Highlights (one per line)
                  </label>
                  <Textarea
                    value={form.workflowHighlightsText}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        workflowHighlightsText: e.target.value,
                      }))
                    }
                    placeholder={"Line production in Mumbai\nMulti-cam cinema package"}
                    className="min-h-28 font-mono text-xs"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2.5">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setFormOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" variant="primary" isLoading={saving}>
                  {editingId ? "Save Changes" : "Create Service"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {loading ? (
        <div className="flex flex-col gap-2.5">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
        </div>
      ) : (
        <SortableList
          items={items}
          emptyMessage="No services configured yet."
          previewHref={(svc) => `/services?preview=1#${svc.slug}`}
          onReorder={handleReorder}
          onToggleStatus={handleToggleStatus}
          onEdit={openEdit}
          onDelete={setDeleteTarget}
          renderSummary={(svc) => (
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="hidden sm:block w-16 shrink-0 overflow-hidden rounded-xs border border-border">
                <SmartImage
                  src={svc.cover_image_url}
                  alt={svc.cover_image_alt || svc.title}
                  aspectRatio="16/9"
                  compactPlaceholder
                />
              </div>
              <div className="flex flex-col gap-0.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Tag variant="gold" mono>
                    UNIT {svc.service_number}
                  </Tag>
                  <span className="font-display text-base font-medium text-foreground">
                    {svc.title}
                  </span>
                </div>
                <p className="font-sans text-xs text-ink-muted truncate max-w-xl">
                  {svc.summary}
                </p>
              </div>
            </div>
          )}
        />
      )}

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete Service"
        itemName={deleteTarget?.title ?? ""}
        isDeleting={deleting}
        onConfirm={handleDelete}
      />
    </div>
  );
}
