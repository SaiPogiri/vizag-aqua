export type AwarenessLevel = 'beginner' | 'intermediate' | 'advanced';

export interface AwarenessSource {
  name: string;
  url: string;
  kind: 'government' | 'international' | 'standards';
}

export interface DailyTip {
  id: string;
  titleEn: string;
  titleTe: string;
  bodyEn: string;
  bodyTe: string;
  category: string;
  source?: AwarenessSource;
}

export interface HomeSavingGuide {
  id: string;
  category: string;
  titleEn: string;
  titleTe: string;
  problemEn: string;
  problemTe: string;
  whyItMattersEn: string;
  whyItMattersTe: string;
  whatToDoEn: string;
  whatToDoTe: string;
  stepsEn: string[];
  stepsTe: string[];
  expectedBenefitEn: string;
  expectedBenefitTe: string;
  safetyPrecautionsEn?: string;
  safetyPrecautionsTe?: string;
  sources: AwarenessSource[];
}

export interface RwhTopic {
  id: string;
  titleEn: string;
  titleTe: string;
  summaryEn: string;
  summaryTe: string;
  keyPointsEn: string[];
  keyPointsTe: string[];
  diagramKind?: 'rooftop' | 'recharge_pit' | 'storage_tank' | 'apartment';
  sources: AwarenessSource[];
}

export interface QuizQuestion {
  id: string;
  topicId: string;
  level: AwarenessLevel;
  questionEn: string;
  questionTe: string;
  optionsEn: string[];
  optionsTe: string[];
  correctIndex: number;
  explanationEn: string;
  explanationTe: string;
}

export interface LearningTopic {
  id: string;
  level: AwarenessLevel;
  titleEn: string;
  titleTe: string;
  summaryEn: string;
  summaryTe: string;
  contentEn: string[];
  contentTe: string[];
  scientificNoteEn: string;
  scientificNoteTe: string;
  sources: AwarenessSource[];
}

export interface MythFactItem {
  id: string;
  mythEn: string;
  mythTe: string;
  factEn: string;
  factTe: string;
  isTrueStatement: boolean;
  source: AwarenessSource;
}

export interface AquaChallenge {
  id: string;
  titleEn: string;
  titleTe: string;
  descriptionEn: string;
  descriptionTe: string;
  durationLabelEn: string;
  durationLabelTe: string;
  badgeTitleEn: string;
  badgeTitleTe: string;
  activitiesEn: string[];
  activitiesTe: string[];
  safetyNoteEn?: string;
  safetyNoteTe?: string;
}

export interface VizagKnowledgeArticle {
  id: string;
  titleEn: string;
  titleTe: string;
  classification: 'general_education' | 'official_resource_guide';
  summaryEn: string;
  summaryTe: string;
  bodyEn: string[];
  bodyTe: string[];
  officialActionEn?: string;
  officialActionTe?: string;
  sources: AwarenessSource[];
}

export interface AwarenessDataset {
  schemaVersion: number;
  dailyTips: DailyTip[];
  homeGuides: HomeSavingGuide[];
  rwhTopics: RwhTopic[];
  learningTopics: LearningTopic[];
  quizQuestions: QuizQuestion[];
  mythFacts: MythFactItem[];
  challenges: AquaChallenge[];
  vizagKnowledge: VizagKnowledgeArticle[];
}

export interface ChallengeUserState {
  challengeId: string;
  joined: boolean;
  completedActivities: number[];
  completedCount: number;
  badgeEarned: boolean;
  lastUpdatedAt: string;
}

export interface AwarenessProgressRecord {
  id: string; // singleton 'USER-AWARENESS-PROGRESS'
  completedGuideIds: string[];
  completedTopicIds: string[];
  quizBestScores: Record<string, { score: number; total: number; answeredAt: string }>;
  reviewedMythIds: string[];
  challengeStates: Record<string, ChallengeUserState>;
  savedTipIds: string[];
  updatedAt: string;
}

export type AwarenessSubTab =
  | 'overview'
  | 'home_guides'
  | 'rwh'
  | 'learning'
  | 'challenges'
  | 'vizag';
