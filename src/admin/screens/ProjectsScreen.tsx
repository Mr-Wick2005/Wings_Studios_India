import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ArrowDown, ArrowUp, Plus, Star, Trash2 } from "lucide-react";

import {
  deleteTableRow,
  requireSupabase,
  toggleTableStatus,
  updateTableSortOrder,
} from "../lib/adminApi";
import { formatZodErrors, projectSchema, slugify } from "../lib/schemas";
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
  Tag,
  Textarea,
  toast,
} from "@/components/ui";

interface CategoryOption {
  id: string;
  slug: string;
  label: string;
}

interface GalleryFormItem {
  id?: string;
  media_type: "image" | "video";
  url: string;
  alt_text: string;
  poster_url: string;
  poster_alt: string;
  caption: string;
  aspect_ratio: "16/9" | "2.39/1" | "4/5" | "4/3";
  status: ContentStatus;
  sort_order: number;
}

interface CreditFormItem {
  role: string;
  name: string;
}

interface ProjectAdminRow {
  id: string;
  slug: string;
  title: string;
  summary: string;
  category_id: string | null;
  cover_image_url: string;
  cover_image_alt: string;
  card_image_url: string;
  card_image_alt: string;
  video_url: string;
  year: number;
  duration: string;
  aspect_ratio: "16/9" | "2.39/1" | "4/5";
  client_name: string | null;
  is_concept: boolean;
  is_featured: boolean;
  brief: string;
  concept: string;
  approach: string;
  outcome: string;
  deliverables: string[];
  credits: CreditFormItem[];
  seo_title: string;
  seo_description: string;
  og_image_url: string;
  og_image_alt: string;
  sort_order: number;
  status: ContentStatus;
  category?: { id: string; slug: string; label: string } | null;
  media?: GalleryFormItem[];
}

interface ProjectFormState {
  title: string;
  slug: string;
  summary: string;
  category_id: string | null;
  cover_image_url: string;
  cover_image_alt: string;
  card_image_url: string;
  card_image_alt: string;
  video_url: string;
  year: number;
  duration: string;
  aspect_ratio: "16/9" | "2.39/1" | "4/5";
  client_name: string;
  is_concept: boolean;
  is_featured: boolean;
  brief: string;
  concept: string;
  approach: string;
  outcome: string;
  deliverablesText: string;
  credits: CreditFormItem[];
  gallery: GalleryFormItem[];
  seo_title: string;
  seo_description: string;
  og_image_url: string;
  og_image_alt: string;
  status: ContentStatus;
}

function createEmptyProjectForm(defaultCategoryId: string | null): ProjectFormState {
  return {
    title: "",
    slug: "",
    summary: "",
    category_id: defaultCategoryId,
    cover_image_url: "",
    cover_image_alt: "",
    card_image_url: "",
    card_image_alt: "",
    video_url: "",
    year: new Date().getFullYear(),
    duration: "",
    aspect_ratio: "16/9",
    client_name: "",
    is_concept: false,
    is_featured: false,
    brief: "",
    concept: "",
    approach: "",
    outcome: "",
    deliverablesText: "",
    credits: [{ role: "Production House", name: "Wings Studios India" }],
    gallery: [],
    seo_title: "",
    seo_description: "",
    og_image_url: "",
    og_image_alt: "",
    status: "draft",
  };
}

