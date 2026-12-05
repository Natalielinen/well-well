---
phase: 04-4-testing
plan: 02
status: complete
requirements-completed: [TEST-01, TEST-02]
key-files:
  created: [utils/todoFilters.test.ts, utils/recurrence.test.ts]
---

# План 04-02: даты, фильтры и повторение

Тесты закрепляют локальный round-trip `parseDateKey`/`toDateKey`, границу суток для фильтров, сортировку без мутации, состав и порядок списка в двух режимах. Повторение проверено на сдвиг ровно на одну частоту; `nextReminderIso` сохраняет локальный календарный день и время.

Оба файла прошли в `TZ=Europe/Moscow` и `TZ=America/New_York`: 8/8 тестов в каждой зоне. В полном наборе `npm test` они также проходят. Коммит: `28ff95e`.
