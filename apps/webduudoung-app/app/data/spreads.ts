import type {
  ReadingCategoryOption,
  SpreadConfig,
  SpreadId,
} from '~/types/tarot';

export const READING_CATEGORIES: ReadingCategoryOption[] = [
  {
    id: 'general',
    label: 'ภาพรวม',
    description: 'พลังงานชีวิต สถานการณ์หลัก และทิศทางโดยรวม',
  },
  {
    id: 'love',
    label: 'ความรัก',
    description: 'ความสัมพันธ์ ความรู้สึก และแนวโน้มหัวใจ',
  },
  {
    id: 'work',
    label: 'การงาน',
    description: 'หน้าที่การงาน โอกาส ความก้าวหน้า และเป้าหมาย',
  },
  {
    id: 'money',
    label: 'การเงิน',
    description: 'รายได้ รายจ่าย โชคลาภ และการวางแผนการเงิน',
  },
];

export const TAROT_SPREADS: SpreadConfig[] = [
  {
    id: 'daily',
    name: '1 ใบ (Daily Draw)',
    subtitle: 'เช็กพลังงานหลักและคำแนะนำประจำวันแบบกระชับ',
    cardCount: 1,
    positions: [
      {
        index: 1,
        title: 'พลังงานและคำแนะนำประจำวัน',
        shortTitle: 'พลังงานประจำวัน',
        description:
          'ภาพรวมของพลังงานหลักที่โอบล้อมคุณในวันนี้ พร้อมแนวทางรับมืออย่างมีสติ',
      },
    ],
  },
  {
    id: 'three-card',
    name: '3 ใบ (3-Card Spread)',
    subtitle: 'มองภาพรวมสถานการณ์ อุปสรรค และแนวโน้มคำแนะนำอย่างสมดุล',
    cardCount: 3,
    positions: [
      {
        index: 1,
        title: 'สถานการณ์ปัจจุบัน',
        shortTitle: 'ปัจจุบัน',
        description: 'สภาวะและเหตุการณ์หลักที่คุณกำลังเผชิญอยู่ในขณะนี้',
      },
      {
        index: 2,
        title: 'อุปสรรค/สิ่งที่ต้องระวัง',
        shortTitle: 'อุปสรรค',
        description:
          'ความท้าทาย จุดบอด หรือเงื่อนไขที่ควรให้ความใส่ใจเป็นพิเศษ',
      },
      {
        index: 3,
        title: 'แนวโน้ม/คำแนะนำ',
        shortTitle: 'แนวโน้ม',
        description: 'ทิศทางที่จะเกิดขึ้นต่อไปและคำแนะนำในการตัดสินใจ',
      },
    ],
  },
  {
    id: 'celtic-cross',
    name: '10 ใบ (Celtic Cross)',
    subtitle: 'ผังกางเขนเซลติกมาตรฐาน วิเคราะห์เจาะลึกครบทุกมิติของสถานการณ์',
    cardCount: 10,
    positions: [
      {
        index: 1,
        title: 'สถานการณ์ปัจจุบัน',
        shortTitle: 'สถานการณ์ปัจจุบัน',
        description: 'หัวใจหลักของเรื่องราวและพลังงานที่กำลังเกิดขึ้นตอนนี้',
      },
      {
        index: 2,
        title: 'อุปสรรคหรือสิ่งที่พาดผ่าน',
        shortTitle: 'อุปสรรค/สิ่งที่พาดผ่าน',
        description:
          'แรงต้าน ปัจจัยเร่ง หรืออิทธิพลที่เข้ามาตัดผ่านสถานการณ์หลักโดยตรง',
      },
      {
        index: 3,
        title: 'เป้าหมายหรือสิ่งที่คาดหวัง',
        shortTitle: 'เป้าหมาย',
        description:
          'ความตั้งใจ สิ่งที่คุณมองเห็นอยู่ข้างหน้า หรืออุดมคติที่อยากไปให้ถึง',
      },
      {
        index: 4,
        title: 'รากฐานและจิตใต้สำนึก',
        shortTitle: 'รากฐาน',
        description:
          'ต้นเหตุเบื้องลึก ความเชื่อ หรือความรู้สึกภายในที่ขับเคลื่อนสถานการณ์',
      },
      {
        index: 5,
        title: 'อดีตที่ผ่านมา',
        shortTitle: 'อดีต',
        description:
          'เหตุการณ์และอิทธิพลในอดีตอันใกล้ที่เพิ่งส่งผลมาถึงปัจจุบัน',
      },
      {
        index: 6,
        title: 'อนาคตอันใกล้',
        shortTitle: 'อนาคตอันใกล้',
        description:
          'ก้าวต่อไปและเหตุการณ์ที่กำลังจะคลี่คลายเข้ามาในระยะเวลาอันใกล้',
      },
      {
        index: 7,
        title: 'ตัวตนและมุมมองของคุณ',
        shortTitle: 'ตัวตนของคุณ',
        description:
          'ท่าที ความรู้สึกนึกคิด และจุดยืนที่คุณมีต่อเรื่องนี้ในปัจจุบัน',
      },
      {
        index: 8,
        title: 'สภาพแวดล้อมและคนรอบข้าง',
        shortTitle: 'สภาพแวดล้อม',
        description:
          'ผู้คน บรรยากาศ และปัจจัยภายนอกที่มีอิทธิพลต่อการตัดสินใจของคุณ',
      },
      {
        index: 9,
        title: 'ความหวังและความกลัว',
        shortTitle: 'ความหวัง/ความกลัว',
        description:
          'สิ่งที่ใจคุณปรารถนาอย่างลึกซึ้งควบคู่กับความกังวลที่ซ่อนอยู่',
      },
      {
        index: 10,
        title: 'บทสรุปและผลลัพธ์',
        shortTitle: 'บทสรุป',
        description:
          'ผลลัพธ์ปลายทางและบทเรียนสำคัญหากดำเนินไปตามพลังงานปัจจุบัน',
      },
    ],
  },
];

export const SPREAD_MAP: Record<SpreadId, SpreadConfig> = TAROT_SPREADS.reduce(
  (acc, spread) => {
    acc[spread.id] = spread;
    return acc;
  },
  {} as Record<SpreadId, SpreadConfig>,
);
