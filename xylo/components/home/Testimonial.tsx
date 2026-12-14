"use client";

import React, { useEffect, useState, useCallback } from "react";
import { motion, useAnimationControls } from "framer-motion";
import { testimonialService } from "@/features/testimonials/testimonialService";
import { TestimonialItem } from "@/features/testimonials/testimonial.types";
import { TestimonialCard } from "@/features/testimonials/TestimonialCard";

interface MarqueeRowProps {
  items: TestimonialItem[];
  direction?: "left" | "right";
}

const MarqueeRow = ({ items, direction = "left" }: MarqueeRowProps) => {
  const controls = useAnimationControls();

  // 1-2 ta item thakle repeat na kore static card hishebe dekhaabe
  const shouldAnimate = items.length >= 3;

  const repeatCount = shouldAnimate
    ? Math.max(1, Math.ceil(6 / items.length))
    : 1;
  const baseItems = Array.from({ length: repeatCount }, () => items).flat();
  const duplicatedItems = shouldAnimate ? [...baseItems, ...baseItems] : items;

  const duration = Math.max(40, baseItems.length * 10);

  const startAnimation = useCallback(() => {
    if (!shouldAnimate) return;
    controls.start({
      x: direction === "left" ? ["0%", "-50%"] : ["-50%", "0%"],
      transition: {
        ease: "linear",
        duration,
        repeat: Infinity,
      },
    });
  }, [controls, direction, duration, shouldAnimate]);

  useEffect(() => {
    if (!shouldAnimate) return;
    startAnimation();
    return () => controls.stop();
  }, [startAnimation, controls, shouldAnimate]);

  if (!shouldAnimate) {
    return (
      <div className="flex flex-wrap gap-6">
        {items.map((item, idx) => (
          <TestimonialCard key={item.id ?? idx} item={item} />
        ))}
      </div>
    );
  }

  return (
    <div className="flex w-full overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_20%,black_80%,transparent)]">
      <motion.div
        className="flex gap-6 pr-6 shrink-0 cursor-pointer"
        animate={controls}
        onMouseEnter={() => controls.stop()}
        onMouseLeave={() => startAnimation()}
      >
        {duplicatedItems.map((item, idx) => (
          <TestimonialCard key={`${item.id ?? "t"}-${idx}`} item={item} />
        ))}
      </motion.div>
    </div>
  );
};

export default function Testimonial() {
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const loadTestimonials = async () => {
      try {
        const data = await testimonialService.getTestimonials();
        if (isMounted) setTestimonials(data);
      } catch (error) {
        console.error("Failed to fetch testimonials:", error);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadTestimonials();
    return () => {
      isMounted = false;
    };
  }, []);

  if (!loading && testimonials.length === 0) {
    return null;
  }

  const row1 = testimonials.filter((item) => item.row === 1);
  const row2 = testimonials.filter((item) => item.row === 2);

  return (
    <section
      id="testimonials"
      className="bg-[#030303] text-white py-10 px-6 md:px-20 relative overflow-hidden font-sans"
    >
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center space-x-4 text-xs font-bold uppercase tracking-[0.25em] text-[#E1B816] mb-6">
          <div className="w-12 h-[1px] bg-[#E1B816]" aria-hidden="true" />
          <span>[05]</span>
          <span className="text-white/40">Testimonials / What they say</span>
        </div>

        <h2 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-white max-w-xl leading-tight mb-10">
          Trusted by{" "}
          <span className="text-[#E1B816] font-blackops font-light">
            People,
          </span>{" "}
          Chosen by{" "}
          <span className="text-[#E1B816] font-blackops font-light">
            Brands.
          </span>
        </h2>

        {loading ? (
          <div className="flex gap-6 overflow-hidden">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="w-[380px] md:w-[420px] h-44 shrink-0 rounded-2xl bg-white/[0.03] border border-white/[0.05] animate-pulse"
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col gap-6 w-full max-w-[1400px] mx-auto relative z-10">
            {row1.length > 0 && <MarqueeRow items={row1} direction="left" />}
            {row2.length > 0 && <MarqueeRow items={row2} direction="right" />}
          </div>
        )}
      </div>
    </section>
  );
}
