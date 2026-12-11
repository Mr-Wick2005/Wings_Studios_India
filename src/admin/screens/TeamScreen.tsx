import { useCallback, useEffect, useState } from "react";
import { Plus } from "lucide-react";

import {
  deleteTableRow,
  requireSupabase,
  toggleTableStatus,
  updateTableSortOrder,
} from "../lib/adminApi";
import { formatZodErrors, slugify, teamMemberSchema } from "../lib/schemas";
import { ConfirmDeleteModal } from "../components/ConfirmDeleteModal";
import { ImageUploadField } from "../components/ImageUploadField";
import { SortableList } from "../components/SortableList";
import type { ContentStatus } from "@/types/content";
import {
  Badge,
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
  Textarea,
  toast,
} from "@/components/ui";

interface TeamAdminRow {
  id: string;
  slug: string;
  name: string;
  role: string;
  bio: string;
  photo_url: string;
  photo_alt: string;
  is_founder: boolean;
  linkedin_url: string;
  imdb_url: string;
  sort_order: number;
  status: ContentStatus;
}

interface TeamFormState {
  name: string;
  slug: string;
  role: string;
  bio: string;
  photo_url: string;
  photo_alt: string;
  is_founder: boolean;
  linkedin_url: string;
  imdb_url: string;
  status: ContentStatus;
}

const EMPTY_FORM: TeamFormState = {
  name: "",
  slug: "",
  role: "",
  bio: "",
  photo_url: "",
  photo_alt: "",
  is_founder: false,
  linkedin_url: "",
  imdb_url: "",
  status: "published",
};

