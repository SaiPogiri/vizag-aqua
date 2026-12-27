import React from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  ExternalLink,
  RotateCcw,
  Share2,
} from 'lucide-react';
import aquiferImg from '../../assets/images/vizag_aquifer_lake_1798358974036.jpg';
import type {
  AquaChallenge,
  ChallengeUserState,
  VizagKnowledgeArticle,
} from '../../types/awareness';
import type { Language } from '../../types/v2';

interface ChallengesTabProps {
  lang: Language;
  challenges: AquaChallenge[];
  challengeStates: Record<string, ChallengeUserState>;
  onJoinChallenge: (challengeId: string) => void;
  onToggleActivity: (challenge: AquaChallenge, activityIdx: number) => void;
  onRestartChallenge: (challengeId: string) => void;
  onShareChallenge: (title: string, body: string) => void;
}

export const ChallengesTab: React.FC<ChallengesTabProps> = ({
  lang,
  challenges,
  challengeStates,
  onJoinChallenge,
  onToggleActivity,
  onRestartChallenge,
  onShareChallenge,
}) => {
  const te = lang === 'te';
  const earnedBadges = challenges.filter((c) => challengeStates[c.id]?.badgeEarned);

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-[#bae6fd] bg-[#f0f9ff] px-4 py-3 text-xs text-[#0b2545] dark:border-[#1e3552] dark:bg-[#0f2138] dark:text-[#e2eefb]">
        {te
          ? 'అన్ని ఛాలెంజ్ పురోగతి మరియు బ్యాడ్జీలు ఈ పరికరంలోనే సేవ్ అవుతాయి. ఇది వ్యక్తిగత ట్రాకింగ్ మాత్రమే — ధృవీకరించిన రియల్-వరల్డ్ ఇంపాక్ట్ కాదు.'
          : 'All challenge progress and earned badges are self-reported and stored locally on this device only. They do not represent verified real-world conservation impact.'}
      </div>

      {earnedBadges.length > 0 && (
        <section className="rounded-xl border border-[#0d9488]/40 bg-white p-4 dark:bg-[#0f2138]">
          <div className="flex items-center gap-2 text-sm font-bold text-[#0b2545] dark:text-[#f0f6fc]">
            <Award className="h-4 w-4 text-[#0d9488] dark:text-[#2dd4bf]" />
            {te ? `స్థానిక బ్యాడ్జీలు (${earnedBadges.length})` : `Local Badges Earned (${earnedBadges.length})`}
          </div>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {earnedBadges.map((c) => (
              <span
                key={c.id}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#0d9488]/30 bg-[#ccfbf1]/40 px-3 py-1.5 text-xs font-semibold text-[#0f766e] dark:bg-[#0d2e2b] dark:text-[#5eead4]"
              >
                <Award className="h-3.5 w-3.5" />
                {te ? c.badgeTitleTe : c.badgeTitleEn}
              </span>
            ))}
          </div>
        </section>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {challenges.map((ch) => {
          const state = challengeStates[ch.id];
          const joined = Boolean(state?.joined);
          const doneList = state?.completedActivities ?? [];
          const acts = te ? ch.activitiesTe : ch.activitiesEn;
          const pct = acts.length > 0 ? Math.round((doneList.length / acts.length) * 100) : 0;
          const badgeEarned = Boolean(state?.badgeEarned);
          const safety = te ? ch.safetyNoteTe : ch.safetyNoteEn;
          const title = te ? ch.titleTe : ch.titleEn;

          return (
            <article
              key={ch.id}
              className={`flex flex-col justify-between gap-4 rounded-xl border bg-white p-5 dark:bg-[#0f2138] ${
                badgeEarned
                  ? 'border-[#0d9488]/70 dark:border-[#2dd4bf]/60'
                  : 'border-[#d8e3ee] dark:border-[#1e3552]'
              }`}
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5b7188] dark:text-[#93adc8]">
                  <span>{te ? ch.durationLabelTe : ch.durationLabelEn}</span>
                  <span className="font-semibold text-[#0d9488] dark:text-[#2dd4bf]">
                    {te ? `బ్యాడ్జ్: ${ch.badgeTitleTe}` : `Badge: ${ch.badgeTitleEn}`}
                  </span>
                </div>
                <h4 className="text-base font-bold text-[#0b2545] dark:text-[#f0f6fc]">{title}</h4>
                <p className="text-sm text-[#475569] dark:text-[#b6c6d8]">
                  {te ? ch.descriptionTe : ch.descriptionEn}
                </p>

                {joined && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs font-medium text-[#334e68] dark:text-[#cbd9e8]">
                      <span>{te ? 'పురోగతి' : 'Progress'}</span>
                      <span className="tabular-nums font-bold">
                        {doneList.length}/{acts.length} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-[#e5edf5] dark:bg-[#1e3552]">
                      <div
                        className="h-full bg-[#0d9488] transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                )}

                <div className="space-y-2 pt-1">
                  {acts.map((act, idx) => {
                    const checked = doneList.includes(idx);
                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={!joined}
                        onClick={() => onToggleActivity(ch, idx)}
                        className={`flex w-full items-start gap-2.5 rounded-lg border px-3 py-2 text-left text-xs transition ${
                          !joined
                            ? 'cursor-not-allowed border-[#eef3f8] bg-[#f8fbfe] text-[#64748b] dark:border-[#1a2f4a] dark:bg-[#071324]'
                            : checked
                            ? 'border-[#0d9488]/40 bg-[#ccfbf1]/30 text-[#0f766e] dark:bg-[#0d2e2b] dark:text-[#5eead4]'
                            : 'border-[#d8e3ee] bg-[#f6f9fc] text-[#0b2545] hover:border-[#0369a1] dark:border-[#1e3552] dark:bg-[#071324] dark:text-[#f0f6fc]'
                        }`}
                      >
                        <CheckCircle2
                          className={`mt-0.5 h-4 w-4 shrink-0 ${
                            checked ? 'text-[#0d9488] dark:text-[#2dd4bf]' : 'text-[#94a3b8]'
                          }`}
                        />
                        <span>{act}</span>
                      </button>
                    );
                  })}
                </div>

                {safety && (
                  <div className="flex items-start gap-2 rounded-lg border border-[#f59e0b]/40 bg-[#fffbeb] px-3 py-2 text-xs text-[#78350f] dark:bg-[#2a1f0a] dark:text-[#fde68a]">
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>{safety}</span>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#eef3f8] pt-3 dark:border-[#1a2f4a]">
                {!joined ? (
                  <button
                    type="button"
                    onClick={() => onJoinChallenge(ch.id)}
                    className="rounded-lg bg-[#0369a1] px-4 py-2 text-xs font-semibold text-white hover:bg-[#025686] dark:bg-[#38bdf8] dark:text-[#071324]"
                  >
                    {te ? 'ఛాలెంజ్‌లో చేరండి' : 'Join Challenge'}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onRestartChallenge(ch.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#d8e3ee] px-3 py-1.5 text-xs font-medium text-[#334e68] dark:border-[#1e3552] dark:text-[#cbd9e8]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    {te ? 'మళ్లీ ప్రారంభించండి' : 'Restart'}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() =>
                    onShareChallenge(
                      title,
                      te ? ch.descriptionTe : ch.descriptionEn,
                    )
                  }
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#0369a1] hover:underline dark:text-[#38bdf8]"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  {te ? 'కమ్యూనిటీతో పంచండి' : 'Share Activity'}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};

interface VizagKnowledgeTabProps {
  lang: Language;
  articles: VizagKnowledgeArticle[];
}

export const VizagKnowledgeTab: React.FC<VizagKnowledgeTabProps> = ({ lang, articles }) => {
  const te = lang === 'te';

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-4 rounded-xl border border-[#d8e3ee] bg-white p-5 md:grid-cols-12 md:items-center dark:border-[#1e3552] dark:bg-[#0f2138]">
        <div className="space-y-2 md:col-span-7">
          <h3 className="text-xl font-bold text-[#0b2545] dark:text-[#f0f6fc]">
            {te ? 'విశాఖపట్నం నీటి విజ్ఞానం' : 'Vizag Water Knowledge'}
          </h3>
          <p className="text-sm text-[#475569] dark:text-[#b6c6d8]">
            {te
              ? 'విశాఖపట్నం నగరంలో భూగర్భ జలాలు, చెరువుల రక్షణ మరియు అధికారిక మునిసిపల్ సేవల గురించి సాధారణ అవగాహన సమాచారం.'
              : 'Visakhapatnam-focused conservation education. Vizag Aqua does not invent GVMC partnerships, official statistics, live supply notices, or verified local quality readings.'}
          </p>
        </div>
        <div className="md:col-span-5">
          <img
            src={aquiferImg}
            alt={te ? 'తీర నగర సరస్సు మరియు భూగర్భ జల పొరలు' : 'Coastal city lake and underground aquifer layers illustration'}
            className="h-40 w-full rounded-lg border border-[#e5edf5] object-cover dark:border-[#1e3552]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {articles.map((art) => {
          const isOfficial = art.classification === 'official_resource_guide';
          return (
            <article
              key={art.id}
              className={`flex flex-col justify-between gap-4 rounded-xl border bg-white p-5 dark:bg-[#0f2138] ${
                isOfficial
                  ? 'border-[#0369a1]/50 dark:border-[#38bdf8]/40'
                  : 'border-[#d8e3ee] dark:border-[#1e3552]'
              }`}
            >
              <div className="space-y-2.5">
                <span
                  className={`text-xs font-semibold ${
                    isOfficial
                      ? 'text-[#0369a1] dark:text-[#38bdf8]'
                      : 'text-[#5b7188] dark:text-[#93adc8]'
                  }`}
                >
                  {isOfficial
                    ? te ? 'అధికారిక వనరుల మార్గదర్శి' : 'Official Resource Guide'
                    : te ? 'సాధారణ అవగాహన సమాచారం' : 'General Education'}
                </span>
                <h4 className="text-base font-bold text-[#0b2545] dark:text-[#f0f6fc]">
                  {te ? art.titleTe : art.titleEn}
                </h4>
                <p className="text-sm text-[#475569] dark:text-[#b6c6d8]">
                  {te ? art.summaryTe : art.summaryEn}
                </p>
                <div className="space-y-1.5 text-xs leading-relaxed text-[#334e68] dark:text-[#cbd9e8]">
                  {(te ? art.bodyTe : art.bodyEn).map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </div>
                {(art.officialActionEn || art.officialActionTe) && (
                  <div className="rounded-lg bg-[#f0f9ff] px-3.5 py-2.5 text-xs font-medium text-[#0b2545] dark:bg-[#071324] dark:text-[#e2eefb]">
                    {te ? art.officialActionTe : art.officialActionEn}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-3 border-t border-[#eef3f8] pt-3 text-xs dark:border-[#1a2f4a]">
                {art.sources.map((src) => (
                  <a
                    key={`${art.id}-${src.name}`}
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-[#0369a1] hover:underline dark:text-[#38bdf8]"
                  >
                    {src.name}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                ))}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
