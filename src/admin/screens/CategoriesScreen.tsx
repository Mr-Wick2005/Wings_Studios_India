import { useCallback, useEffect, useState } from "react";
import { Plus } from "lucide-react";

import {
  deleteTableRow,
  requireSupabase,
  toggleTableStatus,
  updateTableSortOrder,
} from "../lib/adminApi";
import { categorySchema, formatZodErrors, slugify } from "../lib/schemas";
import { ConfirmDeleteModal } from "../components/ConfirmDeleteModal";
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
  Tag,
  Textarea,
  toast,
} from "@/components/ui";

interface CategoryAdminRow {
  id: string;
  slug: string;
  label: string;
  description: string;
  sort_order: number;
  status: ContentStatus;
}

const EMPTY_FORM = {
  label: "",
  slug: "",
  description: "",
  status: "published" as ContentStatus,
};

export default function CategoriesScreen() {
  const [items, setItems] = useState<CategoryAdminRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<CategoryAdminRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchRows = useCallback(async () => {
    setLoading(true);
    try {
      const client = requireSupabase();
      const { data, error } = await client
        .from("categories")
        .select("*")
        .order("sort_order", { ascending: true });
      if (error) throw new Error(error.message);
      setItems((data ?? []) as CategoryAdminRow[]);
    } catch (err) {
      toast.error("Failed to load categories", {
        description: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    document.title = "Categories — Studio Admin";
    void fetchRows();
  }, [fetchRows]);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setErrors({});
    setFormOpen(true);
  };

  const openEdit = (row: CategoryAdminRow) => {
    setEditingId(row.id);
    setForm({
      label: row.label,
      slug: row.slug,
      description: row.description,
      status: row.status,
    });
    setErrors({});
    setFormOpen(true);
  };

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();
    setErrors({});
    const parsed = categorySchema.safeParse(form);
    if (!parsed.success) {
      setErrors(formatZodErrors(parsed.error));
      toast.error("Please fix highlighted category fields.");
      return;
    }

    setSaving(true);
    try {
      const client = requireSupabase();
      if (editingId) {
        const { error } = await client
          .from("categories")
          .update(parsed.data)
          .eq("id", editingId);
        if (error) throw new Error(error.message);
        toast.success("Category updated");
      } else {
        const { error } = await client.from("categories").insert({
          ...parsed.data,
          sort_order: items.length + 1,
        });
        if (error) throw new Error(error.message);
        toast.success("Category created");
      }
      setFormOpen(false);
      await fetchRows();
    } catch (err) {
      toast.error("Could not save category", {
        description: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setSaving(false);
    }
  };

  const handleReorder = async (reordered: CategoryAdminRow[]) => {
    setItems(reordered);
    try {
      await updateTableSortOrder(
        "categories",
        reordered.map((r) => r.id),
      );
      toast.success("Category order saved");
    } catch (err) {
      toast.error("Failed to reorder categories", {
        description: err instanceof Error ? err.message : undefined,
      });
      void fetchRows();
    }
  };

  const handleToggleStatus = async (row: CategoryAdminRow) => {
    const next: ContentStatus = row.status === "published" ? "draft" : "published";
    try {
      await toggleTableStatus("categories", row.id, next);
      setItems((prev) =>
        prev.map((item) => (item.id === row.id ? { ...item, status: next } : item)),
      );
      toast.success(`Category marked as ${next}`);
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
      await deleteTableRow("categories", deleteTarget.id);
      toast.success("Category deleted");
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
          eyebrow="Portfolio Taxonomy"
          lead="Manage filter categories on /work. Drag rows to reorder filter pills."
        >
          Categories
        </Heading>

        <Button type="button" variant="primary" onClick={openCreate}>
          <Plus />
          New Category
        </Button>
      </div>

      {formOpen && (
        <Card variant="framed">
          <CardHeader>
            <CardTitle>
              {editingId ? "Edit Category" : "Create Category"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSave} noValidate className="flex flex-col gap-4">
              <div className="grid sm:grid-cols-3 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-foreground">
                    Category Label *
                  </label>
                  <Input
                    value={form.label}
                    onChange={(e) => {
                      const label = e.target.value;
                      setForm((prev) => ({
                        ...prev,
                        label,
                        slug: editingId ? prev.slug : slugify(label),
                      }));
                    }}
                    placeholder="Commercials & Ads"
                    aria-invalid={Boolean(errors.label)}
                  />
                  {errors.label && (
                    <p className="text-xs text-destructive">{errors.label}</p>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-foreground">
                    URL Slug *
                  </label>
                  <Input
                    value={form.slug}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, slug: e.target.value }))
                    }
                    placeholder="ads"
                    aria-invalid={Boolean(errors.slug)}
                  />
                  {errors.slug && (
                    <p className="text-xs text-destructive">{errors.slug}</p>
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

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-foreground">
                  Description
                </label>
                <Textarea
                  value={form.description}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, description: e.target.value }))
                  }
                  className="min-h-20"
                />
                {errors.description && (
                  <p className="text-xs text-destructive">{errors.description}</p>
                )}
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
                  {editingId ? "Save Changes" : "Create Category"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {loading ? (
        <div className="flex flex-col gap-2.5">
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
        </div>
      ) : (
        <SortableList
          items={items}
          emptyMessage="No categories created yet."
          previewHref={(cat) => `/work?category=${cat.slug}&preview=1`}
          onReorder={handleReorder}
          onToggleStatus={handleToggleStatus}
          onEdit={openEdit}
          onDelete={setDeleteTarget}
          renderSummary={(cat) => (
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-display text-base font-medium text-foreground">
                {cat.label}
              </span>
              <Tag variant="outline" mono>
                /{cat.slug}
              </Tag>
              {cat.description && (
                <span className="font-sans text-xs text-ink-muted truncate max-w-md">
                  {cat.description}
                </span>
              )}
            </div>
          )}
        />
      )}

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete Category"
        itemName={deleteTarget?.label ?? ""}
        isDeleting={deleting}
        onConfirm={handleDelete}
      />
    </div>
  );
}
