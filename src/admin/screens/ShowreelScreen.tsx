import { useCallback, useEffect, useState } from "react";
import { Plus } from "lucide-react";

import {
  deleteTableRow,
  requireSupabase,
  toggleTableStatus,
  updateTableSortOrder,
} from "../lib/adminApi";
import { formatZodErrors, showreelSchema, slugify } from "../lib/schemas";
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

interface ShowreelAdminRow {
  id: string;
  slug: string;
  title: string;
  caption: string;
  video_url: string;
  poster_url: string;
  poster_alt: string;
  duration: string;
  year: number;
  aspect_ratio: "16/9" | "2.39/1";
  sort_order: number;
  status: ContentStatus;
}

interface ShowreelFormState {
  title: string;
  slug: string;
  caption: string;
  video_url: string;
  poster_url: string;
  poster_alt: string;
  duration: string;
  year: number;
  aspect_ratio: "16/9" | "2.39/1";
  status: ContentStatus;
}

const EMPTY_FORM: ShowreelFormState = {
  title: "",
  slug: "",
  caption: "",
  video_url: "",
  poster_url: "",
  poster_alt: "",
  duration: "01:15",
  year: new Date().getFullYear(),
  aspect_ratio: "16/9",
  status: "published",
};

export default function ShowreelScreen() {
  const [items, setItems] = useState<ShowreelAdminRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<ShowreelFormState>(EMPTY_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<ShowreelAdminRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchRows = useCallback(async () => {
    setLoading(true);
    try {
      const client = requireSupabase();
      const { data, error } = await client
        .from("showreel")
        .select("*")
        .order("sort_order", { ascending: true });
      if (error) throw new Error(error.message);
      setItems((data ?? []) as ShowreelAdminRow[]);
    } catch (err) {
      toast.error("Failed to load showreels", {
        description: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    document.title = "Showreel — Studio Admin";
    void fetchRows();
  }, [fetchRows]);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setErrors({});
    setFormOpen(true);
  };

  const openEdit = (row: ShowreelAdminRow) => {
    setEditingId(row.id);
    setForm({
      title: row.title,
      slug: row.slug,
      caption: row.caption ?? "",
      video_url: row.video_url ?? "",
      poster_url: row.poster_url ?? "",
      poster_alt: row.poster_alt ?? "",
      duration: row.duration ?? "",
      year: row.year,
      aspect_ratio: row.aspect_ratio === "2.39/1" ? "2.39/1" : "16/9",
      status: row.status,
    });
    setErrors({});
    setFormOpen(true);
  };

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();
    setErrors({});

    const parsed = showreelSchema.safeParse(form);
    if (!parsed.success) {
      setErrors(formatZodErrors(parsed.error));
      toast.error("Please fix highlighted showreel fields.");
      return;
    }

    setSaving(true);
    try {
      const client = requireSupabase();
      if (editingId) {
        const { error } = await client
          .from("showreel")
          .update(parsed.data)
          .eq("id", editingId);
        if (error) throw new Error(error.message);
        toast.success("Showreel updated");
      } else {
        const { error } = await client.from("showreel").insert({
          ...parsed.data,
          sort_order: items.length + 1,
        });
        if (error) throw new Error(error.message);
        toast.success("Showreel created");
      }
      setFormOpen(false);
      await fetchRows();
    } catch (err) {
      toast.error("Could not save showreel", {
        description: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setSaving(false);
    }
  };

  const handleReorder = async (reordered: ShowreelAdminRow[]) => {
    setItems(reordered);
    try {
      await updateTableSortOrder(
        "showreel",
        reordered.map((r) => r.id),
      );
      toast.success("Showreel priority saved");
    } catch (err) {
      toast.error("Failed to reorder showreels", {
        description: err instanceof Error ? err.message : undefined,
      });
      void fetchRows();
    }
  };

  const handleToggleStatus = async (row: ShowreelAdminRow) => {
    const next: ContentStatus = row.status === "published" ? "draft" : "published";
    try {
      await toggleTableStatus("showreel", row.id, next);
      setItems((prev) =>
        prev.map((item) => (item.id === row.id ? { ...item, status: next } : item)),
      );
      toast.success(`Showreel marked as ${next}`);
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
      await deleteTableRow("showreel", deleteTarget.id);
      toast.success("Showreel deleted");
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
          eyebrow="Director's Cut"
          lead="Manage studio showreels. The top published reel plays on the Home page."
        >
          Showreel
        </Heading>

        <Button type="button" variant="primary" onClick={openCreate}>
          <Plus />
          New Showreel
        </Button>
      </div>

      {formOpen && (
        <Card variant="framed">
          <CardHeader>
            <CardTitle>
              {editingId ? "Edit Showreel" : "Add Showreel"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSave} noValidate className="flex flex-col gap-5">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="flex flex-col gap-1.5 sm:col-span-2">
                  <label className="text-xs font-medium text-foreground">
                    Reel Title *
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
                    placeholder="Wings Studios India — Studio Showreel"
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

              <div className="grid gap-4 sm:grid-cols-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-foreground">
                    Slug *
                  </label>
                  <Input
                    value={form.slug}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, slug: e.target.value }))
                    }
                    placeholder="main-showreel"
                    aria-invalid={Boolean(errors.slug)}
                  />
                  {errors.slug && (
                    <p className="text-xs text-destructive">{errors.slug}</p>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-foreground">
                    Duration
                  </label>
                  <Input
                    value={form.duration}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, duration: e.target.value }))
                    }
                    placeholder="01:12"
                    aria-invalid={Boolean(errors.duration)}
                  />
                  {errors.duration && (
                    <p className="text-xs text-destructive">{errors.duration}</p>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-foreground">
                    Year *
                  </label>
                  <Input
                    type="number"
                    value={form.year}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        year: Number(e.target.value),
                      }))
                    }
                    aria-invalid={Boolean(errors.year)}
                  />
                  {errors.year && (
                    <p className="text-xs text-destructive">{errors.year}</p>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-foreground">
                    Aspect Ratio
                  </label>
                  <Select
                    value={form.aspect_ratio}
                    onValueChange={(v) =>
                      setForm((prev) => ({
                        ...prev,
                        aspect_ratio: v as "16/9" | "2.39/1",
                      }))
                    }
                  >
                    <SelectTrigger aria-label="Aspect Ratio">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="16/9">16:9 Widescreen</SelectItem>
                      <SelectItem value="2.39/1">2.39:1 Anamorphic</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-foreground">
                  Video URL / Path (MP4, Vimeo, or YouTube embed)
                </label>
                <Input
                  value={form.video_url}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, video_url: e.target.value }))
                  }
                  placeholder="/assets/background_video.mp4 or https://player.vimeo.com/video/..."
                  aria-invalid={Boolean(errors.video_url)}
                />
                {errors.video_url && (
                  <p className="text-xs text-destructive">{errors.video_url}</p>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-foreground">
                  Caption
                </label>
                <Textarea
                  value={form.caption}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, caption: e.target.value }))
                  }
                  className="min-h-20"
                  aria-invalid={Boolean(errors.caption)}
                />
                {errors.caption && (
                  <p className="text-xs text-destructive">{errors.caption}</p>
                )}
              </div>

              <ImageUploadField
                label="Showreel Poster Frame"
                folder="showreel"
                aspectRatio={form.aspect_ratio}
                url={form.poster_url}
                alt={form.poster_alt}
                onUrlChange={(url) =>
                  setForm((prev) => ({ ...prev, poster_url: url }))
                }
                onAltChange={(alt) =>
                  setForm((prev) => ({ ...prev, poster_alt: alt }))
                }
                urlError={errors.poster_url}
                altError={errors.poster_alt}
                helperText="Poster frame displayed prior to playback."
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
                  {editingId ? "Save Changes" : "Create Showreel"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {loading ? (
        <div className="flex flex-col gap-2.5">
          <Skeleton className="h-20 w-full" />
        </div>
      ) : (
        <SortableList
          items={items}
          emptyMessage="No showreel entries yet."
          previewHref={() => "/?preview=1"}
          onReorder={handleReorder}
          onToggleStatus={handleToggleStatus}
          onEdit={openEdit}
          onDelete={setDeleteTarget}
          renderSummary={(reel) => (
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="hidden sm:block w-20 shrink-0 overflow-hidden rounded-xs border border-border">
                <SmartImage
                  src={reel.poster_url}
                  alt={reel.poster_alt || reel.title}
                  aspectRatio="16/9"
                  compactPlaceholder
                />
              </div>
              <div className="flex flex-col gap-0.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-display text-base font-medium text-foreground">
                    {reel.title}
                  </span>
                  <Tag variant="outline" mono>
                    {reel.year}
                  </Tag>
                  {reel.duration && (
                    <Tag variant="gold" mono>
                      {reel.duration}
                    </Tag>
                  )}
                </div>
                <p className="font-sans text-xs text-ink-muted truncate max-w-xl">
                  {reel.caption || reel.video_url || "No video source linked"}
                </p>
              </div>
            </div>
          )}
        />
      )}

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete Showreel"
        itemName={deleteTarget?.title ?? ""}
        isDeleting={deleting}
        onConfirm={handleDelete}
      />
    </div>
  );
}
