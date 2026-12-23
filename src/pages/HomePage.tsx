import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Compass, Cpu, Shield, Smartphone, Wrench } from 'lucide-react';
import { PROFILE } from '../data/profile';
import { ResilientImage } from '../components/ResilientImage';
import heroWorkbenchImg from '../assets/images/hero_robotics_workbench_1797100212774.jpg';
import flutterPillarImg from '../assets/images/pillar_flutter_mobile_1797100296367.jpg';
import cyberPillarImg from '../assets/images/pillar_cybersecurity_lab_1797100213670.jpg';
import roboticsPillarImg from '../assets/images/pillar_robotics_drone_1797100215351.jpg';

const FEATURED_TOOLS = [
  {
    id: 'architectures',
    query: 'section=architectures',
    name: '8 Robotics Sector Blueprints',
    module: 'Architectures',
    formula: 'PCB · Fab · UAV · OpenCV · AI',
  },
  {
    id: 'foundation',
    query: 'section=foundation',
    name: 'Engineering Foundation Courses',
    module: 'Engineering Foundation',
    formula: 'Read · Write · Study',
  },
  {
    id: 'programming',
    query: 'section=programming',
    name: 'C/C++, Python & Dart/Flutter',
    module: 'Programming',
    formula: 'Modern Standards · Linting',
  },
  {
    id: 'mcu-lab-3d',
    query: 'section=simulators&tool=mcu-lab-3d',
    name: 'Arduino & ESP32 3D Circuit Lab',
    module: '3D Simulators',
    formula: '3D Wires · Live Runner · JSON',
  },
];

const DISCIPLINES = [
  {
    number: '01',
    title: 'Sr. Software Engineering (Flutter)',
    meta: 'Star Soft Ltd. · Local-First Architecture · Team Lead',
    description:
      'Leading mobile engineering teams to ship low-latency, offline-first Flutter applications including Pai2Pai and Beezness with clean BLoC/Repository separation and strict data integrity.',
    image: flutterPillarImg,
    imageAlt: 'Matte black mobile hardware beside precision drafting calipers on dark aluminum',
    icon: Smartphone,
    proof: '4+ years production Flutter & Dart',
  },
  {
    number: '02',
    title: 'Cybersecurity Research',
    meta: 'CEH v10 · Web App Security · InfoSec Officer',
    description:
      'Applying offensive testing and defensive architecture across mobile, web, and networked devices—hardening authentication pipelines, auditing APIs, and configuring custom Linux systems.',
    image: cyberPillarImg,
    imageAlt: 'Minimalist hardware security engineering desk with network tap and braided fiber cable',
    icon: Shield,
    proof: 'Certified Ethical Hacker (CEH v10)',
  },
  {
    number: '03',
    title: 'Building a Robotics Career',
    meta: 'DIP Foundation · REC Batch-5 · Autonomous Systems',
    description:
      'Bridging production software discipline with physical engineering—designing microcontroller firmware, soccer and obstacle-avoiding robots, multi-axis mechanical arms, and UAV propulsion setups.',
    image: roboticsPillarImg,
    imageAlt: 'Macro photograph of a brushless UAV drone motor showing copper stator windings and carbon prop mount',
    icon: Cpu,
    proof: 'Robotics Engineer Certification (2026–Present)',
  },
];

