import { motion } from "framer-motion";
import { Activity, ShieldCheck, Printer, Wrench } from "lucide-react";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { ServiceCard } from "@/components/ui/ServiceCard";
import { SERVICES } from "@/constants/data";
import { stagger } from "@/lib/motion";

const ICONS: Record<string, React.ReactNode> = {
  wave: <Activity className="h-6 w-6" />,
  shield: <ShieldCheck className="h-6 w-6" />,
  printer: <Printer className="h-6 w-6" />,
  wrench: <Wrench className="h-6 w-6" />,
};

export function Services() {
  return (
    <section id="services" className="relative hex-pattern py-24 md:py-32">
      <div className="container">
        <SectionHeader
          eyebrow="What We Do"
          title={<>Comprehensive <span className="text-gradient">Medical Solutions</span></>}
          subtitle="From diagnostic imaging to lifecycle maintenance — every service is delivered by certified specialists."
        />

        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          className="grid sm:grid-cols-2 gap-6 md:gap-8"
        >
          {SERVICES.map((s) => (
            <ServiceCard
              key={s.id}
              title={s.title}
              description={s.description}
              icon={ICONS[s.icon]}
            />
          ))}
        </motion.div>
      </div>
    </section>
  );
}
