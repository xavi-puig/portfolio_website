import { profile } from "@/lib/profile";
import { LetsConnect } from "@/components/LetsConnect";

export const metadata = {
  title: `About — ${profile.name}`,
  description: profile.bio,
};

const experience = [
  {
    company: "Ocado Technology",
    roles: [
      { title: "Product Manager", period: "Jun 2021 – 2026" },
      { title: "Senior Product Designer", period: "May 2019 – May 2021" },
    ],
  },
  {
    company: "eDreams",
    roles: [
      { title: "Product Designer", period: "Aug 2017 – May 2019" },
    ],
  },
  {
    company: "Cronos Group",
    roles: [
      { title: "UX Designer", period: "Sep 2016 – Aug 2017" },
    ],
  },
];

const education = [
  { school: "Elisava School of Design and Engineering", degree: "Master's in Design and Internet Projects Management" },
  { school: "Universitat Ramon Llull", degree: "MSc in Advertising Strategies and Creativity, Advertising and Applied Communication" },
  { school: "University of the Arts London", degree: "BA (Hons) Graphic and Media Design" },
];

export default function AboutPage() {
  return (
    <div className="max-w-5xl mx-auto px-6 pt-16 md:pt-28">
      {/* Bio */}
      <section className="rise max-w-3xl">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-subtle mb-6">About</p>
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-semibold tracking-tight leading-[1.05] text-fg">
          Hi, I&apos;m <span className="text-accent">{profile.name.split(" ")[0]}</span>.
        </h1>
        <p className="mt-8 text-xl md:text-2xl text-muted leading-relaxed">
          I&apos;m a Senior Product Manager with roots in product design. I work at the intersection of customer insights and data to turn ambiguous problems into products people care about.
        </p>
        <p className="mt-4 text-xl md:text-2xl text-muted leading-relaxed">
          Outside work, I recharge my batteries by logging miles cycling.
        </p>
      </section>

      {/* Experience */}
      <Section title="Experience">
        <ul className="divide-y divide-line">
          {experience.map((entry) => (
            <li key={entry.company} className="py-6 first:pt-0 grid sm:grid-cols-[200px_1fr] gap-x-8 gap-y-3">
              <p className="font-semibold text-fg">{entry.company}</p>
              <div className="flex flex-col gap-2">
                {entry.roles.map((role) => (
                  <div key={role.title} className="flex flex-wrap items-baseline justify-between gap-x-4">
                    <span className="text-muted">{role.title}</span>
                    <span className="font-mono text-xs text-subtle whitespace-nowrap">{role.period}</span>
                  </div>
                ))}
              </div>
            </li>
          ))}
        </ul>
      </Section>

      {/* Education */}
      <Section title="Education">
        <ul className="divide-y divide-line">
          {education.map((entry) => (
            <li key={entry.school} className="py-6 first:pt-0 grid sm:grid-cols-[200px_1fr] gap-x-8 gap-y-1">
              <p className="font-semibold text-fg">{entry.school}</p>
              <p className="text-muted">{entry.degree}</p>
            </li>
          ))}
        </ul>
      </Section>

      <LetsConnect className="mt-24" />
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-20 md:mt-28">
      <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-subtle pb-4 mb-6 border-b border-line">
        {title}
      </h2>
      {children}
    </section>
  );
}
