import { describe, expect, it } from 'vitest';
import type { Exercise, ExerciseLogRow, UserProfile } from '../types';
import { baselineSuggestedWeight, suggestedWeightFromHistory } from './weightSuggestion';

const benchPress: Exercise = {
  id: 'bench-press',
  name: 'Barbell Bench Press',
  bodyPart: 'Göğüs',
  equipment: 'Barbell',
  imageUrl: 0,
  instructions: '',
  kind: 'weighted',
  targetSets: 4,
  targetRepsMin: 6,
  targetRepsMax: 10,
  oneRmRatio: { male: 0.5, female: 0.3 },
  roundingKg: 2.5,
};

const pushUp: Exercise = {
  ...benchPress,
  id: 'push-up',
  name: 'Push-up',
  kind: 'bodyweight',
  oneRmRatio: undefined,
};

const profile: UserProfile = {
  user_id: 'u1',
  height_cm: 180,
  weight_kg: 80,
  gender: 'male',
  experience_level: 'beginner',
  days_per_week: 3,
};

function log(weight_kg: number, reps_completed: number): ExerciseLogRow {
  return {
    id: 'l1',
    user_id: 'u1',
    exercise_id: benchPress.id,
    exercise_name: benchPress.name,
    body_part: 'Göğüs',
    log_date: '2026-12-01',
    weight_kg,
    reps_completed,
    created_at: '2026-12-01T10:00:00Z',
  };
}

describe('baselineSuggestedWeight', () => {
  it('returns null for exercises without weight', () => {
    expect(baselineSuggestedWeight(pushUp, profile)).toBeNull();
  });

  it('calculates a working weight from bodyweight (80 kg * 0.5 * 0.7 = 28 -> 27.5)', () => {
    expect(baselineSuggestedWeight(benchPress, profile)).toBe(27.5);
  });

  it('uses the female ratio for female users', () => {
    // 80 * 0.3 * 0.7 = 16.8 -> 17.5
    expect(baselineSuggestedWeight(benchPress, { ...profile, gender: 'female' })).toBe(17.5);
  });

  it('suggests more weight for more experienced users', () => {
    const beginner = baselineSuggestedWeight(benchPress, profile)!;
    const intermediate = baselineSuggestedWeight(benchPress, { ...profile, experience_level: 'intermediate' })!;
    const advanced = baselineSuggestedWeight(benchPress, { ...profile, experience_level: 'advanced' })!;

    expect(intermediate).toBeGreaterThan(beginner);
    expect(advanced).toBeGreaterThan(intermediate);
  });

  it('never suggests less than one rounding step', () => {
    expect(baselineSuggestedWeight(benchPress, { ...profile, weight_kg: 1 })).toBe(2.5);
  });
});

describe('suggestedWeightFromHistory', () => {
  it('falls back to the baseline when there is no history', () => {
    expect(suggestedWeightFromHistory(benchPress, undefined, profile)).toBe(27.5);
  });

  it('adds one step when the top of the rep range was reached', () => {
    expect(suggestedWeightFromHistory(benchPress, log(40, 10), profile)).toBe(42.5);
  });

  it('keeps the same weight when the rep target was missed', () => {
    expect(suggestedWeightFromHistory(benchPress, log(40, 7), profile)).toBe(40);
  });

  it('returns 0 for bodyweight exercises without history', () => {
    expect(suggestedWeightFromHistory(pushUp, undefined, profile)).toBe(0);
  });
});
