# Current finding disposition — 2026-10-04

**SMTP TLS, 28 ноября 2026.** Замечание №12 исправлено локально обязательным
implicit TLS/STARTTLS до AUTH. Реальный test до исправления: 1 AUTH на сервере
без TLS; после: ETLS и ноль AUTH. Plaintext exception доступно только прямому
test harness на literal loopback IP, обычная factory его не включает.
Итоговый quality:backend и API build PASS, 1 745 unit tests PASS. Полный
integration: 35 файлов, 186 PASS / один CI-only skip; восемь настоящих SMTP
scenarios PASS. ESLint и 412 anchors PASS. Все 12 текущих замечаний исправлены
локально: десять опубликованы, два SMTP исправления ждут PR dev и своего CI.
Production
SMTP/TLS/provider и независимая security приёмка остаются внешними gates.

**Выпуск и SMTP follow-up, 28 ноября 2026.** PR №62 объединён после полного
CI/review; деревья main 37cac4f и dev 295f446 равны. Прежняя ancestry-ветка
не нужна, не объединять её. Новое замечание №11 закрыто локально заданием
SMTP connection/greeting/DNS limits 10s и idle 30s: до исправления два
настоящих SMTP timeout scenarios FAIL / пять delivery scenarios PASS,
после — все семь PASS. Полный quality:backend, 1 738 unit tests и сборка API
прошли; полный integration: 35 файлов, 185 PASS / один CI-only skip.
I/O limits не являются общим
deadline conversation. Реальный sender domain, TLS/provider и SPF/DKIM/DMARC
остаются внешними условиями, пилот с реальными данными остаётся NO-GO.
Ниже сохранены исторические статусы соответствующих шагов.

**Текущий статус, 28 ноября 2026.** Все десять замечаний исправлены в dev:
PR №60 полностью прошёл CI на e916c15 и объединён как e7de335. Владелец
отложил main до завершения локальной работы. Дополнительные шесть
PostgreSQL-регрессий очереди проверяют реальный отказ completion update,
сохранность токена, stale recovery и dead_letter; с существующими тестами
прошли 15 integration и отдельно 51 unit-тест очереди. Две новые регрессии
отклоняют прежнюю границу catch. Полный quality:backend с 1 738 unit-тестами
и сборкой API, итоговый повтор 15 integration tests, ESLint и 408 привязок
карты прошли. Реальный SMTP/KMS и пилотная приёмка открыты.
PR №42 учтён через №43 в dev/main, повторный merge не нужен. Датированные
записи ниже — история, а не повторно открытая очередь исправлений.

**CI PR №60, 28 ноября 2026.** Исправлена география тестовой fixture поиска.
Первый опубликованный прогон упал в 11 discovery tests, остальные прикладные
задания прошли. 11 проверок прошли локально с исходными данными другого
города. Полный CI нового SHA требуется перед dev.

**Итог sitemap, 28 ноября 2026.** Пункты 4–6 исправлены отдельными коммитами.
Все десять пунктов аудита 27 ноября и его продолжения закрыты локально.
Прошли 726 frontend tests, 1 738 backend unit tests, 172 PostgreSQL/Redis
integration tests, один CI-only skip, Next build и 197-file fixture scan.
HTTP-проверка собранного Next с синтетическим API подтвердила 503/no-store,
индекс и части на 50 000 и 11 адресов без потерь/дублей, 404 некорректной
страницы и 503 несовпадающего snapshot. Реальный API отдельно проверен
интеграционно на PostgreSQL, включая неизменность impressions/profileOpens.
Публикация накопленной ветки и внешние условия пилота остаются открытыми.

**Итог порции, 28 ноября 2026.** Пункты 7–10 исправлены локально отдельными коммитами.
В текущем аудите закрыты 1, 2, 3, 7, 8, 9, 10. Открыты 4, 5, 6 по sitemap.
Проверки итоговой порции прошли — 708 frontend tests, 1 738 backend unit tests,
167 PostgreSQL/Redis integration tests и один предусмотренный CI-only skip.
Next build и пять HTTP-проверок языка прошли, scanner проверил 193 файла без демомаркеров.
Приёмка целевого окружения и публикация накопленной ветки остаются открытыми.