export default function ProjectsScreen() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [projects, setProjects] = useState<ProjectAdminRow[]>([]);
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [loading, setLoading] = useState(true);

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ProjectFormState>(() =>
    createEmptyProjectForm(null),
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<ProjectAdminRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const client = requireSupabase();
      const [projRes, catRes] = await Promise.all([
        client
          .from("projects")
          .select("*, category:categories(id, slug, label), media:project_media(*)")
          .order("sort_order", { ascending: true }),
        client
          .from("categories")
          .select("id, slug, label")
          .order("sort_order", { ascending: true }),
      ]);

      if (projRes.error) throw new Error(projRes.error.message);
      if (catRes.error) throw new Error(catRes.error.message);

      setProjects((projRes.data ?? []) as ProjectAdminRow[]);
      setCategories((catRes.data ?? []) as CategoryOption[]);
    } catch (err) {
      toast.error("Failed to load projects", {
        description: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    document.title = "Projects — Studio Admin";
    void fetchAll();
  }, [fetchAll]);

  useEffect(() => {
    if (searchParams.get("new") === "1" && !loading) {
      setEditingId(null);
      setForm(createEmptyProjectForm(categories[0]?.id ?? null));
      setErrors({});
      setFormOpen(true);
      const next = new URLSearchParams(searchParams);
      next.delete("new");
      setSearchParams(next, { replace: true });
    }
  }, [searchParams, setSearchParams, loading, categories]);

  const openCreate = () => {
    setEditingId(null);
    setForm(createEmptyProjectForm(categories[0]?.id ?? null));
    setErrors({});
    setFormOpen(true);
  };

  const openEdit = (row: ProjectAdminRow) => {
    const sortedGallery = [...(row.media ?? [])].sort(
      (a, b) => a.sort_order - b.sort_order,
    );
    setEditingId(row.id);
    setForm({
      title: row.title,
      slug: row.slug,
      summary: row.summary,
      category_id: row.category_id,
      cover_image_url: row.cover_image_url,
      cover_image_alt: row.cover_image_alt,
      card_image_url: row.card_image_url,
      card_image_alt: row.card_image_alt,
      video_url: row.video_url,
      year: row.year,
      duration: row.duration,
      aspect_ratio:
        row.aspect_ratio === "2.39/1" || row.aspect_ratio === "4/5"
          ? row.aspect_ratio
          : "16/9",
      client_name: row.client_name ?? "",
      is_concept: row.is_concept,
      is_featured: row.is_featured,
      brief: row.brief,
      concept: row.concept,
      approach: row.approach,
      outcome: row.outcome,
      deliverablesText: (row.deliverables ?? []).join("\n"),
      credits: Array.isArray(row.credits) ? row.credits : [],
      gallery: sortedGallery.map((g, idx) => ({
        id: g.id,
        media_type: g.media_type === "video" ? "video" : "image",
        url: g.url ?? "",
        alt_text: g.alt_text ?? "",
        poster_url: g.poster_url ?? "",
        poster_alt: g.poster_alt ?? "",
        caption: g.caption ?? "",
        aspect_ratio:
          g.aspect_ratio === "2.39/1" ||
          g.aspect_ratio === "4/5" ||
          g.aspect_ratio === "4/3"
            ? g.aspect_ratio
            : "16/9",
        status: g.status === "draft" ? "draft" : "published",
        sort_order: idx + 1,
      })),
      seo_title: row.seo_title,
      seo_description: row.seo_description,
      og_image_url: row.og_image_url,
      og_image_alt: row.og_image_alt,
      status: row.status,
    });
    setErrors({});
    setFormOpen(true);
  };

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();
    setErrors({});

    const deliverables = form.deliverablesText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);

    const candidate = {
      title: form.title,
      slug: form.slug,
      summary: form.summary,
      category_id: form.category_id || null,
      cover_image_url: form.cover_image_url,
      cover_image_alt: form.cover_image_alt,
      card_image_url: form.card_image_url,
      card_image_alt: form.card_image_alt,
      video_url: form.video_url,
      year: form.year,
      duration: form.duration,
      aspect_ratio: form.aspect_ratio,
      client_name: form.client_name,
      is_concept: form.is_concept,
      is_featured: form.is_featured,
      brief: form.brief,
      concept: form.concept,
      approach: form.approach,
      outcome: form.outcome,
      deliverables,
      credits: form.credits.filter((c) => c.role.trim() || c.name.trim()),
      gallery: form.gallery.map((g, idx) => ({ ...g, sort_order: idx + 1 })),
      seo_title: form.seo_title,
      seo_description: form.seo_description,
      og_image_url: form.og_image_url,
      og_image_alt: form.og_image_alt,
      status: form.status,
    };

    const parsed = projectSchema.safeParse(candidate);
    if (!parsed.success) {
      setErrors(formatZodErrors(parsed.error));
      toast.error("Please fix the highlighted project validation errors.");
      return;
    }

    setSaving(true);
    try {
      const client = requireSupabase();
      const { gallery, ...projectColumns } = parsed.data;
      const dbPayload = {
        ...projectColumns,
        client_name: projectColumns.client_name || null,
      };

      let projectId = editingId;

      if (editingId) {
        const { error } = await client
          .from("projects")
          .update(dbPayload)
          .eq("id", editingId);
        if (error) throw new Error(error.message);
      } else {
        const { data: inserted, error } = await client
          .from("projects")
          .insert({
            ...dbPayload,
            sort_order: projects.length + 1,
          })
          .select("id")
          .single();
        if (error || !inserted) {
          throw new Error(error?.message || "Failed to create project.");
        }
        projectId = inserted.id as string;
      }

      // Sync project_media gallery rows cleanly
      if (projectId) {
        const { error: delErr } = await client
          .from("project_media")
          .delete()
          .eq("project_id", projectId);
        if (delErr) throw new Error(delErr.message);

        if (gallery.length > 0) {
          const mediaPayload = gallery.map((g, idx) => ({
            project_id: projectId,
            media_type: g.media_type,
            url: g.url,
            alt_text: g.alt_text,
            poster_url: g.poster_url,
            poster_alt: g.poster_alt,
            caption: g.caption,
            aspect_ratio: g.aspect_ratio,
            status: g.status,
            sort_order: idx + 1,
          }));
          const { error: mediaErr } = await client
            .from("project_media")
            .insert(mediaPayload);
          if (mediaErr) throw new Error(mediaErr.message);
        }
      }

      toast.success(editingId ? "Project saved" : "Project created");
      setFormOpen(false);
      await fetchAll();
    } catch (err) {
      toast.error("Could not save project", {
        description: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setSaving(false);
    }
  };

  const handleReorder = async (reordered: ProjectAdminRow[]) => {
    setProjects(reordered);
    try {
      await updateTableSortOrder(
        "projects",
        reordered.map((p) => p.id),
      );
      toast.success("Project display order updated");
    } catch (err) {
      toast.error("Failed to reorder projects", {
        description: err instanceof Error ? err.message : undefined,
      });
      void fetchAll();
    }
  };

  const handleToggleStatus = async (row: ProjectAdminRow) => {
    const next: ContentStatus =
      row.status === "published" ? "draft" : "published";
    try {
      await toggleTableStatus("projects", row.id, next);
      setProjects((prev) =>
        prev.map((p) => (p.id === row.id ? { ...p, status: next } : p)),
      );
      toast.success(
        next === "published"
          ? `"${row.title}" published to public site`
          : `"${row.title}" moved to Draft`,
      );
    } catch (err) {
      toast.error("Status toggle failed", {
        description: err instanceof Error ? err.message : undefined,
      });
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteTableRow("projects", deleteTarget.id);
      toast.success(`"${deleteTarget.title}" deleted`);
      setDeleteTarget(null);
      await fetchAll();
    } catch (err) {
      toast.error("Delete failed", {
        description: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setDeleting(false);
    }
  };

  const addGallerySlide = () => {
    setForm((prev) => ({
      ...prev,
      gallery: [
        ...prev.gallery,
        {
          media_type: "image",
          url: "",
          alt_text: "",
          poster_url: "",
          poster_alt: "",
          caption: "",
          aspect_ratio: "16/9",
          status: "published",
          sort_order: prev.gallery.length + 1,
        },
      ],
    }));
  };

  const moveGallerySlide = (from: number, to: number) => {
    setForm((prev) => {
      if (to < 0 || to >= prev.gallery.length) return prev;
      const copy = [...prev.gallery];
      const [moved] = copy.splice(from, 1);
      copy.splice(to, 0, moved);
      return { ...prev, gallery: copy };
    });
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <Heading
          as="h1"
          size="h1"
          eyebrow="Portfolio Catalogue"
          lead="Create, edit, upload WebP frames, toggle Draft/Published, and drag to reorder projects."
        >
          Projects
        </Heading>

        {!formOpen && (
          <Button type="button" variant="primary" onClick={openCreate}>
            <Plus />
            New Project
          </Button>
        )}
      </div>

      {formOpen && (
        <Card variant="framed">
          <CardHeader>
            <CardTitle>
              {editingId ? `Edit Project — ${form.title}` : "Create New Project"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSave} noValidate className="flex flex-col gap-6">
              {/* Row 1: Title, Slug, Category, Status */}
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="proj-title" className="text-xs font-medium text-foreground">
                    Project Title *
                  </label>
                  <Input
                    id="proj-title"
                    value={form.title}
                    onChange={(e) => {
                      const title = e.target.value;
                      setForm((prev) => ({
                        ...prev,
                        title,
                        slug: editingId ? prev.slug : slugify(title),
                      }));
                    }}
                    placeholder="Lankasur"
                    aria-invalid={Boolean(errors.title)}
                  />
                  {errors.title && (
                    <p className="text-xs text-destructive">{errors.title}</p>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="proj-slug" className="text-xs font-medium text-foreground">
                    URL Slug *
                  </label>
                  <Input
                    id="proj-slug"
                    value={form.slug}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, slug: e.target.value }))
                    }
                    placeholder="lankasur"
                    aria-invalid={Boolean(errors.slug)}
                  />
                  {errors.slug && (
                    <p className="text-xs text-destructive">{errors.slug}</p>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-foreground">
                    Category
                  </label>
                  <Select
                    value={form.category_id ?? "none"}
                    onValueChange={(v) =>
                      setForm((prev) => ({
                        ...prev,
                        category_id: v === "none" ? null : v,
                      }))
                    }
                  >
                    <SelectTrigger aria-label="Category">
                      <SelectValue placeholder="Choose category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Uncategorized</SelectItem>
                      {categories.map((cat) => (
                        <SelectItem key={cat.id} value={cat.id}>
                          {cat.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-foreground">
                    Publish Status
                  </label>
                  <Select
                    value={form.status}
                    onValueChange={(v) =>
                      setForm((prev) => ({ ...prev, status: v as ContentStatus }))
                    }
                  >
                    <SelectTrigger aria-label="Publish status">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="draft">Draft (Admin Only)</SelectItem>
                      <SelectItem value="published">Published (Live)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Row 2: Client, Year, Duration, Aspect Ratio + Toggles */}
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-foreground">
                    Client Name (optional)
                  </label>
                  <Input
                    value={form.client_name}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, client_name: e.target.value }))
                    }
                    placeholder="Brand or OTT Platform"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-foreground">
                    Release Year *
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
                    Format &amp; Runtime
                  </label>
                  <Input
                    value={form.duration}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, duration: e.target.value }))
                    }
                    placeholder="00:45 Commercial"
                  />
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
                        aspect_ratio: v as ProjectFormState["aspect_ratio"],
                      }))
                    }
                  >
                    <SelectTrigger aria-label="Aspect ratio">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="16/9">16/9 Widescreen</SelectItem>
                      <SelectItem value="2.39/1">2.39/1 Anamorphic</SelectItem>
                      <SelectItem value="4/5">4/5 Vertical</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Toggles: Featured & Concept Label */}
              <div className="flex flex-wrap gap-6 rounded-sm border border-border bg-surface-2 px-4 py-3">
                <label className="inline-flex items-center gap-2.5 text-sm text-foreground cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.is_featured}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        is_featured: e.target.checked,
                      }))
                    }
                    className="size-4 accent-[#c9a24d]"
                  />
                  <span>Feature on Home Page</span>
                </label>

                <label className="inline-flex items-center gap-2.5 text-sm text-foreground cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.is_concept}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        is_concept: e.target.checked,
                      }))
                    }
                    className="size-4 accent-[#c9a24d]"
                  />
                  <span>Mark with &ldquo;Concept / R&amp;D Study&rdquo; Label</span>
                </label>
              </div>

              {/* Summary */}
              <div className="flex flex-col gap-1.5">
                <label htmlFor="proj-summary" className="text-xs font-medium text-foreground">
                  Overview / Summary Logline *
                </label>
                <Textarea
                  id="proj-summary"
                  value={form.summary}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, summary: e.target.value }))
                  }
                  placeholder="Concise 1–2 sentence overview displayed on cards and the project header."
                  className="min-h-20"
                  aria-invalid={Boolean(errors.summary)}
                />
                {errors.summary && (
                  <p className="text-xs text-destructive">{errors.summary}</p>
                )}
              </div>

              {/* Media Uploaders: Cover, Card & Video Link */}
              <div className="grid lg:grid-cols-2 gap-4">
                <ImageUploadField
                  label="Master Cover Image (16:9)"
                  helperText="Auto-compressed to WebP (max 2000px) and uploaded to site-media."
                  folder="projects"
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
                />

                <ImageUploadField
                  label="Card Thumbnail Image (optional override)"
                  helperText="Defaults to Master Cover Image when left empty."
                  folder="projects"
                  url={form.card_image_url}
                  alt={form.card_image_alt}
                  onUrlChange={(url) =>
                    setForm((prev) => ({ ...prev, card_image_url: url }))
                  }
                  onAltChange={(alt) =>
                    setForm((prev) => ({ ...prev, card_image_alt: alt }))
                  }
                  urlError={errors.card_image_url}
                  altError={errors.card_image_alt}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-foreground">
                  Master Video Link (MP4 / Stream URL)
                </label>
                <Input
                  value={form.video_url}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, video_url: e.target.value }))
                  }
                  placeholder="https://... or /assets/background_video.mp4"
                  aria-invalid={Boolean(errors.video_url)}
                />
                {errors.video_url && (
                  <p className="text-xs text-destructive">{errors.video_url}</p>
                )}
              </div>

              {/* Case Study Narrative */}
              <div className="grid md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-foreground">
                    01 · The Brief
                  </label>
                  <Textarea
                    value={form.brief}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, brief: e.target.value }))
                    }
                    className="min-h-24"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-foreground">
                    02 · Creative Concept
                  </label>
                  <Textarea
                    value={form.concept}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, concept: e.target.value }))
                    }
                    className="min-h-24"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-foreground">
                    03 · Production &amp; Post Approach
                  </label>
                  <Textarea
                    value={form.approach}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, approach: e.target.value }))
                    }
                    className="min-h-24"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-foreground">
                    04 · Outcome &amp; Impact
                  </label>
                  <Textarea
                    value={form.outcome}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, outcome: e.target.value }))
                    }
                    className="min-h-24"
                  />
                </div>
              </div>

              {/* Deliverables & Credits */}
              <div className="grid md:grid-cols-2 gap-6">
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
                    placeholder={"4K Master Commercial\n15s Cutdowns\nColour-Graded Stills"}
                    className="min-h-32"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-foreground">
                      Production Credits
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          credits: [...prev.credits, { role: "", name: "" }],
                        }))
                      }
                    >
                      <Plus />
                      Add Credit
                    </Button>
                  </div>

                  <div className="flex flex-col gap-2">
                    {form.credits.map((credit, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <Input
                          inputSize="sm"
                          value={credit.role}
                          onChange={(e) => {
                            const role = e.target.value;
                            setForm((prev) => ({
                              ...prev,
                              credits: prev.credits.map((c, i) =>
                                i === idx ? { ...c, role } : c,
                              ),
                            }));
                          }}
                          placeholder="Role (e.g. Director)"
                        />
                        <Input
                          inputSize="sm"
                          value={credit.name}
                          onChange={(e) => {
                            const name = e.target.value;
                            setForm((prev) => ({
                              ...prev,
                              credits: prev.credits.map((c, i) =>
                                i === idx ? { ...c, name } : c,
                              ),
                            }));
                          }}
                          placeholder="Person or Studio"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            setForm((prev) => ({
                              ...prev,
                              credits: prev.credits.filter((_, i) => i !== idx),
                            }))
                          }
                          aria-label="Remove credit"
                        >
                          <Trash2 className="size-3.5 text-destructive" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Gallery Manager (project_media) */}
              <div className="flex flex-col gap-4 border-t border-border pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-display text-base font-medium text-foreground">
                      Gallery Manager (Stills &amp; Video Plates)
                    </h3>
                    <p className="text-xs text-ink-muted">
                      Leave an image empty to display a graceful &ldquo;Image coming soon&rdquo; placeholder frame.
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={addGallerySlide}
                  >
                    <Plus />
                    Add Gallery Item
                  </Button>
                </div>

                {form.gallery.map((slide, idx) => (
                  <div
                    key={idx}
                    className="flex flex-col gap-4 rounded-sm border border-border bg-surface-2 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Tag variant="gold" mono>
                        PLATE #{idx + 1}
                      </Tag>
                      <div className="flex items-center gap-1.5">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          disabled={idx === 0}
                          onClick={() => moveGallerySlide(idx, idx - 1)}
                        >
                          <ArrowUp />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          disabled={idx === form.gallery.length - 1}
                          onClick={() => moveGallerySlide(idx, idx + 1)}
                        >
                          <ArrowDown />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            setForm((prev) => ({
                              ...prev,
                              gallery: prev.gallery.filter((_, i) => i !== idx),
                            }))
                          }
                          className="text-destructive"
                        >
                          <Trash2 />
                          Remove
                        </Button>
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-3 gap-3">
                      <Select
                        value={slide.media_type}
                        onValueChange={(v) =>
                          setForm((prev) => ({
                            ...prev,
                            gallery: prev.gallery.map((g, i) =>
                              i === idx
                                ? { ...g, media_type: v as "image" | "video" }
                                : g,
                            ),
                          }))
                        }
                      >
                        <SelectTrigger aria-label="Media type">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="image">Image Still</SelectItem>
                          <SelectItem value="video">Video Clip</SelectItem>
                        </SelectContent>
                      </Select>

                      <Select
                        value={slide.aspect_ratio}
                        onValueChange={(v) =>
                          setForm((prev) => ({
                            ...prev,
                            gallery: prev.gallery.map((g, i) =>
                              i === idx
                                ? {
                                    ...g,
                                    aspect_ratio: v as GalleryFormItem["aspect_ratio"],
                                  }
                                : g,
                            ),
                          }))
                        }
                      >
                        <SelectTrigger aria-label="Gallery aspect ratio">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="16/9">16/9 Wide</SelectItem>
                          <SelectItem value="2.39/1">2.39/1 Scope</SelectItem>
                          <SelectItem value="4/3">4/3 Breakdown</SelectItem>
                          <SelectItem value="4/5">4/5 Portrait</SelectItem>
                        </SelectContent>
                      </Select>

                      <Select
                        value={slide.status}
                        onValueChange={(v) =>
                          setForm((prev) => ({
                            ...prev,
                            gallery: prev.gallery.map((g, i) =>
                              i === idx
                                ? { ...g, status: v as ContentStatus }
                                : g,
                            ),
                          }))
                        }
                      >
                        <SelectTrigger aria-label="Gallery status">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="published">Published</SelectItem>
                          <SelectItem value="draft">Draft</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {slide.media_type === "image" ? (
                      <ImageUploadField
                        label={`Gallery Image #${idx + 1}`}
                        folder="projects/gallery"
                        aspectRatio={slide.aspect_ratio}
                        url={slide.url}
                        alt={slide.alt_text}
                        onUrlChange={(url) =>
                          setForm((prev) => ({
                            ...prev,
                            gallery: prev.gallery.map((g, i) =>
                              i === idx ? { ...g, url } : g,
                            ),
                          }))
                        }
                        onAltChange={(alt_text) =>
                          setForm((prev) => ({
                            ...prev,
                            gallery: prev.gallery.map((g, i) =>
                              i === idx ? { ...g, alt_text } : g,
                            ),
                          }))
                        }
                        urlError={errors[`gallery.${idx}.url`]}
                        altError={errors[`gallery.${idx}.alt_text`]}
                      />
                    ) : (
                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-medium text-foreground">
                          Video Clip URL
                        </label>
                        <Input
                          inputSize="sm"
                          value={slide.url}
                          onChange={(e) =>
                            setForm((prev) => ({
                              ...prev,
                              gallery: prev.gallery.map((g, i) =>
                                i === idx ? { ...g, url: e.target.value } : g,
                              ),
                            }))
                          }
                          placeholder="https://... or /assets/..."
                        />
                      </div>
                    )}

                    <div className="flex flex-col gap-1">
                      <label className="text-xs font-medium text-foreground">
                        Caption
                      </label>
                      <Input
                        inputSize="sm"
                        value={slide.caption}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            gallery: prev.gallery.map((g, i) =>
                              i === idx ? { ...g, caption: e.target.value } : g,
                            ),
                          }))
                        }
                        placeholder="Key lighting setup or colour-graded still note"
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* SEO Metadata */}
              <div className="flex flex-col gap-4 border-t border-border pt-6">
                <h3 className="font-display text-base font-medium text-foreground">
                  SEO &amp; Social Sharing Overrides
                </h3>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-medium text-foreground">
                      SEO Title
                    </label>
                    <Input
                      value={form.seo_title}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, seo_title: e.target.value }))
                      }
                      placeholder="Defaults to Project Title — Wings Studios India"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-medium text-foreground">
                      SEO Meta Description
                    </label>
                    <Input
                      value={form.seo_description}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          seo_description: e.target.value,
                        }))
                      }
                      placeholder="Defaults to project summary"
                    />
                  </div>
                </div>

                <ImageUploadField
                  label="OpenGraph Social Share Image (1200×630)"
                  folder="projects/og"
                  url={form.og_image_url}
                  alt={form.og_image_alt}
                  onUrlChange={(url) =>
                    setForm((prev) => ({ ...prev, og_image_url: url }))
                  }
                  onAltChange={(alt) =>
                    setForm((prev) => ({ ...prev, og_image_alt: alt }))
                  }
                  urlError={errors.og_image_url}
                  altError={errors.og_image_alt}
                />
              </div>

              {/* Actions */}
              <div className="flex flex-wrap justify-end gap-3 border-t border-border pt-4">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setFormOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" variant="primary" isLoading={saving}>
                  {editingId ? "Save Project" : "Create Project"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* List */}
      {loading ? (
        <div className="flex flex-col gap-3">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
        </div>
      ) : (
        <SortableList
          items={projects}
          emptyMessage="No projects yet. Click 'New Project' to add your first production."
          previewHref={(p) => `/work/${p.slug}?preview=1`}
          onReorder={handleReorder}
          onToggleStatus={handleToggleStatus}
          onEdit={openEdit}
          onDelete={setDeleteTarget}
          renderSummary={(p) => (
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="hidden sm:block w-20 shrink-0 overflow-hidden rounded-xs border border-border">
                <SmartImage
                  src={p.card_image_url || p.cover_image_url}
                  alt={p.card_image_alt || p.cover_image_alt || p.title}
                  aspectRatio="16/9"
                  compactPlaceholder
                />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-display text-base font-medium text-foreground">
                    {p.title}
                  </span>
                  {p.category?.label && (
                    <Tag variant="gold">{p.category.label}</Tag>
                  )}
                  {p.is_featured && (
                    <Badge variant="gold">
                      <Star className="size-3 fill-current" />
                      Featured
                    </Badge>
                  )}
                  {p.is_concept && <Badge variant="info">Concept</Badge>}
                </div>
                <p className="truncate font-sans text-xs text-ink-muted max-w-lg">
                  /{p.slug} · {p.year} {p.client_name ? `· ${p.client_name}` : ""}
                </p>
              </div>
            </div>
          )}
        />
      )}

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete Project"
        itemName={deleteTarget?.title ?? ""}
        isDeleting={deleting}
        onConfirm={handleDelete}
      />
    </div>
  );
}
