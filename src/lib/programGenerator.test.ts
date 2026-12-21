import { afterEach, describe, expect, it, vi } from 'vitest';
import type { BodyPart } from '../types';

// The real exercise list loads images with require(), which only works inside the app bundle.
// For the tests we only need a few exercises per body part.
vi.mock('../data/exercises', () => ({
  exercisesForBodyPart: (bodyPart: BodyPart) =>
    [1, 2, 3, 4].map((n) => ({ id: `${bodyPart}-${n}`, bodyPart })),
}));

const { generateWeeklyProgram, todayDayIndex } = await import('./programGenerator');

const trainingDays = (days: number) =>
  generateWeeklyProgram({ days_per_week: days }).filter((day) => day.exercises.length > 0);

describe('generateWeeklyProgram', () => {
  it('always returns all seven days of the week', () => {
    const program = generateWeeklyProgram({ days_per_week: 3 });
    expect(program).toHaveLength(7);
    expect(program.map((d) => d.dayIndex)).toEqual([0, 1, 2, 3, 4, 5, 6]);
  });

  it.each([1, 2, 3, 4, 5, 6])('creates %i training days', (days) => {
    expect(trainingDays(days)).toHaveLength(days);
  });

  it('spreads three training days over Monday, Wednesday and Friday', () => {
    expect(trainingDays(3).map((d) => d.dayName)).toEqual(['Pazartesi', 'Çarşamba', 'Cuma']);
  });

  it('keeps Sunday as a rest day', () => {
    for (const days of [1, 2, 3, 4, 5, 6]) {
      const sunday = generateWeeklyProgram({ days_per_week: days })[6];
      expect(sunday.exercises).toEqual([]);
    }
  });

  it('clamps values outside 1-6', () => {
    expect(trainingDays(0)).toHaveLength(1);
    expect(trainingDays(9)).toHaveLength(6);
  });

  it('only picks exercises for the body parts of that day', () => {
    for (const day of trainingDays(4)) {
      for (const exercise of day.exercises) {
        expect(day.bodyParts).toContain(exercise.bodyPart);
      }
    }
  });

  it('trains every major body part at least once with three days', () => {
    const trained = new Set(trainingDays(3).flatMap((d) => d.bodyParts));
    for (const part of ['Göğüs', 'Sırt', 'Bacak', 'Omuz'] as BodyPart[]) {
      expect(trained).toContain(part);
    }
  });
});

describe('todayDayIndex', () => {
  afterEach(() => vi.useRealTimers());

  it('maps Monday to 0', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-21T12:00:00'));
    expect(todayDayIndex()).toBe(0);
  });

  it('maps Sunday to 6', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-20T12:00:00'));
    expect(todayDayIndex()).toBe(6);
  });
});
