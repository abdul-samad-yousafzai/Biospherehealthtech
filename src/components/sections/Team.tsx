import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { TeamCard } from "@/components/ui/TeamCard";
import { stagger } from "@/lib/motion";
import { getTeamMembers, teamImageUrl, type TeamMember } from "@/lib/team";

export function Team() {
  const [members, setMembers] = useState<TeamMember[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    getTeamMembers(true)
      .then(setMembers)
      .catch(() => { setError(true); setMembers([]); })
      .finally(() => setLoading(false));
  }, []);

  const content = members?.map((member, index) => ({
        initials: member.name.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase(),
        name: member.name,
        role: member.position,
        accent: index % 2 === 0 ? "primary" as const : "accent" as const,
        bio: member.bio || "",
        linkedin: member.linkedin_url || "#",
        imageUrl: teamImageUrl(member.image_path),
      })) || [];

  return (
    <section id="team" className="relative bg-white py-24 md:py-32">
      <div className="container">
        <SectionHeader
          eyebrow="Leadership"
          title={<>Meet The <span className="text-gradient">Team</span></>}
          subtitle="The people driving Biosphere Healthtech's mission to elevate medical care across Pakistan."
        />

        {loading && <p className="py-12 text-center text-sm text-neutral-500">Loading our team...</p>}
        {!loading && error && <p className="rounded-2xl bg-destructive/10 p-5 text-center text-sm text-destructive">Unable to load team information right now.</p>}
        {!loading && !error && content.length === 0 && <div className="rounded-3xl border border-dashed border-neutral-300 bg-neutral-50 px-6 py-16 text-center"><p className="text-sm text-neutral-500">Team information will be available soon.</p></div>}
        {!loading && !error && content.length > 0 && <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto"
        >
          {content.map((m) => (
            <TeamCard key={m.name} {...m} />
          ))}
        </motion.div>}
      </div>
    </section>
  );
}
