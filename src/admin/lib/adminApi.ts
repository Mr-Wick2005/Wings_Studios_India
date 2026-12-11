import { supabase } from "@/lib/supabase/client";
import type { ContentStatus } from "@/types/content";

/* ==========================================================================
   WINGS STUDIOS INDIA — ADMIN SUPABASE CRUD, REORDER & EXPORT HELPERS
   ========================================================================== */

export type SortableTableName =
  | "categories"
  | "projects"
  | "project_media"
  | "services"
  | "team_members"
  | "process_steps"
  | "showreel";

export function requireSupabase() {
  if (!supabase) {
    throw new Error(
      "Supabase keys are missing in .env.local. Follow docs/SUPABASE_SETUP.md.",
    );
  }
  return supabase;
}

export async function updateTableSortOrder(
  table: SortableTableName,
  orderedIds: string[],
): Promise<void> {
  const client = requireSupabase();
  const updates = orderedIds.map((id, index) =>
    client.from(table).update({ sort_order: index + 1 }).eq("id", id),
  );
  const results = await Promise.all(updates);
  const failed = results.find((r) => r.error);
  if (failed?.error) {
    throw new Error(failed.error.message);
  }
}

export async function toggleTableStatus(
  table: SortableTableName,
  id: string,
  nextStatus: ContentStatus,
): Promise<void> {
  const client = requireSupabase();
  const { error } = await client
    .from(table)
    .update({ status: nextStatus })
    .eq("id", id);
  if (error) {
    throw new Error(error.message);
  }
}

export async function deleteTableRow(
  table: SortableTableName | "enquiries",
  id: string,
): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from(table).delete().eq("id", id);
  if (error) {
    throw new Error(error.message);
  }
}

export interface DashboardCounts {
  totalProjects: number;
  publishedProjects: number;
  draftProjects: number;
  newEnquiries: number;
  totalEnquiries: number;
  servicesCount: number;
  teamCount: number;
  processCount: number;
}

export interface AdminEnquiryRow {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  company: string | null;
  project_type: string;
  budget_range: string | null;
  timeline: string | null;
  message: string;
  review_status: "new" | "contacted" | "in_discussion" | "archived";
  internal_notes: string;
  created_at: string;
}

export async function fetchDashboardOverview(): Promise<{
  counts: DashboardCounts;
  recentEnquiries: AdminEnquiryRow[];
}> {
  const client = requireSupabase();

  const [
    projectsRes,
    enquiriesRes,
    servicesRes,
    teamRes,
    processRes,
  ] = await Promise.all([
    client.from("projects").select("id, status"),
    client
      .from("enquiries")
      .select("*")
      .order("created_at", { ascending: false }),
    client.from("services").select("id", { count: "exact", head: true }),
    client.from("team_members").select("id", { count: "exact", head: true }),
    client.from("process_steps").select("id", { count: "exact", head: true }),
  ]);

  const projects = projectsRes.data ?? [];
  const enquiries = (enquiriesRes.data ?? []) as AdminEnquiryRow[];

  const publishedProjects = projects.filter((p) => p.status === "published").length;
  const draftProjects = projects.filter((p) => p.status === "draft").length;
  const newEnquiries = enquiries.filter((e) => e.review_status === "new").length;

  return {
    counts: {
      totalProjects: projects.length,
      publishedProjects,
      draftProjects,
      newEnquiries,
      totalEnquiries: enquiries.length,
      servicesCount: servicesRes.count ?? 0,
      teamCount: teamRes.count ?? 0,
      processCount: processRes.count ?? 0,
    },
    recentEnquiries: enquiries.slice(0, 5),
  };
}

export async function exportAllContentAsJsonBackup(): Promise<void> {
  const client = requireSupabase();

  const [
    site_settings,
    site_content,
    categories,
    projects,
    project_media,
    services,
    team_members,
    process_steps,
    showreel,
    enquiries,
  ] = await Promise.all([
    client.from("site_settings").select("*"),
    client.from("site_content").select("*").order("key"),
    client.from("categories").select("*").order("sort_order"),
    client.from("projects").select("*").order("sort_order"),
    client.from("project_media").select("*").order("sort_order"),
    client.from("services").select("*").order("sort_order"),
    client.from("team_members").select("*").order("sort_order"),
    client.from("process_steps").select("*").order("sort_order"),
    client.from("showreel").select("*").order("sort_order"),
    client.from("enquiries").select("*").order("created_at", { ascending: false }),
  ]);

  const firstError = [
    site_settings.error,
    site_content.error,
    categories.error,
    projects.error,
    project_media.error,
    services.error,
    team_members.error,
    process_steps.error,
    showreel.error,
    enquiries.error,
  ].find(Boolean);

  if (firstError) {
    throw new Error(firstError.message);
  }

  const backupPayload = {
    studio: "Wings Studios India",
    exportedAt: new Date().toISOString(),
    schemaVersion: "001_init",
    tables: {
      site_settings: site_settings.data ?? [],
      site_content: site_content.data ?? [],
      categories: categories.data ?? [],
      projects: projects.data ?? [],
      project_media: project_media.data ?? [],
      services: services.data ?? [],
      team_members: team_members.data ?? [],
      process_steps: process_steps.data ?? [],
      showreel: showreel.data ?? [],
      enquiries: enquiries.data ?? [],
    },
  };

  const json = JSON.stringify(backupPayload, null, 2);
  const blob = new Blob([json], { type: "application/json;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const stamp = new Date().toISOString().slice(0, 10);

  const link = document.createElement("a");
  link.href = url;
  link.download = `wings-studios-backup-${stamp}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function escapeCsvCell(value: string | null | undefined): string {
  const str = (value ?? "").replace(/\r?\n/g, " ");
  if (/[",]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportEnquiriesToCsv(rows: AdminEnquiryRow[]): void {
  const headers = [
    "ID",
    "Created At",
    "Status",
    "Name",
    "Email",
    "Phone",
    "Company",
    "Project Type",
    "Budget Range",
    "Timeline",
    "Message",
    "Internal Notes",
  ];

  const lines = [
    headers.join(","),
    ...rows.map((row) =>
      [
        row.id,
        row.created_at,
        row.review_status,
        row.name,
        row.email,
        row.phone,
        row.company,
        row.project_type,
        row.budget_range,
        row.timeline,
        row.message,
        row.internal_notes,
      ]
        .map(escapeCsvCell)
        .join(","),
    ),
  ];

  const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const stamp = new Date().toISOString().slice(0, 10);

  const link = document.createElement("a");
  link.href = url;
  link.download = `wings-studios-enquiries-${stamp}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
