import { useCallback, useEffect, useState } from "react";
import { ArrowDown, ArrowUp, ExternalLink, Plus, Save, Trash2 } from "lucide-react";

import { requireSupabase } from "../lib/adminApi";
import { formatZodErrors, siteContentFormSchema } from "../lib/schemas";
import {
  extractStructuredList,
  mapSiteContentRows,
  type DbSiteContentRow,
} from "@/lib/content/mappers";
import {
  SEED_PILLARS,
  SEED_SITE_CONTENT,
  SEED_STATS,
} from "@/lib/content/seed";
import type { SiteContent, StudioPillar, StudioStat } from "@/types/content";
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Heading,
  Input,
  Skeleton,
  Textarea,
  toast,
} from "@/components/ui";

interface CopyFieldSpec {
  key: string;
  label: string;
  multiline?: boolean;
}

interface CopyGroupSpec {
  id: string;
  title: string;
  subtitle: string;
  fields: CopyFieldSpec[];
}

const COPY_GROUPS: CopyGroupSpec[] = [
  {
    id: "hero",
    title: "Home — Hero & Positioning",
    subtitle: "Primary hero headline, subheadline, tagline, and positioning statement.",
    fields: [
      { key: "home.hero.eyebrow", label: "Hero Eyebrow / Tagline" },
      { key: "home.hero.headline", label: "Hero Headline" },
      { key: "home.hero.subcopy", label: "Hero Subheadline", multiline: true },
      { key: "home.hero.primaryCta", label: "Primary CTA Label" },
      { key: "home.hero.secondaryCta", label: "Secondary CTA Label" },
      { key: "home.positioning.eyebrow", label: "Positioning Eyebrow" },
      {
        key: "home.positioning.statement",
        label: "Positioning Statement",
        multiline: true,
      },
    ],
  },
  {
    id: "home-sections",
    title: "Home — Section Headings & Studio Intro",
    subtitle: "Headings for Showreel, Featured Work, Services, Process, and Studio Intro.",
    fields: [
      { key: "home.showreel.eyebrow", label: "Showreel Eyebrow" },
      { key: "home.showreel.headline", label: "Showreel Headline" },
      { key: "home.showreel.subcopy", label: "Showreel Subcopy", multiline: true },
      { key: "home.work.eyebrow", label: "Featured Work Eyebrow" },
      { key: "home.work.headline", label: "Featured Work Headline" },
      { key: "home.work.subcopy", label: "Featured Work Subcopy", multiline: true },
      { key: "home.services.eyebrow", label: "Services Snapshot Eyebrow" },
      { key: "home.services.headline", label: "Services Snapshot Headline" },
      { key: "home.services.subcopy", label: "Services Snapshot Subcopy", multiline: true },
      { key: "home.process.eyebrow", label: "Process Strip Eyebrow" },
      { key: "home.process.headline", label: "Process Strip Headline" },
      { key: "home.process.subcopy", label: "Process Strip Subcopy", multiline: true },
      { key: "home.studio.eyebrow", label: "Studio Intro Eyebrow" },
      { key: "home.studio.headline", label: "Studio Intro Headline" },
      { key: "home.studio.body", label: "Studio Intro Body", multiline: true },
    ],
  },
  {
    id: "about",
    title: "About Page Copy",
    subtitle: "Studio narrative, vision quote, and section headers on /about.",
    fields: [
      { key: "about.eyebrow", label: "About Eyebrow" },
      { key: "about.headline", label: "About Headline" },
      { key: "about.lead", label: "About Lead Paragraph", multiline: true },
      { key: "about.storyParagraph1", label: "Story Paragraph 1", multiline: true },
      { key: "about.storyParagraph2", label: "Story Paragraph 2", multiline: true },
      { key: "about.visionEyebrow", label: "Vision Eyebrow" },
      { key: "about.visionQuote", label: "Vision Quote", multiline: true },
      { key: "about.visionSubtext", label: "Vision Supporting Text", multiline: true },
      { key: "about.founderEyebrow", label: "Founder Section Eyebrow" },
      { key: "about.founderHeadline", label: "Founder Section Headline" },
      { key: "about.teamEyebrow", label: "Core Team Eyebrow" },
      { key: "about.teamHeadline", label: "Core Team Headline" },
    ],
  },
  {
    id: "cta-footer",
    title: "Global Enquiry CTA & Page Headers",
    subtitle: "CTA banner copy plus Work, Services, Process, Contact, Privacy, and 404 headers.",
    fields: [
      { key: "cta.eyebrow", label: "Global CTA Eyebrow" },
      { key: "cta.headline", label: "Global CTA Headline" },
      { key: "cta.subcopy", label: "Global CTA Subcopy", multiline: true },
      { key: "cta.buttonLabel", label: "Global CTA Button Text" },
      { key: "work.eyebrow", label: "Work Page Eyebrow" },
      { key: "work.headline", label: "Work Page Headline" },
      { key: "work.subcopy", label: "Work Page Subcopy", multiline: true },
      { key: "services.eyebrow", label: "Services Page Eyebrow" },
      { key: "services.headline", label: "Services Page Headline" },
      { key: "services.subcopy", label: "Services Page Subcopy", multiline: true },
      { key: "services.ai.eyebrow", label: "AI Previs Block Eyebrow" },
      { key: "services.ai.headline", label: "AI Previs Block Headline" },
      { key: "services.ai.body", label: "AI Previs Block Body", multiline: true },
      { key: "process.eyebrow", label: "Process Page Eyebrow" },
      { key: "process.headline", label: "Process Page Headline" },
      { key: "process.subcopy", label: "Process Page Subcopy", multiline: true },
      { key: "contact.eyebrow", label: "Contact Page Eyebrow" },
      { key: "contact.headline", label: "Contact Page Headline" },
      { key: "contact.subcopy", label: "Contact Page Subcopy", multiline: true },
      { key: "contact.sla", label: "Contact Response Time Note" },
      { key: "privacy.title", label: "Privacy Page Title" },
      { key: "privacy.effectiveDate", label: "Privacy Effective Date" },
      { key: "privacy.intro", label: "Privacy Intro Paragraph", multiline: true },
      { key: "notFound.code", label: "404 Error Code" },
      { key: "notFound.headline", label: "404 Headline" },
      { key: "notFound.subcopy", label: "404 Subcopy" },
    ],
  },
];

