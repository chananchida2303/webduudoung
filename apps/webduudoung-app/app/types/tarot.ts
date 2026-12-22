export type TarotArcana = 'Major' | 'Minor';

export type ReadingCategory = 'general' | 'love' | 'work' | 'money';

export type SpreadId = 'daily' | 'three-card' | 'celtic-cross';

export interface TarotMeaning {
  keywords: string[];
  general: string;
  love: string;
  work: string;
  money: string;
  advice: string;
}

export interface TarotCategoryTexts {
  general: string;
  love: string;
  work: string;
  money: string;
}

export type TarotCaution = TarotCategoryTexts;
export type TarotGuidance = TarotCategoryTexts;

export interface TarotCardData {
  id: string;
  number: number;
  name_en: string;
  name_th: string;
  arcana: TarotArcana;
  image: string;
  upright: TarotMeaning;
  caution: TarotCaution;
  guidance: TarotGuidance;
}

export interface SpreadPosition {
  index: number;
  title: string;
  shortTitle: string;
  description: string;
  isCrossed?: boolean;
}

export interface SpreadConfig {
  id: SpreadId;
  name: string;
  subtitle: string;
  cardCount: number;
  positions: SpreadPosition[];
}

export interface DeckSlot {
  card: TarotCardData;
  isPicked: boolean;
  slotIndex: number;
}

export interface DrawnTarotCard {
  card: TarotCardData;
  position: SpreadPosition;
  isFlipped: boolean;
}

export interface ReadingCategoryOption {
  id: ReadingCategory;
  label: string;
  description: string;
}
