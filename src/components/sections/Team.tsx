import { motion } from "framer-motion";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { TeamCard } from "@/components/ui/TeamCard";
import { TEAM } from "@/constants/data";
import { stagger } from "@/lib/motion";

export function Team() {
  return (
    <section id="team" className="relative bg-white py-24 md:py-32">
      <div className="container">
        <SectionHeader
          eyebrow="Leadership"
          title={<>Meet The <span className="text-gradient">Team</span></>}
          subtitle="The people driving Biosphere Healthtech's mission to elevate medical care across Pakistan."
        />

        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto"
        >
          {TEAM.map((m) => (
            <TeamCard key={m.name} {...m} />
          ))}
        </motion.div>
      </div>
    </section>
  );
}
