import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Database,
  GitBranch,
  Globe,
  GraduationCap,
  Layers,
  Sparkles,
  Users,
} from 'lucide-react';
import { TEAM_MEMBERS, type TeamMember } from '../data/team';
import { usePreferences } from '../context/PreferencesContext';
import { StoreBadge } from '../components/common/StoreBadge';

const LinkedInIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M19 3A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3H19M18.5 18.5V13.2A3.26 3.26 0 0 0 15.24 9.94C14.39 9.94 13.4 10.46 12.92 11.24V10.13H10.13V18.5H12.92V13.57C12.92 12.8 13.54 12.17 14.31 12.17A1.4 1.4 0 0 1 15.71 13.57V18.5H18.5M6.88 8.56A1.68 1.68 0 0 0 8.56 6.88C8.56 5.95 7.81 5.19 6.88 5.19A1.69 1.69 0 0 0 5.19 6.88C5.19 7.81 5.95 8.56 6.88 8.56M8.27 18.5V10.13H5.5V18.5H8.27Z" />
  </svg>
);

const GitHubIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M12 2A10 10 0 0 0 2 12C2 16.42 4.87 20.17 8.84 21.5C9.34 21.58 9.5 21.27 9.5 21C9.5 20.77 9.5 20.14 9.5 19.31C6.73 19.91 6.14 17.97 6.14 17.97C5.68 16.81 5.03 16.5 5.03 16.5C4.12 15.88 5.1 15.9 5.1 15.9C6.1 15.97 6.63 16.93 6.63 16.93C7.5 18.45 8.97 18 9.54 17.76C9.63 17.11 9.89 16.67 10.17 16.42C7.95 16.17 5.62 15.31 5.62 11.5C5.62 10.39 6 9.5 6.65 8.79C6.55 8.54 6.2 7.5 6.75 6.15C6.75 6.15 7.59 5.88 9.5 7.17C10.29 6.95 11.15 6.84 12 6.84C12.85 6.84 13.71 6.95 14.5 7.17C16.41 5.88 17.25 6.15 17.25 6.15C17.8 7.5 17.45 8.54 17.35 8.79C18 9.5 18.38 10.39 18.38 11.5C18.38 15.32 16.04 16.16 13.81 16.41C14.17 16.72 14.5 17.33 14.5 18.26C14.5 19.6 14.5 20.68 14.5 21C14.5 21.27 14.66 21.59 15.17 21.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2Z" />
  </svg>
);

const TeamMemberCard: React.FC<{ member: TeamMember }> = ({ member }) => {
  const { lang, t } = usePreferences();
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <article
      className={`p-5 flex flex-col items-center text-center justify-between ${
        member.isPlaceholder
          ? 'dh-card border-dashed bg-slate-50/70 dark:bg-obsidian-900/60'
          : 'dh-card-interactive'
      }`}
    >
      <div className="flex flex-col items-center w-full">
        {member.avatarUrl && !imgFailed ? (
          <img
            src={member.avatarUrl}
            alt={member.name[lang]}
            loading="lazy"
            onError={() => setImgFailed(true)}
            className="w-16 h-16 rounded-2xl object-cover border border-slate-200 dark:border-obsidian-700 mb-3.5 shadow-xs"
          />
        ) : (
          <div
            className={`w-16 h-16 rounded-2xl flex items-center justify-center text-lg font-extrabold mb-3.5 ${
              member.isPlaceholder
                ? 'bg-slate-200/80 dark:bg-obsidian-800 text-slate-500 dark:text-slate-400'
                : 'bg-slate-900 dark:bg-brand-500 text-brand-400 dark:text-obsidian-950'
            }`}
          >
            {member.initials}
          </div>
        )}

        <h3 className="text-base font-bold text-slate-900 dark:text-white leading-snug">
          {member.name[lang]}
        </h3>

        <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-1">
          {member.isPlaceholder ? t('teamPlaceholderHint') : t('teamUnifiedTag')}
        </p>
      </div>

      <div className="mt-5 pt-3.5 border-t border-slate-100 dark:border-obsidian-800 w-full flex items-center justify-center gap-2">
        {member.linkedinUrl && (
          <a
            href={member.linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${member.name[lang]} LinkedIn`}
            className="inline-flex items-center justify-center gap-1.5 flex-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-[#0A66C2]/10 text-[#0A66C2] dark:bg-[#0A66C2]/20 dark:text-sky-300 hover:bg-[#0A66C2] hover:text-white transition-colors"
          >
            <LinkedInIcon className="w-3.5 h-3.5 shrink-0" />
            <span>LinkedIn</span>
          </a>
        )}

        {member.githubUrl && (
          <a
            href={member.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${member.name[lang]} GitHub`}
            className="inline-flex items-center justify-center gap-1.5 flex-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 text-slate-800 dark:bg-obsidian-800 dark:text-slate-200 hover:bg-slate-900 hover:text-white dark:hover:bg-slate-700 transition-colors"
          >
            <GitHubIcon className="w-3.5 h-3.5 shrink-0" />
            <span>GitHub</span>
          </a>
        )}
      </div>
    </article>
  );
};

