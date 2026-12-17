# NovaSkill Sales Intelligence

Интерактивная аналитическая веб-платформа помогает EdTech-компании оценить переход от аутсорсинга продаж к собственной команде. Дашборд показывает динамику обращений и воронки, рассчитывает смену для обычных и пиковых дней и предлагает план пилота.

Приложение доступно по ссылке 
https://valeriya-osipova.github.io/NovaSkill/

## Демо

GitHub Pages пока не опубликован. Доступны [первый экран](docs/screenshots/first-screen.png) и [обзор возможностей](PROJECT_REPORT.md).

## Технологии

React, TypeScript, Vite, Tailwind CSS, Recharts, Lucide React. Проверки выполняют ESLint, Vitest, React Testing Library, Playwright и axe-core.

## Локальный запуск

Из корня проекта с Node.js 24.x и npm выполните

```bash
npm ci
npm run dev
```

Откройте [127.0.0.1:5173](http://127.0.0.1:5173/). Если порт занят, используйте адрес из строки `Local`.

## Production-сборка

```bash
npm run build
npm run preview
```

## Тестирование

Для браузерных тестов нужна свежая сборка. Сначала остановите preview, чтобы освободить порты 4173 и 4174. Браузеры Playwright достаточно установить один раз.

```bash
npm run test
npx playwright install chromium firefox webkit
npm run test:e2e
npx playwright test --config playwright.smoke.config.ts
```

## Документация

[Отчёт о проекте](PROJECT_REPORT.md) · [ТЗ](SPEC.md) · [Расчёты](docs/CALCULATIONS.md) · [Тестирование](docs/TEST_REPORT.md) · [Дефекты](docs/BUG_REPORT.md) · [Приёмка](docs/ACCEPTANCE.md)
