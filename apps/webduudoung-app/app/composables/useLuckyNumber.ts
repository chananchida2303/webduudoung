import { computed, getCurrentInstance, onBeforeUnmount, ref } from 'vue';

export type LuckyModeId =
  'daily-set' | 'two-digit' | 'three-digit' | 'six-digit';

export interface LuckyModeOption {
  id: LuckyModeId;
  label: string;
  subtitle: string;
}

export interface LuckyNumberGroup {
  label: string;
  values: string[];
}

export interface LuckyNumberResult {
  id: string;
  mode: LuckyModeId;
  modeLabel: string;
  dateLabel: string;
  timeLabel: string;
  groups: LuckyNumberGroup[];
}

export interface UseLuckyNumberOptions {
  randomFn?: () => number;
  rollDurationMs?: number;
  rollIntervalMs?: number;
  nowFn?: () => Date;
}

export const LUCKY_MODES: LuckyModeOption[] = [
  {
    id: 'daily-set',
    label: 'ครบชุดประจำวัน',
    subtitle: 'เลขเด่น 1 ตัว + เลข 2 หลัก (2 ชุด) + เลข 3 หลัก',
  },
  {
    id: 'two-digit',
    label: 'เลข 2 หลัก',
    subtitle: 'สุ่มเลข 00 – 99 แบบกระชับ',
  },
  {
    id: 'three-digit',
    label: 'เลข 3 หลัก',
    subtitle: 'สุ่มเลข 000 – 999',
  },
  {
    id: 'six-digit',
    label: 'เลข 6 หลัก',
    subtitle: 'สุ่มเลขชุด 6 หลักเต็มรูปแบบ',
  },
];

export function generateDigits(
  length: number,
  randomFn: () => number = Math.random,
): string {
  let out = '';
  for (let i = 0; i < length; i += 1) {
    out += String(Math.floor(randomFn() * 10));
  }
  return out;
}

export function generateUniqueDigits(
  length: number,
  count: number,
  randomFn: () => number = Math.random,
): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  let guard = 0;
  while (result.length < count && guard < count * 20) {
    guard += 1;
    const candidate = generateDigits(length, randomFn);
    if (!seen.has(candidate)) {
      seen.add(candidate);
      result.push(candidate);
    }
  }
  while (result.length < count) {
    result.push(generateDigits(length, randomFn));
  }
  return result;
}

export function formatThaiDate(date: Date): string {
  try {
    return new Intl.DateTimeFormat('th-TH', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date);
  } catch {
    return date.toISOString().slice(0, 10);
  }
}

function formatTimeLabel(date: Date): string {
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  const ss = String(date.getSeconds()).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}

export function buildGroupsForMode(
  mode: LuckyModeId,
  randomFn: () => number = Math.random,
): LuckyNumberGroup[] {
  switch (mode) {
    case 'two-digit':
      return [
        { label: 'เลขนำโชค 2 หลัก', values: [generateDigits(2, randomFn)] },
      ];
    case 'three-digit':
      return [
        { label: 'เลขนำโชค 3 หลัก', values: [generateDigits(3, randomFn)] },
      ];
    case 'six-digit':
      return [
        { label: 'เลขนำโชค 6 หลัก', values: [generateDigits(6, randomFn)] },
      ];
    case 'daily-set':
    default:
      return [
        { label: 'เลขเด่นประจำวัน', values: [generateDigits(1, randomFn)] },
        {
          label: 'เลข 2 หลัก',
          values: generateUniqueDigits(2, 2, randomFn),
        },
        { label: 'เลข 3 หลัก', values: [generateDigits(3, randomFn)] },
      ];
  }
}

export function formatLuckySummary(result: LuckyNumberResult): string {
  const lines: string[] = [
    '✨ เลขสุ่มประจำวัน (WebDuuDoung)',
    `วันที่: ${result.dateLabel}`,
    `รูปแบบ: ${result.modeLabel}`,
    '',
  ];

  for (const group of result.groups) {
    lines.push(`${group.label}: ${group.values.join(' / ')}`);
  }

  return lines.join('\n');
}

async function writeToClipboard(text: string): Promise<boolean> {
  if (
    typeof navigator !== 'undefined' &&
    navigator.clipboard &&
    typeof navigator.clipboard.writeText === 'function'
  ) {
    await navigator.clipboard.writeText(text);
    return true;
  }

  if (typeof document !== 'undefined') {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const succeeded = document.execCommand('copy');
    document.body.removeChild(textarea);
    return succeeded;
  }

  return false;
}

