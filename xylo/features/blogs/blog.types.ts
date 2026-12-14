export type BlogContentItem =
  | { type: "intro"; text: string }
  | { type: "paragraph"; text: string }
  | { type: "heading"; text: string }
  | { type: "list"; items: string[] }
  | { type: "table"; headers: string[]; rows: string[][] }
  | {
      type: "cta";
      title: string;
      text: string;
      buttonText: string;
      buttonLink: string;
    }
  | { type: "faq"; question: string; answer: string };

export interface BackendBlogPost {
  id: number | string;
  title: string;
  slug?: string;
  description?: string;
  excerpt?: string;
  content?: BlogContentItem[] | string | null;
  author?: string;
  category?: string;
  badge?: string;
  read_time?: string;
  readTime?: string;
  image?: string | null;
  video?: string | null;
  tags?: string | string[] | null;
  date?: string;
  published_date?: string;
  created_at?: string;
  updated_at?: string;
  is_published?: boolean;
  is_active?: boolean;
  order?: number;
}

export interface BlogPost {
  id: number | string;
  slug: string;
  title: string;
  description: string;
  category: string;
  badge?: string;
  readTime: string;
  date: string;
  author: string;
  image: string;
  tags: string[];
  content: BlogContentItem[];
  order: number;
}
