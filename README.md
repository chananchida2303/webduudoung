# WebDuuDoung

โปรเจค Nuxt 4 ในโครงสร้าง Nx Monorepo ใช้ Bun เป็น Package Manager พร้อม Tailwind CSS v4, ฟอนต์ Noto Sans Thai, ESLint, Prettier และ Vitest

## โครงสร้างโปรเจค

```text
webduudoung/
├── apps/
│   └── webduudoung-app/      # Nuxt 4 application
│       ├── app/              # หน้าเว็บ, คอมโพเนนต์, composables, assets, middleware, plugins, types, utils
│       ├── public/           # ไฟล์ static
│       ├── server/           # Nitro API routes และ server utils
│       └── tests/            # Unit tests ด้วย Vitest
├── tools/scripts/            # สคริปต์ช่วยรัน Nx daemon และเช็คพอร์ต
├── nx.json
├── package.json
└── tsconfig.base.json
```

## การติดตั้งและใช้งาน

```bash
# ติดตั้ง dependencies
bun install

# รันเซิร์ฟเวอร์พัฒนา (http://localhost:4200)
bun run dev

# ตรวจสอบโค้ดและทดสอบ
bun run lint
bun run typecheck
bun run test

# Build สำหรับ production
bun run build
bun run preview
```
