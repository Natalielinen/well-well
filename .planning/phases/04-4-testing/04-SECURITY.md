---
phase: 04-4-testing
status: attention_required
asvs_level: 1
block_on: high
threats_open: 1
threats_closed: 2
threats_accepted: 0
verified: 2026-12-05
---

# Проверка безопасности фазы 4

Фаза добавила только dev-зависимости и тестовый код. Expo Notifications и AsyncStorage в тестах подменены моками; реальные пользовательские данные не используются.

| ID | Статус | Основание |
|---|---|---|
| T-04-02 | closed | Тестовые фикстуры синтетические и не содержат пользовательских данных. |
| T-04-03 | closed | Тесты запускаются Jest отдельно от production-кода; runtime API приложения фаза не меняет. |
| T-04-SC | open | После установки `npm audit` сообщил 55 уязвимостей в полном дереве (1 low, 37 moderate, 14 high, 3 critical); `npm audit --omit=dev` сообщил 39 (1 low, 21 moderate, 14 high, 3 critical). Причины и происхождение по каждой зависимости ещё не классифицированы; автоматическое `npm audit fix` не запускалось. Нужна отдельная проверка зависимостей перед релизом. |

Зависимость `test-renderer` закреплена на 1.0.0, совместимой с React 19.1.0; `npm ls jest test-renderer react-reconciler --all` проходит без ошибок peer dependencies. SECURITY-аудит не утверждает безопасность всего дерева npm и не закрывает уязвимости без проверки.
