import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { cardTiltFadeUp } from "@/utils/motion";
import { SmartImage } from "./ui";

interface TeamMember {
  name: string;
  role: string;
  image: string;
}

interface Founder {
  name: string;
  role: string;
  image: string;
  description: string;
}

interface TeamProps {
  founder: Founder;
  members: TeamMember[];
}

export function Team({ founder, members }: TeamProps) {
  const [inView, setInView] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setInView(true);
      },
      { threshold: 0.2 },
    );

    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="team"
      ref={ref}
      className="relative py-24 lg:py-32 bg-gradient-to-b from-background to-surface-1"
    >
      <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
        {/* FOUNDER SECTION */}
        <div className="grid lg:grid-cols-2 gap-12 items-center mb-28">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="text-primary text-sm tracking-[0.22em] uppercase block mb-4">
              Founder
            </span>

            <h2 className="text-4xl lg:text-6xl font-display text-foreground mb-6">
              The Visionary Behind the Studio
            </h2>

            <p className="text-ink-secondary text-lg leading-relaxed max-w-xl">
              {founder.description}
            </p>
          </motion.div>

          <motion.div
            variants={cardTiltFadeUp(0.2, 1.4)}
            initial="hidden"
            animate={inView ? "show" : "hidden"}
            className="group relative lg:ml-auto w-full max-w-xs"
            style={{ perspective: 1200 }}
          >
            <div className="relative overflow-hidden rounded-sm border border-border group-hover:border-border-strong transition-colors duration-ui">
              <SmartImage
                src={founder.image}
                alt={founder.name}
                aspectRatio="4/5"
                placeholderLabel="Portrait coming soon"
                className="grayscale group-hover:grayscale-0 group-hover:scale-105 transition-all duration-reveal"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-background/70 via-transparent to-transparent opacity-50 group-hover:opacity-25 transition-opacity duration-ui" />
            </div>

            <div className="text-center mt-6">
              <h3 className="text-3xl font-display text-foreground">
                {founder.name}
              </h3>
              {founder.role && (
                <p className="text-muted-foreground text-sm uppercase tracking-wider mt-1">
                  {founder.role}
                </p>
              )}
            </div>
          </motion.div>
        </div>

        {/* TEAM HEADER */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 1 }}
          className="text-center mb-16"
        >
          <span className="text-primary text-sm tracking-[0.22em] uppercase mb-4 block">
            Our Team
          </span>
          <h2 className="text-4xl lg:text-6xl font-display text-foreground">
            The People Behind the Vision
          </h2>
        </motion.div>

        {/* TEAM GRID */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-10 max-w-5xl mx-auto">
          {members.map((member, index) => (
            <motion.div
              key={member.name}
              initial={{ opacity: 0, y: 50 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{
                duration: 0.8,
                delay: 0.2 + index * 0.1,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="group"
            >
              <div className="relative overflow-hidden mb-5 rounded-sm border border-border group-hover:border-border-strong transition-colors duration-ui">
                <SmartImage
                  src={member.image}
                  alt={member.name.trim()}
                  aspectRatio="4/5"
                  placeholderLabel="Portrait coming soon"
                  className="grayscale group-hover:grayscale-0 group-hover:scale-105 transition-all duration-reveal"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-background/60 via-transparent to-transparent opacity-40 group-hover:opacity-20 transition-opacity duration-ui" />
              </div>

              <div className="text-center">
                <h3 className="text-xl lg:text-2xl font-display text-foreground mb-1.5">
                  {member.name}
                </h3>
                <p className="text-muted-foreground text-xs uppercase tracking-wider">
                  {member.role}
                </p>
                <motion.div
                  initial={{ width: 0 }}
                  animate={inView ? { width: "40px" } : {}}
                  transition={{ duration: 0.6, delay: 0.4 + index * 0.1 }}
                  className="h-px bg-primary mx-auto mt-4"
                />
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