**Ручная приёмка, 28 ноября 2026.** Пункт 9 исправлен. В чек-листе указан /services/:id/request и вход из карточки сервиса с выбранной услугой. Маршрут сверён с константой и регистрацией роутера.

**API язык, 28 ноября 2026.** Пункт 8 исправлен локально общим выбором языка интерфейса/API и сохранением ES/RO между переходами. Фактические заголовки запросов и SSR cookie проверены тестами.

**SSR язык, 28 ноября 2026.** Пункт 7 исправлен локально. Сервер учитывает веса Accept-Language и исключает q=0. Шесть регрессионных заголовков прошли.

**Закрытые даты, 28 ноября 2026.** Пункт 10 исправлен локально нормализацией calendar date[] при чтении ORM. Два unit-теста и 25 targeted PostgreSQL/Redis integration прошли, включая подтверждение визита и принятие переноса в закрытый день.

**Поиск, 28 ноября 2026.** Для пункта 1 подготовлена SQL-пагинация с выбором уникального филиала, всеми фильтрами, точным счётчиком и сортировкой до LIMIT. Из исходных девяти пунктов локально исправлены 1–3. Дополнительно обнаружено расхождение Date[]/строк в blackoutDates, которое затрагивает проверку визита. Подробности и доказательства приведены в отчёте 27 ноября.

**28 ноября 2026.** Подготовлены локальные исправления пунктов 2 и 3 из аудита 27 ноября — граница доставки/записи результата и отказ отправки истёкших ссылок. Полный quality:backend прошёл, включая 1 736 unit-тестов и сборку. Остальные семь замечаний остаются открытыми. Публикация и проверка на реальных адаптерах ожидают следующего этапа.

**27 ноября 2026.** Девять открытых замечаний на общем дереве `dev` и `main`.
В первую очередь проверить объём выборки публичного поиска и исправить состояния очереди при сбое фиксации отправленного письма. [Список, приоритеты и критерии приёмки](PROJECT_RECHECK_2026-11-27.md).