export function useLuckyNumber(options: UseLuckyNumberOptions = {}) {
  const randomFn = options.randomFn ?? Math.random;
  const rollDurationMs = options.rollDurationMs ?? 660;
  const rollIntervalMs = options.rollIntervalMs ?? 55;
  const nowFn = options.nowFn ?? (() => new Date());

  const selectedMode = ref<LuckyModeId>('daily-set');
  const currentResult = ref<LuckyNumberResult | null>(null);
  const rollingGroups = ref<LuckyNumberGroup[]>([]);
  const history = ref<LuckyNumberResult[]>([]);
  const isRolling = ref(false);
  const copyStatus = ref<'idle' | 'copied' | 'error'>('idle');
  const copyMessage = ref('');

  let rollInterval: ReturnType<typeof setInterval> | undefined;
  let rollTimeout: ReturnType<typeof setTimeout> | undefined;
  let copyTimer: ReturnType<typeof setTimeout> | undefined;
  let rollCounter = 0;

  const currentModeOption = computed(
    () =>
      LUCKY_MODES.find((item) => item.id === selectedMode.value) ??
      LUCKY_MODES[0]!,
  );

  const displayedGroups = computed<LuckyNumberGroup[]>(() => {
    if (isRolling.value && rollingGroups.value.length > 0) {
      return rollingGroups.value;
    }
    if (currentResult.value) {
      return currentResult.value.groups;
    }
    return [];
  });

  const todayLabel = computed(() => formatThaiDate(nowFn()));

  const clearRollTimers = () => {
    if (rollInterval) {
      clearInterval(rollInterval);
      rollInterval = undefined;
    }
    if (rollTimeout) {
      clearTimeout(rollTimeout);
      rollTimeout = undefined;
    }
  };

  const resetCopyNotice = () => {
    if (copyTimer) {
      clearTimeout(copyTimer);
      copyTimer = undefined;
    }
    copyStatus.value = 'idle';
    copyMessage.value = '';
  };

  const commitRoll = (): LuckyNumberResult => {
    const now = nowFn();
    rollCounter += 1;
    const modeOpt = currentModeOption.value;
    const result: LuckyNumberResult = {
      id: `roll-${rollCounter}-${now.getTime()}`,
      mode: selectedMode.value,
      modeLabel: modeOpt.label,
      dateLabel: formatThaiDate(now),
      timeLabel: formatTimeLabel(now),
      groups: buildGroupsForMode(selectedMode.value, randomFn),
    };
    currentResult.value = result;
    history.value = [result, ...history.value].slice(0, 5);
    return result;
  };

  const rollNumbers = (rollOptions: { animate?: boolean } = {}) => {
    const shouldAnimate = rollOptions.animate ?? true;
    clearRollTimers();
    resetCopyNotice();

    if (!shouldAnimate || rollDurationMs <= 0) {
      isRolling.value = false;
      rollingGroups.value = [];
      return commitRoll();
    }

    isRolling.value = true;
    rollingGroups.value = buildGroupsForMode(selectedMode.value, randomFn);

    rollInterval = setInterval(() => {
      rollingGroups.value = buildGroupsForMode(selectedMode.value, randomFn);
    }, rollIntervalMs);

    rollTimeout = setTimeout(() => {
      clearRollTimers();
      isRolling.value = false;
      rollingGroups.value = [];
      commitRoll();
    }, rollDurationMs);

    return null;
  };

  const selectMode = (mode: LuckyModeId) => {
    selectedMode.value = mode;
    clearRollTimers();
    isRolling.value = false;
    rollingGroups.value = [];
    currentResult.value = null;
    resetCopyNotice();
  };

  const clearHistory = () => {
    history.value = [];
  };

  const copyLuckyResult = async (): Promise<boolean> => {
    if (!currentResult.value) {
      return false;
    }

    if (copyTimer) {
      clearTimeout(copyTimer);
      copyTimer = undefined;
    }

    try {
      const summary = formatLuckySummary(currentResult.value);
      const copied = await writeToClipboard(summary);

      if (copied) {
        copyStatus.value = 'copied';
        copyMessage.value = 'คัดลอกเลขประจำวันเรียบร้อยแล้ว!';
      } else {
        copyStatus.value = 'error';
        copyMessage.value = 'ไม่สามารถคัดลอกได้ กรุณาลองใหม่อีกครั้ง';
      }

      copyTimer = setTimeout(() => {
        copyStatus.value = 'idle';
        copyMessage.value = '';
        copyTimer = undefined;
      }, 3000);

      return copied;
    } catch {
      copyStatus.value = 'error';
      copyMessage.value = 'ไม่สามารถเข้าถึง Clipboard ได้';
      copyTimer = setTimeout(() => {
        copyStatus.value = 'idle';
        copyMessage.value = '';
        copyTimer = undefined;
      }, 3000);
      return false;
    }
  };

  if (getCurrentInstance()) {
    onBeforeUnmount(() => {
      clearRollTimers();
      if (copyTimer) {
        clearTimeout(copyTimer);
      }
    });
  }

  return {
    modes: LUCKY_MODES,
    selectedMode,
    currentModeOption,
    currentResult,
    displayedGroups,
    history,
    isRolling,
    todayLabel,
    copyStatus,
    copyMessage,
    selectMode,
    rollNumbers,
    clearHistory,
    copyLuckyResult,
  };
}
