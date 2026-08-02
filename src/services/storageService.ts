import { AdMobConfig, Badge, LeaderboardEntry, NotificationItem, SocialPost, UserProfile, WorkoutSession } from '../types';
import { ALL_100_BADGES } from '../data/initialBadges';
import { INITIAL_USER, MOCK_LEADERBOARD, MOCK_SOCIAL_POSTS, MOCK_WORKOUT_HISTORY } from '../data/mockData';

const STORAGE_KEYS = {
  USER: 'speedstep_user_profile',
  WORKOUTS: 'speedstep_workouts_history',
  BADGES: 'speedstep_badges_gallery',
  LEADERBOARD: 'speedstep_leaderboard_rankings',
  SOCIAL_POSTS: 'speedstep_social_posts',
  NOTIFICATIONS: 'speedstep_notifications_center',
  ADMOB: 'speedstep_admob_config',
};

// Initial AdMob configuration
export const INITIAL_ADMOB: AdMobConfig = {
  bannerEnabled: true,
  interstitialFrequencySeconds: 180,
  rewardedPoints: 50,
  lgpdConsent: true,
  unitIds: {
    banner: 'ca-app-pub-3940256099942544/6300978111',
    interstitial: 'ca-app-pub-3940256099942544/1033173712',
    rewarded: 'ca-app-pub-3940256099942544/5224354917',
    appOpen: 'ca-app-pub-3940256099942544/3419835294',
    native: 'ca-app-pub-3940256099942544/2247696110',
  },
  metrics: {
    impressions: 1284,
    clicks: 42,
    estimatedRevenueUsd: 14.85,
  },
};

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif_1',
    title: 'Meta Diária Quase Lá!',
    body: 'Faltam apenas 1.580 passos para bater sua meta de 10.000 passos hoje. Bora caminhar!',
    type: 'goal',
    timestamp: Date.now() - 3600000 * 2,
    read: false,
  },
  {
    id: 'notif_2',
    title: 'Nova Medalha Desbloqueada! 🏅',
    body: 'Parabéns! Você conquistou a medalha "Centenário de Km".',
    type: 'badge',
    timestamp: Date.now() - 86400000,
    read: true,
  },
  {
    id: 'notif_3',
    title: 'Novo Desafio de Velocidade',
    body: 'Carlos Eduardo te desafiou a manter 10km/h por 20 minutos.',
    type: 'challenge',
    timestamp: Date.now() - 86400000 * 2,
    read: true,
  },
];

export const storageService = {
  // USER
  getUser(): UserProfile {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.USER);
      return data ? JSON.parse(data) : INITIAL_USER;
    } catch {
      return INITIAL_USER;
    }
  },
  saveUser(user: UserProfile): void {
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
  },

  // WORKOUTS
  getWorkouts(): WorkoutSession[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.WORKOUTS);
      return data ? JSON.parse(data) : MOCK_WORKOUT_HISTORY;
    } catch {
      return MOCK_WORKOUT_HISTORY;
    }
  },
  saveWorkout(workout: WorkoutSession): WorkoutSession[] {
    const workouts = this.getWorkouts();
    const updated = [workout, ...workouts];
    localStorage.setItem(STORAGE_KEYS.WORKOUTS, JSON.stringify(updated));

    // Also update user cumulative stats
    const user = this.getUser();
    user.totalSteps += workout.steps;
    user.totalDistanceKm = Number((user.totalDistanceKm + workout.distanceKm).toFixed(2));
    user.totalCalories += workout.calories;
    user.totalDurationSeconds += workout.durationSeconds;
    this.saveUser(user);

    return updated;
  },

  // BADGES
  getBadges(): Badge[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.BADGES);
      return data ? JSON.parse(data) : ALL_100_BADGES;
    } catch {
      return ALL_100_BADGES;
    }
  },
  saveBadges(badges: Badge[]): void {
    localStorage.setItem(STORAGE_KEYS.BADGES, JSON.stringify(badges));
  },

  // LEADERBOARD
  getLeaderboard(): LeaderboardEntry[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.LEADERBOARD);
      return data ? JSON.parse(data) : MOCK_LEADERBOARD;
    } catch {
      return MOCK_LEADERBOARD;
    }
  },

  // SOCIAL
  getSocialPosts(): SocialPost[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.SOCIAL_POSTS);
      return data ? JSON.parse(data) : MOCK_SOCIAL_POSTS;
    } catch {
      return MOCK_SOCIAL_POSTS;
    }
  },
  saveSocialPosts(posts: SocialPost[]): void {
    localStorage.setItem(STORAGE_KEYS.SOCIAL_POSTS, JSON.stringify(posts));
  },

  // NOTIFICATIONS
  getNotifications(): NotificationItem[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS);
      return data ? JSON.parse(data) : INITIAL_NOTIFICATIONS;
    } catch {
      return INITIAL_NOTIFICATIONS;
    }
  },
  saveNotifications(notifs: NotificationItem[]): void {
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notifs));
  },

  // ADMOB
  getAdConfig(): AdMobConfig {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.ADMOB);
      return data ? JSON.parse(data) : INITIAL_ADMOB;
    } catch {
      return INITIAL_ADMOB;
    }
  },
  saveAdConfig(cfg: AdMobConfig): void {
    localStorage.setItem(STORAGE_KEYS.ADMOB, JSON.stringify(cfg));
  },
};
