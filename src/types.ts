export type UnitSystem = 'metric' | 'imperial';
export type Language = 'pt' | 'en';
export type AppTheme = 'dark' | 'light' | 'system';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar: string;
  bio: string;
  city: string;
  state: string;
  country: string;
  authProvider: 'google' | 'apple' | 'facebook' | 'email';
  isEmailVerified: boolean;
  totalSteps: number;
  totalDistanceKm: number;
  totalCalories: number;
  totalDurationSeconds: number;
  streakDays: number;
  medalsUnlockedCount: number;
  xpLevel: number;
  xpCurrent: number;
  xpNextLevel: number;
  activeSessionId?: string;
  settings: {
    theme: AppTheme;
    language: Language;
    unitSystem: UnitSystem;
    speedAlertThresholdKmh: number;
    dailyStepGoal: number;
    dailyCalorieGoal: number;
    dailyDistanceKmGoal: number;
    soundAlertsEnabled: boolean;
    vibrationEnabled: boolean;
    lgpdConsentAccepted: boolean;
    multiLoginProtection: boolean;
    fcmNotificationsEnabled: boolean;
  };
}

export interface RoutePoint {
  lat: number;
  lng: number;
  speedKmh: number;
  timestamp: number;
  altitudeM: number;
}

export interface StopPoint {
  id: string;
  lat: number;
  lng: number;
  label: string;
  timestamp: number;
}

export interface WorkoutSession {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  title: string;
  sportType: 'walk' | 'run' | 'cycle';
  startTime: number;
  endTime: number;
  durationSeconds: number;
  distanceKm: number;
  steps: number;
  calories: number;
  avgSpeedKmh: number;
  maxSpeedKmh: number;
  avgPaceMinKm: number;
  altitudeM: number;
  elevationGainM: number;
  routePoints: RoutePoint[];
  stopPoints: StopPoint[];
  gpxContent?: string;
  kmlContent?: string;
}

export type BadgeCategory = 'steps' | 'distance' | 'speed' | 'streak' | 'calories' | 'elevation' | 'night' | 'social' | 'ai';
export type BadgeRarity = 'common' | 'rare' | 'epic' | 'legendary';

export interface Badge {
  id: string;
  title: string;
  description: string;
  category: BadgeCategory;
  iconName: string;
  requiredValue: number;
  currentValue: number;
  rarity: BadgeRarity;
  unlocked: boolean;
  unlockedAt?: number;
}

export type LeaderboardCategory = 'steps' | 'distance' | 'speed' | 'streak' | 'calories';
export type LeaderboardScope = 'city' | 'state' | 'country' | 'world' | 'friends';

export interface LeaderboardEntry {
  id: string;
  rank: number;
  userId: string;
  userName: string;
  userAvatar: string;
  city: string;
  state: string;
  country: string;
  value: number;
  unit: string;
  isFriend: boolean;
  isCurrentUser?: boolean;
}

export interface SocialComment {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  text: string;
  timestamp: number;
}

export interface SocialPost {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  timestamp: number;
  text: string;
  workout?: WorkoutSession;
  likesCount: number;
  likedByMe: boolean;
  comments: SocialComment[];
  isFriend: boolean;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: number;
  suggestionChips?: string[];
  recommendedGoal?: {
    type: 'steps' | 'distance' | 'speed';
    target: number;
    title: string;
  };
}

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  type: 'goal' | 'record' | 'badge' | 'challenge' | 'reminder';
  timestamp: number;
  read: boolean;
}

export interface AdMobConfig {
  bannerEnabled: boolean;
  interstitialFrequencySeconds: number;
  rewardedPoints: number;
  lgpdConsent: boolean;
  unitIds: {
    banner: string;
    interstitial: string;
    rewarded: string;
    appOpen: string;
    native: string;
  };
  metrics: {
    impressions: number;
    clicks: number;
    estimatedRevenueUsd: number;
  };
}
