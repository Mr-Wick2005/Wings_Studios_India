import { useCallback, useEffect, useState } from "react";
import { ExternalLink, RotateCcw, Save } from "lucide-react";

import { requireSupabase } from "../lib/adminApi";
import { slugify } from "../lib/schemas";
import { ImageUploadField } from "../components/ImageUploadField";
import {
  DEFAULT_FOUNDER_CMS,
  type FounderCmsData,
} from "@/lib/content/cmsData";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Heading,
  Input,
  Skeleton,
  Textarea,
  toast,
} from "@/components/ui";

interface FounderDbRow {
  id: string;
  slug: string;
  name: string;
  role: string;
  bio: string | null;
  photo_url: string | null;
  photo_alt: string | null;
  is_founder: boolean;
  linkedin_url: string | null;
  imdb_url: string | null;
}

export default function TeamScreen() {
  const [founderRowId, setFounderRowId] = useState<string | null>(null);
  const [form, setForm] = useState<FounderCmsData>(DEFAULT_FOUNDER_CMS);
  const [highlightsText, setHighlightsText] = useState(
    DEFAULT_FOUNDER_CMS.highlights.join("\n"),
  );
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchFounder = useCallback(async () => {
    setLoading(true);
    try {
      const client = requireSupabase();
      const [{ data: teamRows, error: teamErr }, { data: cmsRow }] =
        await Promise.all([
          client
            .from("team_members")
            .select("*")
            .eq("is_founder", true)
            .order("sort_order", { ascending: true })
            .limit(1),
          client
            .from("site_content")
            .select("value")
            .eq("key", "cms.founder")
            .maybeSingle(),
        ]);

      if (teamErr) throw new Error(teamErr.message);

      const cmsOverride =
        cmsRow?.value && typeof cmsRow.value === "object"
          ? ({
              ...DEFAULT_FOUNDER_CMS,
              ...(cmsRow.value as Partial<FounderCmsData>),
            } satisfies FounderCmsData)
          : DEFAULT_FOUNDER_CMS;

      const dbRow = (teamRows?.[0] as FounderDbRow | undefined) ?? null;
      setFounderRowId(dbRow?.id ?? null);

      const merged: FounderCmsData = {
        ...cmsOverride,
        id: dbRow?.id || cmsOverride.id,
        name: dbRow?.name || cmsOverride.name,
        role: dbRow?.role || cmsOverride.role,
        bio: dbRow?.bio || cmsOverride.bio,
        photoUrl: dbRow?.photo_url || cmsOverride.photoUrl,
        photoAlt:
          dbRow?.photo_alt ||
          cmsOverride.photoAlt ||
          `${dbRow?.name || cmsOverride.name} — ${dbRow?.role || cmsOverride.role}`,
        linkedinUrl: dbRow?.linkedin_url || cmsOverride.linkedinUrl,
        imdbUrl: dbRow?.imdb_url || cmsOverride.imdbUrl,
      };

      setForm(merged);
      setHighlightsText(merged.highlights.join("\n"));
    } catch (err) {
      toast.error("Failed to load founder profile", {
        description: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    document.title = "Founder Profile — Studio Admin";
    void fetchFounder();
  }, [fetchFounder]);

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!form.name.trim() || !form.role.trim()) {
      toast.error("Founder name and role are required.");
      return;
    }

    setSaving(true);
    try {
      const client = requireSupabase();
      const cleanedHighlights = highlightsText
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean);

      const nextPayload: FounderCmsData = {
        ...form,
        name: form.name.trim(),
        role: form.role.trim(),
        photoUrl: form.photoUrl.trim(),
        photoAlt:
          form.photoAlt.trim() || `${form.name.trim()} — ${form.role.trim()}`,
        bio: form.bio.trim(),
        extendedBio: form.extendedBio.trim(),
        quote: form.quote.trim(),
        highlights:
          cleanedHighlights.length > 0
            ? cleanedHighlights
            : DEFAULT_FOUNDER_CMS.highlights,
        linkedinUrl: form.linkedinUrl.trim(),
        imdbUrl: form.imdbUrl.trim(),
      };

      // 1. Sync `team_members` single founder record
      const dbFields = {
        name: nextPayload.name,
        slug: slugify(nextPayload.name) || "founder",
        role: nextPayload.role,
        bio: nextPayload.bio,
        photo_url: nextPayload.photoUrl,
        photo_alt: nextPayload.photoAlt,
        is_founder: true,
        linkedin_url: nextPayload.linkedinUrl,
        imdb_url: nextPayload.imdbUrl,
        sort_order: 1,
        status: "published" as const,
      };

      if (founderRowId) {
        const { error: updateErr } = await client
          .from("team_members")
          .update(dbFields)
          .eq("id", founderRowId);
        if (updateErr) throw new Error(updateErr.message);
      } else {
        const { data: inserted, error: insertErr } = await client
          .from("team_members")
          .insert(dbFields)
          .select("id")
          .single();
        if (insertErr) throw new Error(insertErr.message);
        if (inserted?.id) {
          setFounderRowId(inserted.id as string);
          nextPayload.id = inserted.id as string;
        }
      }

      // 2. Persist extended Founder spotlight fields in `site_content`
      const { error: cmsErr } = await client
        .from("site_content")
        .upsert([{ key: "cms.founder", value: nextPayload }], {
          onConflict: "key",
        });
      if (cmsErr) throw new Error(cmsErr.message);

      setForm(nextPayload);
      setHighlightsText(nextPayload.highlights.join("\n"));
      toast.success("Founder profile updated", {
        description:
          "Portrait and founder biography are now live on the homepage and /directors.",
      });
    } catch (err) {
      toast.error("Could not save founder profile", {
        description: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-12 w-72" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} noValidate className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <Heading
          as="h1"
          size="h1"
          eyebrow="Founder Spotlight"
          lead="Manage the Founder portrait (left) and biography content (right) displayed on the homepage and /founder."
        >
          Founder Profile
        </Heading>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button variant="outline" size="sm" asChild>
            <a href="/#founder" target="_blank" rel="noopener noreferrer">
              <ExternalLink />
              View on Homepage
            </a>
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => {
              setForm(DEFAULT_FOUNDER_CMS);
              setHighlightsText(DEFAULT_FOUNDER_CMS.highlights.join("\n"));
              toast.info("Loaded default Founder copy — save to publish.");
            }}
          >
            <RotateCcw />
            Reset Defaults
          </Button>
          <Button type="submit" variant="primary" isLoading={saving}>
            <Save />
            Save Founder Profile
          </Button>
        </div>
      </div>

      {/* Portrait Upload (Left Column of Public Section) */}
      <Card variant="framed">
        <CardHeader>
          <CardTitle>Founder Portrait Image (Left Side)</CardTitle>
          <CardDescription>
            Displayed in full colour at 4:5 portrait framing on the left side of the Founder section.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ImageUploadField
            label="Founder Portrait"
            folder="founder"
            aspectRatio="4/5"
            url={form.photoUrl}
            alt={form.photoAlt}
            onUrlChange={(photoUrl) =>
              setForm((prev) => ({ ...prev, photoUrl }))
            }
            onAltChange={(photoAlt) =>
              setForm((prev) => ({ ...prev, photoAlt }))
            }
            helperText="Recommended vertical portrait (4:5). Automatically compressed to WebP."
          />
        </CardContent>
      </Card>

      {/* Identity & Headings (Right Column of Public Section) */}
      <Card variant="framed">
        <CardHeader>
          <CardTitle>Identity, Headline &amp; Bio (Right Side)</CardTitle>
          <CardDescription>
            Every heading, badge, paragraph, and quote rendered beside the Founder&rsquo;s portrait.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-foreground">
                Founder Full Name *
              </label>
              <Input
                value={form.name}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, name: e.target.value }))
                }
                placeholder="Gali Muralidhar"
              />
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
                placeholder="Founder & Creative Director"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-foreground">
                Section Eyebrow
              </label>
              <Input
                value={form.eyebrow}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, eyebrow: e.target.value }))
                }
                placeholder="FOUNDER & CREATIVE DIRECTOR"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-foreground">
                Section Headline Prefix
              </label>
              <Input
                value={form.headlinePrefix}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    headlinePrefix: e.target.value,
                  }))
                }
                placeholder="LED BY "
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-foreground">
                Red Accent Word
              </label>
              <Input
                value={form.headlineAccent}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    headlineAccent: e.target.value,
                  }))
                }
                placeholder="EXPERIENCE"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-foreground">
                Tenure Badge
              </label>
              <Input
                value={form.tenureBadge}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, tenureBadge: e.target.value }))
                }
                placeholder="15+ YEARS IN INDIAN CINEMA"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-foreground">
                Location Badge
              </label>
              <Input
                value={form.locationBadge}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    locationBadge: e.target.value,
                  }))
                }
                placeholder="ANDHERI EAST · MUMBAI"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-foreground">
              Primary Biography Paragraph
            </label>
            <Textarea
              value={form.bio}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, bio: e.target.value }))
              }
              className="min-h-24"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-foreground">
              Extended Story Paragraph
            </label>
            <Textarea
              value={form.extendedBio}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, extendedBio: e.target.value }))
              }
              className="min-h-24"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-foreground">
              Founder Pull-Quote
            </label>
            <Textarea
              value={form.quote}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, quote: e.target.value }))
              }
              className="min-h-20"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-foreground">
              Key Focus Highlights (one bullet per line)
            </label>
            <Textarea
              value={highlightsText}
              onChange={(e) => setHighlightsText(e.target.value)}
              className="min-h-24"
              placeholder="Narrative Episodic & Commercial Direction"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-foreground">
                Featured Reel Label
              </label>
              <Input
                value={form.reelLabel}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, reelLabel: e.target.value }))
                }
                placeholder="LANKASUR · BEANIES COFFEE"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-foreground">
                Featured Project Slug (links to /work/slug)
              </label>
              <Input
                value={form.reelSlug}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, reelSlug: e.target.value }))
                }
                placeholder="lankasur"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-foreground">
                LinkedIn URL (optional)
              </label>
              <Input
                value={form.linkedinUrl}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, linkedinUrl: e.target.value }))
                }
                placeholder="https://linkedin.com/in/..."
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-foreground">
                IMDb URL (optional)
              </label>
              <Input
                value={form.imdbUrl}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, imdbUrl: e.target.value }))
                }
                placeholder="https://imdb.com/name/..."
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end border-t border-border pt-4">
        <Button type="submit" variant="primary" size="lg" isLoading={saving}>
          <Save />
          Save Founder Profile
        </Button>
      </div>
    </form>
  );
}
