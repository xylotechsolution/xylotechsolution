"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import ActionButton from "@/components/ui/ActionButton";
import ProjectCard from "@/components/projects/ProjectCard";
import ImageLightboxModal from "@/components/projects/ImageLightboxModal";
import { projectService } from "@/features/projects/projectService";
import { ProjectItem } from "@/features/projects/project.types";

export default function Projects() {
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [previewProject, setPreviewProject] = useState<ProjectItem | null>(
    null,
  );

  useEffect(() => {
    let isMounted = true;

    const loadProjects = async () => {
      try {
        const data = await projectService.getAllProjects();
        if (isMounted) setProjects(data);
      } catch (error) {
        console.error("Failed to fetch projects:", error);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadProjects();
    return () => {
      isMounted = false;
    };
  }, []);

  if (!loading && projects.length === 0) {
    return null;
  }

  const featuredProjects = projects.slice(0, 4);

  return (
    <section
      id="works"
      className="relative w-full bg-black text-white overflow-hidden py-24 md:py-32 px-6 md:px-20 font-sans"
    >
      {/* Background Ambient Glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-[#E1B816]/5 blur-[130px] pointer-events-none rounded-full" />

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
          <div className="space-y-4">
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="flex items-center space-x-3 text-xs font-bold uppercase tracking-[0.25em] text-[#E1B816]"
            >
              <div className="w-12 h-[1px] bg-[#E1B816]" />
              <span>[03]</span>
              <span className="text-white/60">
                OUR PRODUCTS & SELECTED WORKS
              </span>
            </motion.div>

            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight leading-[1.1] text-white max-w-xl"
            >
              What We&apos;ve{" "}
              <span className="text-[#E1B816] font-blackops font-light">
                Built.
              </span>
            </motion.h2>
          </div>
        </div>

        {/* Loading Skeleton or Featured Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="md:col-span-2 h-[360px] rounded-3xl bg-white/[0.03] border border-white/10 animate-pulse" />
            <div className="h-[340px] rounded-3xl bg-white/[0.03] border border-white/10 animate-pulse" />
            <div className="h-[340px] rounded-3xl bg-white/[0.03] border border-white/10 animate-pulse" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {featuredProjects.map((project, index) => {
              const isFullWidthRow =
                project.isProduct || index === 0 || index === 1;
              return (
                <ProjectCard
                  key={`${project.rawId}-${index}`}
                  project={project}
                  index={index}
                  isFullWidthRow={isFullWidthRow}
                  variant="featured"
                  onOpenImage={setPreviewProject}
                />
              );
            })}
          </div>
        )}

        {/* Explore Button */}
        <div className="text-center mt-16">
          <Link href="/projects" className="inline-block group">
            <ActionButton className="rounded-xl px-8 py-4 text-sm font-bold flex items-center space-x-2">
              <span>Explore other works</span>
              <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </ActionButton>
          </Link>
        </div>
      </div>

      {/* Full-Size Image Lightbox (when no live link) */}
      <ImageLightboxModal
        project={previewProject}
        onClose={() => setPreviewProject(null)}
      />
    </section>
  );
}