**Вторая локальная порция, 20.11:** исправлены временный отказ обновления
сессии, прямой SSR язык, проверка Next на демоданные и публичная выдача
кабинетов. [Результаты](PROJECT_RECHECK_2026-11-20.md#вторая-локальная-порция).

**Локальные исправления, 20.11:** добавлены безопасная цель demo seed,
прямая миграция для отключения исходных demo defaults, восстановление
исчерпанных зависших задач, отказ повторной отправки письма без токена и
запуск браузерных настроек без localStorage. Статус фиксации и границы
см. в [отчёте](PROJECT_RECHECK_2026-11-20.md#локальная-порция-исправлений).

**Поэтапная проверка, 20.11:** добавлены шесть находок по фронтенду, обновлению
сессий, очереди фоновых задач и защите ручных demo-команд.
[Матрица покрытия и замечания](PROJECT_RECHECK_2026-11-20.md#проверка-по-частям--второй-проход-20-ноября).

**Повторная проверка, 20.11:** новый P1 release blocker: историческая
миграция создаёт активные client/owner/admin записи с известным паролем на
пустой базе; ещё две миграции добавляют 23 активных demo-кабинета в публичный
каталог. Публичный `/cabinets/all` последовательно читает весь каталог и
ломается после предела 1000 страниц; поиск по доступности обрезает кандидатов
после первой 1000 записей. Ручной `migration:revert` demo-миграций удаляет
данные по общим email/названиям. Next production artifact без явного real
API mode содержит demo fixtures; CI пока сканирует только Vite artifact. Полное доказательство,
ограничения и план устранения: [PROJECT_RECHECK_2026-11-20.md](PROJECT_RECHECK_2026-11-20.md).
Пилот с реальными данными остаётся NO-GO.

**Local acceptance follow-up, 06.11:** новый локально подтверждённый C014
gap: owner provider create/profile change/fleet vehicle drafts использовали
общие localStorage keys без account ID. В локальном кандидате ключи теперь
account + market/provider/fleet scoped, старые общие ключи не восстанавливаются,
а смена аккаунта remount формы. Late media prepare и pending provider
creation/media и fleet vehicle create после unmount не продолжают
создание/не меняют новую форму.
Owner unit 11/11, browser timezone/identity 4/4, final local MVP gate PASS;
опубликованный CI и staging replay кандидата ещё открыты.

**Client request race, 06.11:** pending create/attachment mutations теперь
abort при navigation/logout/provider switch; late FileReader не может начать
attachment после ухода со страницы. Focused race tests 6/6; browser slow
create navigation/logout/provider switch 3/3. Реальный API остаётся открытым.
Дополнительно исправлено сохранение старого submitted request/шага/summary
при переходе к другому provider; stale cached profile скрыт до новой data.

**Visual evidence, 06.11:** optional `test:e2e:visual` не проходит на
текущем UI: сохранённые снимки отражают прежнюю композицию/контент и потому
не могут служить актуальным baseline. Новый дизайн и эталонные снимки не
утверждались в этом пакете; V2-MVP-09 и manual visual acceptance открыты.

**Локальный preflight, 06.11:** backend `qs`/TypeORM `glob` обновлены до
6.16.1/14.0.2, backend audit 0. Web `minimatch`/`glob` 11.0.1/14.0.2,
остаются 4 low advisory от build-only Vite PWA цепочки `deepmerge` без
доступного patched release; production-only audits 0 для web/API. Full local
MVP gate, `quality:backend`, Vite build, PWA browser 12/12, API build/unit 463/1723 и seeded
PostgreSQL/Redis integration 30 файлов/153 PASS/1 skip. Disposable fresh и
repeat migration 179/179, 30 constraints; encrypted synthetic backup/restore
179 миграций, 112 таблиц. Пять групп внешней конфигурации preflight BLOCKED.
Это локальное evidence, не staging/KMS/real-data acceptance.

**Protected release, 06.11:** timeout fix прошёл PR #50 и вошёл в `dev`
`ba95bca`; его push Quality/Application CI PASS. Bot PR #51 прошёл
собственный Quality/Application CI, независимое review и повторный promotion
run. Merge в `main` — `8417792`, второй родитель `ba95bca`, деревья равны.
Отдельного main push Quality не было после bot merge через `GITHUB_TOKEN`.
Датированные записи ниже сохраняют исторический статус на момент проверки.

**Promotion wait, 05.11:** PR #48 вошёл в `dev` как `20c578a`; его push
Quality/Application CI и собственный PR #49 Quality/Application CI PASS.
Bot PR #49 потребовал ручного разрешения запуска. Promotion job завершился
по 45-минутному лимиту шага ещё до окончания PR browser CI. Локально лимиты
увеличены до 110 минут для шага, 160 минут для job и 540 bounded attempts;
exact-SHA/PR/check guards сохранены, focused tests PASS. Повторный promotion
job и code-owner review PASS; PR #49 вошёл в `main` как `2dfa294`, tree
совпадает с проверенным `dev`. Отдельного main push Quality не было из-за
bot merge через `GITHUB_TOKEN`; локальный timeout fix ещё не опубликован.

**Promotion run-name follow-up, 05.11:** PR #47 merged в `dev` как `38cc855`,
его push Quality/Application CI PASS. Workflow не нашёл успешный run, потому
что GitHub REST `name` теперь `Quality PR-push`, а selector ожидал `Quality`;
PR waiter имел аналогичный дефект. Точные имена исправлены, jq/PR/policy
tests 23/23 и root tooling 188/188 PASS. Исправление опубликовано через PR #48,
проверено push Quality и PR #49 Quality, защищённый merge в `main` завершён.

**Локальный U02 verify 05.11:** все 35 read-only binding verify команд
завершились; пять прочли 68 строк, остальные 30 таблиц пусты. Полный
frontend 204/671, lint/Next build, backend unit 463/1723, build,
`quality:backend` и integration 30 файлов / 153 PASS / 1 skip.
Legacy backfill, объём, KMS/restore и strict cutover остаются открытыми.

**Локальный шаг 05.11, U03 legacy reviews:** три admin review маршрута
проверяют свежий MFA до чтения, валидации и изменения. Полный authorization
integration на disposable PostgreSQL/Redis 33/33 PASS для admin и super-admin;
backend build PASS. Общий integration replay 30 файлов / 153 PASS / 1 skip;
первый прогон дал одиночный 404 вместо 403 в старой mutation matrix, затем
изолированный и полный повтор прошли. Причина не установлена. Frontend
step-up/CSV/attachment unit 5/5 PASS. Browser/staging и U03/pilot acceptance
открыты.

**Promotion gate, 05.11:** PR #46 вошёл в `main` как `1c57fe0` с parent
`dev` `4c969e4`; его повторный Quality завершился PASS после merge.
Workflow преждевременно включил auto-merge, приняв старый успешный PR #30
Quality для того же SHA. Локальный fix требует run-name с номером текущего
PR и успешный `Application CI` внутри именно этого run; 19/19 focused
tests PASS. Опубликованный exact-candidate CI исправления ещё открыт.

**PR #30 promotion scan, 04.11 (исторический снимок):** после squash PR #43 два публичных RFC
6238 TOTP test vector получили новые fingerprints в `78ba6a0`.
Добавлены только эти точные исторические исключения. Новый dev push/PR
Quality и code-owner review остаются открыты; main не продвинут.

**PR #43 CI follow-up, 04.11:** release integrity manifest дополнен уже
существующей reschedule checkpoint таблицей; миграция и схема были актуальны.
Gitleaks исключает два точных исторических fingerprint публичного RFC 6238
TOTP test vector. Новый exact-SHA Quality и merge dev → main ожидаются;
pilot NO-GO не меняется.
Локальный `release:migrate` PASS на disposable PostgreSQL 17:
179 миграций, 44 таблицы, 30 constraints validated; контейнер удалён.
Дополнительный CI follow-up: 3 frontend Blob/jsdom assertions приведены к
контракту содержимого, а real E2E admin/super-admin получают MFA в
disposable CI базе; browser login потребляет одноразовые recovery codes.
PR #43 squash-merged в dev как `78ba6a0` до завершения Quality; dev push
Quality упал. Остаточный fix в отдельной ветке, main не продвинут.

**Локальный replay 04.11, candidate quality:** root route-auth и
threat-surface contracts приведены к текущему MFA guard с отрицательными
тестами. Frontend 204/671, lint, Next build, `quality:backend` и unit
463/1723 PASS. Изолированный seeded PostgreSQL/Redis integration:
30 файлов / 149 PASS / 1 skip; временные контейнеры удалены.
Exact-SHA CI, staging, KMS/restore, MFA/recovery и pilot evidence открыты;
pilot NO-GO.

**Локальный шаг 04.11, U03 mock operational chat access:** admin читает
support/escalation историю и вложения без назначения на приватную жалобу;
request chat остаётся назначаемым. Mock regression 8/8 PASS,
TypeScript noEmit/targeted lint PASS. Staging/pilot evidence открыты;
pilot NO-GO.

**Локальный шаг 04.11, U03 mock participant block scope:** admin/super-admin
не создают обычную блокировку, чужой ID вне участников не принимается.
Mock regression 7/7 PASS, TypeScript noEmit/targeted lint PASS.
Staging/pilot evidence открыты; pilot NO-GO.

**Локальный шаг 04.11, U03 mock sanction isolation:** повторный POST обычной
блокировки больше не перезаписывает санкцию по жалобе. `sourceReportId`
остаётся связанным с делом; DELETE санкции отвергается, обычная блокировка
удаляется отдельно. Mock regression 6/6 PASS, TypeScript noEmit/targeted
lint PASS. Staging/pilot evidence открыты; pilot NO-GO.

**Локальный шаг 04.11, U03 mock parity:** independent super-admin direct
emergency read доступен по ID и причине, private request chat не появляется
в индексе; сторона жалобы исключена из чтения, списка и решения после
закрытия дела. Shortcut закрыт для privileged ролей. Mock 9/9 PASS,
TypeScript noEmit/targeted lint PASS. Опубликованный browser/staging replay открыт.

**Локальный шаг 04.11, U03 direct emergency read:** super-admin сторона
жалобы не может открыть приватную переписку по ID даже с аварийной причиной;
общая проверка защищает историю, вложения и live WebSocket. Независимый
super-admin сохраняет audited доступ. Boundary 39 PASS, isolated PostgreSQL
11/11 PASS, backend build и targeted lint PASS. Staging/pilot evidence
открыты; pilot NO-GO.

**Локальный шаг 04.11, U03 block revocation:** обычный DELETE может снять
только собственную participant block. Ограничение по жалобе с
`sourceReportId` требует принятой независимой апелляции; super-admin не
обходит её через DELETE. Boundary 38 PASS, mock 4 PASS, isolated PostgreSQL
integration 10/10 PASS, build/targeted lint PASS. Staging acceptance и pilot evidence
открыты; pilot NO-GO.

**Локальный шаг 04.11, U03 historical chat conflict:** стороны закрытых
жалоб той же переписки не могут модерировать новую pending жалобу после
смены роли. Admin/super-admin служебный список исключает конфликтную
переписку; admin чтение, назначение, продление и решение проверяют всю
историю. Boundary 38 PASS, isolated seeded PostgreSQL integration 8/8 PASS,
backend build и targeted lint PASS. Staging acceptance и pilot evidence
открыты; pilot NO-GO.

**Локальный replay 29.10:** полный backend unit **463 файла / 1722 теста PASS**,
seeded isolated PostgreSQL/Redis integration **30 файлов / 144 PASS / 1 skip**,
build, targeted lint, семь static security checks и 179 migration filenames
PASS. Новая PostgreSQL матрица конфликтов chat report (6/6) проверяет
решение, список, назначение, чтение, продление и независимого модератора.
`AutoCareBroadcastRequest.photoUrls` согласован с миграцией `text[]`; тест
удаления аккаунта проходит с непустым массивом. CI/staging, KMS/restore,
browser acceptance и файл реальных pilot evidence остаются открытыми.

**Локальный шаг 29.10, U03 admin mutations:** оставшиеся изменения в
`admin.routes.ts` и `platform-reviews.routes.ts` (модерация, сервисы, каталог,
рынки, кабинеты, ответ/удаление отзыва) требуют MFA не старше пяти минут до
валидации и записи. Backend build, targeted lint, полный unit suite
**463 files / 1722 tests PASS** на синтетической конфигурации; PostgreSQL
negative matrix на 23 маршрута прошла в seeded integration suite.
Другие модули/staging открыты; U03/pilot NO-GO не закрыты.

**Локальный шаг 29.10, U03 admin reads:** личные данные и служебные очереди
в `admin.routes.ts` (пользователи, удаление, модерация, аудит, инциденты,
security center, outbox и обзоры), а также очередь отзывов платформы требуют
MFA не старше пяти минут до чтения. Публичная иерархия рынков сохраняет
role authorization без step-up. Backend build/targeted lint PASS; добавлена
negative PostgreSQL route matrix на 23 read paths прошла локально.
Другие модули и staging replay открыты; U03/pilot NO-GO не закрыты.

**Локальный шаг 29.10, U03 exceptional reads:** admin/super-admin чтение
жалоб на чат, приватного чата, вложения и подключение к chat WebSocket требуют MFA не старше
пяти минут до выдачи содержимого; live WebSocket authorization повторяет
проверку. Просмотр заявки super-admin тоже требует свежий фактор. Unit,
backend build и targeted lint PASS; негативный PostgreSQL integration case
прошёл локально. Blob attachment transport теперь сохраняет
JSON код отказа для общего step-up; frontend unit и Next build PASS.
Browser/staging replay не выполнялся.
Другие чувствительные чтения остаются открытыми; U03 и pilot NO-GO не закрыты.

**Локальный шаг 29.10, U03 integration fixtures:** устаревшие тестовые
admin/super-admin JWT без persisted session заменены явной фикстурой с
`mfaVerifiedAt`. Тесты реального login/MFA по-прежнему используют настоящий
путь входа. Seeded PostgreSQL/Redis integration suite прошёл локально:
30 файлов / 144 PASS / 1 skip.

**Локальный шаг 29.10, U03 recovery:** приватная команда сброса MFA требует
коды двух разных действующих super-admin, не совпадающих с владельцем фактора,
и ID обращения. В одной транзакции заменяет фактор и резервные коды, удаляет
сессии, повышает tokenVersion и пишет аудит. Внешняя проверка личности,
break-glass при отсутствии двух подтверждающих лиц и staging rehearsal открыты.

**Локальный шаг 29.10, U03 step-up:** проверка свежести MFA (5 минут) добавлена
для изменений пользователей, trust-policy, security-center, outbox и решений
об удалении аккаунта, а также экспорта аудита и отчёта безопасности.
Диалог получает новый код, `auth/step-up` обновляет только текущую сессию и
фиксирует успешное подтверждение в аудите; отказ фиксируется как security
event. Остальные sensitive actions, reset policy и staging acceptance открыты.

**Локальный шаг 29.10, U03 password MFA:** admin/super-admin password login
требует TOTP либо одноразовый recovery code. Секрет зашифрован и привязан к
user UUID, TOTP step и recovery code погашаются транзакционно; удаление
аккаунта очищает оба хранилища. Новые сессии
имеют `mfaVerifiedAt`, старые отвергаются. Подготовлены private terminal
provisioning и интеграционный replay test. Частичный step-up и recovery
описаны выше; staging-проверка ещё открыта.

**Локальный шаг 29.10, U03:** linked Google/Яндекс callback и начало
привязки OAuth запрещены для текущих admin/super-admin; callback не создаёт
сессию без подтверждённого второго фактора. Password login и одноразовые
recovery codes реализованы следующим локальным шагом; частичный reset и
step-up описаны выше. Staging-проверка ещё открыта, поэтому U03 остаётся открытым.

**Локальный шаг 28.10, автомобиль автопарка:** label/vehicleSnapshot получают HMAC по vehicle/fleet UUID. Migration 178680, bounded compare-write, полный verify и opt-in strict reader подготовлены; удаление владельца переподписывает оба обезличенных поля каждой строки. PostgreSQL CI, staging KMS/restore и strict cutover остаются открытыми.


**Локальный шаг 28.10, автопарк:** name/notes получают HMAC по fleet/owner UUID. Migration 178679, bounded compare-write, полный verify и opt-in strict reader подготовлены; удаление владельца переподписывает обезличенное название и очищает notes/binding. PostgreSQL CI, staging KMS/restore и strict cutover остаются открытыми.


**Локальный шаг 28.10, вопросы эксперту:** vehicleSnapshot/symptoms/answer получают HMAC по question/client UUID. Migration 178678, bounded compare-write, полный verify и opt-in strict reader подготовлены; удаление клиента переподписывает symptoms каждой строки и очищает snapshot/answer с bindings. PostgreSQL CI, staging KMS/restore и strict cutover остаются открытыми.


**Локальный шаг 28.10, гарантийное обращение:** summary/resolution получают HMAC по claim/request/client/provider UUID и claimType. Migration 178677, bounded compare-write, полный verify и opt-in strict reader подготовлены; удаление клиента переподписывает summary каждой строки и очищает resolution/binding. PostgreSQL CI, staging KMS/restore и strict cutover остаются открытыми.


**Локальный шаг 28.10, предложение по рассылке:** offerSnapshot получает HMAC по offer/broadcast/provider/location UUID. Migration 178676, bounded compare-write, полный verify и opt-in strict reader подготовлены; удаление клиента переподписывает redacted snapshot каждой строки. PostgreSQL CI, staging KMS/restore и strict cutover остаются открытыми.


**Локальный шаг 28.10, рассылка заявки:** issueDescription/vehicleSnapshot получают HMAC по broadcast/client/definition UUID. Migration 178675, bounded compare-write, полный verify и opt-in strict reader подготовлены; анонимизация переподписывает issue каждой строки и очищает snapshot/binding. PostgreSQL CI, staging KMS/restore и strict cutover остаются открытыми.


**Локальный шаг 28.10, журнал работ:** title/notes/metadata получают HMAC по event/request UUID и eventType. Migration 178674, bounded compare-write, полный verify и opt-in strict reader подготовлены; анонимизация переподписывает redacted title/metadata каждой строки и очищает notes/binding. PostgreSQL CI, staging KMS/restore и strict cutover остаются открытыми.


The dated reports preserve what was observed then. Their original open wording is
historical, not a current backlog. The [working registry](FULL_PROJECT_AUDIT_2026-10-03.md)
contains current U/N evidence and pending acceptance. The 54-gate freeze remains
canonical; neither source presence nor local PASS changes external pilot readiness.

| Historical finding | Current implementation/evidence | Remaining acceptance |
| --- | --- | --- |
| CHANGE-C001, private WS after revocation | `service-chat.gateway.ts` serializes authorization promises and rechecks access before delivery/periodically; existing gateway regression suite | Deployed identity/revocation replay and independent security review |
| CHANGE-C002, stale quote consent | `autocare-request.service.ts` compares quoteId/version under transaction before acceptance; frozen-price integration exists | Current candidate real-stack regression and production acceptance |
| CHANGE-C003, cancel/complete deletion | `account-deletion.service.ts` uses pessimistic row locks and an idempotent cancelled row; account-deletion integration exists | Recovery/retention/legal and staging concurrency evidence |
| CHANGE-C008, wrong frontend runtime in CI | Required real-full-stack runs production Next artifact; previous published Quality runs PASS | New candidate Quality and deployed URL evidence |
| CHANGE-C009, failed logout/late refresh | Identity invalidation and refresh epoch checks exist in auth/baseApi; current 171 mock/26 existing real-API cases PASS, including failed/offline logout | A→B and deployed production acceptance |
| Product A21, chat report queue truncation | `listAdminAutoCareChatReports` implements cursor/totalCount/search/assignment/category/scope. `AdminChatReportsPanel` includes page continuation and filters; boundary/UI tests exist | Fresh UI regression and 101+ real queue acceptance; source proof alone does not close the entire historical criterion |
| Product A29, generic empty provider HTML | Provider route server-loads a public profile, generates provider title/description and renders `PublicProviderFirstPaint` with profile H1/content; missing provider is noindex | Fresh candidate HTTP/body checks and deployed SEO/Lighthouse; do not call ISR static when route is force-dynamic |
| Security 26 Sep, fields “not encrypted” | Versioned AES-GCM field envelopes/HMAC indexes are implemented. U05 stable index-key KEK rotation, U06 invitation transformer and U09 log redaction are published. U01 AWS KMS startup path is merged; user/invitation email read now checks the HMAC index. Local U02 provider change request, appeal and catalog gap bindings with bounded migrations 178671–178673 are prepared | U01 live KMS/IAM and restore acceptance; U02 remaining row/parent scope integrity, including paired index+ciphertext swaps; N09 production migration/retirement |
| Security 26 Sep, CBC backup/stream restore | Published U04 authenticates ACHBKP01 AES-GCM and stages complete gzip/SQL before consumer; negative tooling and CI PASS | External backup/key separation, live restore/RPO/RTO and historical archive decision |
| Security 26 Sep, private cache coverage | Published U10 applies path-normalized sensitive `private, no-store` barrier; CI HTTP assertions PASS | Production proxy/cache and client identity storage acceptance |
| Privileged MFA/step-up | Local TOTP or one-use recovery code is required for admin/super-admin password login; old sessions and linked OAuth are denied. A five-minute step-up protects admin moderation/governance mutations, audit/security CSV exports, private admin dashboard reads, chat reports/private chat reads and super-admin request detail. A two-super-admin reset command revokes sessions and audits the replacement. Migration 178681 and private-terminal provisioning are prepared | Staging privileged-login/recovery/step-up replay, external identity check and break-glass acceptance, other modules' sensitive routes, operational rollout; U03 remains open |
| Next PWA | N03 removes unsupported production claim; Vite PWA is compatibility-only | Separate Next install/offline/update/cache implementation and browser acceptance |

No report here claims there is no encryption or that server-side encryption hides
all data from a fully compromised authorized backend. Historical archives and
unrelated dirty files were neither edited nor committed; their hashes were
verified. Urgent baseline is main `a29b361`. The nonurgent packet's local results
and remaining N09/N11 scope are in the current working registry. Publication and
hosted acceptance are verified through the exact-candidate dev→main PR/Actions.
