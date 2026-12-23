import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  buildGroupsForMode,
  formatLuckySummary,
  generateDigits,
  useLuckyNumber,
} from '~/composables/useLuckyNumber';

describe('useLuckyNumber', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('generates zero-padded digit strings of exact length', () => {
    expect(generateDigits(2, () => 0)).toBe('00');
    expect(generateDigits(3, () => 0.99)).toBe('999');
    expect(generateDigits(6, () => 0.5)).toBe('555555');
  });

  it('builds correct groups for each mode', () => {
    expect(buildGroupsForMode('two-digit', () => 0.2)[0]!.values).toEqual([
      '22',
    ]);
    expect(buildGroupsForMode('three-digit', () => 0.3)[0]!.values).toEqual([
      '333',
    ]);
    expect(buildGroupsForMode('six-digit', () => 0.7)[0]!.values).toEqual([
      '777777',
    ]);

    const dailyGroups = buildGroupsForMode('daily-set');
    expect(dailyGroups).toHaveLength(3);
    expect(dailyGroups[0]!.values[0]).toMatch(/^\d$/);
    expect(dailyGroups[1]!.values).toHaveLength(2);
    expect(dailyGroups[2]!.values[0]).toMatch(/^\d{3}$/);
  });

  it('tracks latest 5 rolls in history and copies summary to clipboard', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });

    const lucky = useLuckyNumber({
      rollDurationMs: 0,
      randomFn: () => 0.4,
      nowFn: () => new Date('2026-12-23T10:00:00Z'),
    });

    for (let i = 0; i < 6; i += 1) {
      lucky.rollNumbers({ animate: false });
    }

    expect(lucky.history.value).toHaveLength(5);
    expect(lucky.currentResult.value).not.toBeNull();

    const summary = formatLuckySummary(lucky.currentResult.value!);
    expect(summary).toContain('เลขสุ่มประจำวัน');
    expect(summary).toContain('ครบชุดประจำวัน');

    const ok = await lucky.copyLuckyResult();
    expect(ok).toBe(true);
    expect(writeText).toHaveBeenCalledWith(summary);
    expect(lucky.copyStatus.value).toBe('copied');
  });
});