export default function SiteContentScreen() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [copy, setCopy] = useState<SiteContent>({ ...SEED_SITE_CONTENT });
  const [stats, setStats] = useState<StudioStat[]>([...SEED_STATS]);
  const [pillars, setPillars] = useState<StudioPillar[]>([...SEED_PILLARS]);
  const [footerCopyright, setFooterCopyright] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const client = requireSupabase();
      const [contentRes, settingsRes] = await Promise.all([
        client.from("site_content").select("key, value"),
        client
          .from("site_settings")
          .select("copyright_text")
          .eq("id", 1)
          .maybeSingle(),
      ]);

      if (contentRes.error) throw new Error(contentRes.error.message);

      const rows = (contentRes.data ?? []) as DbSiteContentRow[];
      setCopy(mapSiteContentRows(rows, SEED_SITE_CONTENT));
      setStats(
        extractStructuredList<StudioStat>(rows, "studio.stats", SEED_STATS).sort(
          (a, b) => a.order - b.order,
        ),
      );
      setPillars(
        extractStructuredList<StudioPillar>(
          rows,
          "studio.pillars",
          SEED_PILLARS,
        ).sort((a, b) => a.order - b.order),
      );
      setFooterCopyright(
        settingsRes.data?.copyright_text ??
          "© 2026 Wings Studios India. All rights reserved.",
      );
    } catch (err) {
      toast.error("Failed to load site content", {
        description: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    document.title = "Site Content — Studio Admin";
    void fetchAll();
  }, [fetchAll]);

  const moveStat = (from: number, to: number) => {
    if (to < 0 || to >= stats.length) return;
    const next = [...stats];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    setStats(next.map((item, idx) => ({ ...item, order: idx + 1 })));
  };

  const movePillar = (from: number, to: number) => {
    if (to < 0 || to >= pillars.length) return;
    const next = [...pillars];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    setPillars(next.map((item, idx) => ({ ...item, order: idx + 1 })));
  };

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();
    setErrors({});

    const normalizedStats = stats.map((s, idx) => ({
      ...s,
      order: idx + 1,
    }));
    const normalizedPillars = pillars.map((p, idx) => ({
      ...p,
      order: idx + 1,
    }));

    const parsed = siteContentFormSchema.safeParse({
      copy,
      stats: normalizedStats,
      pillars: normalizedPillars,
    });

    if (!parsed.success) {
      setErrors(formatZodErrors(parsed.error));
      toast.error("Please fix highlighted content fields.");
      return;
    }

    setSaving(true);
    try {
      const client = requireSupabase();

      const upsertRows = [
        ...Object.entries(parsed.data.copy).map(([key, value]) => ({
          key,
          value,
        })),
        { key: "studio.stats", value: parsed.data.stats },
        { key: "studio.pillars", value: parsed.data.pillars },
      ];

      const { error } = await client
        .from("site_content")
        .upsert(upsertRows, { onConflict: "key" });
      if (error) throw new Error(error.message);

      if (footerCopyright.trim()) {
        const { error: settingsErr } = await client
          .from("site_settings")
          .update({ copyright_text: footerCopyright.trim() })
          .eq("id", 1);
        if (settingsErr) throw new Error(settingsErr.message);
      }

      toast.success("Site content saved", {
        description: "All page copy, studio stats, pillars, and footer text updated.",
      });
    } catch (err) {
      toast.error("Failed to save site content", {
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
        <Skeleton className="h-64 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} noValidate className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <Heading
          as="h1"
          size="h1"
          eyebrow="Editorial Copy & Metrics"
          lead="Edit headlines, subheadlines, about text, studio stats, CTA copy, and footer notice."
        >
          Site Content
        </Heading>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button variant="outline" size="sm" asChild>
            <a href="/?preview=1" target="_blank" rel="noopener noreferrer">
              <ExternalLink />
              Preview Home
            </a>
          </Button>
          <Button type="submit" variant="primary" isLoading={saving}>
            <Save />
            Save All Content
          </Button>
        </div>
      </div>

      {/* Studio Stats Editor */}
      <Card variant="framed">
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
          <div>
            <CardTitle>Studio Metrics / Stats</CardTitle>
            <p className="font-sans text-xs text-ink-muted mt-1">
              Displayed in the Studio Intro strip on Home and /about.
            </p>
          </div>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() =>
              setStats((prev) => [
                ...prev,
                {
                  id: `stat-${Date.now()}`,
                  value: "",
                  label: "",
                  order: prev.length + 1,
                },
              ])
            }
          >
            <Plus />
            Add Stat
          </Button>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {stats.map((stat, idx) => (
            <div
              key={stat.id}
              className="grid gap-3 sm:grid-cols-[140px_1fr_auto] items-start rounded-xs border border-border bg-surface-1 p-3"
            >
              <div className="flex flex-col gap-1">
                <Input
                  inputSize="sm"
                  value={stat.value}
                  onChange={(e) =>
                    setStats((prev) =>
                      prev.map((item, i) =>
                        i === idx ? { ...item, value: e.target.value } : item,
                      ),
                    )
                  }
                  placeholder="50+"
                  aria-label="Stat value"
                />
                {errors[`stats.${idx}.value`] && (
                  <p className="text-xs text-destructive">
                    {errors[`stats.${idx}.value`]}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-1">
                <Input
                  inputSize="sm"
                  value={stat.label}
                  onChange={(e) =>
                    setStats((prev) =>
                      prev.map((item, i) =>
                        i === idx ? { ...item, label: e.target.value } : item,
                      ),
                    )
                  }
                  placeholder="Completed Projects"
                  aria-label="Stat label"
                />
                {errors[`stats.${idx}.label`] && (
                  <p className="text-xs text-destructive">
                    {errors[`stats.${idx}.label`]}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-1.5">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={idx === 0}
                  onClick={() => moveStat(idx, idx - 1)}
                  aria-label="Move stat up"
                >
                  <ArrowUp />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={idx === stats.length - 1}
                  onClick={() => moveStat(idx, idx + 1)}
                  aria-label="Move stat down"
                >
                  <ArrowDown />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    setStats((prev) => prev.filter((_, i) => i !== idx))
                  }
                  className="text-destructive hover:text-destructive"
                  aria-label="Delete stat"
                >
                  <Trash2 />
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Studio Pillars Editor */}
      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
          <div>
            <CardTitle>Studio Pillars</CardTitle>
            <p className="font-sans text-xs text-ink-muted mt-1">
              Core values displayed on the /about page.
            </p>
          </div>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() =>
              setPillars((prev) => [
                ...prev,
                {
                  id: `pillar-${Date.now()}`,
                  title: "",
                  description: "",
                  order: prev.length + 1,
                },
              ])
            }
          >
            <Plus />
            Add Pillar
          </Button>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {pillars.map((pillar, idx) => (
            <div
              key={pillar.id}
              className="grid gap-3 sm:grid-cols-[220px_1fr_auto] items-start rounded-xs border border-border bg-surface-1 p-3"
            >
              <div className="flex flex-col gap-1">
                <Input
                  inputSize="sm"
                  value={pillar.title}
                  onChange={(e) =>
                    setPillars((prev) =>
                      prev.map((item, i) =>
                        i === idx ? { ...item, title: e.target.value } : item,
                      ),
                    )
                  }
                  placeholder="Clear Storytelling"
                  aria-label="Pillar title"
                />
                {errors[`pillars.${idx}.title`] && (
                  <p className="text-xs text-destructive">
                    {errors[`pillars.${idx}.title`]}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-1">
                <Input
                  inputSize="sm"
                  value={pillar.description}
                  onChange={(e) =>
                    setPillars((prev) =>
                      prev.map((item, i) =>
                        i === idx
                          ? { ...item, description: e.target.value }
                          : item,
                      ),
                    )
                  }
                  placeholder="Every frame serves the narrative..."
                  aria-label="Pillar description"
                />
                {errors[`pillars.${idx}.description`] && (
                  <p className="text-xs text-destructive">
                    {errors[`pillars.${idx}.description`]}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-1.5">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={idx === 0}
                  onClick={() => movePillar(idx, idx - 1)}
                  aria-label="Move pillar up"
                >
                  <ArrowUp />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={idx === pillars.length - 1}
                  onClick={() => movePillar(idx, idx + 1)}
                  aria-label="Move pillar down"
                >
                  <ArrowDown />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    setPillars((prev) => prev.filter((_, i) => i !== idx))
                  }
                  className="text-destructive hover:text-destructive"
                  aria-label="Delete pillar"
                >
                  <Trash2 />
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Footer Legal / Copyright Notice */}
      <Card>
        <CardHeader>
          <CardTitle>Footer Legal & Copyright Text</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-foreground">
              Footer Copyright Line
            </label>
            <Input
              value={footerCopyright}
              onChange={(e) => setFooterCopyright(e.target.value)}
              placeholder="© 2026 Wings Studios India. All rights reserved."
            />
          </div>
        </CardContent>
      </Card>

      {/* Grouped Key/Value Copy Sections */}
      {COPY_GROUPS.map((group) => (
        <Card key={group.id}>
          <CardHeader>
            <CardTitle>{group.title}</CardTitle>
            <p className="font-sans text-xs text-ink-muted mt-1">
              {group.subtitle}
            </p>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            {group.fields.map((field) => (
              <div
                key={field.key}
                className={
                  field.multiline
                    ? "flex flex-col gap-1.5 sm:col-span-2"
                    : "flex flex-col gap-1.5"
                }
              >
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-medium text-foreground">
                    {field.label}
                  </label>
                  <span className="font-mono text-[10px] text-ink-muted">
                    {field.key}
                  </span>
                </div>

                {field.multiline ? (
                  <Textarea
                    value={copy[field.key] ?? ""}
                    onChange={(e) =>
                      setCopy((prev) => ({
                        ...prev,
                        [field.key]: e.target.value,
                      }))
                    }
                    className="min-h-20"
                  />
                ) : (
                  <Input
                    value={copy[field.key] ?? ""}
                    onChange={(e) =>
                      setCopy((prev) => ({
                        ...prev,
                        [field.key]: e.target.value,
                      }))
                    }
                  />
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      ))}

      <div className="flex justify-end">
        <Button type="submit" variant="primary" isLoading={saving}>
          <Save />
          Save All Content
        </Button>
      </div>
    </form>
  );
}
