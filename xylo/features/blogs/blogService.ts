import api from "@/lib/axios";
import { BackendBlogPost, BlogContentItem, BlogPost } from "./blog.types";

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

function normalizeToJson(raw: string): string {
  let result = "";
  let i = 0;
  const len = raw.length;

  while (i < len) {
    const ch = raw[i];

    // Double-quoted strings (escape raw newlines/tabs for JSON.parse)
    if (ch === '"') {
      result += ch;
      i++;
      while (i < len) {
        const c = raw[i];
        i++;
        if (c === "\\" && i < len) {
          result += c + raw[i];
          i++;
        } else if (c === "\n") {
          result += "\\n";
        } else if (c === "\r") {
          result += "\\r";
        } else if (c === "\t") {
          result += "\\t";
        } else {
          result += c;
          if (c === '"') break;
        }
      }
      continue;
    }

    // Single-quoted strings -> double-quoted strings
    if (ch === "'") {
      result += '"';
      i++;
      while (i < len) {
        const c = raw[i];
        i++;
        if (c === "\\" && i < len) {
          const next = raw[i];
          i++;
          result += next === "'" ? "'" : `\\${next}`;
        } else if (c === '"') {
          result += '\\"';
        } else if (c === "\n") {
          result += "\\n";
        } else if (c === "\r") {
          result += "\\r";
        } else if (c === "\t") {
          result += "\\t";
        } else if (c === "'") {
          break;
        } else {
          result += c;
        }
      }
      result += '"';
      continue;
    }

    // Quote unquoted object keys: type: -> "type":
    if (/[a-zA-Z_$]/.test(ch)) {
      const start = i;
      while (i < len && /[a-zA-Z0-9_$]/.test(raw[i])) {
        i++;
      }
      const ident = raw.slice(start, i);

      let j = i;
      while (j < len && /\s/.test(raw[j])) j++;

      if (raw[j] === ":") {
        result += `"${ident}"`;
      } else {
        result += ident;
      }
      continue;
    }

    // Drop trailing commas before } or ]
    if (ch === ",") {
      let j = i + 1;
      while (j < len && /\s/.test(raw[j])) j++;
      if (raw[j] === "}" || raw[j] === "]") {
        i++;
        continue;
      }
    }

    result += ch;
    i++;
  }

  return result;
}

function parseLooseJson(snippet: string): unknown {
  const normalized = normalizeToJson(snippet.trim());
  return JSON.parse(normalized);
}

function extractIndividualBlocks(rawStr: string): BlogContentItem[] {
  const blocks: BlogContentItem[] = [];
  let depth = 0;
  let inString: '"' | "'" | "`" | null = null;
  let escaped = false;
  let startIdx = -1;

  for (let i = 0; i < rawStr.length; i++) {
    const ch = rawStr[i];

    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (ch === "\\") {
        escaped = true;
      } else if (ch === inString) {
        inString = null;
      }
      continue;
    }

    if (ch === '"' || ch === "'" || ch === "`") {
      inString = ch;
      continue;
    }

    if (ch === "{") {
      if (depth === 0) startIdx = i;
      depth++;
    } else if (ch === "}") {
      depth--;
      if (depth === 0 && startIdx !== -1) {
        const objStr = rawStr.slice(startIdx, i + 1);
        startIdx = -1;
        try {
          const parsedObj = parseLooseJson(objStr);
          if (
            parsedObj &&
            typeof parsedObj === "object" &&
            "type" in parsedObj
          ) {
            blocks.push(parsedObj as BlogContentItem);
          }
        } catch {
          // Skip broken block if any
        }
      }
    }
  }

  return blocks;
}

