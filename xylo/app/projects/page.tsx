"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { RotateCcw } from "lucide-react";
import { projectService } from "@/features/projects/projectService";
import { ProjectItem } from "@/features/projects/project.types";
import ProjectHero from "@/components/projects/ProjectHero";
import ProjectCard from "@/components/projects/ProjectCard";
import ImageLightboxModal from "@/components/projects/ImageLightboxModal";
import ProjectsCTA from "@/components/projects/ProjectsCTA";

export default function AllProjectsPage() {
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<string>("Explore All");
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

  const categories = [
    "Explore All",
    ...Array.from(new Set(projects.map((p) => p.category).filter(Boolean))),
  ];

  const filteredProjects =
    activeCategory === "Explore All"
      ? projects
      : projects.filter((p) => p.category === activeCategory);

  return (
    <main className="relative w-full bg-black text-white overflow-hidden pt-36 pb-24 font-sans min-h-screen">
      {/* Background Glow */}
      <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[700px] h-[700px] bg-[#E1B816]/5 blur-[150px] pointer-events-none rounded-full" />

      <div className="max-w-7xl mx-auto px-6 md:px-20 relative z-10">
        {/* SECTION [01]: HERO */}
        <ProjectHero />

        {/* SECTION [02]: PORTFOLIO HEADER */}
        <div className="relative z-10 text-left mb-8 max-w-5xl pt-12">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="flex items-center gap-3 mb-4 text-xs font-bold uppercase tracking-[0.25em] text-[#E1B816]"
          >
            <div className="w-12 h-[1px] bg-[#E1B816]" />
            <span>[02]</span>
            <span className="text-white/60">PORTFOLIO</span>
          </motion.div>

          <h2 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-white max-w-2xl leading-tight">
            Selected{" "}
            <span className="text-[#E1B816] font-blackops font-light">
              Works
            </span>
          </h2>
        </div>

        {/* Dynamic Category Filter Bar */}
        {!loading && categories.length > 1 && (
          <div className="flex items-center gap-2.5 pb-5 mb-12 border-b border-white/10 overflow-x-auto">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`transition-all py-2.5 px-5 rounded-xl text-xs font-semibold whitespace-nowrap border cursor-pointer ${
                  activeCategory === cat
                    ? "bg-[#E1B816] text-black border-[#E1B816] shadow-[0_0_20px_rgba(225,184,22,0.2)]"
                    : "bg-white/[0.03] text-zinc-400 border-white/10 hover:border-white/30 hover:text-white"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        {/* Loading / Products (Full-Width) + Projects (2-Column Grid) */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-14">
            <div className="md:col-span-2 h-[360px] rounded-3xl bg-white/[0.03] border border-white/10 animate-pulse" />
            <div className="h-[400px] rounded-3xl bg-white/[0.03] border border-white/10 animate-pulse" />
            <div className="h-[400px] rounded-3xl bg-white/[0.03] border border-white/10 animate-pulse" />
          </div>
        ) : filteredProjects.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-14">
            {filteredProjects.map((project, index) => (
              <ProjectCard
                key={`${project.rawId}-${index}`}
                project={project}
                index={index}
                isFullWidthRow={project.isProduct}
                variant={project.isProduct ? "featured" : "grid"}
                onOpenImage={setPreviewProject}
              />
            ))}
          </div>
        ) : (
          <div className="w-full flex flex-col items-center justify-center py-20 px-6 rounded-3xl border border-white/10 bg-white/[0.02] text-center mb-14">
            <p className="text-zinc-400 text-sm mb-5">
              No projects found in &quot;{activeCategory}&quot;.
            </p>
            {activeCategory !== "Explore All" && (
              <button
                type="button"
                onClick={() => setActiveCategory("Explore All")}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#E1B816] text-black font-bold text-xs hover:bg-[#c8a313] transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Explore All</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* SECTION [03]: NEXT PROJECT CTA */}
      <ProjectsCTA />

      {/* Full-Size Image Lightbox (when no live link) */}
      <ImageLightboxModal
        project={previewProject}
        onClose={() => setPreviewProject(null)}
      />
    </main>
  );
}
