"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import ActionButton from "@/components/ui/ActionButton";
import { blogService } from "@/features/blogs/blogService";
import { BlogPost } from "@/features/blogs/blog.types";

export default function Blogs() {
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const loadBlogs = async () => {
      try {
        const data = await blogService.getAllBlogs();
        if (isMounted) setBlogs(data);
      } catch (error) {
        console.error("Failed to fetch blogs:", error);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadBlogs();
    return () => {
      isMounted = false;
    };
  }, []);

  if (!loading && blogs.length === 0) {
    return null;
  }

  // Home page-er jonno prothom 3-ti blog slice
  const featuredBlogs = blogs.slice(0, 3);

  // 3-ti card thaklei Zig-Zag offset apply hobe
  const offsetClasses = [
    "lg:translate-y-0",
    "lg:translate-y-16",
    "lg:translate-y-0",
  ];

  return (
    <section
      id="blogs"
      className="relative w-full bg-black text-white overflow-hidden py-20 md:py-24 px-4 sm:px-8 md:px-16 font-sans border-t border-white/5"
    >
      {/* Background Glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-[#E1B816]/5 blur-[130px] pointer-events-none rounded-full" />

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Header */}
        <div className="space-y-4 mb-16 text-center md:text-left">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex items-center justify-center md:justify-start space-x-3 text-xs font-bold uppercase tracking-[0.25em] text-[#E1B816]"
          >
            <div className="w-12 h-[1px] bg-[#E1B816]" />
            <span>[06]</span>
            <span className="text-white/60">INSIGHTS & ARTICLES</span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight leading-[1.1] text-white max-w-xl"
          >
            Latest From Our{" "}
            <span className="text-[#E1B816] font-blackops font-light">
              Blogs.
            </span>
          </motion.h2>
        </div>

        {/* Loading Skeleton or 3-Card Zig-Zag Layout */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 pb-12">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-[400px] rounded-2xl bg-zinc-950/80 border border-white/10 animate-pulse"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 items-start pb-12">
            {featuredBlogs.map((blog, index) => (
              <motion.div
                key={blog.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className={
                  featuredBlogs.length === 3 ? offsetClasses[index] : ""
                }
              >
                <Link
                  href={`/blogs/${blog.slug}`}
                  className="group flex flex-col bg-zinc-950/80 border border-white/10 rounded-2xl overflow-hidden backdrop-blur-md transition-all duration-500 hover:border-[#E1B816]/40 hover:bg-zinc-900/90 shadow-2xl h-full"
                >
                  {/* Image Area */}
                  <div className="relative w-full aspect-[16/10] bg-zinc-900 overflow-hidden border-b border-white/10">
                    {blog.image ? (
                      <Image
                        src={blog.image}
                        alt={blog.title}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        className="object-cover object-top opacity-90 group-hover:opacity-100 group-hover:scale-105 transition-all duration-700"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-zinc-600 text-xs font-mono">
                        XYLO INSIGHTS
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/80 via-transparent to-transparent opacity-60" />
                  </div>

                  {/* Content Area */}
                  <div className="p-5 sm:p-6 flex flex-col justify-between flex-grow">
                    <div>
                      <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400 mb-3 uppercase tracking-wider">
                        <span className="text-[#E1B816] font-semibold">
                          {blog.category}
                        </span>
                        <span>{blog.readTime}</span>
                      </div>

                      <h3 className="text-base sm:text-lg font-bold text-white mb-2 leading-snug group-hover:text-[#E1B816] transition-colors duration-300 line-clamp-2">
                        {blog.title}
                      </h3>

                      <p className="text-zinc-400 text-xs leading-relaxed line-clamp-2 mb-4 font-light">
                        {blog.description}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-white/5 flex items-center justify-between text-xs font-bold text-white group-hover:text-[#E1B816] transition-colors mt-auto">
                      <span className="font-mono text-[11px] uppercase tracking-wider">
                        READ ARTICLE
                      </span>
                      <ArrowUpRight className="w-4 h-4 text-[#E1B816] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}

        {/* Explore Button */}
        <div className="text-center mt-8">
          <Link href="/blogs" className="inline-block group">
            <ActionButton className="rounded-xl px-8 py-4 text-sm font-bold flex items-center space-x-2">
              <span>Explore more blogs</span>
              <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </ActionButton>
          </Link>
        </div>
      </div>
    </section>
  );
}