export default function TeamScreen() {
  const [items, setItems] = useState<TeamAdminRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<TeamFormState>(EMPTY_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<TeamAdminRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchRows = useCallback(async () => {
    setLoading(true);
    try {
      const client = requireSupabase();
      const { data, error } = await client
        .from("team_members")
        .select("*")
        .order("sort_order", { ascending: true });
      if (error) throw new Error(error.message);
      setItems((data ?? []) as TeamAdminRow[]);
    } catch (err) {
      toast.error("Failed to load team members", {
        description: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    document.title = "Team — Studio Admin";
    void fetchRows();
  }, [fetchRows]);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setErrors({});
    setFormOpen(true);
  };

  const openEdit = (row: TeamAdminRow) => {
    setEditingId(row.id);
    setForm({
      name: row.name,
      slug: row.slug,
      role: row.role,
      bio: row.bio ?? "",
      photo_url: row.photo_url ?? "",
      photo_alt: row.photo_alt ?? "",
      is_founder: row.is_founder,
      linkedin_url: row.linkedin_url ?? "",
      imdb_url: row.imdb_url ?? "",
      status: row.status,
    });
    setErrors({});
    setFormOpen(true);
  };

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();
    setErrors({});

    const parsed = teamMemberSchema.safeParse(form);
    if (!parsed.success) {
      setErrors(formatZodErrors(parsed.error));
      toast.error("Please fix highlighted team member fields.");
      return;
    }

    setSaving(true);
    try {
      const client = requireSupabase();
      if (editingId) {
        const { error } = await client
          .from("team_members")
          .update(parsed.data)
          .eq("id", editingId);
        if (error) throw new Error(error.message);
        toast.success("Team member updated");
      } else {
        const { error } = await client.from("team_members").insert({
          ...parsed.data,
          sort_order: items.length + 1,
        });
        if (error) throw new Error(error.message);
        toast.success("Team member added");
      }
      setFormOpen(false);
      await fetchRows();
    } catch (err) {
      toast.error("Could not save team member", {
        description: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setSaving(false);
    }
  };

  const handleReorder = async (reordered: TeamAdminRow[]) => {
    setItems(reordered);
    try {
      await updateTableSortOrder(
        "team_members",
        reordered.map((r) => r.id),
      );
      toast.success("Team roster order saved");
    } catch (err) {
      toast.error("Failed to reorder team", {
        description: err instanceof Error ? err.message : undefined,
      });
      void fetchRows();
    }
  };

  const handleToggleStatus = async (row: TeamAdminRow) => {
    const next: ContentStatus = row.status === "published" ? "draft" : "published";
    try {
      await toggleTableStatus("team_members", row.id, next);
      setItems((prev) =>
        prev.map((item) => (item.id === row.id ? { ...item, status: next } : item)),
      );
      toast.success(`Team member marked as ${next}`);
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
      await deleteTableRow("team_members", deleteTarget.id);
      toast.success("Team member deleted");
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
          eyebrow="People Behind the Frame"
          lead="Manage Founder & Core Team profiles displayed on /about."
        >
          Team Members
        </Heading>

        <Button type="button" variant="primary" onClick={openCreate}>
          <Plus />
          Add Team Member
        </Button>
      </div>

      {formOpen && (
        <Card variant="framed">
          <CardHeader>
            <CardTitle>
              {editingId ? "Edit Team Member" : "Add Team Member"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSave} noValidate className="flex flex-col gap-5">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-foreground">
                    Full Name *
                  </label>
                  <Input
                    value={form.name}
                    onChange={(e) => {
                      const name = e.target.value;
                      setForm((prev) => ({
                        ...prev,
                        name,
                        slug: editingId ? prev.slug : slugify(name),
                      }));
                    }}
                    placeholder="Gali Muralidhar"
                    aria-invalid={Boolean(errors.name)}
                  />
                  {errors.name && (
                    <p className="text-xs text-destructive">{errors.name}</p>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-foreground">
                    Role / Title *
                  </label>
                  <Input
                    value={form.role}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, role: e.target.value }))
                    }
                    placeholder="Founder & Executive Producer"
                    aria-invalid={Boolean(errors.role)}
                  />
                  {errors.role && (
                    <p className="text-xs text-destructive">{errors.role}</p>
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

              <div className="grid gap-4 sm:grid-cols-3 items-end">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-foreground">
                    Slug *
                  </label>
                  <Input
                    value={form.slug}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, slug: e.target.value }))
                    }
                    placeholder="gali-muralidhar"
                    aria-invalid={Boolean(errors.slug)}
                  />
                  {errors.slug && (
                    <p className="text-xs text-destructive">{errors.slug}</p>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-foreground">
                    LinkedIn URL (optional)
                  </label>
                  <Input
                    value={form.linkedin_url}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        linkedin_url: e.target.value,
                      }))
                    }
                    placeholder="https://www.linkedin.com/in/..."
                    aria-invalid={Boolean(errors.linkedin_url)}
                  />
                  {errors.linkedin_url && (
                    <p className="text-xs text-destructive">
                      {errors.linkedin_url}
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-foreground">
                    IMDb URL (optional)
                  </label>
                  <Input
                    value={form.imdb_url}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, imdb_url: e.target.value }))
                    }
                    placeholder="https://www.imdb.com/name/..."
                    aria-invalid={Boolean(errors.imdb_url)}
                  />
                  {errors.imdb_url && (
                    <p className="text-xs text-destructive">{errors.imdb_url}</p>
                  )}
                </div>
              </div>

              <label className="flex items-center gap-2.5 rounded-xs border border-border bg-surface-1 px-3.5 py-2.5 cursor-pointer w-fit">
                <input
                  type="checkbox"
                  checked={form.is_founder}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      is_founder: e.target.checked,
                    }))
                  }
                  className="size-4 accent-primary"
                />
                <span className="font-sans text-xs font-medium text-foreground">
                  Highlight in Founder Spotlight section on /about
                </span>
              </label>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-foreground">
                  Bio / Experience Summary
                </label>
                <Textarea
                  value={form.bio}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, bio: e.target.value }))
                  }
                  className="min-h-24"
                  aria-invalid={Boolean(errors.bio)}
                />
                {errors.bio && (
                  <p className="text-xs text-destructive">{errors.bio}</p>
                )}
              </div>

              <ImageUploadField
                label="Portrait Photo (4:5)"
                folder="team"
                aspectRatio="4/5"
                url={form.photo_url}
                alt={form.photo_alt}
                onUrlChange={(url) =>
                  setForm((prev) => ({ ...prev, photo_url: url }))
                }
                onAltChange={(alt) =>
                  setForm((prev) => ({ ...prev, photo_alt: alt }))
                }
                urlError={errors.photo_url}
                altError={errors.photo_alt}
                helperText="Recommended 4:5 portrait (e.g. 1200×1500, compressed to WebP)."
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
                  {editingId ? "Save Changes" : "Add Member"}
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
          emptyMessage="No team members added yet."
          previewHref={() => "/about?preview=1"}
          onReorder={handleReorder}
          onToggleStatus={handleToggleStatus}
          onEdit={openEdit}
          onDelete={setDeleteTarget}
          renderSummary={(member) => (
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-11 shrink-0 overflow-hidden rounded-xs border border-border">
                <SmartImage
                  src={member.photo_url}
                  alt={member.photo_alt || member.name}
                  aspectRatio="4/5"
                  compactPlaceholder
                />
              </div>
              <div className="flex flex-col gap-0.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-display text-base font-medium text-foreground">
                    {member.name}
                  </span>
                  {member.is_founder && (
                    <Badge variant="gold">Founder</Badge>
                  )}
                </div>
                <span className="font-sans text-xs text-ink-secondary">
                  {member.role}
                </span>
              </div>
            </div>
          )}
        />
      )}

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete Team Member"
        itemName={deleteTarget?.name ?? ""}
        isDeleting={deleting}
        onConfirm={handleDelete}
      />
    </div>
  );
}
