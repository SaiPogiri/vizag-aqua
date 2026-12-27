import React, { useMemo, useState } from 'react';
import {
  Calculator,
  Flag,
  MessageSquare,
  Plus,
  ShieldCheck,
  ThumbsUp,
  AlertTriangle,
  Users,
  CheckCircle2,
  EyeOff,
  BarChart3,
} from 'lucide-react';
import { t } from '../../i18n/translations';
import { formatInr } from '../../lib/pricing';
import type {
  Community,
  CommunityMember,
  CommunityPost,
  CommunityType,
  Language,
  Locality,
  PostType,
  UserProfile,
} from '../../types/v2';
import { ProvenanceTag } from '../common/ProvenanceTag';
import { SocietyWatchmanPanel } from './SocietyWatchmanPanel';
import type { SumpLevelState, TankerLedgerEntry } from '../../types/marketplace';

interface CommunitiesViewProps {
  lang: Language;
  localities: Locality[];
  communities: Community[];
  members: CommunityMember[];
  posts: CommunityPost[];
  userProfile: UserProfile;
  isModeratorView: boolean;
  onToggleJoin: (community: Community, flatOrHouse: string) => Promise<void>;
  onCreatePost: (post: Omit<CommunityPost, 'id' | 'createdAt' | 'recordSource' | 'reactions' | 'comments' | 'flagged' | 'moderationStatus'>) => Promise<void>;
  onReact: (postId: string, kind: 'confirm' | 'helpful' | 'urgent') => Promise<void>;
  onComment: (postId: string, body: string) => Promise<void>;
  onVotePoll: (postId: string, optionId: string) => Promise<void>;
  onFlagPost: (postId: string) => Promise<void>;
  onModeratePost: (postId: string, status: 'visible' | 'hidden' | 'resolved') => Promise<void>;
  sump?: SumpLevelState;
  tankerLedger?: TankerLedgerEntry[];
  onChangeSump?: (next: SumpLevelState) => void;
  onAddLedgerEntry?: (entry: TankerLedgerEntry) => void;
  onToggleLedgerBilled?: (id: string) => void;
  onBookTanker?: () => void;
}