export const AboutPage: React.FC = () => {
  const { lang, t } = usePreferences();

  useEffect(() => {
    document.title = `${t('aboutUs')} — ${t('brandName')}`;
  }, [lang, t]);

  const pipelineStages = [
    {
      icon: <Globe className="w-5 h-5 text-brand-500" />,
      title: t('stage1Title'),
      desc: t('stage1Desc'),
      tag: 'Python / Playwright / Scrapers',
    },
    {
      icon: <Database className="w-5 h-5 text-amber-500" />,
      title: t('stage2Title'),
      desc: t('stage2Desc'),
      tag: 'Databricks / PySpark / Delta Lake',
    },
    {
      icon: <Sparkles className="w-5 h-5 text-emerald-500" />,
      title: t('stage3Title'),
      desc: t('stage3Desc'),
      tag: 'Gold Layer / SKU Matching',
    },
    {
      icon: <GitBranch className="w-5 h-5 text-sky-500" />,
      title: t('stage4Title'),
      desc: t('stage4Desc'),
      tag: 'GitHub Actions / Vite + React',
    },
  ];

  return (
    <div className="dh-container py-8 sm:py-12 space-y-12">
      {/* Hero Overview + DEPI Graduation Project Attribution */}
      <section className="dh-card p-6 sm:p-10">
        <div className="max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-brand-50 dark:bg-brand-500/15 text-brand-800 dark:text-brand-300 text-xs font-bold">
            <GraduationCap className="w-4 h-4 shrink-0" />
            <span>{t('depiProjectBadge')}</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
            {t('aboutHeroTitle')}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            {t('aboutHeroSubtitle')}
          </p>

          <div className="pt-2">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2.5">
              {t('storesCoveredTitle')}
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <StoreBadge store="amazon" size="md" />
              <StoreBadge store="noon" size="md" />
              <StoreBadge store="dream2000" size="md" />
              <StoreBadge store="dubaiphone" size="md" />
            </div>
          </div>
        </div>
      </section>

      {/* Automated Medallion Architecture Pipeline */}
      <section className="space-y-5">
        <div>
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-brand-500" />
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              {t('pipelineTitle')}
            </h2>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            {t('pipelineSubtitle')}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {pipelineStages.map((stage, idx) => (
            <div key={idx} className="dh-card p-5 flex flex-col justify-between relative">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-obsidian-800 flex items-center justify-center">
                    {stage.icon}
                  </div>
                  {idx < pipelineStages.length - 1 && (
                    <ArrowRight className="hidden lg:block w-4 h-4 text-slate-300 dark:text-obsidian-700 rtl:rotate-180" />
                  )}
                </div>

                <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">
                  {stage.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {stage.desc}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-obsidian-800">
                <span
                  dir="ltr"
                  className="inline-block text-[11px] font-mono font-semibold text-slate-500 dark:text-slate-400 bidi-isolate"
                >
                  {stage.tag}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5-Member DEPI Team Section driven by src/data/team.ts */}
      <section className="space-y-5">
        <div>
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-emerald-500" />
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              {t('teamSectionTitle')}
            </h2>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-4xl leading-relaxed">
            {t('teamSectionSubtitle')}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {TEAM_MEMBERS.map((member) => (
            <TeamMemberCard key={member.id} member={member} />
          ))}
        </div>
      </section>
    </div>
  );
};
