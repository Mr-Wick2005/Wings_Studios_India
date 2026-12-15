import { useCallback, useEffect, useState } from "react";
import {
  Award,
  BookOpen,
  Building2,
  ExternalLink,
  Film,
  Megaphone,
  Plus,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
  Users,
} from "lucide-react";

import { requireSupabase } from "../lib/adminApi";
import { slugify } from "../lib/schemas";
import { ImageUploadField } from "../components/ImageUploadField";
import { MediaUploadField } from "../components/MediaUploadField";
import {
  DEFAULT_ABOUT_CMS,
  DEFAULT_CREDITS_CMS,
  DEFAULT_HERO_CMS,
  DEFAULT_PROJECTOR_CTA_CMS,
  DEFAULT_REEL_CMS,
  DEFAULT_STATS_RECOGNITION_CMS,
  type AboutCmsData,
  type CreditsCmsData,
  type HeroCmsData,
  type ProjectorCtaCmsData,
  type ReelCmsData,
  type StatsRecognitionCmsData,
} from "@/lib/content/cmsData";
import {
  JOURNAL_ARTICLES,
  type CountStat,
  type CraftLaurel,
  type CreditEntry,
  type JournalArticle,
  type JournalCategory,
  type ReelMilestone,
  type ReelSubtitleCue,
  type StudioRule,
} from "@/content";
import { SEED_SITE_CONTENT } from "@/lib/content/seed";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Checkbox,
  Heading,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Skeleton,
  Textarea,
  toast,
} from "@/components/ui";
import { cn } from "@/lib/utils";

type SectionTab =
  | "hero"
  | "reel"
  | "credits"
  | "stats"
  | "about"
  | "journal"
  | "cta";

const SECTION_TABS: {
  id: SectionTab;
  label: string;
  icon: typeof Sparkles;
  previewHref: string;
}[] = [
  { id: "hero", label: "Hero & Background", icon: Sparkles, previewHref: "/" },
  { id: "reel", label: "Studio Reel", icon: Film, previewHref: "/#reel" },
  { id: "credits", label: "Associations", icon: Users, previewHref: "/#credits" },
  {
    id: "stats",
    label: "Stats & Badges",
    icon: Award,
    previewHref: "/#recognition",
  },
  { id: "about", label: "Studio / About", icon: Building2, previewHref: "/about" },
  { id: "journal", label: "Journal", icon: BookOpen, previewHref: "/journal" },
  { id: "cta", label: "CTA & Legal", icon: Megaphone, previewHref: "/privacy" },
];

function mergeObj<T>(raw: unknown, fallback: T): T {
  if (raw && typeof raw === "object" && !Array.isArray(raw)) {
    return { ...fallback, ...(raw as Partial<T>) };
  }
  return fallback;
}

