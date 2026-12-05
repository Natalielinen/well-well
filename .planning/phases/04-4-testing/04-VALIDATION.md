---
phase: 4
slug: 4-testing
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-07-26
---

# Phase 4 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.
> Источник: `04-RESEARCH.md` § Validation Architecture. Значения `Task ID` в карте
> ниже проставляются на этапе `validate-phase` после создания планов.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | jest 29.x (`jest@^29.7.0`) + preset `jest-expo@^54.0.17` + RNTL `@testing-library/react-native@^14` |
| **Config file** | `package.json` → ключ `"jest": { "preset": "jest-expo" }` (создаётся в Wave 1, план 04-01) |
| **Quick run command** | `npx jest <path>.test.ts -x` |
| **Full suite command** | `npm test` (маппится на `jest`, единичный non-watch прогон) |
| **Estimated runtime** | ~10–20 секунд (набор из ~5 unit/integration файлов) |

---

## Sampling Rate

- **After every task commit:** Run `npx jest <соответствующий файл>.test.ts -x`
- **After every plan wave:** Run `npm test` (полный набор)
- **Before `/gsd-verify-work`:** Full suite зелёный (exit code 0, все `describe`/`test` passed)
- **Max feedback latency:** ~20 секунд

---

## Per-Task Verification Map

> Task ID проставляется на этапе `validate-phase` (планы создаются после этого файла).
> Карта ниже — requirement-level; каждый Req покрывается отдельным тест-файлом.

| Task ID | Requirement | Behavior | Test Type | Automated Command | File Exists | Status |
|---------|-------------|----------|-----------|-------------------|-------------|--------|
| 04-02 Task 1 | TEST-01 | `isExpired`/`isToday`/`isFuture` (локальная граница дня), `sortByDate`, `filterDisplayedTodos`, `parseDateKey`/`toDateKey` в двух TZ | unit | `npx jest utils/todoFilters.test.ts -x` | ❌ W2 | ⬜ pending |
| 04-01 Task 2 | TEST-01 | `parseTime` (валид/невалид → `null`), `formatTime` (паддинг нулями) | unit | `npx jest utils/time.test.ts -x` | ❌ W1 | ⬜ pending |
| 04-02 Task 2 | TEST-02 | `nextRecurrenceDate` — один локальный сдвиг; `nextReminderIso` — локальные день и время в двух TZ | unit | `npx jest utils/recurrence.test.ts -x` | ❌ W2 | ⬜ pending |
| 04-03 Task 1 | TEST-03 | Прошедшее/equal время не планируется и не переносится; повторная проверка после await; ошибки разрешений; reschedule без двойного сдвига | unit + `jest.mock("expo-notifications")` | `npx jest hooks/useNotifications.test.ts -x` | ❌ W2 | ⬜ pending |
| 04-03 Task 2 | TEST-04 | CRUD, round-trip, ошибки чтения/записи, `getTodo`/`patchTodo` на актуальной записи с canPatch | integration + official AsyncStorage in-memory mock | `npx jest storage/todoStorage.test.ts -x` | ❌ W2 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 1 Prerequisites

- [ ] `package.json` — добавить devDependencies (`jest-expo`, `jest`, `@types/jest`, `@testing-library/react-native`), ключ `"jest": { "preset": "jest-expo" }`, скрипты `test`/`test:watch`
- [ ] `tsconfig.json` — добавить `"types": ["jest"]`
- [ ] `utils/time.test.ts` — первый рабочий тест TEST-01 из 04-01; остальные тест-файлы создаются в Wave 2, заглушки не требуются.

Проверки из Wave 2 создают рабочие тесты после запуска тулчейна в 04-01. Для двух тестов дат выполнить отдельные прогоны с TZ=Europe/Moscow и TZ=America/New_York; финальный `npm test` выполнить на полном наборе. Тестов `getEffectiveReminderDate`/`adjustedDate` и переноса на +60 секунд быть не должно (решение 03.1 D-04).

*Фикстуры (`makeTodo`) — co-located в каждом файле; общий `jest.setup.js` не требуется (см. RESEARCH Open Question 2).*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| — | — | — | — |

*All phase behaviors have automated verification (фаза целиком про автотесты).*

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 1 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 1 поднимает Jest и первый тест; Wave 2 создаёт остальные тест-файлы после разблокировки зависимости
- [ ] No watch-mode flags (`test:watch` — только ручной, не в CI-пути)
- [ ] Feedback latency < 20s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
