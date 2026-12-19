# Requirements: wellWell

**Defined:** 2026-07-16
**Core Value:** Надёжное выполнение задач с своевременными уведомлениями

## v1 Requirements

### Notifications

- [ ] **NOTF-01**: Уведомление доставляется в течение 60 секунд после запланированного времени
- [ ] **NOTF-02**: При создании повторяющейся задачи reminder и notificationId корректно обновляются
- [ ] **NOTF-03**: При редактировании повторяющейся задачи старое уведомление отменяется и создаётся новое с актуальным временем
- [x] **NOTF-04**: Ошибки планирования уведомлений видны пользователю и не теряются молча

### Bugfixes

- [x] **BUGF-01**: Устранён баг с типовой небезопасностью `event: any` в `AddTodo.tsx`
- [x] **BUGF-02**: Исправлена обработка ошибок в `storage/todoStorage.ts` и `hooks/useNotifications.ts` (пользователь видит ошибки)
- [x] **BUGF-03**: Добавлена runtime-валидация для `Size` и `repeatFrequency`
- [x] **BUGF-04**: Убрано дублирование логики парсинга времени между `Todo.tsx` и `useNotifications.ts`
- [x] **BUGF-05**: При выполнении неповторяющейся задачи её запланированное уведомление отменяется
- [x] **BUGF-06**: Даты задач обрабатываются как локальные календарные строки через одну утилиту — нет сдвига на сутки в `WeekStrip`, фильтрах и на карточке
- [x] **BUGF-07**: Список задач обновляется сразу после выполнения, независимо от того, как закрыт Alert
- [x] **BUGF-08**: Выполнение задачи обновляет актуальную запись из хранилища по `id`, не затирая её устаревшим пропсом
- [x] **BUGF-09**: При ошибке планирования напоминания задача сохраняется без напоминания, и пользователь об этом знает
- [x] **BUGF-10**: Прошедшее время напоминания отклоняется валидацией в форме, а не переносится молча на +60 с

### Refactoring

- [x] **REF-01**: Вынесена бизнес-логика из `App.tsx` в отдельные хуки/утилиты
- [x] **REF-02**: Упрощена функция `onTaskComplete` в `Todo.tsx` с удалением дублирования `showAlertForExpiredTask`
- [x] **REF-03**: Добавлен cleanup и обработка ошибок в `useEffect` в `App.tsx`

### Testing

- [x] **TEST-01**: Добавлены unit-тесты для утилит дат и фильтрации
- [x] **TEST-02**: Добавлены unit-тесты для логики завершения задачи
- [x] **TEST-03**: Добавлены unit-тесты для `useNotifications` (моки Expo Notifications)
- [x] **TEST-04**: Добавлены интеграционные тесты для `todoStorage.ts`

## v2 Requirements

### Notifications

- **NOTF-05**: Группировка уведомлений на Android
- **NOTF-06**: Действия на уведомление (отметить выполненным без открытия приложения)

### UX

- **UX-01**: Темная тема
- **UX-02**: Статистика выполнения задач

## Out of Scope

| Feature | Reason |
|---------|--------|
| Серверная синхронизация | Локальное приложение, не в Core Value |
| Realtime-коллаборация | Не требуется для персонального трекера |
| OAuth / аккаунты | Нет серверной части |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| NOTF-01 | Phase 1 | Pending |
| NOTF-02 | Phase 1 | Pending |
| NOTF-03 | Phase 1 | Pending |
| NOTF-04 | Phase 1 | Complete (03.1 UAT test 4) |
| BUGF-01 | Phase 2 | Complete |
| BUGF-02 | Phase 2 | Complete |
| BUGF-03 | Phase 2 | Complete |
| BUGF-04 | Phase 2 | Complete |
| BUGF-05 | Phase 03.1 | Complete |
| BUGF-06 | Phase 03.1 | Complete |
| BUGF-07 | Phase 03.1 | Complete |
| BUGF-08 | Phase 03.1 | Complete |
| BUGF-09 | Phase 03.1 | Complete |
| BUGF-10 | Phase 03.1 | Complete |
| REF-01 | Phase 3 | Complete |
| REF-02 | Phase 3 | Complete |
| REF-03 | Phase 3 | Complete |
| TEST-01 | Phase 4 | Complete |
| TEST-02 | Phase 4 | Complete |
| TEST-03 | Phase 4 | Complete |
| TEST-04 | Phase 4 | Complete |

**Coverage:**

- v1 requirements: 20 total
- Mapped to phases: 20
- Unmapped: 0 ✓

---
*Requirements defined: 2026-07-16*
*Last updated: 2026-12-19: Phase 1 verification refreshed; NOTF-04 confirmed in Phase 03.1 UAT, NOTF-01…03 remain open.*
