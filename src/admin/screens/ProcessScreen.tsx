import { useCallback, useEffect, useState } from "react";
import { Plus } from "lucide-react";

import {
  deleteTableRow,
  requireSupabase,
  toggleTableStatus,
  updateTableSortOrder,
} from "../lib/adminApi";
import { formatZodErrors, processStepSchema, slugify } from "../lib/schemas";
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

interface ProcessAdminRow {
  id: string;
  slug: string;
  step_number: string;
  title: string;
  subtitle: string;
  duration_badge: string;
  description: string;
  deliverables: string[] | null;
  image_url: string;
  image_alt: string;
  sort_order: number;
  status: ContentStatus;
}

interface ProcessFormState {
  step_number: string;
  title: string;
  slug: string;
  subtitle: string;
  duration_badge: string;
  description: string;
  deliverablesText: string;
  image_url: string;
  image_alt: string;
  status: ContentStatus;
}

const EMPTY_FORM: ProcessFormState = {
  step_number: "01",
  title: "",
  slug: "",
  subtitle: "",
  duration_badge: "",
  description: "",
  deliverablesText: "",
  image_url: "",
  image_alt: "",
  status: "published",
};

function parseLines(raw: string): string[] {
  return raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

export default function ProcessScreen() {
  const [items, setItems] = useState<ProcessAdminRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<ProcessFormState>(EMPTY_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<ProcessAdminRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchRows = useCallback(async () => {
    setLoading(true);
    try {
      const client = requireSupabase();
      const { data, error } = await client
        .from("process_steps")
        .select("*")
        .order("sort_order", { ascending: true });
      if (error) throw new Error(error.message);
      setItems((data ?? []) as ProcessAdminRow[]);
    } catch (err) {
      toast.error("Failed to load process steps", {
        description: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    document.title = "Process Steps — Studio Admin";
    void fetchRows();
  }, [fetchRows]);

  const openCreate = () => {
    const nextNumber = String(items.length + 1).padStart(2, "0");
    setEditingId(null);
    setForm({ ...EMPTY_FORM, step_number: nextNumber });
    setErrors({});
    setFormOpen(true);
  };

  const openEdit = (row: ProcessAdminRow) => {
    setEditingId(row.id);
    setForm({
      step_number: row.step_number,
      title: row.title,
      slug: row.slug,
      subtitle: row.subtitle ?? "",
      duration_badge: row.duration_badge ?? "",
      description: row.description ?? "",
      deliverablesText: (row.deliverables ?? []).join("\n"),
      image_url: row.image_url ?? "",
      image_alt: row.image_alt ?? "",
      status: row.status,
    });
    setErrors({});
    setFormOpen(true);
  };

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();
    setErrors({});

    const payload = {
      step_number: form.step_number,
      title: form.title,
      slug: form.slug,
      subtitle: form.subtitle,
      duration_badge: form.duration_badge,
      description: form.description,
      deliverables: parseLines(form.deliverablesText),
      image_url: form.image_url,
      image_alt: form.image_alt,
      status: form.status,
    };

    const parsed = processStepSchema.safeParse(payload);
    if (!parsed.success) {
      setErrors(formatZodErrors(parsed.error));
      toast.error("Please fix highlighted process step fields.");
      return;
    }

    setSaving(true);
    try {
      const client = requireSupabase();
      if (editingId) {
        const { error } = await client
          .from("process_steps")
          .update(parsed.data)
          .eq("id", editingId);
        if (error) throw new Error(error.message);
        toast.success("Process step updated");
      } else {
        const { error } = await client.from("process_steps").insert({
          ...parsed.data,
          sort_order: items.length + 1,
        });
        if (error) throw new Error(error.message);
        toast.success("Process step created");
      }
      setFormOpen(false);
      await fetchRows();
    } catch (err) {
      toast.error("Could not save process step", {
        description: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setSaving(false);
    }
  };

  const handleReorder = async (reordered: ProcessAdminRow[]) => {
    setItems(reordered);
    try {
      await updateTableSortOrder(
        "process_steps",
        reordered.map((r) => r.id),
      );
      toast.success("Process gate order saved");
    } catch (err) {
      toast.error("Failed to reorder process steps", {
        description: err instanceof Error ? err.message : undefined,
      });
      void fetchRows();
    }
  };

  const handleToggleStatus = async (row: ProcessAdminRow) => {
    const next: ContentStatus = row.status === "published" ? "draft" : "published";
    try {
      await toggleTableStatus("process_steps", row.id, next);
      setItems((prev) =>
        prev.map((item) => (item.id === row.id ? { ...item, status: next } : item)),
      );
      toast.success(`Process step marked as ${next}`);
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
      await deleteTableRow("process_steps", deleteTarget.id);
      toast.success("Process step deleted");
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
          eyebrow="Production Pipeline"
          lead="Manage the production gates displayed on Home and /process."
        >
          Process Steps
        </Heading>

        <Button type="button" variant="primary" onClick={openCreate}>
          <Plus />
          New Step
        </Button>
      </div>

      {formOpen && (
        <Card variant="framed">
          <CardHeader>
            <CardTitle>
              {editingId ? "Edit Process Step" : "Create Process Step"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSave} noValidate className="flex flex-col gap-5">
              <div className="grid gap-4 sm:grid-cols-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-foreground">
                    Gate Number *
                  </label>
                  <Input
                    value={form.step_number}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        step_number: e.target.value,
                      }))
                    }
                    placeholder="01"
                    aria-invalid={Boolean(errors.step_number)}
                  />
                  {errors.step_number && (
                    <p className="text-xs text-destructive">
                      {errors.step_number}
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-1.5 sm:col-span-2">
                  <label className="text-xs font-medium text-foreground">
                    Step Title *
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
                    placeholder="Script, Brief & Breakdown"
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

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-foreground">
                    Slug *
                  </label>
                  <Input
                    value={form.slug}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, slug: e.target.value }))
                    }
                    placeholder="brief-breakdown"
                    aria-invalid={Boolean(errors.slug)}
                  />
                  {errors.slug && (
                    <p className="text-xs text-destructive">{errors.slug}</p>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-foreground">
                    Subtitle
                  </label>
                  <Input
                    value={form.subtitle}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, subtitle: e.target.value }))
                    }
                    placeholder="Creative alignment & technical feasibility"
                    aria-invalid={Boolean(errors.subtitle)}
                  />
                  {errors.subtitle && (
                    <p className="text-xs text-destructive">{errors.subtitle}</p>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-foreground">
                    Duration Badge
                  </label>
                  <Input
                    value={form.duration_badge}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        duration_badge: e.target.value,
                      }))
                    }
                    placeholder="Gate 01 · Week 1"
                    aria-invalid={Boolean(errors.duration_badge)}
                  />
                  {errors.duration_badge && (
                    <p className="text-xs text-destructive">
                      {errors.duration_badge}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-foreground">
                    Description *
                  </label>
                  <Textarea
                    value={form.description}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        description: e.target.value,
                      }))
                    }
                    className="min-h-28"
                    aria-invalid={Boolean(errors.description)}
                  />
                  {errors.description && (
                    <p className="text-xs text-destructive">
                      {errors.description}
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-foreground">
                    Gate Deliverables (one per line)
                  </label>
                  <Textarea
                    value={form.deliverablesText}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        deliverablesText: e.target.value,
                      }))
                    }
                    placeholder={"Director's Treatment\nSchedule & Budget Lock"}
                    className="min-h-28 font-mono text-xs"
                  />
                </div>
              </div>

              <ImageUploadField
                label="Stage Frame Image (16:9)"
                folder="process"
                aspectRatio="16/9"
                url={form.image_url}
                alt={form.image_alt}
                onUrlChange={(url) =>
                  setForm((prev) => ({ ...prev, image_url: url }))
                }
                onAltChange={(alt) =>
                  setForm((prev) => ({ ...prev, image_alt: alt }))
                }
                urlError={errors.image_url}
                altError={errors.image_alt}
                helperText="Optional stage frame; leaves a clean dark film placeholder when empty."
              />

              <div className="flex justify-end gap-2.5">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setFormOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" variant="primary" isLoading={saving}>
                  {editingId ? "Save Changes" : "Create Step"}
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
          emptyMessage="No process steps configured yet."
          previewHref={() => "/process?preview=1"}
          onReorder={handleReorder}
          onToggleStatus={handleToggleStatus}
          onEdit={openEdit}
          onDelete={setDeleteTarget}
          renderSummary={(step) => (
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="hidden sm:block w-16 shrink-0 overflow-hidden rounded-xs border border-border">
                <SmartImage
                  src={step.image_url}
                  alt={step.image_alt || step.title}
                  aspectRatio="16/9"
                  compactPlaceholder
                />
              </div>
              <div className="flex flex-col gap-0.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Tag variant="gold" mono>
                    GATE {step.step_number}
                  </Tag>
                  <span className="font-display text-base font-medium text-foreground">
                    {step.title}
                  </span>
                  {step.duration_badge && (
                    <Tag variant="outline" mono>
                      {step.duration_badge}
                    </Tag>
                  )}
                </div>
                <p className="font-sans text-xs text-ink-muted truncate max-w-xl">
                  {step.subtitle || step.description}
                </p>
              </div>
            </div>
          )}
        />
      )}

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete Process Step"
        itemName={deleteTarget?.title ?? ""}
        isDeleting={deleting}
        onConfirm={handleDelete}
      />
    </div>
  );
}
