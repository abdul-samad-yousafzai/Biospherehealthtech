import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Target, Eye, Trophy, Smile, Settings } from "lucide-react";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { AnimatedCounter } from "@/components/ui/AnimatedCounter";
import { ABOUT, SITE_CONTENT_DEFAULTS } from "@/constants/data";
import { fadeUp, stagger } from "@/lib/motion";
import { getSiteContent, type SiteContent } from "@/lib/siteContent";

const STAT_ICONS: Record<string, React.ReactNode> = {
  trophy: <Trophy className="h-6 w-6" />,
  smile: <Smile className="h-6 w-6" />,
  gear: <Settings className="h-6 w-6" />,
};

export function About() {
  const [siteContent, setSiteContent] = useState<SiteContent>({ ...SITE_CONTENT_DEFAULTS });

  useEffect(() => {
    let active = true;
    void getSiteContent().then((content) => {
      if (active) setSiteContent(content);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section id="about" className="relative bg-neutral-50 py-24 md:py-32">
      <div className="container">
        <SectionHeader
          eyebrow={<span className="whitespace-pre-line">{siteContent["about.eyebrow"]}</span>}
          title={
            <>
              <span className="whitespace-pre-line">{siteContent["about.titlePrefix"]}</span>{" "}
              <span className="text-gradient whitespace-pre-line">{siteContent["about.titleBrand"]}</span>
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
            <p className="whitespace-pre-line text-lg text-neutral-700 leading-relaxed">{siteContent["about.intro"]}</p>

            <div className="rounded-3xl p-[1.5px] bg-gradient-to-br from-primary/40 to-transparent">
              <div className="rounded-[calc(1.5rem-1px)] bg-white p-6 md:p-7 shadow-soft">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary shrink-0">
                    <Target className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="mb-1 whitespace-pre-line font-syne text-xl font-bold text-neutral-900">{siteContent["about.missionHeading"]}</h3>
                    <p className="whitespace-pre-line text-neutral-500 leading-relaxed">{siteContent["about.mission"]}</p>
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
                    <h3 className="mb-1 whitespace-pre-line font-syne text-xl font-bold text-neutral-900">{siteContent["about.visionHeading"]}</h3>
                    <p className="whitespace-pre-line text-neutral-500 leading-relaxed">{siteContent["about.vision"]}</p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right — stats */}
          <motion.div variants={stagger} className="grid sm:grid-cols-1 gap-5">
            {ABOUT.stats.map((s) => (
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
                  <div>
                    <div className="text-5xl md:text-6xl font-space font-bold text-neutral-900 leading-none">
                      <AnimatedCounter target={s.value} suffix={s.suffix} />
                    </div>
                    <div className="mt-2 text-sm font-medium uppercase tracking-wider text-neutral-500">
                      {s.label}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
