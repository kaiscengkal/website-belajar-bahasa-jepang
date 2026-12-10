import { LevelCode } from '../types/app';

export interface LocalUserSettings {
  displayName: string;
  currentLevelCode: LevelCode;
  dailyGoalMinutes: number;
  showFurigana: boolean;
  speechRate: number;
}

const SETTINGS_KEY = 'nihongo_master_settings_v1';

export const DEFAULT_SETTINGS: LocalUserSettings = {
  displayName: 'Pembelajar',
  currentLevelCode: 'L0',
  dailyGoalMinutes: 20,
  showFurigana: true,
  speechRate: 0.95,
};

const VALID_LEVELS: ReadonlySet<string> = new Set(['L0', 'N5', 'N4', 'N3', 'N2', 'N1']);

export function sanitizeSettings(raw: unknown): LocalUserSettings {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_SETTINGS };
  const obj = raw as Record<string, unknown>;

  const displayName =
    typeof obj.displayName === 'string' && obj.displayName.trim().length > 0
      ? obj.displayName.trim().slice(0, 60)
      : DEFAULT_SETTINGS.displayName;

  const currentLevelCode =
    typeof obj.currentLevelCode === 'string' && VALID_LEVELS.has(obj.currentLevelCode)
      ? (obj.currentLevelCode as LevelCode)
      : DEFAULT_SETTINGS.currentLevelCode;

  const dailyGoalMinutes =
    typeof obj.dailyGoalMinutes === 'number' &&
    Number.isFinite(obj.dailyGoalMinutes) &&
    obj.dailyGoalMinutes >= 5 &&
    obj.dailyGoalMinutes <= 180
      ? Math.round(obj.dailyGoalMinutes)
      : DEFAULT_SETTINGS.dailyGoalMinutes;

  const showFurigana =
    typeof obj.showFurigana === 'boolean' ? obj.showFurigana : DEFAULT_SETTINGS.showFurigana;

  const speechRate =
    typeof obj.speechRate === 'number' &&
    Number.isFinite(obj.speechRate) &&
    obj.speechRate >= 0.5 &&
    obj.speechRate <= 1.5
      ? Number(obj.speechRate.toFixed(2))
      : DEFAULT_SETTINGS.speechRate;

  return {
    displayName,
    currentLevelCode,
    dailyGoalMinutes,
    showFurigana,
    speechRate,
  };
}

export function loadLocalSettings(): LocalUserSettings {
  if (typeof window === 'undefined') return { ...DEFAULT_SETTINGS };
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    return sanitizeSettings(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveLocalSettings(settings: LocalUserSettings): LocalUserSettings {
  const clean = sanitizeSettings(settings);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(clean));
    } catch (err) {
      console.error('Gagal menyimpan pengaturan ke Local Storage:', err);
    }
  }
  return clean;
}
