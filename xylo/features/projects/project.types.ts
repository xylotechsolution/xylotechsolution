export interface BackendProject {
  id: number | string;
  title: string;
  slug?: string;
  category?: string;
  badge?: string | null;
  stack?: string | string[] | null;
  tech_stack?: string | string[] | null;
  technologies?: string | string[] | null;
  description?: string | null;
  image?: string | null;
  thumbnail?: string | null;
  liveLink?: string | null;
  live_link?: string | null;
  live_url?: string | null;
  url?: string | null;
  demo_url?: string | null;
  order?: number;
  is_active?: boolean;
  is_featured?: boolean;
}

export interface ProjectItem {
  id: string;
  rawId: number | string;
  slug: string;
  title: string;
  category: string;
  badge?: string;
  stack: string;
  image: string;
  liveLink: string;
  isProduct: boolean;
  order: number;
}
