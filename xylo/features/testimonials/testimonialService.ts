import api from "@/lib/axios";
import { BackendTestimonial, TestimonialItem } from "./testimonial.types";

function parseRow(item: BackendTestimonial): 1 | 2 {
  const rawRow = item.row ?? item.row_number ?? item.marquee_row;
  if (rawRow === 2 || String(rawRow).toLowerCase().includes("2")) {
    return 2;
  }
  return 1;
}

export const testimonialService = {
  getTestimonials: async (): Promise<TestimonialItem[]> => {
    const response = await api.get("/testimonials/");

    const rawData: BackendTestimonial[] = Array.isArray(response.data)
      ? response.data
      : response.data?.results || [];

    return rawData
      .filter((item) => item.is_active !== false)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
      .map((item) => {
        let userRole = item.role || "";
        if (item.position || item.company) {
          userRole =
            item.position && item.company
              ? `${item.position} @ ${item.company}`
              : item.position || item.company || "";
        }

        return {
          id: item.id,
          name: item.name || "Anonymous",
          role: userRole || "Client",
          text: item.content || item.text || "",
          row: parseRow(item),
          order: item.order ?? 0,
        };
      });
  },
};