function parseContent(rawContent: unknown): BlogContentItem[] {
  if (!rawContent) return [];

  if (Array.isArray(rawContent)) {
    // Auto-unwrap if backend wrapped a stringified array/object inside a single paragraph block
    if (
      rawContent.length === 1 &&
      rawContent[0]?.type === "paragraph" &&
      typeof rawContent[0]?.text === "string"
    ) {
      const inner = rawContent[0].text.trim();
      if (inner.startsWith("[") || inner.startsWith("{")) {
        return parseContent(inner);
      }
    }
    return rawContent as BlogContentItem[];
  }

  if (typeof rawContent === "string") {
    const trimmed = rawContent.trim();
    if (!trimmed) return [];

    // 1. Standard JSON parse
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        return parseContent(parsed);
      }
      if (parsed && typeof parsed === "object" && "type" in parsed) {
        return [parsed as BlogContentItem];
      }
    } catch {
      // Proceed to CSP-safe normalizer
    }

    // 2. Normalize JS object literal string -> valid JSON
    if (trimmed.startsWith("[") || trimmed.startsWith("{")) {
      try {
        const parsed = parseLooseJson(trimmed);
        if (Array.isArray(parsed)) {
          return parseContent(parsed);
        }
        if (parsed && typeof parsed === "object" && "type" in parsed) {
          return [parsed as BlogContentItem];
        }
      } catch (err) {
        console.error("Blog JSON parse failed:", err);
        // 3. Block-by-block extraction fallback
        const extracted = extractIndividualBlocks(trimmed);
        if (extracted.length > 0) {
          return extracted;
        }
      }
    }

    // 4. Plain text fallback
    return trimmed
      .split(/\n\n+/)
      .map((p) => p.trim())
      .filter(Boolean)
      .map((text) => ({ type: "paragraph", text }));
  }

  return [];
}

function parseTags(rawTags?: string | string[] | null): string[] {
  if (!rawTags) return ["Tech", "Engineering", "Web"];
  if (Array.isArray(rawTags)) {
    const cleaned = rawTags.map((t) => String(t).trim()).filter(Boolean);
    return cleaned.length > 0 ? cleaned : ["Tech", "Engineering", "Web"];
  }
  const split = rawTags
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);
  return split.length > 0 ? split : ["Tech", "Engineering", "Web"];
}

function formatDate(rawDate?: string): string {
  if (!rawDate) return "";
  const parsed = Date.parse(rawDate);
  if (Number.isNaN(parsed)) return rawDate;
  return new Date(parsed).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function normalizeBlog(raw: BackendBlogPost): BlogPost {
  return {
    id: raw.id,
    slug: raw.slug || String(raw.id),
    title: raw.title || "Untitled Article",
    description: raw.description || raw.excerpt || "",
    category: raw.category || raw.badge || "General",
    badge: raw.badge,
    readTime: raw.readTime || raw.read_time || "5 MIN READ",
    date: formatDate(raw.date || raw.published_date || raw.created_at),
    author: raw.author || "XYLO Tech Team",
    image: resolveImageUrl(raw.image),
    tags: parseTags(raw.tags),
    content: parseContent(raw.content),
    order: raw.order ?? 0,
  };
}

export const blogService = {
  getAllBlogs: async (): Promise<BlogPost[]> => {
    const response = await api.get("/blogs/");
    const rawData: BackendBlogPost[] = Array.isArray(response.data)
      ? response.data
      : response.data?.results || [];

    return rawData
      .filter((b) => b.is_active !== false && b.is_published !== false)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
      .map(normalizeBlog);
  },

  getBlogBySlug: async (slugOrId: string): Promise<BlogPost | null> => {
    try {
      const response = await api.get<BackendBlogPost>(
        `/blogs/${encodeURIComponent(slugOrId)}/`,
      );
      if (response.data && response.data.id !== undefined) {
        return normalizeBlog(response.data);
      }
    } catch {
      // Fallback list lookup
    }

    const allBlogs = await blogService.getAllBlogs();
    return (
      allBlogs.find(
        (b) => b.slug === slugOrId || String(b.id) === String(slugOrId),
      ) || null
    );
  },
};
