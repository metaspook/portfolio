import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Check, Copy, Mail, MapPin, Phone } from 'lucide-react';
import { PROFILE } from '../data/profile';

const SECTIONS = [
  { id: 'about', label: '01. About' },
  { id: 'skills', label: '02. Technical Skills' },
  { id: 'employment', label: '03. Employment' },
  { id: 'trainings', label: '04. Trainings' },
  { id: 'projects', label: '05. Notable Projects' },
  { id: 'contact', label: '06. Contact' },
];

export function PortfolioPage() {
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.contact.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      // Clipboard API fallback ignored cleanly
    }
  };

  return (
    <div className="max-w-[1200px] mx-auto px-6 py-12 lg:py-16">
      {/* Page Header */}
      <header className="pb-10 border-b border-[#1F2737]">
        <p className="text-xs font-mono text-[#60A5FA] mb-3">
          Curriculum Vitae <span aria-hidden="true">·</span> Engineering Monograph
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-[#F8FAFC] mb-4">
          {PROFILE.name}
        </h1>
        <p className="text-lg text-[#CBD5E1] font-medium mb-2">{PROFILE.headlineRole}</p>
        <p className="text-sm font-mono text-[#94A3B8] mb-6">{PROFILE.roboticsTrack}</p>
        <p className="text-base text-[#94A3B8] leading-relaxed max-w-[68ch]">
          {PROFILE.tagline}
        </p>
      </header>

      {/* Main Content Grid with Sticky Section Index */}
      <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Desktop Sticky Navigation Index */}
        <aside className="hidden lg:block lg:col-span-3">
          <div className="sticky top-24 space-y-6">
            <nav aria-label="Portfolio sections" className="space-y-1">
              <p className="text-xs font-mono text-[#64748B] mb-3">Contents</p>
              {SECTIONS.map((section) => (
                <button
                  key={section.id}
                  type="button"
                  onClick={() => {
                    const el = document.getElementById(section.id);
                    if (el) el.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="block w-full text-left py-2 text-sm text-[#94A3B8] hover:text-[#F8FAFC] transition-colors cursor-pointer"
                >
                  {section.label}
                </button>
              ))}
            </nav>

            <div className="pt-6 border-t border-[#1F2737] space-y-3">
              <p className="text-xs font-mono text-[#64748B]">Companion Lab</p>
              <Link
                to="/tools"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#60A5FA] hover:text-[#93C5FD] transition-colors"
              >
                <span>REC Robotics Tools</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <p className="text-xs text-[#94A3B8] leading-relaxed">
                Web calculators built for DIP Foundation REC coursework.
              </p>
            </div>
          </div>
        </aside>

        {/* Primary Portfolio Narrative */}
        <div className="lg:col-span-9 space-y-16">
          {/* 01. About */}
          <section id="about" className="scroll-mt-24">
            <h2 className="font-display text-2xl font-semibold text-[#F8FAFC] mb-6">
              01. About Me
            </h2>
            <div className="bg-[#11151E]/88 backdrop-blur-sm border border-[#1F2737] rounded-xl p-7 sm:p-8 space-y-4">
              {PROFILE.about.map((paragraph, index) => (
                <p
                  key={index}
                  className="text-[15px] text-[#CBD5E1] leading-[1.7] max-w-[72ch]"
                >
                  {paragraph}
                </p>
              ))}
            </div>
          </section>

          {/* 02. Technical Skills (Zero-Pill Disciplined Grid) */}
          <section id="skills" className="scroll-mt-24 pt-12 border-t border-[#1F2737]">
            <h2 className="font-display text-2xl font-semibold text-[#F8FAFC] mb-6">
              02. Technical Skills
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {PROFILE.skills.map((group) => (
                <div
                  key={group.category}
                  className="bg-[#11151E]/88 backdrop-blur-sm border border-[#1F2737] rounded-xl p-6"
                >
                  <h3 className="font-display text-base font-semibold text-[#F8FAFC] mb-3">
                    {group.category}
                  </h3>
                  <p className="text-sm text-[#CBD5E1] leading-relaxed">
                    {group.items.map((item, idx) => (
                      <span key={item}>
                        {item}
                        {idx < group.items.length - 1 && (
                          <span className="mx-2 text-[#475569]" aria-hidden="true">
                            ·
                          </span>
                        )}
                      </span>
                    ))}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* 03. Employment */}
          <section id="employment" className="scroll-mt-24 pt-12 border-t border-[#1F2737]">
            <h2 className="font-display text-2xl font-semibold text-[#F8FAFC] mb-6">
              03. Employment History
            </h2>
            <div className="divide-y divide-[#1F2737] bg-[#11151E]/88 backdrop-blur-sm border border-[#1F2737] rounded-xl">
              {PROFILE.employment.map((job) => (
                <article key={`${job.company}-${job.period}`} className="p-6 sm:p-7">
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mb-2">
                    <h3 className="font-display text-lg font-semibold text-[#F8FAFC]">
                      {job.role}
                    </h3>
                    <span className="text-xs font-mono text-[#60A5FA] tabular-nums shrink-0">
                      {job.period}
                    </span>
                  </div>

                  <p className="text-sm text-[#94A3B8] mb-4">
                    <span className="text-[#E2E8F0] font-medium">{job.company}</span>
                    <span className="mx-2 text-[#475569]" aria-hidden="true">
                      ·
                    </span>
                    <span>{job.location}</span>
                  </p>

                  <ul className="space-y-1.5 text-sm text-[#CBD5E1] list-disc pl-5">
                    {job.highlights.map((bullet) => (
                      <li key={bullet} className="leading-relaxed">
                        {bullet}
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </section>

          {/* 04. Trainings & Certifications */}
          <section id="trainings" className="scroll-mt-24 pt-12 border-t border-[#1F2737]">
            <h2 className="font-display text-2xl font-semibold text-[#F8FAFC] mb-6">
              04. Trainings &amp; Certifications
            </h2>
            <div className="space-y-4">
              {PROFILE.trainings.map((training) => (
                <article
                  key={training.title}
                  className="bg-[#11151E]/88 backdrop-blur-sm border border-[#1F2737] rounded-xl p-6 sm:p-7"
                >
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mb-2">
                    <h3 className="font-display text-lg font-semibold text-[#F8FAFC]">
                      {training.title}
                    </h3>
                    <span className="text-xs font-mono text-[#60A5FA] tabular-nums shrink-0">
                      {training.period}
                    </span>
                  </div>

                  <p className="text-sm text-[#94A3B8] mb-3">
                    <span className="text-[#E2E8F0] font-medium">{training.organization}</span>
                    {training.cohort && (
                      <>
                        <span className="mx-2 text-[#475569]" aria-hidden="true">
                          ·
                        </span>
                        <span className="font-mono text-xs text-[#CBD5E1]">{training.cohort}</span>
                      </>
                    )}
                  </p>

                  <p className="text-sm text-[#CBD5E1] leading-relaxed">{training.focus}</p>

                  {training.url && (
                    <div className="mt-4 pt-4 border-t border-[#1F2737] flex flex-wrap items-center gap-6 text-xs font-medium">
                      <a
                        href={training.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-[#60A5FA] hover:text-[#93C5FD] transition-colors"
                      >
                        <span>{training.urlLabel}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                      <Link
                        to="/tools"
                        className="inline-flex items-center gap-1.5 text-[#CBD5E1] hover:text-[#F8FAFC] transition-colors"
                      >
                        <span>Open REC Course Tools</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  )}
                </article>
              ))}
            </div>
          </section>

          {/* 05. Notable Projects */}
          <section id="projects" className="scroll-mt-24 pt-12 border-t border-[#1F2737]">
            <h2 className="font-display text-2xl font-semibold text-[#F8FAFC] mb-6">
              05. Notable Projects
            </h2>
            <div className="space-y-5">
              {PROFILE.projects.map((project) => (
                <article
                  key={project.name}
                  className="bg-[#11151E]/88 backdrop-blur-sm border border-[#1F2737] rounded-xl p-6 sm:p-7"
                >
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mb-2">
                    <h3 className="font-display text-xl font-semibold text-[#F8FAFC]">
                      {project.name}{' '}
                      <span className="font-normal text-[#94A3B8]">— {project.subtitle}</span>
                    </h3>
                    <span className="text-xs font-mono text-[#94A3B8] shrink-0">
                      {project.status}
                    </span>
                  </div>

                  <p className="text-xs font-mono text-[#60A5FA] mb-4">
                    {project.role} <span aria-hidden="true">·</span> {project.company}
                  </p>

                  <p className="text-sm text-[#CBD5E1] leading-relaxed mb-4">
                    {project.outcome}
                  </p>

                  <div className="pt-4 border-t border-[#1F2737] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <p className="text-xs font-mono text-[#94A3B8]">
                      {project.tools.join(' · ')}
                    </p>

                    {project.name === 'REC Robotics Workbench' && (
                      <Link
                        to="/tools"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#60A5FA] hover:text-[#93C5FD] transition-colors whitespace-nowrap shrink-0"
                      >
                        <span>Launch Workbench</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </Link>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* 06. Contact */}
          <section id="contact" className="scroll-mt-24 pt-12 border-t border-[#1F2737]">
            <h2 className="font-display text-2xl font-semibold text-[#F8FAFC] mb-6">
              06. Contact
            </h2>
            <div className="bg-[#11151E]/88 backdrop-blur-sm border border-[#1F2737] rounded-xl p-7 sm:p-8">
              <p className="text-sm text-[#CBD5E1] leading-relaxed mb-6">
                {PROFILE.contact.availability}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-sm">
                <div className="space-y-1">
                  <p className="text-xs font-mono text-[#64748B]">Email</p>
                  <div className="flex items-center gap-3">
                    <a
                      href={`mailto:${PROFILE.contact.email}`}
                      className="inline-flex items-center gap-2 text-[#60A5FA] hover:text-[#93C5FD] font-medium"
                    >
                      <Mail className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{PROFILE.contact.email}</span>
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#CBD5E1] bg-[#161B26] border border-[#242E42] hover:border-[#3B82F6] rounded-md transition-colors cursor-pointer"
                    >
                      {copiedEmail ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#10B981]" aria-hidden="true" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <div className="space-y-1">
                  <p className="text-xs font-mono text-[#64748B]">Phone</p>
                  <a
                    href={PROFILE.contact.phoneHref}
                    className="inline-flex items-center gap-2 text-[#E2E8F0] hover:text-[#60A5FA] font-mono tabular-nums"
                  >
                    <Phone className="w-4 h-4 text-[#94A3B8] shrink-0" aria-hidden="true" />
                    <span>{PROFILE.contact.phone}</span>
                  </a>
                </div>

                <div className="space-y-1">
                  <p className="text-xs font-mono text-[#64748B]">Location</p>
                  <p className="inline-flex items-center gap-2 text-[#E2E8F0]">
                    <MapPin className="w-4 h-4 text-[#94A3B8] shrink-0" aria-hidden="true" />
                    <span>{PROFILE.contact.location}</span>
                  </p>
                </div>

                <div className="space-y-1">
                  <p className="text-xs font-mono text-[#64748B]">Online Profiles</p>
                  <div className="flex flex-wrap items-center gap-4">
                    <a
                      href={PROFILE.contact.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#60A5FA] hover:text-[#93C5FD]"
                    >
                      <span>{PROFILE.contact.websiteLabel}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                    <span className="text-[#475569]" aria-hidden="true">
                      ·
                    </span>
                    <a
                      href={PROFILE.contact.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#60A5FA] hover:text-[#93C5FD]"
                    >
                      <span>{PROFILE.contact.githubLabel}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