export default function LandingSectionsScreen() {
  const [activeTab, setActiveTab] = useState<SectionTab>("hero");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [hero, setHero] = useState<HeroCmsData>(DEFAULT_HERO_CMS);
  const [reel, setReel] = useState<ReelCmsData>(DEFAULT_REEL_CMS);
  const [credits, setCredits] = useState<CreditsCmsData>(DEFAULT_CREDITS_CMS);
  const [statsRecognition, setStatsRecognition] =
    useState<StatsRecognitionCmsData>(DEFAULT_STATS_RECOGNITION_CMS);
  const [about, setAbout] = useState<AboutCmsData>(DEFAULT_ABOUT_CMS);
  const [journal, setJournal] = useState<JournalArticle[]>(JOURNAL_ARTICLES);
  const [projectorCta, setProjectorCta] = useState<ProjectorCtaCmsData>(
    DEFAULT_PROJECTOR_CTA_CMS,
  );
  const [privacyEffectiveDate, setPrivacyEffectiveDate] = useState(
    SEED_SITE_CONTENT["privacy.effectiveDate"],
  );
  const [privacyIntro, setPrivacyIntro] = useState(
    SEED_SITE_CONTENT["privacy.intro"],
  );

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const client = requireSupabase();
      const [{ data: contentRows, error: contentErr }, { data: showreelRows }] =
        await Promise.all([
          client
            .from("site_content")
            .select("key, value")
            .in("key", [
              "cms.hero",
              "cms.reel",
              "cms.credits",
              "cms.statsRecognition",
              "cms.about",
              "cms.journal",
              "cms.projectorCta",
              "about.lead",
              "about.storyParagraph1",
              "about.storyParagraph2",
              "about.visionQuote",
              "about.visionSubtext",
              "privacy.effectiveDate",
              "privacy.intro",
            ]),
          client
            .from("showreel")
            .select("*")
            .eq("status", "published")
            .order("sort_order", { ascending: true })
            .limit(1),
        ]);

      if (contentErr) throw new Error(contentErr.message);

      const map = new Map<string, unknown>();
      for (const row of contentRows ?? []) {
        map.set(row.key as string, row.value);
      }

      setHero(mergeObj(map.get("cms.hero"), DEFAULT_HERO_CMS));

      const mergedReel = mergeObj(map.get("cms.reel"), DEFAULT_REEL_CMS);
      const topShowreel = showreelRows?.[0] as
        | {
            title?: string;
            video_url?: string;
            poster_url?: string;
            duration?: string;
          }
        | undefined;
      setReel({
        ...mergedReel,
        title: topShowreel?.title || mergedReel.title,
        videoUrl: topShowreel?.video_url || mergedReel.videoUrl,
        posterUrl: topShowreel?.poster_url || mergedReel.posterUrl,
        duration: topShowreel?.duration || mergedReel.duration,
      });

      setCredits(mergeObj(map.get("cms.credits"), DEFAULT_CREDITS_CMS));
      setStatsRecognition(
        mergeObj(map.get("cms.statsRecognition"), DEFAULT_STATS_RECOGNITION_CMS),
      );

      const mergedAbout = mergeObj(map.get("cms.about"), DEFAULT_ABOUT_CMS);
      setAbout({
        ...mergedAbout,
        lead:
          typeof map.get("about.lead") === "string"
            ? (map.get("about.lead") as string)
            : mergedAbout.lead,
        storyParagraph1:
          typeof map.get("about.storyParagraph1") === "string"
            ? (map.get("about.storyParagraph1") as string)
            : mergedAbout.storyParagraph1,
        storyParagraph2:
          typeof map.get("about.storyParagraph2") === "string"
            ? (map.get("about.storyParagraph2") as string)
            : mergedAbout.storyParagraph2,
        visionQuote:
          typeof map.get("about.visionQuote") === "string"
            ? (map.get("about.visionQuote") as string)
            : mergedAbout.visionQuote,
        visionSubtext:
          typeof map.get("about.visionSubtext") === "string"
            ? (map.get("about.visionSubtext") as string)
            : mergedAbout.visionSubtext,
      });

      const rawJournal = map.get("cms.journal");
      setJournal(
        Array.isArray(rawJournal) && rawJournal.length > 0
          ? (rawJournal as JournalArticle[])
          : [...JOURNAL_ARTICLES],
      );

      setProjectorCta(
        mergeObj(map.get("cms.projectorCta"), DEFAULT_PROJECTOR_CTA_CMS),
      );

      if (typeof map.get("privacy.effectiveDate") === "string") {
        setPrivacyEffectiveDate(map.get("privacy.effectiveDate") as string);
      }
      if (typeof map.get("privacy.intro") === "string") {
        setPrivacyIntro(map.get("privacy.intro") as string);
      }
    } catch (err) {
      toast.error("Failed to load landing section content", {
        description: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    document.title = "Landing & Pages — Studio Admin";
    void fetchAll();
  }, [fetchAll]);

  const handleSaveActiveSection = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      const client = requireSupabase();

      if (activeTab === "hero") {
        const { error } = await client
          .from("site_content")
          .upsert([{ key: "cms.hero", value: hero }], { onConflict: "key" });
        if (error) throw new Error(error.message);
        toast.success("Hero section saved", {
          description: "Live landing page hero copy and background updated.",
        });
      } else if (activeTab === "reel") {
        const { error } = await client
          .from("site_content")
          .upsert([{ key: "cms.reel", value: reel }], { onConflict: "key" });
        if (error) throw new Error(error.message);

        // Keep top published showreel row in sync so /admin/showreel and Home match
        const { data: existingReels } = await client
          .from("showreel")
          .select("id")
          .order("sort_order", { ascending: true })
          .limit(1);

        if (existingReels && existingReels[0]?.id) {
          await client
            .from("showreel")
            .update({
              title: reel.title.trim() || "Wings Studios India — Showreel",
              video_url: reel.videoUrl.trim(),
              poster_url: reel.posterUrl.trim(),
              duration: reel.duration.trim(),
            })
            .eq("id", existingReels[0].id);
        }

        toast.success("Studio Reel saved", {
          description: "Showreel video, poster, copy, and subtitles updated.",
        });
      } else if (activeTab === "credits") {
        const { error } = await client
          .from("site_content")
          .upsert([{ key: "cms.credits", value: credits }], {
            onConflict: "key",
          });
        if (error) throw new Error(error.message);
        toast.success("Associations & Credits saved");
      } else if (activeTab === "stats") {
        const { error } = await client
          .from("site_content")
          .upsert([{ key: "cms.statsRecognition", value: statsRecognition }], {
            onConflict: "key",
          });
        if (error) throw new Error(error.message);
        toast.success("Stats & Craft Badges saved");
      } else if (activeTab === "about") {
        const { error } = await client.from("site_content").upsert(
          [
            { key: "cms.about", value: about },
            { key: "about.lead", value: about.lead },
            { key: "about.storyParagraph1", value: about.storyParagraph1 },
            { key: "about.storyParagraph2", value: about.storyParagraph2 },
            { key: "about.visionQuote", value: about.visionQuote },
            { key: "about.visionSubtext", value: about.visionSubtext },
          ],
          { onConflict: "key" },
        );
        if (error) throw new Error(error.message);
        toast.success("About / Studio page saved");
      } else if (activeTab === "journal") {
        const cleaned = journal.map((article, idx) => ({
          ...article,
          id: article.id || `jrnl-${idx + 1}`,
          slug: article.slug.trim() || slugify(article.title) || `dispatch-${idx + 1}`,
        }));
        setJournal(cleaned);
        const { error } = await client
          .from("site_content")
          .upsert([{ key: "cms.journal", value: cleaned }], {
            onConflict: "key",
          });
        if (error) throw new Error(error.message);
        toast.success("Journal dispatches saved");
      } else if (activeTab === "cta") {
        const { error } = await client.from("site_content").upsert(
          [
            { key: "cms.projectorCta", value: projectorCta },
            { key: "privacy.effectiveDate", value: privacyEffectiveDate },
            { key: "privacy.intro", value: privacyIntro },
          ],
          { onConflict: "key" },
        );
        if (error) throw new Error(error.message);
        toast.success("Projector CTA & Legal saved");
      }
    } catch (err) {
      toast.error("Could not save section", {
        description: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setSaving(false);
    }
  };

  const handleResetActiveTab = () => {
    if (activeTab === "hero") setHero(DEFAULT_HERO_CMS);
    if (activeTab === "reel") setReel(DEFAULT_REEL_CMS);
    if (activeTab === "credits") setCredits(DEFAULT_CREDITS_CMS);
    if (activeTab === "stats") setStatsRecognition(DEFAULT_STATS_RECOGNITION_CMS);
    if (activeTab === "about") setAbout(DEFAULT_ABOUT_CMS);
    if (activeTab === "journal") setJournal([...JOURNAL_ARTICLES]);
    if (activeTab === "cta") {
      setProjectorCta(DEFAULT_PROJECTOR_CTA_CMS);
      setPrivacyEffectiveDate(SEED_SITE_CONTENT["privacy.effectiveDate"]);
      setPrivacyIntro(SEED_SITE_CONTENT["privacy.intro"]);
    }
    toast.info("Restored default copy in form — click Save Section to publish.");
  };

  const activeTabMeta =
    SECTION_TABS.find((t) => t.id === activeTab) ?? SECTION_TABS[0];

  if (loading) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-12 w-72" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-80 w-full" />
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSaveActiveSection}
      noValidate
      className="flex flex-col gap-6"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <Heading
          as="h1"
          size="h1"
          eyebrow="Complete Website CMS"
          lead="Edit text, photos, and videos for every landing section and public page. Layouts stay locked to studio code."
        >
          Landing &amp; Pages
        </Heading>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button variant="outline" size="sm" asChild>
            <a
              href={activeTabMeta.previewHref}
              target="_blank"
              rel="noopener noreferrer"
            >
              <ExternalLink />
              View Live
            </a>
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleResetActiveTab}
          >
            <RotateCcw />
            Reset Tab
          </Button>
          <Button type="submit" variant="primary" isLoading={saving}>
            <Save />
            Save {activeTabMeta.label}
          </Button>
        </div>
      </div>

      {/* Section Tab Bar */}
      <div
        role="tablist"
        aria-label="Website content sections"
        className="flex flex-wrap gap-2 border-b border-border pb-4"
      >
        {SECTION_TABS.map((tab) => {
          const Icon = tab.icon;
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "inline-flex items-center gap-2 rounded-sm border px-3.5 py-2 font-sans text-xs font-medium transition-colors",
                isSelected
                  ? "border-primary bg-accent-muted text-primary"
                  : "border-border bg-surface-1 text-ink-secondary hover:bg-surface-2 hover:text-foreground",
              )}
            >
              <Icon className="size-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* ==================== TAB 1: HERO ==================== */}
      {activeTab === "hero" && (
        <div className="flex flex-col gap-6">
          <Card variant="framed">
            <CardHeader>
              <CardTitle>Hero Headline &amp; Call-to-Action</CardTitle>
              <CardDescription>
                Full-bleed opening stage on the homepage.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="grid gap-4 sm:grid-cols-4">
                <div className="flex flex-col gap-1.5 sm:col-span-2">
                  <label className="text-xs font-medium text-foreground">
                    Headline Prefix
                  </label>
                  <Input
                    value={hero.headlinePrefix}
                    onChange={(e) =>
                      setHero((prev) => ({
                        ...prev,
                        headlinePrefix: e.target.value,
                      }))
                    }
                    placeholder="WE MAKE "
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-foreground">
                    Red Accent Word
                  </label>
                  <Input
                    value={hero.headlineAccent}
                    onChange={(e) =>
                      setHero((prev) => ({
                        ...prev,
                        headlineAccent: e.target.value,
                      }))
                    }
                    placeholder="CINEMA"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-foreground">
                    Punctuation
                  </label>
                  <Input
                    value={hero.headlinePunctuation}
                    onChange={(e) =>
                      setHero((prev) => ({
                        ...prev,
                        headlinePunctuation: e.target.value,
                      }))
                    }
                    placeholder="."
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-foreground">
                  Hero Subheadline
                </label>
                <Textarea
                  value={hero.subcopy}
                  onChange={(e) =>
                    setHero((prev) => ({ ...prev, subcopy: e.target.value }))
                  }
                  className="min-h-20"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-foreground">
                    Primary Button Label
                  </label>
                  <Input
                    value={hero.primaryCta}
                    onChange={(e) =>
                      setHero((prev) => ({ ...prev, primaryCta: e.target.value }))
                    }
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-foreground">
                    Secondary Button Label
                  </label>
                  <Input
                    value={hero.secondaryCta}
                    onChange={(e) =>
                      setHero((prev) => ({
                        ...prev,
                        secondaryCta: e.target.value,
                      }))
                    }
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-foreground">
                    Top-Left Index Label
                  </label>
                  <Input
                    value={hero.indexLabel}
                    onChange={(e) =>
                      setHero((prev) => ({ ...prev, indexLabel: e.target.value }))
                    }
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card variant="framed">
            <CardHeader>
              <CardTitle>Hero Background Photo or Looping Video</CardTitle>
              <CardDescription>
                Upload a custom photo or MP4/WebM video to replace the default cycling film stills behind the Hero headline. Leave empty to cycle your Published Projects automatically.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-5">
              <div className="max-w-xs flex flex-col gap-1.5">
                <label className="text-xs font-medium text-foreground">
                  Background Mode
                </label>
                <Select
                  value={hero.backgroundMediaType}
                  onValueChange={(v) =>
                    setHero((prev) => ({
                      ...prev,
                      backgroundMediaType: v as HeroCmsData["backgroundMediaType"],
                    }))
                  }
                >
                  <SelectTrigger aria-label="Hero Background Mode">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="auto">
                      Auto (Detect Upload or Cycle Projects)
                    </SelectItem>
                    <SelectItem value="video">Custom Looping Video</SelectItem>
                    <SelectItem value="image">Custom Still Photo</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <MediaUploadField
                label="Hero Background Media (Photo or Video)"
                folder="hero"
                accept="any"
                url={hero.backgroundMediaUrl}
                posterUrl={hero.backgroundPosterUrl}
                onUrlChange={(url, detectedKind) =>
                  setHero((prev) => ({
                    ...prev,
                    backgroundMediaUrl: url,
                    backgroundMediaType: url
                      ? detectedKind ?? prev.backgroundMediaType
                      : "auto",
                  }))
                }
                helperText="Upload a widescreen image (WebP/JPG/PNG) or ambient loop video (MP4/WebM, max 50 MB). Clear to resume cycling project stills."
              />

              <ImageUploadField
                label="Hero Video Poster Frame (fallback while video buffers)"
                folder="hero/posters"
                url={hero.backgroundPosterUrl}
                alt="Hero background poster frame"
                onUrlChange={(url) =>
                  setHero((prev) => ({ ...prev, backgroundPosterUrl: url }))
                }
                onAltChange={() => {}}
                helperText="Shown immediately before a hero background video begins playback."
              />
            </CardContent>
          </Card>
        </div>
      )}

      {/* ==================== TAB 2: STUDIO REEL ==================== */}
      {activeTab === "reel" && (
        <div className="flex flex-col gap-6">
          <Card variant="framed">
            <CardHeader>
              <CardTitle>Studio Showreel Video &amp; Copy</CardTitle>
              <CardDescription>
                Controls the pinned showreel screen, studio overview paragraph, and synced subtitle cues on the homepage.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-5">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-foreground">
                    HUD Badge Label
                  </label>
                  <Input
                    value={reel.hudLabel}
                    onChange={(e) =>
                      setReel((prev) => ({ ...prev, hudLabel: e.target.value }))
                    }
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-foreground">
                    Section Eyebrow
                  </label>
                  <Input
                    value={reel.sectionLabel}
                    onChange={(e) =>
                      setReel((prev) => ({
                        ...prev,
                        sectionLabel: e.target.value,
                      }))
                    }
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-foreground">
                    Duration Badge
                  </label>
                  <Input
                    value={reel.duration}
                    onChange={(e) =>
                      setReel((prev) => ({ ...prev, duration: e.target.value }))
                    }
                    placeholder="01:12"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="flex flex-col gap-1.5 sm:col-span-2">
                  <label className="text-xs font-medium text-foreground">
                    Reel Title
                  </label>
                  <Input
                    value={reel.title}
                    onChange={(e) =>
                      setReel((prev) => ({ ...prev, title: e.target.value }))
                    }
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-foreground">
                    CTA Button Label
                  </label>
                  <Input
                    value={reel.ctaLabel}
                    onChange={(e) =>
                      setReel((prev) => ({ ...prev, ctaLabel: e.target.value }))
                    }
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-foreground">
                  Studio Introduction Paragraph
                </label>
                <Textarea
                  value={reel.studioParagraph}
                  onChange={(e) =>
                    setReel((prev) => ({
                      ...prev,
                      studioParagraph: e.target.value,
                    }))
                  }
                  className="min-h-24"
                />
              </div>

              <MediaUploadField
                label="Showreel Master Video"
                folder="showreel"
                accept="video"
                url={reel.videoUrl}
                posterUrl={reel.posterUrl}
                onUrlChange={(url) =>
                  setReel((prev) => ({ ...prev, videoUrl: url }))
                }
                helperText="Upload MP4/WebM/MOV (max 50 MB) or enter a video path/URL."
              />

              <ImageUploadField
                label="Showreel Poster Frame"
                folder="showreel"
                url={reel.posterUrl}
                alt={reel.title || "Wings Studios India Showreel Poster"}
                onUrlChange={(url) =>
                  setReel((prev) => ({ ...prev, posterUrl: url }))
                }
                onAltChange={() => {}}
                helperText="Poster image displayed before video playback."
              />
            </CardContent>
          </Card>

          <Card variant="framed">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Reel Subtitle Cues</CardTitle>
                <CardDescription>
                  Caption lines cycled inside the screening monitor.
                </CardDescription>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setReel((prev) => ({
                    ...prev,
                    subtitles: [
                      ...prev.subtitles,
                      { timecode: "00:00:00:00", text: "" },
                    ],
                  }))
                }
              >
                <Plus />
                Add Cue
              </Button>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              {reel.subtitles.map((cue: ReelSubtitleCue, idx: number) => (
                <div
                  key={idx}
                  className="grid gap-3 sm:grid-cols-[150px_1fr_auto] items-center rounded-sm border border-border bg-surface-1 p-3"
                >
                  <Input
                    inputSize="sm"
                    value={cue.timecode}
                    onChange={(e) =>
                      setReel((prev) => ({
                        ...prev,
                        subtitles: prev.subtitles.map((c, i) =>
                          i === idx ? { ...c, timecode: e.target.value } : c,
                        ),
                      }))
                    }
                    placeholder="00:00:04:12"
                  />
                  <Input
                    inputSize="sm"
                    value={cue.text}
                    onChange={(e) =>
                      setReel((prev) => ({
                        ...prev,
                        subtitles: prev.subtitles.map((c, i) =>
                          i === idx ? { ...c, text: e.target.value } : c,
                        ),
                      }))
                    }
                    placeholder="Subtitle line..."
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    aria-label="Remove subtitle cue"
                    onClick={() =>
                      setReel((prev) => ({
                        ...prev,
                        subtitles: prev.subtitles.filter((_, i) => i !== idx),
                      }))
                    }
                    className="text-destructive"
                  >
                    <Trash2 />
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )}

      {/* ==================== TAB 3: ASSOCIATIONS / CREDITS ==================== */}
      {activeTab === "credits" && (
        <Card variant="framed">
          <CardHeader className="flex flex-row items-center justify-between gap-4">
            <div>
              <CardTitle>Associations &amp; Credits Roll</CardTitle>
              <CardDescription>
                Partner slates and production formats scrolled on the landing page.
              </CardDescription>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                setCredits((prev) => ({
                  ...prev,
                  entries: [
                    ...prev.entries,
                    { name: "", group: "SLATES", note: "" },
                  ],
                }))
              }
            >
              <Plus />
              Add Credit
            </Button>
          </CardHeader>
          <CardContent className="flex flex-col gap-5">
            <div className="grid gap-4 sm:grid-cols-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-foreground">
                  Section Eyebrow
                </label>
                <Input
                  value={credits.sectionLabel}
                  onChange={(e) =>
                    setCredits((prev) => ({
                      ...prev,
                      sectionLabel: e.target.value,
                    }))
                  }
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-foreground">
                  Headline Prefix
                </label>
                <Input
                  value={credits.headlinePrefix}
                  onChange={(e) =>
                    setCredits((prev) => ({
                      ...prev,
                      headlinePrefix: e.target.value,
                    }))
                  }
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-foreground">
                  Red Accent Word
                </label>
                <Input
                  value={credits.headlineAccent}
                  onChange={(e) =>
                    setCredits((prev) => ({
                      ...prev,
                      headlineAccent: e.target.value,
                    }))
                  }
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-foreground">
                  Headline Suffix
                </label>
                <Input
                  value={credits.headlineSuffix}
                  onChange={(e) =>
                    setCredits((prev) => ({
                      ...prev,
                      headlineSuffix: e.target.value,
                    }))
                  }
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-foreground">
                Description
              </label>
              <Textarea
                value={credits.description}
                onChange={(e) =>
                  setCredits((prev) => ({
                    ...prev,
                    description: e.target.value,
                  }))
                }
                className="min-h-16"
              />
            </div>

            <div className="flex flex-col gap-3">
              {credits.entries.map((entry: CreditEntry, idx: number) => (
                <div
                  key={idx}
                  className="grid gap-3 sm:grid-cols-[1fr_140px_1fr_auto] items-center rounded-sm border border-border bg-surface-1 p-3"
                >
                  <Input
                    inputSize="sm"
                    value={entry.name}
                    onChange={(e) =>
                      setCredits((prev) => ({
                        ...prev,
                        entries: prev.entries.map((item, i) =>
                          i === idx ? { ...item, name: e.target.value } : item,
                        ),
                      }))
                    }
                    placeholder="BRAND / SLATE NAME"
                  />
                  <Select
                    value={entry.group}
                    onValueChange={(v) =>
                      setCredits((prev) => ({
                        ...prev,
                        entries: prev.entries.map((item, i) =>
                          i === idx
                            ? { ...item, group: v as "SLATES" | "FORMATS" }
                            : item,
                        ),
                      }))
                    }
                  >
                    <SelectTrigger aria-label="Credit group">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="SLATES">SLATES</SelectItem>
                      <SelectItem value="FORMATS">FORMATS</SelectItem>
                    </SelectContent>
                  </Select>
                  <Input
                    inputSize="sm"
                    value={entry.note}
                    onChange={(e) =>
                      setCredits((prev) => ({
                        ...prev,
                        entries: prev.entries.map((item, i) =>
                          i === idx ? { ...item, note: e.target.value } : item,
                        ),
                      }))
                    }
                    placeholder="FORMAT · YEAR"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    aria-label="Remove credit entry"
                    onClick={() =>
                      setCredits((prev) => ({
                        ...prev,
                        entries: prev.entries.filter((_, i) => i !== idx),
                      }))
                    }
                    className="text-destructive"
                  >
                    <Trash2 />
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* ==================== TAB 4: STATS & BADGES ==================== */}
      {activeTab === "stats" && (
        <div className="flex flex-col gap-6">
          <Card variant="framed">
            <CardHeader>
              <CardTitle>Stats Section Heading</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-foreground">
                    Eyebrow
                  </label>
                  <Input
                    value={statsRecognition.sectionLabel}
                    onChange={(e) =>
                      setStatsRecognition((prev) => ({
                        ...prev,
                        sectionLabel: e.target.value,
                      }))
                    }
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-foreground">
                    Headline Prefix
                  </label>
                  <Input
                    value={statsRecognition.headlinePrefix}
                    onChange={(e) =>
                      setStatsRecognition((prev) => ({
                        ...prev,
                        headlinePrefix: e.target.value,
                      }))
                    }
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-foreground">
                    Red Accent Word
                  </label>
                  <Input
                    value={statsRecognition.headlineAccent}
                    onChange={(e) =>
                      setStatsRecognition((prev) => ({
                        ...prev,
                        headlineAccent: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-foreground">
                  Section Description
                </label>
                <Textarea
                  value={statsRecognition.description}
                  onChange={(e) =>
                    setStatsRecognition((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  className="min-h-16"
                />
              </div>
            </CardContent>
          </Card>

          <Card variant="framed">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Homepage Key Numbers (3 Counters)</CardTitle>
                <CardDescription>
                  Animated metrics shown in the &ldquo;By The Numbers&rdquo; section.
                </CardDescription>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setStatsRecognition((prev) => ({
                    ...prev,
                    homeStats: [
                      ...prev.homeStats,
                      {
                        id: `stat-${Date.now()}`,
                        label: "NEW METRIC",
                        target: 10,
                        suffix: "+",
                        caption: "Metric description",
                      },
                    ],
                  }))
                }
              >
                <Plus />
                Add Stat
              </Button>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              {statsRecognition.homeStats.map((stat: CountStat, idx: number) => (
                <div
                  key={stat.id}
                  className="grid gap-3 sm:grid-cols-[1fr_90px_80px_1fr_auto] items-center rounded-sm border border-border bg-surface-1 p-3"
                >
                  <Input
                    inputSize="sm"
                    value={stat.label}
                    onChange={(e) =>
                      setStatsRecognition((prev) => ({
                        ...prev,
                        homeStats: prev.homeStats.map((s, i) =>
                          i === idx ? { ...s, label: e.target.value } : s,
                        ),
                      }))
                    }
                    placeholder="LABEL"
                  />
                  <Input
                    inputSize="sm"
                    type="number"
                    value={stat.target}
                    onChange={(e) =>
                      setStatsRecognition((prev) => ({
                        ...prev,
                        homeStats: prev.homeStats.map((s, i) =>
                          i === idx
                            ? { ...s, target: Number(e.target.value) || 0 }
                            : s,
                        ),
                      }))
                    }
                  />
                  <Input
                    inputSize="sm"
                    value={stat.suffix}
                    onChange={(e) =>
                      setStatsRecognition((prev) => ({
                        ...prev,
                        homeStats: prev.homeStats.map((s, i) =>
                          i === idx ? { ...s, suffix: e.target.value } : s,
                        ),
                      }))
                    }
                    placeholder="+, K, %"
                  />
                  <Input
                    inputSize="sm"
                    value={stat.caption}
                    onChange={(e) =>
                      setStatsRecognition((prev) => ({
                        ...prev,
                        homeStats: prev.homeStats.map((s, i) =>
                          i === idx ? { ...s, caption: e.target.value } : s,
                        ),
                      }))
                    }
                    placeholder="Caption"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    aria-label="Remove stat"
                    onClick={() =>
                      setStatsRecognition((prev) => ({
                        ...prev,
                        homeStats: prev.homeStats.filter((_, i) => i !== idx),
                      }))
                    }
                    className="text-destructive"
                  >
                    <Trash2 />
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card variant="framed">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Craft Standards &amp; Laurels</CardTitle>
                <CardDescription>
                  Displayed inside the laurel badges grid below the numbers.
                </CardDescription>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setStatsRecognition((prev) => ({
                    ...prev,
                    laurels: [
                      ...prev.laurels,
                      {
                        id: `laurel-${Date.now()}`,
                        title: "",
                        category: "",
                        year: String(new Date().getFullYear()),
                      },
                    ],
                  }))
                }
              >
                <Plus />
                Add Laurel
              </Button>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              {statsRecognition.laurels.map((laurel: CraftLaurel, idx: number) => (
                <div
                  key={laurel.id}
                  className="grid gap-3 sm:grid-cols-[1fr_1fr_130px_auto] items-center rounded-sm border border-border bg-surface-1 p-3"
                >
                  <Input
                    inputSize="sm"
                    value={laurel.title}
                    onChange={(e) =>
                      setStatsRecognition((prev) => ({
                        ...prev,
                        laurels: prev.laurels.map((l, i) =>
                          i === idx ? { ...l, title: e.target.value } : l,
                        ),
                      }))
                    }
                    placeholder="BADGE TITLE"
                  />
                  <Input
                    inputSize="sm"
                    value={laurel.category}
                    onChange={(e) =>
                      setStatsRecognition((prev) => ({
                        ...prev,
                        laurels: prev.laurels.map((l, i) =>
                          i === idx ? { ...l, category: e.target.value } : l,
                        ),
                      }))
                    }
                    placeholder="CATEGORY"
                  />
                  <Input
                    inputSize="sm"
                    value={laurel.year}
                    onChange={(e) =>
                      setStatsRecognition((prev) => ({
                        ...prev,
                        laurels: prev.laurels.map((l, i) =>
                          i === idx ? { ...l, year: e.target.value } : l,
                        ),
                      }))
                    }
                    placeholder="YEAR / SPEC"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    aria-label="Remove laurel"
                    onClick={() =>
                      setStatsRecognition((prev) => ({
                        ...prev,
                        laurels: prev.laurels.filter((_, i) => i !== idx),
                      }))
                    }
                    className="text-destructive"
                  >
                    <Trash2 />
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )}

      {/* ==================== TAB 5: ABOUT / STUDIO PAGE ==================== */}
      {activeTab === "about" && (
        <div className="flex flex-col gap-6">
          <Card variant="framed">
            <CardHeader>
              <CardTitle>About / Studio Narrative &amp; Hero Image</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-foreground">
                    Headline Prefix
                  </label>
                  <Input
                    value={about.headlinePrefix}
                    onChange={(e) =>
                      setAbout((prev) => ({
                        ...prev,
                        headlinePrefix: e.target.value,
                      }))
                    }
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-foreground">
                    Red Accent Word
                  </label>
                  <Input
                    value={about.headlineAccent}
                    onChange={(e) =>
                      setAbout((prev) => ({
                        ...prev,
                        headlineAccent: e.target.value,
                      }))
                    }
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-foreground">
                    Headline Suffix
                  </label>
                  <Input
                    value={about.headlineSuffix}
                    onChange={(e) =>
                      setAbout((prev) => ({
                        ...prev,
                        headlineSuffix: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-foreground">
                  Lead Statement
                </label>
                <Textarea
                  value={about.lead}
                  onChange={(e) =>
                    setAbout((prev) => ({ ...prev, lead: e.target.value }))
                  }
                  className="min-h-20"
                />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-foreground">
                    Story Paragraph 1
                  </label>
                  <Textarea
                    value={about.storyParagraph1}
                    onChange={(e) =>
                      setAbout((prev) => ({
                        ...prev,
                        storyParagraph1: e.target.value,
                      }))
                    }
                    className="min-h-28"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-foreground">
                    Story Paragraph 2
                  </label>
                  <Textarea
                    value={about.storyParagraph2}
                    onChange={(e) =>
                      setAbout((prev) => ({
                        ...prev,
                        storyParagraph2: e.target.value,
                      }))
                    }
                    className="min-h-28"
                  />
                </div>
              </div>

              <ImageUploadField
                label="Studio Floor Photograph"
                folder="about"
                url={about.studioPhotoUrl}
                alt={about.studioPhotoAlt}
                onUrlChange={(url) =>
                  setAbout((prev) => ({ ...prev, studioPhotoUrl: url }))
                }
                onAltChange={(alt) =>
                  setAbout((prev) => ({ ...prev, studioPhotoAlt: alt }))
                }
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-foreground">
                    Photo Caption
                  </label>
                  <Input
                    value={about.studioPhotoCaption}
                    onChange={(e) =>
                      setAbout((prev) => ({
                        ...prev,
                        studioPhotoCaption: e.target.value,
                      }))
                    }
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-foreground">
                    Photo Location Tag
                  </label>
                  <Input
                    value={about.studioPhotoLocation}
                    onChange={(e) =>
                      setAbout((prev) => ({
                        ...prev,
                        studioPhotoLocation: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-foreground">
                    Vision Quote
                  </label>
                  <Textarea
                    value={about.visionQuote}
                    onChange={(e) =>
                      setAbout((prev) => ({
                        ...prev,
                        visionQuote: e.target.value,
                      }))
                    }
                    className="min-h-20"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-foreground">
                    Vision Attribution / Subtext
                  </label>
                  <Textarea
                    value={about.visionSubtext}
                    onChange={(e) =>
                      setAbout((prev) => ({
                        ...prev,
                        visionSubtext: e.target.value,
                      }))
                    }
                    className="min-h-20"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card variant="framed">
            <CardHeader>
              <CardTitle>Studio Craft Principles (4 Rules)</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              {about.fourRules.map((rule: StudioRule, idx: number) => (
                <div
                  key={rule.id}
                  className="grid gap-3 rounded-sm border border-border bg-surface-1 p-3.5"
                >
                  <div className="grid gap-3 sm:grid-cols-[90px_90px_1fr]">
                    <Input
                      inputSize="sm"
                      value={rule.scene}
                      onChange={(e) =>
                        setAbout((prev) => ({
                          ...prev,
                          fourRules: prev.fourRules.map((r, i) =>
                            i === idx ? { ...r, scene: e.target.value } : r,
                          ),
                        }))
                      }
                      placeholder="01"
                    />
                    <Input
                      inputSize="sm"
                      value={rule.take}
                      onChange={(e) =>
                        setAbout((prev) => ({
                          ...prev,
                          fourRules: prev.fourRules.map((r, i) =>
                            i === idx ? { ...r, take: e.target.value } : r,
                          ),
                        }))
                      }
                      placeholder="1"
                    />
                    <Input
                      inputSize="sm"
                      value={rule.title}
                      onChange={(e) =>
                        setAbout((prev) => ({
                          ...prev,
                          fourRules: prev.fourRules.map((r, i) =>
                            i === idx ? { ...r, title: e.target.value } : r,
                          ),
                        }))
                      }
                      placeholder="PRINCIPLE TITLE"
                    />
                  </div>
                  <Textarea
                    value={rule.body}
                    onChange={(e) =>
                      setAbout((prev) => ({
                        ...prev,
                        fourRules: prev.fourRules.map((r, i) =>
                          i === idx ? { ...r, body: e.target.value } : r,
                        ),
                      }))
                    }
                    className="min-h-16"
                  />
                </div>
              ))}
            </CardContent>
          </Card>

          <Card variant="framed">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Studio Timeline Milestones</CardTitle>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setAbout((prev) => ({
                    ...prev,
                    milestones: [
                      ...prev.milestones,
                      {
                        id: `ms-${Date.now()}`,
                        year: String(new Date().getFullYear()),
                        frameCode: `0${prev.milestones.length + 1}A`,
                        milestone: "",
                        detail: "",
                      },
                    ],
                  }))
                }
              >
                <Plus />
                Add Milestone
              </Button>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              {about.milestones.map((ms: ReelMilestone, idx: number) => (
                <div
                  key={ms.id}
                  className="grid gap-3 rounded-sm border border-border bg-surface-1 p-3.5"
                >
                  <div className="grid gap-3 sm:grid-cols-[100px_100px_1fr_auto] items-center">
                    <Input
                      inputSize="sm"
                      value={ms.year}
                      onChange={(e) =>
                        setAbout((prev) => ({
                          ...prev,
                          milestones: prev.milestones.map((m, i) =>
                            i === idx ? { ...m, year: e.target.value } : m,
                          ),
                        }))
                      }
                      placeholder="2025"
                    />
                    <Input
                      inputSize="sm"
                      value={ms.frameCode}
                      onChange={(e) =>
                        setAbout((prev) => ({
                          ...prev,
                          milestones: prev.milestones.map((m, i) =>
                            i === idx ? { ...m, frameCode: e.target.value } : m,
                          ),
                        }))
                      }
                      placeholder="04A"
                    />
                    <Input
                      inputSize="sm"
                      value={ms.milestone}
                      onChange={(e) =>
                        setAbout((prev) => ({
                          ...prev,
                          milestones: prev.milestones.map((m, i) =>
                            i === idx ? { ...m, milestone: e.target.value } : m,
                          ),
                        }))
                      }
                      placeholder="Milestone headline"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      aria-label="Remove milestone"
                      onClick={() =>
                        setAbout((prev) => ({
                          ...prev,
                          milestones: prev.milestones.filter((_, i) => i !== idx),
                        }))
                      }
                      className="text-destructive"
                    >
                      <Trash2 />
                    </Button>
                  </div>
                  <Input
                    inputSize="sm"
                    value={ms.detail}
                    onChange={(e) =>
                      setAbout((prev) => ({
                        ...prev,
                        milestones: prev.milestones.map((m, i) =>
                          i === idx ? { ...m, detail: e.target.value } : m,
                        ),
                      }))
                    }
                    placeholder="Supporting detail"
                  />
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )}

      {/* ==================== TAB 6: JOURNAL DISPATCHES ==================== */}
      {activeTab === "journal" && (
        <div className="flex flex-col gap-5">
          <div className="flex items-center justify-between">
            <p className="text-xs text-ink-muted">
              Publish studio notes, behind-the-scenes breakdowns, and craft guides displayed on /journal.
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                setJournal((prev) => [
                  {
                    id: `jrnl-${Date.now()}`,
                    slug: `dispatch-${prev.length + 1}`,
                    category: "BEHIND THE SCENES",
                    date: new Date().toLocaleDateString("en-IN", {
                      month: "short",
                      year: "numeric",
                    }),
                    readTime: "4 MIN READ",
                    title: "New Studio Dispatch",
                    excerpt: "",
                    author: "Gali Muralidhar",
                    authorRole: "Founder & Creative Director",
                    coverImage: "",
                    isLatest: false,
                    body: [""],
                  },
                  ...prev,
                ])
              }
            >
              <Plus />
              Add Article
            </Button>
          </div>

          {journal.map((article, idx) => (
            <Card key={article.id} variant="framed">
              <CardHeader className="flex flex-row items-center justify-between gap-3">
                <CardTitle className="text-base">
                  Dispatch #{idx + 1}: {article.title || "Untitled"}
                </CardTitle>
                <div className="flex items-center gap-4">
                  <label className="inline-flex items-center gap-2 text-xs text-foreground cursor-pointer">
                    <Checkbox
                      checked={Boolean(article.isLatest)}
                      onCheckedChange={(checked) =>
                        setJournal((prev) =>
                          prev.map((a, i) => ({
                            ...a,
                            isLatest: i === idx ? Boolean(checked) : false,
                          })),
                        )
                      }
                    />
                    Featured Latest
                  </label>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    aria-label="Delete dispatch"
                    onClick={() =>
                      setJournal((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="text-destructive"
                  >
                    <Trash2 />
                    Remove
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="flex flex-col gap-1.5 sm:col-span-2">
                    <label className="text-xs font-medium text-foreground">
                      Title
                    </label>
                    <Input
                      value={article.title}
                      onChange={(e) =>
                        setJournal((prev) =>
                          prev.map((a, i) =>
                            i === idx
                              ? {
                                  ...a,
                                  title: e.target.value,
                                  slug: a.slug || slugify(e.target.value),
                                }
                              : a,
                          ),
                        )
                      }
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-medium text-foreground">
                      Category
                    </label>
                    <Select
                      value={article.category}
                      onValueChange={(v) =>
                        setJournal((prev) =>
                          prev.map((a, i) =>
                            i === idx
                              ? { ...a, category: v as JournalCategory }
                              : a,
                          ),
                        )
                      }
                    >
                      <SelectTrigger aria-label="Article category">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="BEHIND THE SCENES">
                          BEHIND THE SCENES
                        </SelectItem>
                        <SelectItem value="GUIDE">GUIDE</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-4">
                  <Input
                    inputSize="sm"
                    value={article.slug}
                    onChange={(e) =>
                      setJournal((prev) =>
                        prev.map((a, i) =>
                          i === idx ? { ...a, slug: e.target.value } : a,
                        ),
                      )
                    }
                    placeholder="slug"
                  />
                  <Input
                    inputSize="sm"
                    value={article.date}
                    onChange={(e) =>
                      setJournal((prev) =>
                        prev.map((a, i) =>
                          i === idx ? { ...a, date: e.target.value } : a,
                        ),
                      )
                    }
                    placeholder="Date"
                  />
                  <Input
                    inputSize="sm"
                    value={article.readTime}
                    onChange={(e) =>
                      setJournal((prev) =>
                        prev.map((a, i) =>
                          i === idx ? { ...a, readTime: e.target.value } : a,
                        ),
                      )
                    }
                    placeholder="4 MIN READ"
                  />
                  <Input
                    inputSize="sm"
                    value={article.author}
                    onChange={(e) =>
                      setJournal((prev) =>
                        prev.map((a, i) =>
                          i === idx ? { ...a, author: e.target.value } : a,
                        ),
                      )
                    }
                    placeholder="Author"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-foreground">
                    Excerpt
                  </label>
                  <Textarea
                    value={article.excerpt}
                    onChange={(e) =>
                      setJournal((prev) =>
                        prev.map((a, i) =>
                          i === idx ? { ...a, excerpt: e.target.value } : a,
                        ),
                      )
                    }
                    className="min-h-16"
                  />
                </div>

                <ImageUploadField
                  label="Article Cover Image"
                  folder="journal"
                  url={article.coverImage}
                  alt={article.title || "Journal cover frame"}
                  onUrlChange={(url) =>
                    setJournal((prev) =>
                      prev.map((a, i) =>
                        i === idx ? { ...a, coverImage: url } : a,
                      ),
                    )
                  }
                  onAltChange={() => {}}
                />

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-foreground">
                    Article Body (separate paragraphs with a blank line)
                  </label>
                  <Textarea
                    value={article.body.join("\n\n")}
                    onChange={(e) =>
                      setJournal((prev) =>
                        prev.map((a, i) =>
                          i === idx
                            ? {
                                ...a,
                                body: e.target.value
                                  .split(/\n\s*\n/)
                                  .map((p) => p.trim())
                                  .filter(Boolean),
                              }
                            : a,
                        ),
                      )
                    }
                    className="min-h-32"
                  />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* ==================== TAB 7: PROJECTOR CTA & LEGAL ==================== */}
      {activeTab === "cta" && (
        <div className="flex flex-col gap-6">
          <Card variant="framed">
            <CardHeader>
              <CardTitle>Closing Projector CTA Band</CardTitle>
              <CardDescription>
                Final call-to-action above the footer across the landing page.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="grid gap-4 sm:grid-cols-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-foreground">
                    Eyebrow
                  </label>
                  <Input
                    value={projectorCta.sectionLabel}
                    onChange={(e) =>
                      setProjectorCta((prev) => ({
                        ...prev,
                        sectionLabel: e.target.value,
                      }))
                    }
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-foreground">
                    Headline Prefix
                  </label>
                  <Input
                    value={projectorCta.headlinePrefix}
                    onChange={(e) =>
                      setProjectorCta((prev) => ({
                        ...prev,
                        headlinePrefix: e.target.value,
                      }))
                    }
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-foreground">
                    Red Accent Word
                  </label>
                  <Input
                    value={projectorCta.headlineAccent}
                    onChange={(e) =>
                      setProjectorCta((prev) => ({
                        ...prev,
                        headlineAccent: e.target.value,
                      }))
                    }
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-foreground">
                    Punctuation
                  </label>
                  <Input
                    value={projectorCta.headlinePunctuation}
                    onChange={(e) =>
                      setProjectorCta((prev) => ({
                        ...prev,
                        headlinePunctuation: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-foreground">
                  Paragraph
                </label>
                <Textarea
                  value={projectorCta.paragraph}
                  onChange={(e) =>
                    setProjectorCta((prev) => ({
                      ...prev,
                      paragraph: e.target.value,
                    }))
                  }
                  className="min-h-20"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-foreground">
                    Input Placeholder
                  </label>
                  <Input
                    value={projectorCta.inputPlaceholder}
                    onChange={(e) =>
                      setProjectorCta((prev) => ({
                        ...prev,
                        inputPlaceholder: e.target.value,
                      }))
                    }
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-foreground">
                    Submit Button Label
                  </label>
                  <Input
                    value={projectorCta.buttonLabel}
                    onChange={(e) =>
                      setProjectorCta((prev) => ({
                        ...prev,
                        buttonLabel: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-foreground">
                  Service Promises (one per line)
                </label>
                <Textarea
                  value={projectorCta.promises.join("\n")}
                  onChange={(e) =>
                    setProjectorCta((prev) => ({
                      ...prev,
                      promises: e.target.value
                        .split("\n")
                        .map((l) => l.trim())
                        .filter(Boolean),
                    }))
                  }
                  className="min-h-20"
                />
              </div>
            </CardContent>
          </Card>

          <Card variant="framed">
            <CardHeader>
              <CardTitle>Privacy Policy Page Header</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="max-w-xs flex flex-col gap-1.5">
                <label className="text-xs font-medium text-foreground">
                  Effective Date
                </label>
                <Input
                  value={privacyEffectiveDate}
                  onChange={(e) => setPrivacyEffectiveDate(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-foreground">
                  Privacy Introduction
                </label>
                <Textarea
                  value={privacyIntro}
                  onChange={(e) => setPrivacyIntro(e.target.value)}
                  className="min-h-24"
                />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <div className="flex justify-end border-t border-border pt-4">
        <Button type="submit" variant="primary" size="lg" isLoading={saving}>
          <Save />
          Save {activeTabMeta.label}
        </Button>
      </div>
    </form>
  );
}
