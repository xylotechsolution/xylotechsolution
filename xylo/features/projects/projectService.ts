import api from "@/lib/axios";
import { BackendProject, ProjectItem } from "./project.types";

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function resolveImageUrl(img?: string | null): string {
  if (!img) return "";
  const trimmed = img.trim();
  if (!trimmed) return "";

  if (trimmed.startsWith("http://shop.xylotechsolution.com")) {
    return trimmed.replace("http://", "https://");
  }
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }
  if (trimmed.startsWith("/images/")) {
    return trimmed;
  }

  const base =
    process.env.NEXT_PUBLIC_API_URL ||
    "https://shop.xylotechsolution.com/api/v1/xylotech";
  try {
    const origin = new URL(base).origin;
    if (trimmed.startsWith("/")) {
      return `${origin}${trimmed}`;
    }
    return `${origin}/media/${trimmed}`;
  } catch {
    return trimmed;
  }
}

function getLiveLink(raw: BackendProject): string {
  const rawUrl = (
    raw.liveLink ||
    raw.live_link ||
    raw.live_url ||
    raw.demo_url ||
    raw.url ||
    ""
  ).trim();

  if (!rawUrl) return "";

  const lower = rawUrl.toLowerCase();
  if (
    lower === "#" ||
    lower === "/" ||
    lower === "none" ||
    lower === "null" ||
    lower === "n/a"
  ) {
    return "";
  }

  // Valid external http/https URL na hole empty return korbe
  if (!lower.startsWith("http://") && !lower.startsWith("https://")) {
    return "";
  }

  // Bhul kore nijer main homepage link save kora thakle ignore korbe (subdomain allow korbe)
  try {
    const parsed = new URL(rawUrl);
    const host = parsed.hostname.toLowerCase();
    const isSelfHome =
      (host === "xylotechsolution.com" ||
        host === "www.xylotechsolution.com" ||
        host === "localhost") &&
      (parsed.pathname === "/" || parsed.pathname === "");

    if (isSelfHome) return "";
  } catch {
    return "";
  }

  return rawUrl;
}

function detectIsProduct(raw: BackendProject): boolean {
  const combined = `${raw.badge ?? ""} ${raw.category ?? ""}`.toLowerCase();
  return (
    combined.includes("product") ||
    combined.includes("saas") ||
    combined.includes("flagship")
  );
}

// 0 = Product (shobar age), 1 = Live Link ache, 2 = Baki projects
function getSortPriority(raw: BackendProject): number {
  if (detectIsProduct(raw)) return 0;
  if (getLiveLink(raw)) return 1;
  return 2;
}

function normalizeStack(raw: BackendProject): string {
  const value =
    raw.stack ?? raw.tech_stack ?? raw.technologies ?? raw.description;
  if (!value) return "";
  if (Array.isArray(value)) {
    return value
      .map((s) => String(s).trim())
      .filter(Boolean)
      .join(" • ");
  }
  return String(value).trim();
}

function normalizeProject(raw: BackendProject, index: number): ProjectItem {
  const title = raw.title || "Untitled Project";
  const slug =
    raw.slug?.trim() || slugify(title) || String(raw.id || index + 1);

  return {
    id: String(index + 1).padStart(2, "0"),
    rawId: raw.id ?? index + 1,
    slug,
    title,
    category: raw.category || "Digital Product",
    badge: raw.badge || undefined,
    stack: normalizeStack(raw),
    image: resolveImageUrl(raw.image || raw.thumbnail),
    liveLink: getLiveLink(raw),
    isProduct: detectIsProduct(raw),
    order: raw.order ?? index,
  };
}

export const projectService = {
  getAllProjects: async (): Promise<ProjectItem[]> => {
    const response = await api.get("/projects/");
    const rawData: BackendProject[] = Array.isArray(response.data)
      ? response.data
      : response.data?.results || [];

    return rawData
      .filter((p) => p.is_active !== false)
      .sort((a, b) => {
        const priorityDiff = getSortPriority(a) - getSortPriority(b);
        if (priorityDiff !== 0) return priorityDiff;
        return (a.order ?? 9999) - (b.order ?? 9999);
      })
      .map((raw, index) => normalizeProject(raw, index));
  },
};