export function HomePage() {
  return (
    <div className="max-w-[1200px] mx-auto px-6">
      {/* Section 1: Asymmetric Split Hero */}
      <section className="pt-12 pb-10 lg:pt-16 lg:pb-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left Typographic Anchor */}
          <div className="lg:col-span-6 flex flex-col justify-between py-2">
            <div>
              <p className="text-xs font-mono text-[#94A3B8] mb-5">
                {PROFILE.name} <span aria-hidden="true">·</span> Dhaka, Bangladesh
              </p>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.35rem] font-semibold tracking-tight text-[#F8FAFC] leading-[1.08] mb-6">
                Software Architecture, Security Research &amp; Autonomous Robotics.
              </h1>

              <p className="text-base text-[#CBD5E1] leading-relaxed max-w-[54ch] mb-8">
                Sr. Software Engineer (Flutter) and Cybersecurity Researcher building toward
                Robotics Engineering through the DIP Foundation REC program. Explore my
                engineering portfolio or open the dedicated REC hardware workbench.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to="/tools"
                className="inline-flex items-center gap-2.5 px-6 py-3 text-sm font-semibold text-[#F8FAFC] bg-[#2563EB] hover:bg-[#3B82F6] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0"
              >
                <Wrench className="w-4 h-4" aria-hidden="true" />
                <span>Explore Robotics Engineering</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>

              <Link
                to="/portfolio"
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-[#E2E8F0] bg-[#11151E] border border-[#242E42] hover:border-[#3B82F6] hover:text-[#F8FAFC] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0"
              >
                <Compass className="w-4 h-4" aria-hidden="true" />
                <span>Explore Full Portfolio</span>
              </Link>
            </div>
          </div>

          {/* Right Focal Visual */}
          <div className="lg:col-span-6">
            <div className="relative h-full min-h-[300px] lg:min-h-[420px] rounded-xl overflow-hidden border border-[#1F2737] bg-[#11151E]">
              <ResilientImage
                src={heroWorkbenchImg}
                alt="Robotics and software engineering workbench featuring a carbon-fiber quadcopter frame, brushless motors, robotic arm joint, and custom PCB"
                fallbackTitle="Engineering & Robotics Workbench"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#090B10]/95 via-[#090B10]/60 to-transparent p-6 pt-16">
                <p className="text-xs font-mono text-[#94A3B8]">
                  Current Focus <span aria-hidden="true">·</span> Flutter Systems, InfoSec &amp; DIP Foundation REC Batch-5
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width Quantitative Proof Strip (below the split) */}
        <div className="mt-10 pt-8 border-t border-[#1F2737] grid grid-cols-2 lg:grid-cols-4 gap-8">
          {PROFILE.metrics.map((metric) => (
            <div key={metric.label} className="space-y-1.5">
              <p className="font-mono text-2xl sm:text-[1.65rem] font-semibold text-[#F8FAFC] tabular-nums tracking-tight">
                {metric.value}
              </p>
              <p className="text-xs text-[#94A3B8] leading-snug">{metric.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Section 2: Primary Destinations — Portfolio & Robotics Engineering Hub */}
      <section className="py-14 border-t border-[#1F2737]">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-mono text-[#60A5FA] mb-2">Workspace Directory</p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#F8FAFC] tracking-tight">
              Two Dedicated Spaces: Career Monograph &amp; Robotics Lab
            </h2>
          </div>
          <p className="text-sm text-[#94A3B8] max-w-md">
            Explore my engineering profile or launch interactive labs covering PCB design,
            3D/CNC/Laser fab, UAVs, OpenCV, YOLO, automation, arms, and AI.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          {/* Destination 1: Portfolio Page */}
          <div className="bg-[#11151E]/88 backdrop-blur-sm border border-[#1F2737] rounded-xl p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between text-xs font-mono text-[#94A3B8] mb-5">
                <span>01 · Career &amp; Credentials</span>
                <span>/portfolio</span>
              </div>

              <h3 className="font-display text-2xl font-semibold text-[#F8FAFC] mb-3">
                Engineering Portfolio
              </h3>
              <p className="text-sm text-[#CBD5E1] leading-relaxed mb-6">
                Complete technical background spanning 4+ years of Flutter team leadership,
                offline-first mobile architecture, CEH v10 security assessments, notable
                production apps, and direct contact details.
              </p>

              <div className="border-t border-[#1F2737] pt-5 space-y-3 text-sm">
                <div className="flex items-baseline justify-between gap-4">
                  <span className="text-[#F1F5F9] font-medium">Star Soft Ltd.</span>
                  <span className="text-xs font-mono text-[#94A3B8] tabular-nums">
                    Sr. Flutter Team Lead · 2024–Present
                  </span>
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <span className="text-[#F1F5F9] font-medium">HoneyBee IoT Ltd.</span>
                  <span className="text-xs font-mono text-[#94A3B8] tabular-nums">
                    Flutter Developer · 2022–2023
                  </span>
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <span className="text-[#F1F5F9] font-medium">SellHub IT</span>
                  <span className="text-xs font-mono text-[#94A3B8] tabular-nums">
                    Developer &amp; InfoSec · 2018–2021
                  </span>
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <span className="text-[#F1F5F9] font-medium">DIP Foundation</span>
                  <span className="text-xs font-mono text-[#94A3B8] tabular-nums">
                    REC Batch-5 · 2026–Present
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-[#1F2737] flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4 text-xs text-[#94A3B8]">
                <Link to="/portfolio?section=skills" className="hover:text-[#60A5FA] transition-colors">
                  Skills
                </Link>
                <span aria-hidden="true">·</span>
                <Link to="/portfolio?section=projects" className="hover:text-[#60A5FA] transition-colors">
                  Projects
                </Link>
                <span aria-hidden="true">·</span>
                <Link to="/portfolio?section=contact" className="hover:text-[#60A5FA] transition-colors">
                  Contact
                </Link>
              </div>

              <Link
                to="/portfolio"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#60A5FA] hover:text-[#93C5FD] transition-colors whitespace-nowrap"
              >
                <span>Open Portfolio Page</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Destination 2: Robotics Engineering Hub */}
          <div className="bg-[#11151E]/88 backdrop-blur-sm border border-[#1F2737] rounded-xl p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between text-xs font-mono text-[#94A3B8] mb-5">
                <span>02 · Beginner to Builder Hub</span>
                <span>/tools</span>
              </div>

              <h3 className="font-display text-2xl font-semibold text-[#F8FAFC] mb-3">
                Robotics Engineering
              </h3>
              <p className="text-sm text-[#CBD5E1] leading-relaxed mb-6">
                Beginner-to-advanced hub covering Architectures, Engineering Foundation courses
                (read, write &amp; study interactively), Programming (C/C++, Python, Dart/Flutter),
                realistic 3D Simulators, and engineering Utilities with JSON import/export.
              </p>

              <div className="border-t border-[#1F2737] pt-4 divide-y divide-[#1F2737]">
                {FEATURED_TOOLS.map((tool) => (
                  <Link
                    key={tool.id}
                    to={`/tools?${tool.query}`}
                    className="py-3 flex items-center justify-between gap-4 group"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#F1F5F9] group-hover:text-[#60A5FA] transition-colors truncate">
                        {tool.name}
                      </p>
                      <p className="text-xs text-[#94A3B8]">
                        {tool.module} <span aria-hidden="true">·</span>{' '}
                        <span className="font-mono">{tool.formula}</span>
                      </p>
                    </div>
                    <ArrowUpRight
                      className="w-4 h-4 text-[#64748B] group-hover:text-[#60A5FA] shrink-0 transition-colors"
                      aria-hidden="true"
                    />
                  </Link>
                ))}
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-[#1F2737] flex items-center justify-between gap-4">
              <span className="text-xs font-mono text-[#94A3B8] tabular-nums">
                5 Sections · 8 Sectors · 3D Labs
              </span>
              <Link
                to="/tools"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#60A5FA] hover:text-[#93C5FD] transition-colors whitespace-nowrap"
              >
                <span>Open Robotics Hub</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Three Converging Career Disciplines */}
      <section className="py-14 border-t border-[#1F2737]">
        <div className="mb-10">
          <p className="text-xs font-mono text-[#60A5FA] mb-2">Engineering Convergence</p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#F8FAFC] tracking-tight">
            Where Mobile Software, Security &amp; Robotics Intersect
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {DISCIPLINES.map((item) => {
            const Icon = item.icon;
            return (
              <article
                key={item.number}
                className="bg-[#11151E]/88 backdrop-blur-sm border border-[#1F2737] rounded-xl overflow-hidden flex flex-col"
              >
                <div className="aspect-[4/3] w-full overflow-hidden border-b border-[#1F2737] bg-[#0D1119]">
                  <ResilientImage
                    src={item.image}
                    alt={item.imageAlt}
                    fallbackTitle={item.title}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between text-xs font-mono text-[#94A3B8] mb-3">
                      <span>{item.number}. Discipline</span>
                      <Icon className="w-4 h-4 text-[#60A5FA]" aria-hidden="true" />
                    </div>

                    <h3 className="font-display text-xl font-semibold text-[#F8FAFC] mb-2">
                      {item.title}
                    </h3>

                    <p className="text-xs text-[#94A3B8] mb-4">{item.meta}</p>

                    <p className="text-sm text-[#CBD5E1] leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  <p className="mt-6 pt-4 border-t border-[#1F2737] text-xs font-mono text-[#60A5FA]">
                    {item.proof}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Section 4: Direct Collaboration Callout */}
      <section className="py-12 border-t border-[#1F2737]">
        <div className="bg-[#11151E]/88 backdrop-blur-sm border border-[#1F2737] rounded-xl p-8 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-2xl">
            <p className="text-xs font-mono text-[#94A3B8] mb-2">
              Performance · Clean Architecture · Security
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#F8FAFC] mb-3">
              Interested in collaborating on Flutter, InfoSec, or Robotics?
            </h2>
            <p className="text-sm text-[#CBD5E1] leading-relaxed">
              Review my complete experience and project outcomes on the portfolio page, or reach
              out directly via email and GitHub.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <Link
              to="/portfolio?section=contact"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#F8FAFC] bg-[#2563EB] hover:bg-[#3B82F6] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <span>Contact Details</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <a
              href={PROFILE.contact.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#CBD5E1] bg-[#090B10] border border-[#242E42] hover:border-[#3B82F6] hover:text-[#F8FAFC] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <span>GitHub</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
