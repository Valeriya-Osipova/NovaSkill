# NovaSkill Sales Intelligence

Одностраничный инструмент для оценки перехода от подрядчика к собственной команде продаж. На этапе 1 доступны расчёты и минимальный экран обычного августовского дня.

## Запуск

Нужны Node.js и npm. Проверено с Node.js 26.13.0 и npm 11.20.0. Из корня проекта выполните `npm ci`, затем `npm run dev`. Откройте локальный адрес из вывода Vite. В PowerShell при ограничении запуска скриптов используйте `npm.cmd`.

Пока Vite работает, оставьте терминал открытым и перейдите в браузере на [http://127.0.0.1:5173/](http://127.0.0.1:5173/). Если порт занят, используйте адрес из строки `Local`. Чтобы открыть страницу из терминала Vite, нажмите `o`, затем Enter. Для остановки нажмите Ctrl+C.

| Команда | Назначение |
|---|---|
| `npm run typecheck` | Строгая проверка TypeScript |
| `npm run lint` | ESLint |
| `npm run test` | Однократный запуск Vitest и React Testing Library |
| `npm run build` | Проверка типов и статическая сборка в dist с относительными путями для GitHub Pages |
| `npm run preview` | Локальный просмотр после сборки |
| `npm run test:e2e` | Playwright после реализации функционального интерфейса |

## Устройство

React, TypeScript, Vite, Tailwind CSS и Lucide React. Recharts установлен для будущих графиков. В package.json выбран Rollup для WebAssembly из-за блокировки нативной библиотеки политикой Windows.

Данные задания находятся в [JSON](src/data/novaskill.json), неизменяемый доступ в [src/data](src/data/index.ts), чистые функции в [src/domain](src/domain). Настройки в localStorage отложены до появления интерактивов.

См. [ТЗ](SPEC.md), [правила проекта](AGENTS.md), [методику и рекомендацию](docs/CALCULATIONS.md), [приёмку](docs/ACCEPTANCE.md).
