import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Bookmark,
  CloudRain,
  Compass,
  Droplets,
  HelpCircle,
  Users,
} from 'lucide-react';
import heroAwarenessImg from '../../assets/images/aqua_awareness_hero_1798358952846.jpg';
import type {
  AquaChallenge,
  AwarenessDataset,
  AwarenessProgressRecord,
  AwarenessSubTab,
} from '../../types/awareness';
import type { CommunityPost, Language } from '../../types/v2';
import { ChallengesTab, VizagKnowledgeTab } from './ChallengesAndVizagTab';
import { HomeGuidesTab } from './HomeGuidesTab';
import { LearningCenterTab } from './LearningCenterTab';
import { RwhLabTab } from './RwhLabTab';

interface AquaAwarenessHubProps {
  lang: Language;
  dataset: AwarenessDataset;
  progress: AwarenessProgressRecord;
  communityPosts: CommunityPost[];
  onSaveProgress: (next: AwarenessProgressRecord) => Promise<void>;
  onShareToCommunity: (input: {
    postType: CommunityPost['postType'];
    title: string;
    body: string;
  }) => Promise<void>;
  onOpenCommunities: () => void;
}

const AWARENESS_COMMUNITY_TYPES = new Set<string>([
  'conservation_tip',
  'awareness_activity',
  'rwh_initiative',
  'awareness_event',
  'educational_resource',
  'community_challenge',
]);

