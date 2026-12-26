import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Target, Eye, Trophy, Smile, Settings, Package, Users } from "lucide-react";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { AnimatedCounter } from "@/components/ui/AnimatedCounter";
import { ABOUT, COMPANY, SITE_CONTENT_DEFAULTS } from "@/constants/data";
import { fadeUp, stagger } from "@/lib/motion";
import { getSiteContent, type SiteContent } from "@/lib/siteContent";
import {
  applyFoundedYear,
  getFoundedYear,
} from "@/lib/foundedYear";
import {
  filterYearsExperience,
  getShowYearsExperience,
  getPublicAboutStats,
  type DisplayStat,
  type SiteStatIcon,
} from "@/lib/siteStats";

const STAT_ICONS: Record<SiteStatIcon, React.ReactNode> = {
  trophy: <Trophy className="h-6 w-6" />,
  smile: <Smile className="h-6 w-6" />,
  gear: <Settings className="h-6 w-6" />,
  box: <Package className="h-6 w-6" />,
  users: <Users className="h-6 w-6" />,
};

export function AboutStatValue({ stat }: { stat: DisplayStat }) {
  return stat.kind === "text" ? (
    <div className="flex min-h-12 items-center md:min-h-[3.75rem]">
      <span className="line-clamp-2 text-xl font-bold leading-tight text-neutral-900 md:text-2xl">
        {stat.text_value ?? ""}
      </span>
    </div>
  ) : (
    <div className="text-5xl md:text-6xl font-space font-bold text-neutral-900 leading-none">
      <AnimatedCounter target={stat.value} suffix={stat.suffix} />
    </div>
  );
}

export function AboutStatLabel({
  label,
  kind,
}: {
  label: string;
  kind: DisplayStat["kind"];
}) {
  const trimmedLabel = label.trim();
  if (!trimmedLabel) return null;

  return kind === "text" ? (
    <div className="mt-1 line-clamp-2 text-sm leading-snug text-neutral-500">
      {trimmedLabel}
    </div>
  ) : (
    <div className="mt-2 text-sm font-medium uppercase tracking-wider text-neutral-500">
      {trimmedLabel}
    </div>
  );
}

export function About() {
  const [siteContent, setSiteContent] = useState<SiteContent>({ ...SITE_CONTENT_DEFAULTS });
  const [foundedYear, setFoundedYear] = useState(COMPANY.foundedYear);
  const [stats, setStats] = useState<DisplayStat[]>([]);
  const [showYearsExperience, setShowYearsExperience] = useState(true);
  const [statsLoaded, setStatsLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadAboutData() {
      try {
        const [content, year] = await Promise.all([getSiteContent(), getFoundedYear()]);
        if (!active) return;
        setSiteContent(content);
        setFoundedYear(year);

        const shouldShowYears = await getShowYearsExperience();
        const nextStats = await getPublicAboutStats(year, shouldShowYears);
        if (active) {
          setStats(nextStats);
          setShowYearsExperience(shouldShowYears);
          setStatsLoaded(true);
        }
      } catch (error) {
        console.error("[about] Unable to load About statistics.", error);
      }
    }

    void loadAboutData();
    return () => {
      active = false;
    };
  }, []);

  const visibleStats = filterYearsExperience(stats, showYearsExperience);

  return (
    <section id="about" className="relative bg-neutral-50 py-24 md:py-32">
      <div className="container">
        <SectionHeader
          eyebrow={<span className="whitespace-pre-line">{applyFoundedYear(siteContent["about.eyebrow"], foundedYear)}</span>}
          title={
            <>
              <span className="whitespace-pre-line">{applyFoundedYear(siteContent["about.titlePrefix"], foundedYear)}</span>{" "}
              <span className="text-gradient whitespace-pre-line">{applyFoundedYear(siteContent["about.titleBrand"], foundedYear)}</span>
            </>
          }
        />

        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-start"
        >
          {/* Left */}
          <motion.div variants={fadeUp} className="space-y-6">
            <p className="whitespace-pre-line text-lg text-neutral-700 leading-relaxed">{applyFoundedYear(siteContent["about.intro"], foundedYear)}</p>

            <div className="rounded-3xl p-[1.5px] bg-gradient-to-br from-primary/40 to-transparent">
              <div className="rounded-[calc(1.5rem-1px)] bg-white p-6 md:p-7 shadow-soft">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary shrink-0">
                    <Target className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="mb-1 whitespace-pre-line font-syne text-xl font-bold text-neutral-900">{applyFoundedYear(siteContent["about.missionHeading"], foundedYear)}</h3>
                    <p className="whitespace-pre-line text-neutral-500 leading-relaxed">{applyFoundedYear(siteContent["about.mission"], foundedYear)}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-3xl p-[1.5px] bg-gradient-to-br from-accent/40 to-transparent">
              <div className="rounded-[calc(1.5rem-1px)] bg-white p-6 md:p-7 shadow-soft">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent/10 text-accent shrink-0">
                    <Eye className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="mb-1 whitespace-pre-line font-syne text-xl font-bold text-neutral-900">{applyFoundedYear(siteContent["about.visionHeading"], foundedYear)}</h3>
                    <p className="whitespace-pre-line text-neutral-500 leading-relaxed">{applyFoundedYear(siteContent["about.vision"], foundedYear)}</p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right — stats */}
          {(!statsLoaded || visibleStats.length > 0) && (
            <motion.div
              variants={stagger}
              className="grid gap-5 sm:grid-cols-1"
              role={statsLoaded ? undefined : "status"}
              aria-label={statsLoaded ? undefined : "Loading About statistics"}
              aria-busy={!statsLoaded}
            >
              {!statsLoaded
                ? Array.from({ length: 3 }, (_, index) => (
                  <motion.div
                    key={`stats-loading-${index}`}
                    variants={fadeUp}
                    aria-hidden="true"
                    className="relative overflow-hidden rounded-3xl bg-white p-7 md:p-8 shadow-soft border border-neutral-100"
                  >
                    <div className="relative flex items-center gap-6">
                      <div className="h-16 w-16 shrink-0 animate-pulse rounded-2xl bg-neutral-100" />
                      <div className="space-y-3">
                        <div className="h-12 w-28 animate-pulse rounded bg-neutral-100" />
                        <div className="h-4 w-36 animate-pulse rounded bg-neutral-100" />
                      </div>
                    </div>
                  </motion.div>
                ))
                : visibleStats.map((s) => (
                    <motion.div
                      key={s.label}
                      variants={fadeUp}
                      whileHover={{ y: -4 }}
                      className="relative overflow-hidden rounded-3xl bg-white p-7 md:p-8 shadow-soft hover:shadow-elegant transition-shadow border border-neutral-100"
                    >
                      <div className="absolute -top-12 -right-12 h-40 w-40 rounded-full bg-gradient-brand opacity-[0.08]" />
                      <div className="relative flex items-center gap-6">
                        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-brand text-white shadow-glow">
                          {STAT_ICONS[s.icon]}
                        </div>
                        <div className={s.kind === "text" ? "min-w-0" : undefined}>
                          <AboutStatValue stat={s} />
                          <AboutStatLabel label={s.label} kind={s.kind} />
                        </div>
                      </div>
                    </motion.div>
                  ))}
            </motion.div>
          )}
        </motion.div>
      </div>
    </section>
  );
}
