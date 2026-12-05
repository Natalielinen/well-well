---
phase: 04-4-testing
plan: 03
status: complete
requirements-completed: [TEST-03, TEST-04]
key-files:
  created: [hooks/useNotifications.test.ts, storage/todoStorage.test.ts]
---

# План 04-03: уведомления и хранилище

Тесты уведомлений проверяют точную передачу будущей даты, пропуск прошедшей/текущей даты без переноса на +60 секунд, повторную проверку времени после ожидания разрешений, отказ в разрешении, ошибки планирования, отмену и перепланирование без второго сдвига `repeatFrequency`.

Хранилище проверено с официальным in-memory моком AsyncStorage: пустое состояние, round-trip, ошибки чтения/записи, CRUD, чтение актуальной задачи через `getTodo` и частичное обновление через `patchTodo` с охранным условием `canPatch`.

Оба набора проходят; полный `npm test` — 33/33 теста, `npx tsc --noEmit` — exit 0. Коммит: `28ff95e`.
