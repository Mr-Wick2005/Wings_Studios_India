import { useCallback, useEffect, useRef, useState } from "react";
import { ExternalLink, ImagePlus, Save } from "lucide-react";

import { requireSupabase } from "../lib/adminApi";
import { uploadImageToSiteMedia } from "../lib/imageUpload";
import { formatZodErrors, siteSettingsSchema } from "../lib/schemas";
import { ImageUploadField } from "../components/ImageUploadField";
import type { DbSiteSettingsRow } from "@/lib/content/mappers";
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

interface SettingsFormState {
  studio_name: string;
  short_name: string;
  tagline: string;
  logo_url: string;
  logo_alt: string;
  brand_card_url: string;
  brand_card_alt: string;
  og_image_url: string;
  og_image_alt: string;
  favicon_url: string;
  email: string;
  phone: string;
  phone_href: string;
  whatsapp_url: string;
  addressLinesText: string;
  city: string;
  google_maps_url: string;
  availability_badge: string;
  socials: {
    instagram: string;
    youtube: string;
    linkedin: string;
    facebook: string;
    x: string;
    vimeo: string;
  };
  copyright_text: string;
  seo_title: string;
  seo_description: string;
}

const DEFAULT_FORM: SettingsFormState = {
  studio_name: "Wings Studios India",
  short_name: "Wings Studios",
  tagline: "A Fully Integrated Film & Digital Production House",
  logo_url: "/assets/logowings.png",
  logo_alt: "Wings Studios India emblem",
  brand_card_url: "/assets/logowings.jpg",
  brand_card_alt: "Wings Studios India brand card",
  og_image_url: "",
  og_image_alt: "",
  favicon_url: "/assets/favicon.ico",
  email: "info@wingsstudiosindia.net",
  phone: "+91 99678 92939",
  phone_href: "+919967892939",
  whatsapp_url: "",
  addressLinesText:
    "201, 2nd Floor, ACME Plaza No. 2\nOpp. Sangam Cinema, Andheri Kurla Road\nAndheri East, Mumbai, Maharashtra",
  city: "Mumbai, India",
  google_maps_url: "",
  availability_badge: "",
  socials: {
    instagram: "",
    youtube: "",
    linkedin: "",
    facebook: "",
    x: "",
    vimeo: "",
  },
  copyright_text: "© 2026 Wings Studios India. All rights reserved.",
  seo_title: "",
  seo_description: "",
};

