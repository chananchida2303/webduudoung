export type TarotArcana = 'Major' | 'Minor';

export type ReadingCategory = 'general' | 'love' | 'work';

export type SpreadId = 'daily' | 'three-card' | 'celtic-cross';

export interface TarotMeaning {
  keywords: string[];
  general: string;
  love: string;
  work: string;
  advice: string;
}

export interface TarotCardData {
  id: string;
  number: number;
  name_en: string;
  name_th: string;
  arcana: TarotArcana;
  image: string;
  upright: TarotMeaning;
  reversed: TarotMeaning;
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
  isReversed: boolean;
  isFlipped: boolean;
}

export interface ReadingCategoryOption {
  id: ReadingCategory;
  label: string;
  description: string;
}
