import { ArrowRight, Play, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useEffect, useMemo, useState } from "react";

type HeroCard = {
  title: string;
  image: string;
};

type PulseFitHeroProps = {
  logo: string;
  navigation: string[];
  title: string;
  subtitle: string;
  primaryAction: { label: string; href: string };
  secondaryAction?: { label: string; href?: string };
  disclaimer?: string;
  socialProof?: { text: string };
  cards: HeroCard[];
};

const fadeInUp = {
  hidden: { opacity: 0, y: 32 },
  visible: { opacity: 1, y: 0 },
};

export function PulseFitHero({
  logo,
  navigation,
  title,
  subtitle,
  primaryAction,
  secondaryAction,
  disclaimer,
  socialProof,
  cards,
}: PulseFitHeroProps) {
  const navTargets = useMemo(
    () => ({
      "Возможности": "features",
      "Как работает": "how-it-works",
      "Технологии": "tech",
      "О проекте": "hero",
    }),
    []
  );
  const [activeSection, setActiveSection] = useState<string>("hero");

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  useEffect(() => {
    const sectionIds = ["hero", "problem", "solution", "how-it-works", "features", "tech", "cta"];
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (!elements.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: "-30% 0px -55% 0px", threshold: [0.2, 0.45, 0.7] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <section id="hero" className="relative overflow-hidden bg-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(37,99,235,0.12),_transparent_38%),radial-gradient(circle_at_bottom_right,_rgba(16,185,129,0.12),_transparent_30%)]" />

      <div className="relative mx-auto flex min-h-screen max-w-6xl flex-col px-4 py-8 lg:py-10">
        <motion.header
          variants={fadeInUp}
          initial="hidden"
          animate="visible"
          transition={{ duration: 0.5 }}
          className="mb-16 flex flex-col gap-6 rounded-full border border-slate-100 bg-white/90 px-5 py-4 shadow-sm backdrop-blur lg:flex-row lg:items-center lg:justify-between"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-600 text-sm font-semibold text-white shadow-lg shadow-blue-600/20">
              ECG
            </div>
            <div>
              <p className="text-base font-semibold text-slate-900">{logo}</p>
              <p className="text-sm text-slate-500">AI ECG Intelligence Platform</p>
            </div>
          </div>

          <nav className="flex flex-wrap items-center gap-3 text-sm text-slate-600 lg:justify-center">
            {navigation.map((item) => (
              <motion.button
                key={item}
                type="button"
                whileTap={{ scale: 0.95, opacity: 0.7 }}
                transition={{ duration: 0.15 }}
                onClick={() => scrollToSection(navTargets[item as keyof typeof navTargets] ?? "hero")}
                className={cn(
                  "rounded-full border-b-2 border-transparent px-3 py-2 transition-colors duration-300 hover:bg-slate-50 hover:text-slate-900",
                  activeSection === (navTargets[item as keyof typeof navTargets] ?? "")
                    ? "border-[#2563EB] text-[#2563EB]"
                    : "text-slate-600"
                )}
              >
                {item}
              </motion.button>
            ))}
          </nav>
        </motion.header>

        <div className="grid flex-1 items-center gap-14 pb-10 lg:grid-cols-[1.1fr_0.9fr]">
          <motion.div
            variants={fadeInUp}
            initial="hidden"
            animate="visible"
            transition={{ duration: 0.6, delay: 0.1 }}
            className="max-w-2xl"
          >
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-4 py-2 text-sm font-medium text-blue-700">
              <Sparkles className="h-4 w-4" />
              Медицинский AI для офлайн и облачного анализа
            </div>

            <h1 className="text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
              {title}
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">{subtitle}</p>

            <div className="mt-8 flex flex-col gap-4 sm:flex-row">
              <Button
                asChild
                size="lg"
                className="h-12 rounded-full bg-[#2563EB] px-7 text-base text-white hover:bg-[#1D4ED8]"
              >
                <Link to={primaryAction.href}>
                  {primaryAction.label}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>

              {secondaryAction ? (
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="h-12 rounded-full border-slate-200 px-7 text-base text-slate-700"
                >
                  {secondaryAction.href ? (
                    <a href={secondaryAction.href}>
                      <Play className="h-4 w-4 fill-current" />
                      {secondaryAction.label}
                    </a>
                  ) : (
                    <button type="button">
                      <Play className="h-4 w-4 fill-current" />
                      {secondaryAction.label}
                    </button>
                  )}
                </Button>
              ) : null}
            </div>

            <div className="mt-8 space-y-3">
              {socialProof ? (
                <div className="inline-flex items-center rounded-full bg-slate-900 px-4 py-2 text-sm text-white">
                  {socialProof.text}
                </div>
              ) : null}
              {disclaimer ? <p className="text-sm text-slate-500">{disclaimer}</p> : null}
            </div>
          </motion.div>

          <motion.div
            variants={fadeInUp}
            initial="hidden"
            animate="visible"
            transition={{ duration: 0.6, delay: 0.2 }}
            className="grid gap-4 sm:grid-cols-2"
          >
            {cards.map((card, index) => (
              <div
                key={card.title}
                className={cn(
                  "group overflow-hidden rounded-[28px] border border-slate-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl",
                  index === 0 && "sm:translate-y-8",
                  index === 3 && "sm:-translate-y-8"
                )}
              >
                <div className="aspect-[4/5] overflow-hidden">
                  <img
                    src={card.image}
                    alt={card.title}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="flex items-center justify-between p-5">
                  <div>
                    <p className="text-sm text-slate-500">Класс анализа</p>
                    <h3 className="text-lg font-semibold text-slate-900">{card.title}</h3>
                  </div>
                  <div className="h-10 w-10 rounded-full bg-slate-100" />
                </div>
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