export const AquaAwarenessHub: React.FC<AquaAwarenessHubProps> = ({
  lang,
  dataset,
  progress,
  communityPosts,
  onSaveProgress,
  onShareToCommunity,
  onOpenCommunities,
}) => {
  const te = lang === 'te';
  const [subTab, setSubTab] = useState<AwarenessSubTab>('overview');

  // Rotate daily tip deterministically by day-of-year
  const dailyTip = useMemo(() => {
    const start = new Date(new Date().getFullYear(), 0, 0).getTime();
    const diffDays = Math.floor((Date.now() - start) / (1000 * 60 * 60 * 24));
    return dataset.dailyTips[diffDays % dataset.dailyTips.length];
  }, [dataset.dailyTips]);

  const featuredTopic = dataset.learningTopics.find((tp) => tp.id === 'LRN-SAFETY') ?? dataset.learningTopics[0];
  const weeklyChallenge = dataset.challenges[0];

  const totalItems = dataset.homeGuides.length + dataset.learningTopics.length;
  const completedItems = progress.completedGuideIds.length + progress.completedTopicIds.length;
  const overallPct = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;

  const badgeCount = Object.values(progress.challengeStates).filter((s) => s.badgeEarned).length;
  const communityAwarenessPosts = useMemo(
    () => communityPosts.filter((p) => AWARENESS_COMMUNITY_TYPES.has(p.postType)).slice(0, 3),
    [communityPosts],
  );

  const toggleGuideComplete = async (guideId: string) => {
    const exists = progress.completedGuideIds.includes(guideId);
    const nextIds = exists
      ? progress.completedGuideIds.filter((x) => x !== guideId)
      : [...progress.completedGuideIds, guideId];
    await onSaveProgress({ ...progress, completedGuideIds: nextIds });
  };

  const toggleTopicComplete = async (topicId: string) => {
    const exists = progress.completedTopicIds.includes(topicId);
    const nextIds = exists
      ? progress.completedTopicIds.filter((x) => x !== topicId)
      : [...progress.completedTopicIds, topicId];
    await onSaveProgress({ ...progress, completedTopicIds: nextIds });
  };

  const markMythReviewed = async (mythId: string) => {
    if (progress.reviewedMythIds.includes(mythId)) return;
    await onSaveProgress({
      ...progress,
      reviewedMythIds: [...progress.reviewedMythIds, mythId],
    });
  };

  const saveQuizScore = async (quizKey: string, score: number, total: number) => {
    const prev = progress.quizBestScores[quizKey];
    const shouldReplace = !prev || score >= prev.score;
    if (!shouldReplace) return;
    await onSaveProgress({
      ...progress,
      quizBestScores: {
        ...progress.quizBestScores,
        [quizKey]: { score, total, answeredAt: new Date().toISOString() },
      },
    });
  };

  const toggleSavedTip = async (tipId: string) => {
    const exists = progress.savedTipIds.includes(tipId);
    const nextIds = exists
      ? progress.savedTipIds.filter((x) => x !== tipId)
      : [...progress.savedTipIds, tipId];
    await onSaveProgress({ ...progress, savedTipIds: nextIds });
  };

  const handleJoinChallenge = async (challengeId: string) => {
    const prev = progress.challengeStates[challengeId];
    await onSaveProgress({
      ...progress,
      challengeStates: {
        ...progress.challengeStates,
        [challengeId]: {
          challengeId,
          joined: true,
          completedActivities: prev?.completedActivities ?? [],
          completedCount: prev?.completedCount ?? 0,
          badgeEarned: prev?.badgeEarned ?? false,
          lastUpdatedAt: new Date().toISOString(),
        },
      },
    });
  };

  const handleToggleActivity = async (ch: AquaChallenge, activityIdx: number) => {
    const prev = progress.challengeStates[ch.id] ?? {
      challengeId: ch.id,
      joined: true,
      completedActivities: [],
      completedCount: 0,
      badgeEarned: false,
      lastUpdatedAt: new Date().toISOString(),
    };
    const exists = prev.completedActivities.includes(activityIdx);
    const nextActs = exists
      ? prev.completedActivities.filter((i) => i !== activityIdx)
      : [...prev.completedActivities, activityIdx];
    const allDone = nextActs.length === ch.activitiesEn.length;
    await onSaveProgress({
      ...progress,
      challengeStates: {
        ...progress.challengeStates,
        [ch.id]: {
          ...prev,
          joined: true,
          completedActivities: nextActs,
          completedCount: allDone && !prev.badgeEarned ? prev.completedCount + 1 : prev.completedCount,
          badgeEarned: allDone || prev.badgeEarned,
          lastUpdatedAt: new Date().toISOString(),
        },
      },
    });
  };

  const handleRestartChallenge = async (challengeId: string) => {
    const prev = progress.challengeStates[challengeId];
    await onSaveProgress({
      ...progress,
      challengeStates: {
        ...progress.challengeStates,
        [challengeId]: {
          challengeId,
          joined: true,
          completedActivities: [],
          completedCount: prev?.completedCount ?? 0,
          badgeEarned: prev?.badgeEarned ?? false,
          lastUpdatedAt: new Date().toISOString(),
        },
      },
    });
  };

  const tabs: { id: AwarenessSubTab; label: string }[] = [
    { id: 'overview', label: te ? 'అవలోకనం' : 'Overview' },
    { id: 'home_guides', label: te ? 'ఇంట్లో పొదుపు' : 'Save at Home' },
    { id: 'rwh', label: te ? 'వర్షపు నీరు (RWH)' : 'Rainwater (RWH)' },
    { id: 'learning', label: te ? 'లెర్నింగ్ & క్విజ్' : 'Learn & Quiz' },
    { id: 'challenges', label: te ? 'ఛాలెంజ్‌లు' : 'Challenges' },
    { id: 'vizag', label: te ? 'వైజాగ్ విజ్ఞానం' : 'Vizag Knowledge' },
  ];

  const isTipSaved = progress.savedTipIds.includes(dailyTip.id);

  return (
    <div className="space-y-6">
      {/* Sub-navigation bar */}
      <div className="flex flex-wrap gap-1.5 border-b border-[#d8e3ee] pb-3 dark:border-[#1e3552]">
        {tabs.map((tb) => {
          const active = subTab === tb.id;
          return (
            <button
              key={tb.id}
              type="button"
              onClick={() => setSubTab(tb.id)}
              className={`rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
                active
                  ? 'bg-[#0b2545] text-white dark:bg-[#38bdf8] dark:text-[#071324]'
                  : 'text-[#334e68] hover:bg-white dark:text-[#cbd9e8] dark:hover:bg-[#0f2138]'
              }`}
            >
              {tb.label}
            </button>
          );
        })}
      </div>

      {subTab === 'overview' && (
        <div className="space-y-6">
          {/* Hero */}
          <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#d8e3ee] bg-white p-6 lg:col-span-7 dark:border-[#1e3552] dark:bg-[#0f2138]">
              <div className="space-y-2.5">
                <p className="text-xs font-semibold text-[#0d9488] dark:text-[#2dd4bf]">
                  {te ? 'ఆక్వా అవగాహన · లోకల్ ఎడ్యుకేషన్ హబ్' : 'Aqua Awareness · Local Education Hub'}
                </p>
                <h1 className="text-2xl font-extrabold tracking-tight text-[#0b2545] sm:text-3xl dark:text-[#f0f6fc]">
                  {te
                    ? 'నీటి సంరక్షణను రోజువారీ అలవాటుగా మార్చుకుందాం.'
                    : 'Practical water education & everyday conservation for Visakhapatnam.'}
                </h1>
                <p className="text-sm leading-relaxed text-[#475569] dark:text-[#b6c6d8]">
                  {te
                    ? 'గృహ పొదుపు గైడ్లు, వర్షపు నీటి కాలిక్యులేటర్, క్విజ్‌లు, అపోహ vs వాస్తవం మరియు లోకల్ ఛాలెంజ్‌లు అన్నీ ఆఫ్‌లైన్‌లో అందుబాటులో ఉంటాయి.'
                    : 'Interactive home guides, rainwater harvesting tools, scientifically responsible quizzes, myth-versus-fact cards, and local-first challenges.'}
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-medium text-[#334e68] dark:text-[#cbd9e8]">
                  <span>{te ? 'మీ అభ్యాస పురోగతి (ఈ పరికరంలో)' : 'Your learning progress (this device)'}</span>
                  <span className="tabular-nums font-bold">
                    {completedItems}/{totalItems} ({overallPct}%) · {badgeCount}{' '}
                    {te ? 'బ్యాడ్జీలు' : 'badges'}
                  </span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-[#e5edf5] dark:bg-[#1e3552]">
                  <div
                    className="h-full bg-[#0d9488] transition-all duration-300"
                    style={{ width: `${overallPct}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="overflow-hidden rounded-xl border border-[#d8e3ee] bg-white lg:col-span-5 dark:border-[#1e3552] dark:bg-[#0f2138]">
              <img
                src={heroAwarenessImg}
                alt={te ? 'విశాఖపట్నం అపార్ట్‌మెంట్లలో వర్షపు నీటి సంరక్షణ' : 'Coastal Visakhapatnam apartments harvesting rooftop rainwater'}
                className="h-full min-h-[210px] w-full object-cover"
              />
            </div>
          </section>

          {/* Daily Tip + Featured Topic */}
          <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="flex flex-col justify-between gap-3 rounded-xl border border-[#d8e3ee] bg-white p-5 dark:border-[#1e3552] dark:bg-[#0f2138]">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#0369a1] dark:text-[#38bdf8]">
                    {te ? 'రోజువారీ నీటి పొదుపు సూచన' : 'Daily Water-Saving Tip'} · {dailyTip.category}
                  </span>
                  <button
                    type="button"
                    onClick={() => void toggleSavedTip(dailyTip.id)}
                    className={`inline-flex items-center gap-1 text-xs font-medium ${
                      isTipSaved ? 'text-[#0d9488] dark:text-[#2dd4bf]' : 'text-[#5b7188]'
                    }`}
                  >
                    <Bookmark className={`h-3.5 w-3.5 ${isTipSaved ? 'fill-current' : ''}`} />
                    {isTipSaved ? (te ? 'సేవ్ అయింది' : 'Saved') : (te ? 'సేవ్' : 'Save')}
                  </button>
                </div>
                <h2 className="text-lg font-bold text-[#0b2545] dark:text-[#f0f6fc]">
                  {te ? dailyTip.titleTe : dailyTip.titleEn}
                </h2>
                <p className="text-sm text-[#334e68] dark:text-[#cbd9e8]">
                  {te ? dailyTip.bodyTe : dailyTip.bodyEn}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  void onShareToCommunity({
                    postType: 'conservation_tip',
                    title: te ? dailyTip.titleTe : dailyTip.titleEn,
                    body: te ? dailyTip.bodyTe : dailyTip.bodyEn,
                  })
                }
                className="self-start text-xs font-semibold text-[#0369a1] hover:underline dark:text-[#38bdf8]"
              >
                {te ? 'కమ్యూనిటీలో పంచండి →' : 'Share to Aqua Community →'}
              </button>
            </div>

            <div className="flex flex-col justify-between gap-3 rounded-xl border border-[#d8e3ee] bg-white p-5 dark:border-[#1e3552] dark:bg-[#0f2138]">
              <div className="space-y-2">
                <span className="text-xs font-semibold text-[#0d9488] dark:text-[#2dd4bf]">
                  {te ? 'ముఖ్య అంశం' : 'Featured Topic'}
                </span>
                <h2 className="text-lg font-bold text-[#0b2545] dark:text-[#f0f6fc]">
                  {te ? featuredTopic.titleTe : featuredTopic.titleEn}
                </h2>
                <p className="text-sm text-[#334e68] dark:text-[#cbd9e8]">
                  {te ? featuredTopic.scientificNoteTe : featuredTopic.scientificNoteEn}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSubTab('learning')}
                className="inline-flex items-center gap-1 self-start text-xs font-semibold text-[#0369a1] hover:underline dark:text-[#38bdf8]"
              >
                {te ? 'లెర్నింగ్ సెంటర్ తెరవండి' : 'Open Learning Center'}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </section>

          {/* Quick links grid */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                id: 'home_guides' as AwarenessSubTab,
                title: te ? 'ఇంట్లో నీటి పొదుపు' : 'Save Water at Home',
                desc: `${dataset.homeGuides.length} ${te ? 'ఆచరణాత్మక గైడ్లు' : 'step-by-step guides'}`,
                icon: Droplets,
              },
              {
                id: 'rwh' as AwarenessSubTab,
                title: te ? 'వర్షపు నీటి కాలిక్యులేటర్' : 'RWH Lab & Calculator',
                desc: te ? 'రేఖాచిత్రాలు & అంచనా' : 'm² × mm × efficiency',
                icon: CloudRain,
              },
              {
                id: 'learning' as AwarenessSubTab,
                title: te ? 'క్విజ్ & అపోహ vs వాస్తవం' : 'Quiz & Myth vs Fact',
                desc: `${dataset.quizQuestions.length} ${te ? 'ప్రశ్నలు' : 'questions'} · ${dataset.mythFacts.length} ${te ? 'అపోహలు' : 'myths'}`,
                icon: HelpCircle,
              },
              {
                id: 'vizag' as AwarenessSubTab,
                title: te ? 'వైజాగ్ నీటి విజ్ఞానం' : 'Vizag Water Knowledge',
                desc: te ? 'అధికారిక వనరులు & GVMC' : 'Official links & local context',
                icon: Compass,
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => setSubTab(card.id)}
                  className="rounded-xl border border-[#d8e3ee] bg-white p-5 text-left transition hover:border-[#0369a1] dark:border-[#1e3552] dark:bg-[#0f2138] dark:hover:border-[#38bdf8]"
                >
                  <Icon className="mb-2 h-5 w-5 text-[#0369a1] dark:text-[#38bdf8]" />
                  <div className="text-sm font-bold text-[#0b2545] dark:text-[#f0f6fc]">{card.title}</div>
                  <div className="mt-1 text-xs text-[#5b7188] dark:text-[#93adc8]">{card.desc}</div>
                </button>
              );
            })}
          </section>

          {/* Weekly Challenge + Community Conservation Activity */}
          <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="rounded-xl border border-[#d8e3ee] bg-white p-5 dark:border-[#1e3552] dark:bg-[#0f2138]">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#0d9488] dark:text-[#2dd4bf]">
                <Award className="h-4 w-4" />
                {te ? 'వారపు సంరక్షణ ఛాలెంజ్' : 'Weekly Conservation Challenge'}
              </div>
              <h3 className="mt-1.5 text-base font-bold text-[#0b2545] dark:text-[#f0f6fc]">
                {te ? weeklyChallenge.titleTe : weeklyChallenge.titleEn}
              </h3>
              <p className="mt-1 text-sm text-[#475569] dark:text-[#b6c6d8]">
                {te ? weeklyChallenge.descriptionTe : weeklyChallenge.descriptionEn}
              </p>
              <button
                type="button"
                onClick={() => setSubTab('challenges')}
                className="mt-4 rounded-lg bg-[#0d9488] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0f766e]"
              >
                {te ? 'ఛాలెంజ్‌లు చూడండి' : 'View Challenges'}
              </button>
            </div>

            <div className="rounded-xl border border-[#d8e3ee] bg-white p-5 dark:border-[#1e3552] dark:bg-[#0f2138]">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#0369a1] dark:text-[#38bdf8]">
                  <Users className="h-4 w-4" />
                  {te ? 'కమ్యూనిటీ సంరక్షణ కార్యకలాపాలు' : 'Community Conservation Activity'}
                </div>
                <button
                  type="button"
                  onClick={onOpenCommunities}
                  className="text-xs font-semibold text-[#0369a1] hover:underline dark:text-[#38bdf8]"
                >
                  {te ? 'కమ్యూనిటీలు తెరవండి' : 'Open Communities'}
                </button>
              </div>
              <p className="mt-1 text-[11px] text-[#5b7188] dark:text-[#93adc8]">
                {te
                  ? 'సింగిల్-డివైస్ లోకల్ ఫీడ్ — ఇతర పరికరాలకు పంచబడదు.'
                  : 'Single-device local feed — posts stay on this device.'}
              </p>
              <div className="mt-3 space-y-2">
                {communityAwarenessPosts.length === 0 ? (
                  <p className="text-xs text-[#5b7188] dark:text-[#93adc8]">
                    {te
                      ? 'ఇంకా అవగాహన పోస్ట్‌లు పంచలేదు. పై గైడ్ నుండి టిప్ షేర్ చేసి ప్రారంభించండి.'
                      : 'No awareness posts shared yet. Share a tip from Save Water at Home or Daily Tip above.'}
                  </p>
                ) : (
                  communityAwarenessPosts.map((p) => (
                    <div
                      key={p.id}
                      className="rounded-lg bg-[#f6f9fc] px-3 py-2 text-xs dark:bg-[#071324]"
                    >
                      <span className="font-semibold text-[#0b2545] dark:text-[#f0f6fc]">{p.title}</span>
                      <span className="text-[#5b7188] dark:text-[#93adc8]"> · {p.postType.replace(/_/g, ' ')}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </section>

          <div className="flex items-center gap-2 text-xs text-[#5b7188] dark:text-[#93adc8]">
            <BookOpen className="h-3.5 w-3.5 shrink-0" />
            <span>
              {te
                ? 'అన్ని మూలాధారాలు WHO, CGWB, Ministry of Jal Shakti, EPA WaterSense మరియు GVMC అధికారిక పోర్టళ్ల నుండి.'
                : 'Educational content references WHO, CGWB, Ministry of Jal Shakti, EPA WaterSense, and the official GVMC portal. Saved locally on this device.'}
            </span>
          </div>
        </div>
      )}

      {subTab === 'home_guides' && (
        <HomeGuidesTab
          lang={lang}
          guides={dataset.homeGuides}
          completedGuideIds={progress.completedGuideIds}
          onToggleGuideComplete={(id) => void toggleGuideComplete(id)}
          onShareGuideTip={(title, body) =>
            void onShareToCommunity({ postType: 'conservation_tip', title, body })
          }
        />
      )}

      {subTab === 'rwh' && <RwhLabTab lang={lang} topics={dataset.rwhTopics} />}

      {subTab === 'learning' && (
        <LearningCenterTab
          lang={lang}
          topics={dataset.learningTopics}
          quizzes={dataset.quizQuestions}
          myths={dataset.mythFacts}
          completedTopicIds={progress.completedTopicIds}
          reviewedMythIds={progress.reviewedMythIds}
          quizBestScores={progress.quizBestScores}
          onToggleTopicComplete={(id) => void toggleTopicComplete(id)}
          onMarkMythReviewed={(id) => void markMythReviewed(id)}
          onSaveQuizScore={(k, s, t) => void saveQuizScore(k, s, t)}
        />
      )}

      {subTab === 'challenges' && (
        <ChallengesTab
          lang={lang}
          challenges={dataset.challenges}
          challengeStates={progress.challengeStates}
          onJoinChallenge={(id) => void handleJoinChallenge(id)}
          onToggleActivity={(ch, idx) => void handleToggleActivity(ch, idx)}
          onRestartChallenge={(id) => void handleRestartChallenge(id)}
          onShareChallenge={(title, body) =>
            void onShareToCommunity({ postType: 'community_challenge', title, body })
          }
        />
      )}

      {subTab === 'vizag' && (
        <VizagKnowledgeTab lang={lang} articles={dataset.vizagKnowledge} />
      )}
    </div>
  );
};
