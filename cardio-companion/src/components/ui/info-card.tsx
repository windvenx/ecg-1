import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface InfoCardProps {
  step: string;
  label: string;
  title: string;
  description: string;
  mediaSrc: string;
  mediaAlt: string;
  reverse?: boolean;
  icon?: ReactNode;
}

export function InfoCard({
  step,
  label,
  title,
  description,
  mediaSrc,
  mediaAlt,
  reverse,
  icon,
}: InfoCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.7, ease: "easeOut" }}
      className={cn(
        "flex flex-col items-center gap-10 lg:gap-16 md:flex-row",
        reverse && "md:flex-row-reverse"
      )}
    >
      <div className="relative w-full md:w-1/2">
        <div className="relative aspect-video overflow-hidden rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] shadow-xl">
          <img src={mediaSrc} alt={mediaAlt} className="h-full w-full object-cover" />
          <div className="absolute left-4 top-4 flex h-10 w-10 items-center justify-center rounded-xl bg-[#2563EB] shadow-lg">
            <span className="text-sm font-bold text-white">{step}</span>
          </div>
          <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#2563EB]/10 to-transparent" />
        </div>
        <div className="absolute inset-0 -z-10 translate-y-4 scale-95 rounded-2xl bg-[#2563EB]/8 blur-2xl" />
      </div>

      <div className="flex w-full flex-col gap-5 md:w-1/2">
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-[#EFF6FF] px-3 py-1 text-xs font-semibold uppercase tracking-widest text-[#2563EB]">
            {label}
          </span>
        </div>
        <div className="flex items-start gap-4">
          {icon ? (
            <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-[#EFF6FF]">
              <div className="text-[#2563EB]">{icon}</div>
            </div>
          ) : null}
          <div>
            <h3 className="mb-3 text-2xl font-bold text-[#0F172A]">{title}</h3>
            <p className="text-base leading-relaxed text-[#475569]">{description}</p>
          </div>
        </div>
        <div className="mt-2 h-0.5 w-12 rounded-full bg-[#2563EB]" />
      </div>
    </motion.div>
  );
}
