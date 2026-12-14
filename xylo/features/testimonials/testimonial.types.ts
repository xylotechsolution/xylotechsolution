export interface BackendTestimonial {
  id?: number | string;
  name: string;
  content?: string;
  text?: string;
  position?: string;
  company?: string;
  role?: string;
  row?: number | string;
  row_number?: number | string;
  marquee_row?: number | string;
  order?: number;
  is_active?: boolean;
}

export interface TestimonialItem {
  id?: number | string;
  name: string;
  role: string;
  text: string;
  row: 1 | 2;
  order: number;
}
