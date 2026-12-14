"use client";

import React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { ProjectItem } from "@/features/projects/project.types";

interface ProjectCardProps {
  project: ProjectItem;
  index: number;
  isFullWidthRow?: boolean;
  variant?: "featured" | "grid";
  onOpenImage: (project: ProjectItem) => void;
}

export default function ProjectCard({
  project,
  index,
  isFullWidthRow = false,
  variant = "featured",
  onOpenImage,
}: ProjectCardProps) {
  const hasLiveLink = Boolean(project.liveLink);

  const wrapInteractive = (content: React.ReactNode, className: string) => {
    if (hasLiveLink) {
      return (
        <a
          href={project.liveLink}
          target="_blank"
          rel="noopener noreferrer"
          className={className}
        >
          {content}
        </a>
      );
    }

    return (
      <div
        role="button"
        tabIndex={0}
        onClick={() => onOpenImage(project)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onOpenImage(project);
          }
        }}
        className={`${className} cursor-pointer`}
      >
        {content}
      </div>
    );
  };

  // ─── VARIANT 1: 2-Column Vertical Showcase Card (Projects on /projects page) ───
  if (variant === "grid") {
    const gridCard = (
      <div className="group flex flex-col bg-zinc-950/90 border border-white/10 rounded-3xl overflow-hidden transition-all duration-500 hover:border-[#E1B816]/40 hover:bg-zinc-900/70 shadow-[0_8px_35px_rgba(0,0,0,0.55)] h-full">
        {/* Visual Showcase Area */}
        <div className="relative w-full aspect-[16/11] bg-zinc-900 overflow-hidden border-b border-white/10">
          <div className="absolute inset-0 bg-black/15 group-hover:bg-transparent transition-colors duration-500 z-10" />
          {project.image ? (
            <Image
              src={project.image}
              alt={project.title}
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover object-top group-hover:scale-105 transition-transform duration-700 ease-out"
              priority={index < 2}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-zinc-600 text-xs font-mono">
              XYLO SHOWCASE
            </div>
          )}

          {/* Top-Right Arrow Circle */}
          <div className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-black/70 border border-white/15 backdrop-blur-md flex items-center justify-center text-white group-hover:bg-[#E1B816] group-hover:text-black group-hover:border-[#E1B816] transition-all duration-300">
            <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </div>
        </div>

        {/* Clean Info Area */}
        <div className="p-6 sm:p-8 flex flex-col justify-between flex-grow">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="text-xs font-mono text-zinc-500">
                {project.id}
              </span>
              <span className="text-zinc-700">•</span>
              <span className="text-xs font-medium text-zinc-400">
                {project.category}
              </span>
              {project.badge && (
                <>
                  <span className="text-zinc-700">•</span>
                  <span className="bg-[#E1B816]/10 text-[#E1B816] border border-[#E1B816]/20 text-[11px] font-semibold px-2.5 py-0.5 rounded-full">
                    {project.badge}
                  </span>
                </>
              )}
            </div>

            <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white mb-2.5 group-hover:text-[#E1B816] transition-colors duration-300">
              {project.title}
            </h3>

            {project.stack && (
              <p className="text-zinc-400 text-sm leading-relaxed line-clamp-2 font-light">
                {project.stack}
              </p>
            )}
          </div>
        </div>
      </div>
    );

    return (
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay: Math.min(index * 0.06, 0.25), duration: 0.45 }}
        className="h-full md:col-span-1"
      >
        {wrapInteractive(gridCard, "block h-full")}
      </motion.div>
    );
  }

  // ─── VARIANT 2: Home-Style Full-Width Featured Card (Products & Home Section) ───
  const featuredContent = (
    <div
      className={`grid grid-cols-1 ${
        isFullWidthRow ? "lg:grid-cols-12 items-center" : ""
      } h-full`}
    >
      {/* Text Area */}
      <div
        className={`p-8 md:p-12 flex flex-col justify-between h-full ${
          isFullWidthRow ? "lg:col-span-5" : ""
        }`}
      >
        <div>
          <span className="text-xs font-mono text-zinc-500 block mb-2 group-hover:text-[#E1B816]/60 transition-colors duration-300">
            {project.id}
          </span>

          <h3 className="text-3xl font-extrabold tracking-tight text-white mb-2 group-hover:text-[#E1B816] transition-colors duration-300 flex items-center gap-2">
            {project.title}
            <ArrowUpRight className="w-5 h-5 opacity-40 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-300 text-[#E1B816] shrink-0" />
          </h3>

          <p className="text-sm font-medium text-zinc-400 mb-4">
            {project.category}
          </p>

          {project.badge && (
            <span className="inline-block bg-[#E1B816]/10 text-[#E1B816] border border-[#E1B816]/20 text-xs font-bold px-3 py-1.5 rounded-xl mb-6">
              {project.badge}
            </span>
          )}

          {project.stack && (
            <p className="text-zinc-400 text-sm leading-relaxed max-w-sm group-hover:text-zinc-300 transition-colors duration-300">
              {project.stack}
            </p>
          )}
        </div>
      </div>

      {/* Image Area */}
      <div
        className={`relative bg-zinc-950 overflow-hidden border-t lg:border-t-0 border-white/10 ${
          isFullWidthRow ? "lg:col-span-7 aspect-[16/10]" : "aspect-[16/11]"
        }`}
      >
        <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors duration-500 z-10" />
        {project.image ? (
          <Image
            src={project.image}
            alt={project.title}
            fill
            sizes={
              isFullWidthRow
                ? "(max-width: 1024px) 100vw, 58vw"
                : "(max-width: 768px) 100vw, 50vw"
            }
            className="object-cover object-top opacity-80 group-hover:opacity-100 scale-100 group-hover:scale-105 transition-all duration-700"
            priority={isFullWidthRow}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-zinc-600 text-xs font-mono">
            XYLO WORK
          </div>
        )}
      </div>
    </div>
  );

  const featuredClass =
    "group block bg-white/5 border border-white/10 rounded-3xl overflow-hidden backdrop-blur-md transition-all duration-500 hover:border-[#E1B816]/30 hover:bg-white/[0.08] shadow-[0_4px_30px_rgba(0,0,0,0.5)] h-full";

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: Math.min(index * 0.1, 0.3), duration: 0.5 }}
      className={isFullWidthRow ? "md:col-span-2" : "md:col-span-1"}
    >
      {wrapInteractive(featuredContent, featuredClass)}
    </motion.div>
  );
}