export const CommunitiesView: React.FC<CommunitiesViewProps> = ({
  lang,
  localities,
  communities,
  members,
  posts,
  userProfile,
  isModeratorView,
  onToggleJoin,
  onCreatePost,
  onReact,
  onComment,
  onVotePoll,
  onFlagPost,
  onModeratePost,
  sump,
  tankerLedger,
  onChangeSump,
  onAddLedgerEntry,
  onToggleLedgerBilled,
  onBookTanker,
}) => {
  const [typeFilter, setTypeFilter] = useState<'all' | CommunityType>('all');
  const [selectedCommunityId, setSelectedCommunityId] = useState<string>(communities[0]?.id ?? '');
  const [flatInput, setFlatInput] = useState('');
  const [showComposer, setShowComposer] = useState(false);

  // Composer state
  const [postType, setPostType] = useState<PostType>('update');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [pollOpt1, setPollOpt1] = useState('Morning 7–9 AM');
  const [pollOpt2, setPollOpt2] = useState('Evening 6–8 PM');
  const [targetLiters, setTargetLiters] = useState(5000);
  const [householdCount, setHouseholdCount] = useState(10);
  const [submitting, setSubmitting] = useState(false);
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});

  // Tanker contribution calculator state
  const [calcCost, setCalcCost] = useState(1100);
  const [calcHouseholds, setCalcHouseholds] = useState(8);
  const [calcLiters, setCalcLiters] = useState(5000);

  const filteredCommunities = useMemo(
    () => communities.filter((c) => typeFilter === 'all' || c.type === typeFilter),
    [communities, typeFilter],
  );

  const activeCommunity =
    filteredCommunities.find((c) => c.id === selectedCommunityId) ??
    communities.find((c) => c.id === selectedCommunityId) ??
    filteredCommunities[0] ??
    null;

  const isJoined = useMemo(
    () => Boolean(activeCommunity && members.some((m) => m.communityId === activeCommunity.id && m.userId === userProfile.id)),
    [activeCommunity, members, userProfile.id],
  );

  const communityPosts = useMemo(() => {
    if (!activeCommunity) return [];
    return posts
      .filter((p) => p.communityId === activeCommunity.id)
      .filter((p) => isModeratorView || p.moderationStatus !== 'hidden')
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [activeCommunity, posts, isModeratorView]);

  const activeMembers = useMemo(
    () => (activeCommunity ? members.filter((m) => m.communityId === activeCommunity.id) : []),
    [activeCommunity, members],
  );

  const perHouseholdCost = calcHouseholds > 0 ? Math.ceil(calcCost / calcHouseholds) : calcCost;
  const perHouseholdLiters = calcHouseholds > 0 ? Math.round(calcLiters / calcHouseholds) : calcLiters;
  const costPerLiter = calcLiters > 0 ? (calcCost / calcLiters).toFixed(2) : '0.00';

  const localityName = (id: string) => {
    const loc = localities.find((l) => l.id === id);
    if (!loc) return id;
    return lang === 'te' ? loc.nameTe : loc.nameEn;
  };

  const handleSubmitPost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCommunity || !title.trim() || !body.trim()) return;
    setSubmitting(true);
    try {
      const pollOptions =
        postType === 'poll'
          ? [pollOpt1, pollOpt2]
              .map((label, idx) => ({ id: `opt-${idx + 1}`, label: label.trim(), votes: 0 }))
              .filter((o) => o.label.length > 0)
          : [];
      await onCreatePost({
        communityId: activeCommunity.id,
        authorId: userProfile.id,
        authorName: userProfile.name,
        postType,
        title: title.trim(),
        body: body.trim(),
        pollOptions,
        targetLiters: postType === 'shared_tanker' ? targetLiters : 0,
        householdCount: postType === 'shared_tanker' ? householdCount : 0,
      });
      setTitle('');
      setBody('');
      setShowComposer(false);
    } finally {
      setSubmitting(false);
    }
  };

  const postTypeLabel = (type: PostType) => {
    switch (type) {
      case 'shortage':
        return lang === 'te' ? 'కొరత నివేదిక' : 'Shortage';
      case 'announcement':
        return lang === 'te' ? 'ప్రకటన' : 'Announcement';
      case 'poll':
        return lang === 'te' ? 'పోల్' : 'Poll';
      case 'shared_tanker':
        return lang === 'te' ? 'షేర్డ్ ట్యాంకర్' : 'Shared Tanker';
      case 'conservation_tip':
        return lang === 'te' ? 'పొదుపు సూచన' : 'Conservation Tip';
      case 'awareness_activity':
        return lang === 'te' ? 'అవగాహన కార్యక్రమం' : 'Awareness Activity';
      case 'rwh_initiative':
        return lang === 'te' ? 'వర్షపు నీటి ప్రాజెక్ట్' : 'RWH Initiative';
      case 'awareness_event':
        return lang === 'te' ? 'అవగాహన ఈవెంట్' : 'Awareness Event';
      case 'educational_resource':
        return lang === 'te' ? 'విద్యా వనరు' : 'Resource';
      case 'community_challenge':
        return lang === 'te' ? 'కమ్యూనిటీ ఛాలెంజ్' : 'Challenge';
      default:
        return lang === 'te' ? 'అప్‌డేట్' : 'Update';
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[#bae6fd] bg-[#f0f9ff] px-4 py-3 text-sm text-[#0b2545] dark:border-[#1e3552] dark:bg-[#0f2138] dark:text-[#e2eefb]">
        <div className="flex items-start gap-2.5">
          <Users className="mt-0.5 h-4 w-4 shrink-0 text-[#0369a1] dark:text-[#38bdf8]" />
          <p>{t(lang, 'singleDeviceNotice')}</p>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-[#0b2545] dark:text-[#f0f6fc]">
            {lang === 'te' ? 'ఆక్వా కమ్యూనిటీలు' : 'Aqua Communities'}
          </h2>
          <p className="mt-1 text-sm text-[#5b7188] dark:text-[#93adc8]">
            {lang === 'te'
              ? 'కాలనీ, అపార్ట్‌మెంట్ మరియు వార్డ్ సమూహాలు · షేర్డ్ ట్యాంకర్లు, పోల్స్ మరియు కొరత నివేదికలు.'
              : 'Colony, apartment, and ward groups · shared tankers, polls, and shortage coordination.'}
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(['all', 'colony', 'apartment', 'ward'] as const).map((tp) => {
            const active = typeFilter === tp;
            return (
              <button
                key={tp}
                type="button"
                onClick={() => setTypeFilter(tp)}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                  active
                    ? 'bg-[#0b2545] text-white dark:bg-[#38bdf8] dark:text-[#071324]'
                    : 'border border-[#d8e3ee] bg-white text-[#334e68] hover:border-[#0369a1] dark:border-[#1e3552] dark:bg-[#0f2138] dark:text-[#cbd9e8]'
                }`}
              >
                {tp === 'all'
                  ? lang === 'te'
                    ? 'అన్నీ'
                    : 'All'
                  : tp.charAt(0).toUpperCase() + tp.slice(1)}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Community Selector + Tanker Calculator */}
        <aside className="space-y-5 lg:col-span-4">
          <div className="overflow-hidden rounded-xl border border-[#d8e3ee] bg-white dark:border-[#1e3552] dark:bg-[#0f2138]">
            <div className="border-b border-[#e5edf5] px-4 py-3 text-sm font-semibold text-[#0b2545] dark:border-[#1e3552] dark:text-[#f0f6fc]">
              {lang === 'te' ? 'సమూహాలు' : 'Groups'} ({filteredCommunities.length})
            </div>
            <div className="divide-y divide-[#eef3f8] dark:divide-[#1a2f4a]">
              {filteredCommunities.length === 0 ? (
                <p className="p-4 text-sm text-[#5b7188] dark:text-[#93adc8]">
                  {lang === 'te' ? 'ఈ వర్గంలో కమ్యూనిటీలు లేవు.' : 'No communities in this filter.'}
                </p>
              ) : (
                filteredCommunities.map((c) => {
                  const selected = activeCommunity?.id === c.id;
                  const joined = members.some((m) => m.communityId === c.id && m.userId === userProfile.id);
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setSelectedCommunityId(c.id)}
                      className={`w-full px-4 py-3.5 text-left transition ${
                        selected
                          ? 'bg-[#f0f9ff] dark:bg-[#152d4b]'
                          : 'hover:bg-[#f6f9fc] dark:hover:bg-[#132944]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="font-semibold text-[#0b2545] dark:text-[#f0f6fc]">
                          {lang === 'te' ? c.nameTe : c.nameEn}
                        </div>
                        {joined && (
                          <span className="shrink-0 text-xs font-medium text-[#0d9488] dark:text-[#2dd4bf]">
                            {lang === 'te' ? 'సభ్యుడు' : 'Joined'}
                          </span>
                        )}
                      </div>
                      <div className="mt-1 text-xs text-[#5b7188] dark:text-[#93adc8]">
                        {c.type} · {localityName(c.localityId)} ·{' '}
                        <span className="tabular-nums">{c.memberCount}</span>{' '}
                        {lang === 'te' ? 'సభ్యులు' : 'members'}
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Shared Tanker Household Contribution Calculator */}
          <div className="rounded-xl border border-[#d8e3ee] bg-white p-4 dark:border-[#1e3552] dark:bg-[#0f2138]">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#0b2545] dark:text-[#f0f6fc]">
              <Calculator className="h-4 w-4 text-[#0d9488] dark:text-[#2dd4bf]" />
              {t(lang, 'tankerPoolTitle')}
            </div>
            <p className="mt-1 text-xs text-[#5b7188] dark:text-[#93adc8]">
              {lang === 'te'
                ? 'ట్యాంకర్ ఖర్చును కుటుంబాల మధ్య సమానంగా విభజించండి.'
                : 'Split a shared water tanker transparently across households.'}
            </p>
            <div className="mt-4 space-y-3">
              <label className="block text-xs font-medium text-[#334e68] dark:text-[#cbd9e8]">
                {t(lang, 'tankerTotal')}
                <input
                  type="number"
                  min={200}
                  max={10000}
                  step={50}
                  value={calcCost}
                  onChange={(e) => setCalcCost(Math.max(100, Number(e.target.value) || 0))}
                  className="mt-1 w-full rounded-lg border border-[#d8e3ee] bg-[#f6f9fc] px-3 py-2 text-sm tabular-nums text-[#0b2545] dark:border-[#1e3552] dark:bg-[#071324] dark:text-[#f0f6fc]"
                />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="block text-xs font-medium text-[#334e68] dark:text-[#cbd9e8]">
                  {lang === 'te' ? 'లీటర్లు' : 'Tanker Liters'}
                  <select
                    value={calcLiters}
                    onChange={(e) => {
                      const liters = Number(e.target.value);
                      setCalcLiters(liters);
                      if (liters === 3000) setCalcCost(750);
                      if (liters === 5000) setCalcCost(1100);
                      if (liters === 10000) setCalcCost(1900);
                    }}
                    className="mt-1 w-full rounded-lg border border-[#d8e3ee] bg-[#f6f9fc] px-2.5 py-2 text-sm tabular-nums text-[#0b2545] dark:border-[#1e3552] dark:bg-[#071324] dark:text-[#f0f6fc]"
                  >
                    <option value={3000}>3,000 L</option>
                    <option value={5000}>5,000 L</option>
                    <option value={10000}>10,000 L</option>
                  </select>
                </label>
                <label className="block text-xs font-medium text-[#334e68] dark:text-[#cbd9e8]">
                  {t(lang, 'households')}
                  <input
                    type="number"
                    min={1}
                    max={200}
                    value={calcHouseholds}
                    onChange={(e) => setCalcHouseholds(Math.max(1, Number(e.target.value) || 1))}
                    className="mt-1 w-full rounded-lg border border-[#d8e3ee] bg-[#f6f9fc] px-3 py-2 text-sm tabular-nums text-[#0b2545] dark:border-[#1e3552] dark:bg-[#071324] dark:text-[#f0f6fc]"
                  />
                </label>
              </div>
              <div className="grid grid-cols-3 gap-2 border-t border-[#e5edf5] pt-3 dark:border-[#1e3552]">
                <div>
                  <div className="text-[11px] text-[#5b7188] dark:text-[#93adc8]">
                    {lang === 'te' ? 'కుటుంబానికి' : 'Per Home'}
                  </div>
                  <div className="text-lg font-bold tabular-nums text-[#0369a1] dark:text-[#38bdf8]">
                    {formatInr(perHouseholdCost)}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-[#5b7188] dark:text-[#93adc8]">
                    {lang === 'te' ? 'నీటి వాటా' : 'Share'}
                  </div>
                  <div className="text-lg font-bold tabular-nums text-[#0b2545] dark:text-[#f0f6fc]">
                    {perHouseholdLiters} L
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-[#5b7188] dark:text-[#93adc8]">
                    {lang === 'te' ? 'లీటరుకు' : 'Per Liter'}
                  </div>
                  <div className="text-lg font-bold tabular-nums text-[#0d9488] dark:text-[#2dd4bf]">
                    ₹{costPerLiter}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* Active Community Feed */}
        <section className="space-y-4 lg:col-span-8">
          {!activeCommunity ? (
            <div className="rounded-xl border border-[#d8e3ee] bg-white p-8 text-center text-sm text-[#5b7188] dark:border-[#1e3552] dark:bg-[#0f2138] dark:text-[#93adc8]">
              {lang === 'te' ? 'దయచేసి ఒక కమ్యూనిటీని ఎంచుకోండి.' : 'Select a community to view its feed.'}
            </div>
          ) : (
            <>
              <div className="rounded-xl border border-[#d8e3ee] bg-white p-5 dark:border-[#1e3552] dark:bg-[#0f2138]">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-xl font-bold text-[#0b2545] dark:text-[#f0f6fc]">
                        {lang === 'te' ? activeCommunity.nameTe : activeCommunity.nameEn}
                      </h3>
                      <ProvenanceTag source={activeCommunity.recordSource} lang={lang} />
                    </div>
                    <p className="mt-1 text-sm text-[#5b7188] dark:text-[#93adc8]">
                      {activeCommunity.description}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-x-2 text-xs text-[#5b7188] dark:text-[#93adc8]">
                      <span>{activeCommunity.type}</span>
                      <span>·</span>
                      <span>{localityName(activeCommunity.localityId)}</span>
                      <span>·</span>
                      <span className="tabular-nums">{activeCommunity.memberCount} members</span>
                      <span>·</span>
                      <span className="tabular-nums">
                        Goal: {activeCommunity.sharedTankerGoalLiters.toLocaleString('en-IN')} L
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {!isJoined && (
                      <input
                        type="text"
                        value={flatInput}
                        onChange={(e) => setFlatInput(e.target.value)}
                        placeholder={lang === 'te' ? 'ఫ్లాట్ / ఇంటి నం.' : 'Flat / House #'}
                        className="w-36 rounded-lg border border-[#d8e3ee] bg-[#f6f9fc] px-3 py-2 text-sm text-[#0b2545] dark:border-[#1e3552] dark:bg-[#071324] dark:text-[#f0f6fc]"
                      />
                    )}
                    <button
                      type="button"
                      onClick={() => onToggleJoin(activeCommunity, flatInput.trim() || 'Block A · 101')}
                      className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
                        isJoined
                          ? 'border border-[#d8e3ee] bg-[#f6f9fc] text-[#334e68] hover:border-[#b91c1c] hover:text-[#b91c1c] dark:border-[#1e3552] dark:bg-[#071324] dark:text-[#cbd9e8]'
                          : 'bg-[#0369a1] text-white hover:bg-[#025686] dark:bg-[#38bdf8] dark:text-[#071324]'
                      }`}
                    >
                      {isJoined
                        ? lang === 'te'
                          ? 'సభ్యత్వం వదిలివేయండి'
                          : 'Leave'
                        : lang === 'te'
                        ? 'చేరండి'
                        : 'Join Group'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowComposer((prev) => !prev)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#0d9488] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0f766e]"
                    >
                      <Plus className="h-4 w-4" />
                      {lang === 'te' ? 'కొత్త పోస్ట్' : 'New Post'}
                    </button>
                  </div>
                </div>

                {activeMembers.length > 0 && (
                  <div className="mt-4 border-t border-[#eef3f8] pt-3 text-xs text-[#5b7188] dark:border-[#1a2f4a] dark:text-[#93adc8]">
                    <ShieldCheck className="mr-1 inline h-3.5 w-3.5 text-[#0d9488] dark:text-[#2dd4bf]" />
                    {lang === 'te' ? 'సభ్యులు / మోడరేటర్లు: ' : 'Local directory: '}
                    {activeMembers.map((m, idx) => (
                      <span key={m.id}>
                        {idx > 0 ? ' · ' : ''}
                        {m.displayName} ({m.role === 'moderator' ? 'Mod' : m.flatOrHouse})
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {showComposer && (
                <form
                  onSubmit={handleSubmitPost}
                  className="space-y-3 rounded-xl border border-[#0369a1]/40 bg-white p-5 dark:border-[#38bdf8]/40 dark:bg-[#0f2138]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="font-semibold text-[#0b2545] dark:text-[#f0f6fc]">
                      {lang === 'te' ? 'కమ్యూనిటీ పోస్ట్ సృష్టించండి' : 'Create Local Community Post'}
                    </h4>
                    <div className="flex flex-wrap gap-1.5">
                      {(
                        [
                          'update',
                          'shortage',
                          'announcement',
                          'poll',
                          'shared_tanker',
                          'conservation_tip',
                          'awareness_activity',
                          'rwh_initiative',
                          'awareness_event',
                          'educational_resource',
                          'community_challenge',
                        ] as PostType[]
                      ).map((pt) => (
                        <button
                          key={pt}
                          type="button"
                          onClick={() => setPostType(pt)}
                          className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                            postType === pt
                              ? 'bg-[#0369a1] text-white dark:bg-[#38bdf8] dark:text-[#071324]'
                              : 'bg-[#f0f5fa] text-[#334e68] dark:bg-[#071324] dark:text-[#cbd9e8]'
                          }`}
                        >
                          {postTypeLabel(pt)}
                        </button>
                      ))}
                    </div>
                  </div>

                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder={lang === 'te' ? 'శీర్షిక' : 'Post title'}
                    className="w-full rounded-lg border border-[#d8e3ee] bg-[#f6f9fc] px-3 py-2 text-sm text-[#0b2545] dark:border-[#1e3552] dark:bg-[#071324] dark:text-[#f0f6fc]"
                  />
                  <textarea
                    required
                    rows={3}
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    placeholder={
                      lang === 'te'
                        ? 'వివరాలు రాయండి (ఈ పోస్ట్ ఈ పరికరంలోనే ఉంటుంది)'
                        : 'Share local water timing, shortage note, or tanker split details...'
                    }
                    className="w-full rounded-lg border border-[#d8e3ee] bg-[#f6f9fc] px-3 py-2 text-sm text-[#0b2545] dark:border-[#1e3552] dark:bg-[#071324] dark:text-[#f0f6fc]"
                  />

                  {postType === 'poll' && (
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <input
                        type="text"
                        value={pollOpt1}
                        onChange={(e) => setPollOpt1(e.target.value)}
                        placeholder="Option 1"
                        className="rounded-lg border border-[#d8e3ee] bg-[#f6f9fc] px-3 py-2 text-sm dark:border-[#1e3552] dark:bg-[#071324] dark:text-[#f0f6fc]"
                      />
                      <input
                        type="text"
                        value={pollOpt2}
                        onChange={(e) => setPollOpt2(e.target.value)}
                        placeholder="Option 2"
                        className="rounded-lg border border-[#d8e3ee] bg-[#f6f9fc] px-3 py-2 text-sm dark:border-[#1e3552] dark:bg-[#071324] dark:text-[#f0f6fc]"
                      />
                    </div>
                  )}

                  {postType === 'shared_tanker' && (
                    <div className="grid grid-cols-2 gap-3">
                      <label className="text-xs text-[#334e68] dark:text-[#cbd9e8]">
                        {lang === 'te' ? 'లక్ష్యం (లీటర్లు)' : 'Target Liters'}
                        <input
                          type="number"
                          value={targetLiters}
                          onChange={(e) => setTargetLiters(Number(e.target.value) || 5000)}
                          className="mt-1 w-full rounded-lg border border-[#d8e3ee] bg-[#f6f9fc] px-3 py-2 text-sm tabular-nums dark:border-[#1e3552] dark:bg-[#071324] dark:text-[#f0f6fc]"
                        />
                      </label>
                      <label className="text-xs text-[#334e68] dark:text-[#cbd9e8]">
                        {lang === 'te' ? 'కుటుంబాలు' : 'Households'}
                        <input
                          type="number"
                          value={householdCount}
                          onChange={(e) => setHouseholdCount(Math.max(1, Number(e.target.value) || 1))}
                          className="mt-1 w-full rounded-lg border border-[#d8e3ee] bg-[#f6f9fc] px-3 py-2 text-sm tabular-nums dark:border-[#1e3552] dark:bg-[#071324] dark:text-[#f0f6fc]"
                        />
                      </label>
                    </div>
                  )}

                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowComposer(false)}
                      className="rounded-lg border border-[#d8e3ee] px-4 py-2 text-sm text-[#334e68] dark:border-[#1e3552] dark:text-[#cbd9e8]"
                    >
                      {t(lang, 'cancel')}
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="rounded-lg bg-[#0369a1] px-4 py-2 text-sm font-semibold text-white hover:bg-[#025686] disabled:opacity-60 dark:bg-[#38bdf8] dark:text-[#071324]"
                    >
                      {lang === 'te' ? 'పోస్ట్ చేయండి' : 'Publish Locally'}
                    </button>
                  </div>
                </form>
              )}

              {/* Feed Posts */}
              <div className="space-y-4">
                {communityPosts.length === 0 ? (
                  <div className="rounded-xl border border-[#d8e3ee] bg-white p-8 text-center text-sm text-[#5b7188] dark:border-[#1e3552] dark:bg-[#0f2138] dark:text-[#93adc8]">
                    {lang === 'te' ? 'ఈ కమ్యూనిటీలో ఇంకా పోస్ట్‌లు లేవు.' : 'No posts yet in this community.'}
                  </div>
                ) : (
                  communityPosts.map((post) => {
                    const totalVotes = post.pollOptions.reduce((sum, o) => sum + o.votes, 0);
                    return (
                      <article
                        key={post.id}
                        className={`rounded-xl border bg-white p-5 dark:bg-[#0f2138] ${
                          post.moderationStatus === 'hidden'
                            ? 'border-[#f59e0b]/60 opacity-75'
                            : 'border-[#d8e3ee] dark:border-[#1e3552]'
                        }`}
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-[#5b7188] dark:text-[#93adc8]">
                            <span className="font-semibold text-[#0369a1] dark:text-[#38bdf8]">
                              {postTypeLabel(post.postType)}
                            </span>
                            <span>·</span>
                            <span>{post.authorName}</span>
                            <span>·</span>
                            <span>{new Date(post.createdAt).toLocaleDateString()}</span>
                            <span>·</span>
                            <ProvenanceTag source={post.recordSource} lang={lang} />
                            {post.flagged && (
                              <span className="font-semibold text-[#b91c1c] dark:text-[#f87171]">
                                · Flagged
                              </span>
                            )}
                            {post.moderationStatus !== 'visible' && (
                              <span className="font-semibold text-[#b45309] dark:text-[#fbbf24]">
                                · {post.moderationStatus}
                              </span>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => onFlagPost(post.id)}
                            className="inline-flex items-center gap-1 text-xs text-[#5b7188] hover:text-[#b91c1c] dark:text-[#93adc8]"
                            title="Flag for local moderator review"
                          >
                            <Flag className="h-3.5 w-3.5" />
                            {post.flagged ? 'Flagged' : 'Flag'}
                          </button>
                        </div>

                        <h4 className="mt-2 text-base font-bold text-[#0b2545] dark:text-[#f0f6fc]">
                          {post.title}
                        </h4>
                        <p className="mt-1.5 text-sm leading-relaxed text-[#334e68] dark:text-[#cbd9e8]">
                          {post.body}
                        </p>

                        {post.postType === 'shared_tanker' && post.targetLiters > 0 && (
                          <div className="mt-3 rounded-lg bg-[#f0f9ff] px-3.5 py-2.5 text-sm text-[#0b2545] dark:bg-[#071324] dark:text-[#e2eefb]">
                            <span className="font-semibold tabular-nums">
                              {post.targetLiters.toLocaleString('en-IN')} L
                            </span>{' '}
                            target ·{' '}
                            <span className="tabular-nums">{post.householdCount}</span> households · ~
                            <span className="font-semibold tabular-nums text-[#0d9488] dark:text-[#2dd4bf]">
                              {Math.round(post.targetLiters / Math.max(1, post.householdCount))} L/home
                            </span>
                          </div>
                        )}

                        {post.postType === 'poll' && post.pollOptions.length > 0 && (
                          <div className="mt-3 space-y-2">
                            <div className="flex items-center gap-1.5 text-xs font-medium text-[#5b7188] dark:text-[#93adc8]">
                              <BarChart3 className="h-3.5 w-3.5" />
                              <span className="tabular-nums">{totalVotes}</span> votes
                            </div>
                            {post.pollOptions.map((opt) => {
                              const pct = totalVotes > 0 ? Math.round((opt.votes / totalVotes) * 100) : 0;
                              const voted = post.userVotedOptionId === opt.id;
                              return (
                                <button
                                  key={opt.id}
                                  type="button"
                                  onClick={() => onVotePoll(post.id, opt.id)}
                                  className={`relative w-full overflow-hidden rounded-lg border px-3 py-2 text-left text-sm transition ${
                                    voted
                                      ? 'border-[#0369a1] dark:border-[#38bdf8]'
                                      : 'border-[#d8e3ee] hover:border-[#0369a1] dark:border-[#1e3552]'
                                  }`}
                                >
                                  <div
                                    className="pointer-events-none absolute inset-y-0 left-0 bg-[#bae6fd]/45 dark:bg-[#0369a1]/35"
                                    style={{ width: `${pct}%` }}
                                  />
                                  <div className="relative flex items-center justify-between gap-2">
                                    <span className="font-medium text-[#0b2545] dark:text-[#f0f6fc]">
                                      {opt.label}
                                      {voted ? ' ✓' : ''}
                                    </span>
                                    <span className="text-xs font-semibold tabular-nums text-[#334e68] dark:text-[#cbd9e8]">
                                      {opt.votes} ({pct}%)
                                    </span>
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        )}

                        {/* Reactions */}
                        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#eef3f8] pt-3 dark:border-[#1a2f4a]">
                          <button
                            type="button"
                            onClick={() => onReact(post.id, 'confirm')}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#d8e3ee] px-3 py-1.5 text-xs font-medium text-[#334e68] hover:border-[#0d9488] hover:text-[#0d9488] dark:border-[#1e3552] dark:text-[#cbd9e8]"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Confirm <span className="tabular-nums">{post.reactions.confirm}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onReact(post.id, 'helpful')}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#d8e3ee] px-3 py-1.5 text-xs font-medium text-[#334e68] hover:border-[#0369a1] hover:text-[#0369a1] dark:border-[#1e3552] dark:text-[#cbd9e8]"
                          >
                            <ThumbsUp className="h-3.5 w-3.5" />
                            Helpful <span className="tabular-nums">{post.reactions.helpful}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onReact(post.id, 'urgent')}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#d8e3ee] px-3 py-1.5 text-xs font-medium text-[#334e68] hover:border-[#b45309] hover:text-[#b45309] dark:border-[#1e3552] dark:text-[#cbd9e8]"
                          >
                            <AlertTriangle className="h-3.5 w-3.5" />
                            Urgent <span className="tabular-nums">{post.reactions.urgent}</span>
                          </button>

                          {isModeratorView && (
                            <div className="ml-auto flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => onModeratePost(post.id, 'resolved')}
                                className="rounded-md border border-[#0d9488]/40 px-2.5 py-1 text-xs font-medium text-[#0f766e] dark:text-[#2dd4bf]"
                              >
                                Resolve
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  onModeratePost(post.id, post.moderationStatus === 'hidden' ? 'visible' : 'hidden')
                                }
                                className="inline-flex items-center gap-1 rounded-md border border-[#d8e3ee] px-2.5 py-1 text-xs font-medium text-[#334e68] dark:border-[#1e3552] dark:text-[#cbd9e8]"
                              >
                                <EyeOff className="h-3 w-3" />
                                {post.moderationStatus === 'hidden' ? 'Show' : 'Hide'}
                              </button>
                            </div>
                          )}
                        </div>

                        {/* Comments */}
                        <div className="mt-3 space-y-2">
                          {post.comments.map((cm) => (
                            <div
                              key={cm.id}
                              className="rounded-lg bg-[#f6f9fc] px-3 py-2 text-xs text-[#334e68] dark:bg-[#071324] dark:text-[#cbd9e8]"
                            >
                              <span className="font-semibold text-[#0b2545] dark:text-[#f0f6fc]">
                                {cm.authorName}
                              </span>{' '}
                              · {cm.body}
                            </div>
                          ))}
                          <form
                            onSubmit={async (e) => {
                              e.preventDefault();
                              const draft = (commentDrafts[post.id] ?? '').trim();
                              if (!draft) return;
                              await onComment(post.id, draft);
                              setCommentDrafts((prev) => ({ ...prev, [post.id]: '' }));
                            }}
                            className="flex gap-2"
                          >
                            <input
                              type="text"
                              value={commentDrafts[post.id] ?? ''}
                              onChange={(e) =>
                                setCommentDrafts((prev) => ({ ...prev, [post.id]: e.target.value }))
                              }
                              placeholder={lang === 'te' ? 'వ్యాఖ్య జోడించండి...' : 'Add a local comment...'}
                              className="flex-1 rounded-lg border border-[#d8e3ee] bg-[#f6f9fc] px-3 py-1.5 text-xs text-[#0b2545] dark:border-[#1e3552] dark:bg-[#071324] dark:text-[#f0f6fc]"
                            />
                            <button
                              type="submit"
                              className="inline-flex items-center gap-1 rounded-lg border border-[#d8e3ee] px-3 py-1.5 text-xs font-medium text-[#0369a1] hover:bg-[#f0f9ff] dark:border-[#1e3552] dark:text-[#38bdf8] dark:hover:bg-[#152d4b]"
                            >
                              <MessageSquare className="h-3.5 w-3.5" />
                              {lang === 'te' ? 'పంపండి' : 'Post'}
                            </button>
                          </form>
                        </div>
                      </article>
                    );
                  })
                )}
              </div>
            </>
          )}
        </section>
      </div>

      {sump && tankerLedger && onChangeSump && onAddLedgerEntry && onToggleLedgerBilled && onBookTanker && (
        <SocietyWatchmanPanel
          lang={lang}
          sump={sump}
          ledger={tankerLedger}
          onChangeSump={onChangeSump}
          onAddLedgerEntry={onAddLedgerEntry}
          onToggleBilled={onToggleLedgerBilled}
          onBookTanker={onBookTanker}
        />
      )}
    </div>
  );
};
