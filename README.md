# WebDuuDoung — เว็บไซต์ดูดวงไพ่ยิปซีออนไลน์

เว็บไซต์ดูดวงไพ่ยิปซีแบบ Interactive พัฒนาด้วย **Nuxt (Vue 3 Composition API `<script setup lang="ts">`) + TypeScript + Tailwind CSS v4** ในโครงสร้าง Nx Monorepo ใช้ Bun เป็น Package Manager

- ดึงคำทำนายจากไฟล์ข้อมูล Static JSON โดยตรง (**ไม่ใช้ AI**)
- รองรับการ Generate เป็น **Static Site (`nuxt generate`)** สำหรับนำไปโฮสต์ฟรี (GitHub Pages, Cloudflare Pages, Netlify, Vercel)

## โครงสร้างหลักของแอป (`apps/webduudoung-app`)

```text
apps/webduudoung-app/
├── app/
│   ├── data/
│   │   ├── spreads.ts             # รูปแบบการเปิดไพ่ 1 ใบ / 3 ใบ / 10 ใบ (Celtic Cross)
│   │   └── tarot-data.json        # ข้อมูลไพ่และคำทำนาย (มีตัวอย่าง 14 ใบ พร้อมเติมจนครบ 78 ใบ)
│   ├── types/
│   │   └── tarot.ts               # TypeScript interfaces
│   ├── composables/
│   │   └── useTarot.ts            # Fisher-Yates Shuffle, โอกาสกลับหัว 30%, Clipboard Summary
│   ├── components/
│   │   ├── TarotCard.vue          # การ์ด 3D Flip + หมุน 180° เมื่อกลับหัว + Fallback UI
│   │   ├── SpreadBoard.vue        # ผังไพ่ 1 ใบ / 3 ใบ / 10 ใบ Celtic Cross (Desktop + Mobile)
│   │   └── ReadingResult.vue      # คำทำนายตามหมวดหมู่ + คำแนะนำจากหมอดู + ปุ่มคัดลอกส่ง Line OA
│   └── pages/
│       └── index.vue              # หน้าหลักสำหรับตั้งค่า สับไพ่ เลือกไพ่ และอ่านคำทำนาย
├── public/
│   └── images/tarot/              # วางไฟล์ภาพไพ่ เช่น 00-the-fool.jpg (หากยังไม่มีจะแสดงการ์ดดีไซน์สวยอัตโนมัติ)
└── tests/                         # Unit tests ด้วย Vitest
```

## คำสั่งใช้งาน

```bash
# ติดตั้ง dependencies
bun install

# รันเซิร์ฟเวอร์พัฒนา (http://localhost:4200)
bun run dev

# ตรวจสอบโค้ดและรันทดสอบ
bun run lint
bun run typecheck
bun run test

# สร้าง Static Site (ผลลัพธ์อยู่ที่ apps/webduudoung-app/.output/public)
bun run generate

# Build ปกติและ Preview
bun run build
bun run preview
```