export default function SiteSettingsScreen() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingFavicon, setUploadingFavicon] = useState(false);
  const [form, setForm] = useState<SettingsFormState>(DEFAULT_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const faviconFileRef = useRef<HTMLInputElement>(null);

  const fetchSettings = useCallback(async () => {
    setLoading(true);
    try {
      const client = requireSupabase();
      const { data, error } = await client
        .from("site_settings")
        .select("*")
        .eq("id", 1)
        .maybeSingle();

      if (error) throw new Error(error.message);
      if (data) {
        const row = data as DbSiteSettingsRow;
        setForm({
          studio_name: row.studio_name ?? DEFAULT_FORM.studio_name,
          short_name: row.short_name ?? DEFAULT_FORM.short_name,
          tagline: row.tagline ?? "",
          logo_url: row.logo_url ?? "",
          logo_alt: row.logo_alt ?? "",
          brand_card_url: row.brand_card_url ?? "",
          brand_card_alt: row.brand_card_alt ?? "",
          og_image_url: row.og_image_url ?? "",
          og_image_alt: row.og_image_alt ?? "",
          favicon_url: row.favicon_url ?? "/assets/favicon.ico",
          email: row.email ?? "",
          phone: row.phone ?? "",
          phone_href: row.phone_href ?? "",
          whatsapp_url: row.whatsapp_url ?? "",
          addressLinesText: (row.address_lines ?? []).join("\n"),
          city: row.city ?? "Mumbai, India",
          google_maps_url: row.google_maps_url ?? "",
          availability_badge: row.availability_badge ?? "",
          socials: {
            instagram: row.socials?.instagram ?? "",
            youtube: row.socials?.youtube ?? "",
            linkedin: row.socials?.linkedin ?? "",
            facebook: row.socials?.facebook ?? "",
            x: row.socials?.x ?? "",
            vimeo: row.socials?.vimeo ?? "",
          },
          copyright_text: row.copyright_text ?? DEFAULT_FORM.copyright_text,
          seo_title: row.seo_title ?? "",
          seo_description: row.seo_description ?? "",
        });
      }
    } catch (err) {
      toast.error("Failed to load site settings", {
        description: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    document.title = "Site Settings — Studio Admin";
    void fetchSettings();
  }, [fetchSettings]);

  const handleFaviconUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setUploadingFavicon(true);
    try {
      const uploaded = await uploadImageToSiteMedia(file, "brand");
      setForm((prev) => ({ ...prev, favicon_url: uploaded.publicUrl }));
      toast.success("Favicon uploaded");
    } catch (err) {
      toast.error("Favicon upload failed", {
        description: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setUploadingFavicon(false);
    }
  };

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();
    setErrors({});

    const address_lines = form.addressLinesText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    const payload = {
      studio_name: form.studio_name,
      short_name: form.short_name,
      tagline: form.tagline,
      logo_url: form.logo_url,
      logo_alt: form.logo_alt,
      brand_card_url: form.brand_card_url,
      brand_card_alt: form.brand_card_alt,
      og_image_url: form.og_image_url,
      og_image_alt: form.og_image_alt,
      favicon_url: form.favicon_url,
      email: form.email,
      phone: form.phone,
      phone_href: form.phone_href,
      whatsapp_url: form.whatsapp_url,
      address_lines,
      city: form.city,
      google_maps_url: form.google_maps_url,
      availability_badge: form.availability_badge,
      socials: form.socials,
      copyright_text: form.copyright_text,
      seo_title: form.seo_title,
      seo_description: form.seo_description,
    };

    const parsed = siteSettingsSchema.safeParse(payload);
    if (!parsed.success) {
      setErrors(formatZodErrors(parsed.error));
      toast.error("Please fix highlighted site settings fields.");
      return;
    }

    setSaving(true);
    try {
      const client = requireSupabase();
      const { error } = await client
        .from("site_settings")
        .upsert({ id: 1, ...parsed.data }, { onConflict: "id" });

      if (error) throw new Error(error.message);
      toast.success("Site settings saved");
    } catch (err) {
      toast.error("Could not save site settings", {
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
        <Skeleton className="h-72 w-full" />
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} noValidate className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <Heading
          as="h1"
          size="h1"
          eyebrow="Global Configuration"
          lead="Manage studio contact details, Mumbai address, social links, SEO defaults, logo, favicon, and OG image."
        >
          Site Settings
        </Heading>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button variant="outline" size="sm" asChild>
            <a href="/contact?preview=1" target="_blank" rel="noopener noreferrer">
              <ExternalLink />
              Preview Contact
            </a>
          </Button>
          <Button type="submit" variant="primary" isLoading={saving}>
            <Save />
            Save Settings
          </Button>
        </div>
      </div>

      {/* Studio Identity */}
      <Card variant="framed">
        <CardHeader>
          <CardTitle>Studio Identity & Footer</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-foreground">
              Studio Name *
            </label>
            <Input
              value={form.studio_name}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, studio_name: e.target.value }))
              }
              aria-invalid={Boolean(errors.studio_name)}
            />
            {errors.studio_name && (
              <p className="text-xs text-destructive">{errors.studio_name}</p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-foreground">
              Short Brand Name *
            </label>
            <Input
              value={form.short_name}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, short_name: e.target.value }))
              }
              aria-invalid={Boolean(errors.short_name)}
            />
            {errors.short_name && (
              <p className="text-xs text-destructive">{errors.short_name}</p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-foreground">
              Studio Tagline
            </label>
            <Input
              value={form.tagline}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, tagline: e.target.value }))
              }
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-foreground">
              Availability Badge
            </label>
            <Input
              value={form.availability_badge}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  availability_badge: e.target.value,
                }))
              }
              placeholder="Booking Commercials, Series & VFX Slates — Mumbai"
            />
          </div>

          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <label className="text-xs font-medium text-foreground">
              Copyright / Footer Notice *
            </label>
            <Input
              value={form.copyright_text}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, copyright_text: e.target.value }))
              }
              aria-invalid={Boolean(errors.copyright_text)}
            />
            {errors.copyright_text && (
              <p className="text-xs text-destructive">
                {errors.copyright_text}
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Contact & Office */}
      <Card>
        <CardHeader>
          <CardTitle>Contact Details & Studio Address</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-foreground">
              Contact Email *
            </label>
            <Input
              type="email"
              value={form.email}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, email: e.target.value }))
              }
              aria-invalid={Boolean(errors.email)}
            />
            {errors.email && (
              <p className="text-xs text-destructive">{errors.email}</p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-foreground">
              Display Phone
            </label>
            <Input
              value={form.phone}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, phone: e.target.value }))
              }
              placeholder="+91 99678 92939"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-foreground">
              Tel Dial String (`tel:`)
            </label>
            <Input
              value={form.phone_href}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, phone_href: e.target.value }))
              }
              placeholder="+919967892939"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-foreground">
              WhatsApp Direct URL (optional)
            </label>
            <Input
              value={form.whatsapp_url}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, whatsapp_url: e.target.value }))
              }
              placeholder="https://wa.me/919967892939"
              aria-invalid={Boolean(errors.whatsapp_url)}
            />
            {errors.whatsapp_url && (
              <p className="text-xs text-destructive">{errors.whatsapp_url}</p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-foreground">
              City *
            </label>
            <Input
              value={form.city}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, city: e.target.value }))
              }
              aria-invalid={Boolean(errors.city)}
            />
            {errors.city && (
              <p className="text-xs text-destructive">{errors.city}</p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-foreground">
              Google Maps URL
            </label>
            <Input
              value={form.google_maps_url}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  google_maps_url: e.target.value,
                }))
              }
              aria-invalid={Boolean(errors.google_maps_url)}
            />
            {errors.google_maps_url && (
              <p className="text-xs text-destructive">
                {errors.google_maps_url}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <label className="text-xs font-medium text-foreground">
              Address Lines (one line per row)
            </label>
            <Textarea
              value={form.addressLinesText}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  addressLinesText: e.target.value,
                }))
              }
              className="min-h-24"
            />
          </div>
        </CardContent>
      </Card>

      {/* Social Links */}
      <Card>
        <CardHeader>
          <CardTitle>Social Profiles</CardTitle>
          <p className="font-sans text-xs text-ink-muted mt-1">
            Empty social fields are automatically hidden on the public site so zero dead links appear.
          </p>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          {(
            [
              ["instagram", "Instagram URL"],
              ["youtube", "YouTube URL"],
              ["linkedin", "LinkedIn URL"],
              ["vimeo", "Vimeo URL"],
              ["facebook", "Facebook URL"],
              ["x", "X / Twitter URL"],
            ] as const
          ).map(([key, label]) => (
            <div key={key} className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-foreground">
                {label}
              </label>
              <Input
                value={form.socials[key]}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    socials: { ...prev.socials, [key]: e.target.value },
                  }))
                }
                placeholder={`https://${key}.com/...`}
                aria-invalid={Boolean(errors[`socials.${key}`])}
              />
              {errors[`socials.${key}`] && (
                <p className="text-xs text-destructive">
                  {errors[`socials.${key}`]}
                </p>
              )}
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Brand Assets: Logo, Brand Card, OG Image, Favicon */}
      <Card>
        <CardHeader>
          <CardTitle>Brand Assets & Social Share Media</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-5">
          <ImageUploadField
            label="Primary Studio Logo"
            folder="brand"
            aspectRatio="16/9"
            url={form.logo_url}
            alt={form.logo_alt}
            onUrlChange={(url) =>
              setForm((prev) => ({ ...prev, logo_url: url }))
            }
            onAltChange={(alt) =>
              setForm((prev) => ({ ...prev, logo_alt: alt }))
            }
            urlError={errors.logo_url}
            altError={errors.logo_alt}
            helperText="Transparent PNG/WebP mark used in navigation and footer."
          />

          <ImageUploadField
            label="Studio Brand Card"
            folder="brand"
            aspectRatio="16/9"
            url={form.brand_card_url}
            alt={form.brand_card_alt}
            onUrlChange={(url) =>
              setForm((prev) => ({ ...prev, brand_card_url: url }))
            }
            onAltChange={(alt) =>
              setForm((prev) => ({ ...prev, brand_card_alt: alt }))
            }
            urlError={errors.brand_card_url}
            altError={errors.brand_card_alt}
          />

          <ImageUploadField
            label="Default Open Graph (OG) Social Share Image"
            folder="brand"
            aspectRatio="16/9"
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
            helperText="Recommended 1200×630 frame for link previews."
          />

          <div className="flex flex-col gap-2 rounded-sm border border-border bg-surface-1 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="font-display text-sm font-medium text-foreground">
                  Favicon URL / Upload
                </span>
                <p className="font-sans text-xs text-ink-muted">
                  Browser tab icon (`/assets/favicon.ico` or uploaded WebP/PNG).
                </p>
              </div>
              <div>
                <input
                  ref={faviconFileRef}
                  type="file"
                  accept="image/png,image/webp,image/svg+xml"
                  onChange={handleFaviconUpload}
                  className="sr-only"
                />
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  isLoading={uploadingFavicon}
                  onClick={() => faviconFileRef.current?.click()}
                >
                  <ImagePlus />
                  Upload Favicon
                </Button>
              </div>
            </div>
            <Input
              inputSize="sm"
              value={form.favicon_url}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, favicon_url: e.target.value }))
              }
              placeholder="/assets/favicon.ico"
              aria-invalid={Boolean(errors.favicon_url)}
            />
            {errors.favicon_url && (
              <p className="text-xs text-destructive">{errors.favicon_url}</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Default SEO */}
      <Card>
        <CardHeader>
          <CardTitle>Global SEO Defaults</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-foreground">
              Default Meta Title (max 120 chars)
            </label>
            <Input
              value={form.seo_title}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, seo_title: e.target.value }))
              }
              placeholder="Wings Studios India — Film, Series, Commercial & VFX Studio in Mumbai"
              aria-invalid={Boolean(errors.seo_title)}
            />
            {errors.seo_title && (
              <p className="text-xs text-destructive">{errors.seo_title}</p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-foreground">
              Default Meta Description (max 240 chars)
            </label>
            <Textarea
              value={form.seo_description}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  seo_description: e.target.value,
                }))
              }
              className="min-h-20"
              aria-invalid={Boolean(errors.seo_description)}
            />
            {errors.seo_description && (
              <p className="text-xs text-destructive">
                {errors.seo_description}
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button type="submit" variant="primary" isLoading={saving}>
          <Save />
          Save Settings
        </Button>
      </div>
    </form>
  );
}
