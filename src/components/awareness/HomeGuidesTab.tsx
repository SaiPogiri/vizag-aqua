import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Share2,
} from 'lucide-react';
import homeWaterImg from '../../assets/images/home_water_clean_1798358974271.jpg';
import type { HomeSavingGuide } from '../../types/awareness';
import type { Language } from '../../types/v2';

interface HomeGuidesTabProps {
  lang: Language;
  guides: HomeSavingGuide[];
  completedGuideIds: string[];
  onToggleGuideComplete: (guideId: string) => void;
  onShareGuideTip: (title: string, body: string) => void;
}

export const HomeGuidesTab: React.FC<HomeGuidesTabProps> = ({
  lang,
  guides,
  completedGuideIds,
  onToggleGuideComplete,
  onShareGuideTip,
}) => {
  const te = lang === 'te';
  const [category, setCategory] = useState<string>('all');
  const [expandedId, setExpandedId] = useState<string>(guides[0]?.id ?? '');

  const categories = useMemo(() => {
    const set = new Set<string>();
    guides.forEach((g) => set.add(g.category));
    return ['all', ...Array.from(set)];
  }, [guides]);

  const filtered = useMemo(
    () => guides.filter((g) => category === 'all' || g.category === category),
    [guides, category],
  );

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-4 rounded-xl border border-[#d8e3ee] bg-white p-5 md:grid-cols-12 md:items-center dark:border-[#1e3552] dark:bg-[#0f2138]">
        <div className="space-y-2 md:col-span-7">
          <h3 className="text-xl font-bold text-[#0b2545] dark:text-[#f0f6fc]">
            {te ? 'ఇంట్లో నీటి పొదుపు మార్గదర్శకాలు' : 'Save Water at Home'}
          </h3>
          <p className="text-sm text-[#475569] dark:text-[#b6c6d8]">
            {te
              ? 'ప్రతి మార్గదర్శిలో సమస్య, ఎందుకు ముఖ్యం, చేయాల్సిన పద్ధతి, దశలవారీ సూచనలు మరియు భద్రతా జాగ్రత్తలు ఉంటాయి.'
              : 'Every guide includes the problem, why it matters, step-by-step instructions, expected benefit, and safety precautions. No exaggerated or fabricated savings numbers.'}
          </p>
          <p className="text-xs font-semibold tabular-nums text-[#0d9488] dark:text-[#2dd4bf]">
            {completedGuideIds.length}/{guides.length}{' '}
            {te ? 'మార్గదర్శకాలు పూర్తయ్యాయి' : 'guides completed on this device'}
          </p>
        </div>
        <div className="md:col-span-5">
          <img
            src={homeWaterImg}
            alt={te ? 'గృహ నీటి సంరక్షణ దృశ్యం' : 'Household water conservation illustration'}
            className="h-40 w-full rounded-lg border border-[#e5edf5] object-cover dark:border-[#1e3552]"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {categories.map((cat) => {
          const active = category === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                active
                  ? 'bg-[#0b2545] text-white dark:bg-[#38bdf8] dark:text-[#071324]'
                  : 'border border-[#d8e3ee] bg-white text-[#334e68] hover:border-[#0369a1] dark:border-[#1e3552] dark:bg-[#0f2138] dark:text-[#cbd9e8]'
              }`}
            >
              {cat === 'all' ? (te ? 'అన్నీ' : 'All') : cat}
            </button>
          );
        })}
      </div>

      <div className="space-y-3">
        {filtered.map((g) => {
          const isOpen = expandedId === g.id;
          const done = completedGuideIds.includes(g.id);
          const title = te ? g.titleTe : g.titleEn;
          const steps = te ? g.stepsTe : g.stepsEn;
          const safety = te ? g.safetyPrecautionsTe : g.safetyPrecautionsEn;

          return (
            <article
              key={g.id}
              className={`overflow-hidden rounded-xl border bg-white transition dark:bg-[#0f2138] ${
                done
                  ? 'border-[#0d9488]/60 dark:border-[#2dd4bf]/50'
                  : 'border-[#d8e3ee] dark:border-[#1e3552]'
              }`}
            >
              <button
                type="button"
                onClick={() => setExpandedId(isOpen ? '' : g.id)}
                className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#5b7188] dark:text-[#93adc8]">
                    <span className="font-semibold text-[#0369a1] dark:text-[#38bdf8]">{g.category}</span>
                    {done && (
                      <>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1 font-semibold text-[#0d9488] dark:text-[#2dd4bf]">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          {te ? 'పూర్తి' : 'Completed'}
                        </span>
                      </>
                    )}
                  </div>
                  <h4 className="mt-1 text-base font-bold text-[#0b2545] dark:text-[#f0f6fc]">{title}</h4>
                </div>
                {isOpen ? (
                  <ChevronUp className="h-5 w-5 shrink-0 text-[#5b7188]" />
                ) : (
                  <ChevronDown className="h-5 w-5 shrink-0 text-[#5b7188]" />
                )}
              </button>

              {isOpen && (
                <div className="space-y-4 border-t border-[#eef3f8] px-5 pb-5 pt-4 text-sm dark:border-[#1a2f4a]">
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wide text-[#5b7188] dark:text-[#93adc8]">
                        {te ? 'సమస్య' : 'The Problem'}
                      </div>
                      <p className="mt-1 text-[#334e68] dark:text-[#cbd9e8]">{te ? g.problemTe : g.problemEn}</p>
                    </div>
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wide text-[#5b7188] dark:text-[#93adc8]">
                        {te ? 'ఇది ఎందుకు ముఖ్యం' : 'Why It Matters'}
                      </div>
                      <p className="mt-1 text-[#334e68] dark:text-[#cbd9e8]">{te ? g.whyItMattersTe : g.whyItMattersEn}</p>
                    </div>
                  </div>

                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wide text-[#0369a1] dark:text-[#38bdf8]">
                      {te ? 'మీరు ఏమి చేయవచ్చు' : 'What Residents Can Do'}
                    </div>
                    <p className="mt-1 text-[#0b2545] dark:text-[#f0f6fc]">{te ? g.whatToDoTe : g.whatToDoEn}</p>
                  </div>

                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wide text-[#5b7188] dark:text-[#93adc8]">
                      {te ? 'దశలవారీ సూచనలు' : 'Step-by-Step Instructions'}
                    </div>
                    <ol className="mt-2 space-y-1.5 pl-5 text-[#334e68] list-decimal dark:text-[#cbd9e8]">
                      {steps.map((st, idx) => (
                        <li key={idx}>{st}</li>
                      ))}
                    </ol>
                  </div>

                  <div className="rounded-lg bg-[#f0f9ff] px-4 py-3 text-xs text-[#0b2545] dark:bg-[#071324] dark:text-[#e2eefb]">
                    <span className="font-semibold">{te ? 'ఆశించిన ప్రయోజనం: ' : 'Expected benefit: '}</span>
                    {te ? g.expectedBenefitTe : g.expectedBenefitEn}
                  </div>

                  {safety && (
                    <div className="flex items-start gap-2 rounded-lg border border-[#f59e0b]/40 bg-[#fffbeb] px-4 py-3 text-xs text-[#78350f] dark:border-[#f59e0b]/40 dark:bg-[#2a1f0a] dark:text-[#fde68a]">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                      <div>
                        <span className="font-semibold">{te ? 'భద్రతా జాగ్రత్త: ' : 'Safety precaution: '}</span>
                        {safety}
                      </div>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <div className="flex flex-wrap items-center gap-3 text-xs text-[#5b7188] dark:text-[#93adc8]">
                      {g.sources.map((src) => (
                        <a
                          key={src.url}
                          href={src.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-medium text-[#0369a1] hover:underline dark:text-[#38bdf8]"
                        >
                          {src.name}
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      ))}
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => onShareGuideTip(title, te ? g.whatToDoTe : g.whatToDoEn)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#d8e3ee] px-3 py-1.5 text-xs font-semibold text-[#334e68] hover:border-[#0369a1] dark:border-[#1e3552] dark:text-[#cbd9e8]"
                      >
                        <Share2 className="h-3.5 w-3.5" />
                        {te ? 'కమ్యూనిటీలో పంచండి' : 'Share to Community'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleGuideComplete(g.id)}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                          done
                            ? 'bg-[#0d9488] text-white'
                            : 'bg-[#0369a1] text-white hover:bg-[#025686] dark:bg-[#38bdf8] dark:text-[#071324]'
                        }`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {done
                          ? te ? 'పూర్తయింది' : 'Completed'
                          : te ? 'పూర్తిగా గుర్తించండి' : 'Mark Completed'}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
};
