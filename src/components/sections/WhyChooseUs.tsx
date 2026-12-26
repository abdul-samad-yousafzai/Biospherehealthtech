import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Stethoscope, Clock, Award, Zap, Handshake, Wallet } from "lucide-react";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { FeatureCard } from "@/components/ui/FeatureCard";
import { COMPANY, FEATURES } from "@/constants/data";
import { stagger } from "@/lib/motion";
import { applyFoundedYear, getFoundedYear } from "@/lib/foundedYear";

const ICONS: Record<string, React.ReactNode> = {
  doctor: <Stethoscope className="h-6 w-6" />,
  clock: <Clock className="h-6 w-6" />,
  medal: <Award className="h-6 w-6" />,
  bolt: <Zap className="h-6 w-6" />,
  handshake: <Handshake className="h-6 w-6" />,
  money: <Wallet className="h-6 w-6" />,
};

export function WhyChooseUs() {
  const [foundedYear, setFoundedYear] = useState(COMPANY.foundedYear);

  useEffect(() => {
    let active = true;
    void getFoundedYear().then((year) => {
      if (active) setFoundedYear(year);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section id="why-us" className="relative bg-neutral-900 py-24 md:py-32 overflow-hidden">
      <div className="absolute inset-0 grid-pattern opacity-50" />
      <div className="absolute -top-40 left-1/4 h-[400px] w-[400px] rounded-full bg-primary/20 blur-3xl" />
      <div className="absolute -bottom-40 right-1/4 h-[400px] w-[400px] rounded-full bg-accent/20 blur-3xl" />

      <div className="container relative">
        <SectionHeader
          light
          eyebrow="Why Biosphere"
          title={<>Built on Trust. <span className="text-gradient">Engineered for Care.</span></>}
          subtitle="Six reasons healthcare providers across Khyber Pakhtunkhwa choose us as their long-term equipment partner."
        />

        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {FEATURES.map((f) => (
            <FeatureCard
              key={f.title}
              icon={ICONS[f.icon]}
              title={f.title}
              text={applyFoundedYear(f.text, foundedYear)}
            />
          ))}
        </motion.div>
      </div>
    </section>
  );
}
