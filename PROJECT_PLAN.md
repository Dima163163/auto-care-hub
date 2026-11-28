# AutoCare Hub — Project Plan

## SMTP без downgrade в plaintext, 28 ноября 2026

- [x] Воспроизвести замечание №12 на настоящем SMTP без STARTTLS: прежний default transport выполнил AUTH (1 попытка вместо ожидаемых 0).
- [x] Требовать implicit TLS или STARTTLS до AUTH по умолчанию. Обычная factory не допускает plaintext. Прямое тестовое исключение разрешено только для literal IP 127.0.0.1/::1; hostname, remote и private-network IP отклоняются. Проверка сертификатов не ослаблялась.
- [x] Повторить реальную negative TLS regression: сервер без STARTTLS отклонён с ETLS, AUTH не отправлен.
- [x] Завершить семь unit policy scenarios и общий backend quality: 1 745 unit tests и сборка API PASS. Итоговый integration: 35 файлов, 186 PASS / один CI-only skip, включая восемь настоящих SMTP scenarios. ESLint и 412 source anchors PASS; SVG XML и просмотр после растеризации PASS без нового PlantUML render.
- [ ] Опубликовать оба исправления одной веткой/PR в dev, отдельными коммитами; после exact-candidate CI и включения в dev провести защищённый выпуск main. Все 12 замечаний текущего реестра исправлены локально, десять из них уже опубликованы через PR №60–62. Внешняя приёмка остаётся открытой.

## Дополнительный SMTP-контур, 28 ноября 2026

- [x] Подтвердить выпуск PR №62: main 37cac4f и dev 295f446 имеют одинаковое дерево 2c6fe955. Полные push/PR Quality и Application CI прошли, независимое review отправлено владельцем. Подготовленная ранее ветка ancestry не нужна этому выпуску; не объединять её.
- [x] Воспроизвести новый локальный недостаток: настоящий SMTP без приветствия/подтверждения DATA переживает бюджеты регрессии. До исправления два timeout scenarios FAIL, пять реальных SMTP delivery/retry scenarios PASS. SDK defaults: connection 120s, greeting 30s, idle 600s при 60s maintenance cycle reporting budget.
- [x] Задать SMTP connection/greeting/DNS limits 10s и idle limit 30s без смены версии SDK/TLS/auth. Используется API установленного Nodemailer 10.2.1; отмена через AbortSignal этой версией не поддерживается. I/O limits не являются общим deadline всей SMTP transaction.
- [x] Подтвердить семь loopback SMTP/PostgreSQL scenarios после исправления. Полный quality:backend и API build PASS, 1 738 unit tests PASS; полный integration profile: 35 файлов, 185 PASS / один предусмотренный CI-only skip. Реальный домен, TLS/provider credentials и SPF/DKIM/DMARC остаются внешней приёмкой.

## Дополнительная приёмка очереди и порядок выпуска, 28 ноября 2026

- [x] PR №60 прошёл полный Quality/Application CI на e916c15 и объединён владельцем в dev как e7de335. Все десять замечаний текущего аудита исправлены в dev; push CI этого merge проверяется отдельно.
- [x] Добавить шесть PostgreSQL-регрессий: отказ completion write, сохранность claim/token, запрет повторной обработки свежей блокировки, восстановление stale claim, исчерпание попыток и четыре просроченных токеновых шаблона. С существующими проверками очереди прошли 15 integration tests; 51 unit-тест очереди прошёл отдельно. На временно возвращённой прежней границе catch две новые регрессии падают; исходник восстановлен без diff.
- [x] Проверить итоговый кандидат: полный quality:backend, 1 738 backend unit tests и сборка API прошли. После сборки повторно прошли 15 targeted integration tests. ESLint нового теста и все 408 привязок карты прошли. Изменений runtime и схемы БД нет.
- [x] Дополнительная приёмка включена в dev через PR №61 и в main через PR №62 после полного CI и review владельца. Локальная подготовка не подменяла эти проверки.
- [x] Повторно сверить PR №42: исправление вошло через squash PR №43; он предок обеих веток, все 17 серверных путей №42 одинаковы в dev/main. Сам №42 открыт как дубликат; не объединять повторно. Strict cutover на реальных данных остаётся внешней приёмкой.

## Исправление CI PR №60, 28 ноября 2026

- [x] Устранить зависимость fixture поиска от физического порядка исходных городов. Координаты рынка/филиалов и часовой пояс заданы явно, страна выбирается активная.
- [x] Проверить 11 integration scenarios с исходными синтетическими филиалами, перемещёнными в Сидней. Все прошли. Проверки CI нового коммита остаются обязательным условием объединения.

## Публикация накопленной порции, 28 ноября 2026

- [x] Отправить накопленную ветку fix/outbox-delivery-state-2026-11-28 в GitHub и сверить удалённый SHA.
- [x] Создать один PR в dev: №60 создан владельцем после отказа GitHub App с 403. Полный CI e916c15 прошёл; владелец объединил PR как e7de335. Продвижение в main отложено по последующему указанию владельца до окончания локальной работы.

## Общая приёмка sitemap, 28 ноября 2026

- [x] Пройти 726 frontend tests, 1 738 backend unit tests, 172 integration tests / один CI-only skip, real-mode Next build и 197-file fixture scan.
- [x] Проверить по HTTP собранный Next на 50 011 уникальных адресах с синтетическим API, включая 503, 404 и хеш частей. Публичный SEO-список проверен на настоящей одноразовой PostgreSQL без изменения счётчиков.
- [x] Обновить реестр и диаграммы. Все десять замечаний текущего аудита исправлены локально. Приёмка на внешних сервисах и защищённый выпуск остаются отдельными условиями.

## Разбиение sitemap, 28 ноября 2026

- [x] Пункт 6. До 50 000 URL публикуется urlset, далее sitemapindex и /sitemaps/:page. Статические страницы и дубли учтены до разбиения. Каждый XML ограничен 50 000 записями и 50 MiB. Hash списка в ссылках частей отклоняет изменившийся каталог ответом 503 вместо смещения границ. 21 focused frontend-тест прошёл, в том числе полный обход 50 001 provider ID.

## Ошибка генерации sitemap, 28 ноября 2026

- [x] Пункт 5. Отказ или некорректная страница API прерывает сбор списка. Повторный/непродвигающийся курсор отклоняется. Есть лимит отдельного запроса и всего обхода. Ответ 503 имеет no-store и Retry-After, подтверждённый пустой каталог получает 200. Двенадцать focused frontend-тестов прошли.

## Sitemap без показов, 28 ноября 2026

- [x] Добавить GET /v1/seo/providers с UUID-курсором, ограничением страницы и публичной видимостью provider/market/country/offer. Генератор sitemap читает этот список. Сборка использует только явно настроенные UUID prerender seeds. Два frontend-теста и сборка API прошли, snapshot/parity обновлены.

## Общая проверка порции, 28 ноября 2026

- [x] Проверить четыре исправления общей сборкой и тестами. Frontend — 708 PASS, backend unit — 1 738 PASS, integration — 167 PASS / один CI-only skip. ESLint, TypeScript, Next build, production fixture scanner — 193 файла, пять реальных loopback HTTP-проверок языка прошли.
- [x] Обновить реестр. Из текущего аудита остаются пункты 4, 5, 6 по sitemap. Исправления 7, 8, 9, 10 сохранены отдельными коммитами.

## Ручная приёмка, 28 ноября 2026

- [x] Исправить пункт 9 — маршрут формы заявки в ручном чек-листе соответствует ROUTES.serviceRequest и регистрации маршрута. Указан переход из карточки сервиса с выбранной услугой.

## Язык API, 28 ноября 2026

- [x] Брать язык API из того же источника, что и начальный интерфейс. Сохранять выбранные через прямую ссылку ES/RO между обычными переходами и восстанавливать их из cookie при SSR. Два транспортных теста проверяют фактический заголовок до и после перехода.

## Язык первого ответа, 28 ноября 2026

- [x] Учитывать веса Accept-Language и исключать q=0 при выборе браузерного EN/RU. Приоритет явно заданных URL и cookie сохранён. Проверены шесть регрессий заголовка.

## Закрытые даты, 28 ноября 2026

- [x] Нормализовать date[] при чтении ORM с сохранением календарного дня. Два unit-теста и 25 интеграционных тестов дат/поиска прошли. Закрытый день отклоняется в availability, create, confirm, reschedule и при принятии предложения переноса.

## Поиск автосервисов, 28 ноября 2026

- [x] Перенести фильтры, выбор одной подходящей услуги на филиал, рейтинг и курсорную страницу в PostgreSQL. Возвращать не более limit + 1 строк и точное число совпадений.
- [x] Добавить интеграционные сценарии для 5 006 филиалов, четырёх сортировок, крайних страниц, дробной цены, расписания/DST, подтверждённых отзывов и штатного service entry point.
- [x] Пройти quality:backend — 1 736 unit-тестов и сборка. Последовательный PostgreSQL/Redis integration — 32 файла, 166 PASS, один CI-only skip. Все 11 новых сценариев прошли.

## Очередь писем, 28 ноября 2026

- [x] Вынести запись результата из обработки ошибок доставки, чтобы сбой БД после отправки не сохранял failed с удалённым токеном. Добавлены два теста на границе обработчика и адаптеров.
- [x] Отсекать просроченные ссылки четырёх служебных шаблонов перед отправкой. Сохранять dead_letter с причиной и удалять токен. Добавлены проверки живых ссылок, истёкших ссылок и точной границы срока.
- [x] Пройти quality:backend на итоговой порции — 1 736 unit-тестов в 463 файлах, серверная сборка и контрактные проверки прошли. ESLint изменённых файлов, XML SVG и 387 привязок карты прошли.

## Повторная проверка, 27 ноября 2026

- [x] Сверить выпуск в GitHub, старый PR и изменения рабочих копий. Проверить основные части выпущенного приложения и дополнить реестр открытых замечаний. [Результаты и критерии исправления](docs/audits/PROJECT_RECHECK_2026-11-27.md).

## Локальный пакет приёмки — 2026-11-21

- [x] Согласовать серверный язык прямых ссылок ES/RO с клиентским
  интерфейсом. Добавить проверку метаданных и карточки без JavaScript.
- [x] Удерживать фокус в окне подтверждения во время сохранения и вернуть
  его кнопке после операции. Оставить один ориентир `main` на первом
  экране карточки сервиса.
- [x] Уточнить mock-контракт оформления заявки для неподтверждённой почты,
  недопустимых данных, отсутствующей услуги и конфликта повторной отправки.
- [x] Запускать сравнение снимков после инициализации приложения. Снять
  различия на трёх размерах экрана и сохранить действующие эталоны до
  визуальной приёмки.
- [x] Заменить неподтверждённые контакты маршрутом в поддержку приложения,
  убрать неподтверждённые маркетинговые числа и актуализировать чек-лист.
- [ ] Получить визуальное согласование эталонов и ручную приёмку со
  скринридерами. Согласовать источники и права на реальные материалы.

## Локальная проверка обновления базы — 2026-11-21

- [x] Проверить переход с 179 миграций на 180 на одноразовой PostgreSQL 17
  с изменёнными и исходными демозаписями. Подтверждены отзыв старой сессии,
  сохранение изменённых данных и отсутствие ожидающих миграций при повторе.
- [x] Валидировать 30 ограничений и восстановить штатную зашифрованную
  копию в отдельную пустую базу. Сверены история 180 миграций, 112 таблиц
  и состояния проверенных данных до и после восстановления.
- [ ] Сверить реально применённые миграции и изменённые legacy-записи
  на целевой базе. Провести восстановление с целевыми KMS и хранилищем,
  измерить RPO/RTO и проверить PITR на стенде.

## Поиск свободных кабинетов на большом каталоге — 2026-11-21

- [x] Измерить планы SQL на 10 000 синтетических кабинетах. Устранить
  отдельный пересчёт доступности для выдачи и точного числа результатов.
  Проверить пустую первую страницу и страницу за последней.
- [ ] Замерить задержки и нагрузку на стенде с характерными для пилота
  данными и параллельными запросами.

## Дополнительная локальная приёмка — 2026-11-06

- [x] PR #52 прошёл Quality/Application CI и вошёл в `dev` как `30dd6b3`;
  защищённый PR #53 прошёл собственный CI, review и вошёл в `main` как
  `2b972a8`. Деревья `dev`/`main` равны. Эти результаты относятся к предыдущему
  release-кандидату, не к текущим локальным правкам.
- [x] Browser mock replay проверил сервисную дату при timezone браузера
  Europe/Moscow и America/New_York, переход через московскую полночь и DST;
  смена client → owner с Back прошла на desktop/mobile/tablet. Regression
  добавлена в обязательный browser E2E.
- [x] Три черновика владельца теперь привязаны к account ID и market/provider/
  fleet контексту. Старые общие ключи удаляются без восстановления. При смене
  аккаунта форма монтируется заново; поздний media prepare не запускает
  upload/create, pending provider creation/media и fleet vehicle create abort
  при уходе со страницы.
  Focused owner form tests 11/11, browser replay 4/4, lint и Next build PASS.
- [x] Создание клиентской заявки и загрузка вложений теперь прерываются при
  уходе со страницы, выходе из аккаунта и смене сервиса. Поздний FileReader
  не запускает вложение в старом контексте. Подтверждение, шаг и дата заявки
  не переносятся в новый сервис; старая кешированная карточка скрыта до
  загрузки нового сервиса. Focused race tests 6/6; slow create browser
  navigation/logout/provider switch 3/3.
- [x] Финальный `check:local-mvp` после этих изменений PASS: frontend lint и
  tests, Next/backend build, contracts и responsive browser.
  `check:mvp-remaining-blocks` также PASS: BLOCK-01 98/100 локально закрыто.
- [ ] `test:e2e:visual` на текущем интерфейсе расходится с сохранёнными
  снимками старой композиции; сравнение не является зелёным evidence. Обновление
  эталонов требует отдельной визуальной приёмки владельца. Смена дизайна и
  замена снимков не входят в этот локальный кодовый пакет.
- [ ] Согласование demo-only copy/assets, ручная accessibility/visual приёмка
  и staging/real
  инфраструктура остаются открытыми. Локальные тесты не подтверждают GO.

## Локальное закрытие перед внешней приёмкой — 2026-11-06

- [x] Устранить опубликованные advisory для API lockfile точечными overrides:
  `qs` 6.16.1 и TypeORM `glob` 14.0.2. Backend `npm audit` — 0;
  `npm audit --omit=dev` — 0 для обоих пакетов. В web lockfile
  `minimatch` 11.0.1 и `glob` 14.0.2 убрали все moderate/high/critical;
  остаются 4 low в одной цепочке Vite PWA build tooling (`deepmerge`,
  `@rollup/plugin-node-resolve`, `workbox-build`, `vite-plugin-pwa`),
  для `deepmerge` опубликованного исправления пока нет.
- [x] Проверить API dependency swap на disposable PostgreSQL 17:
  fresh install 179 миграций, повторный прогон без pending, 30 constraints
  validated. Синтетический зашифрованный backup восстановлен в отдельную
  БД: 179/179 миграций, 112 таблиц. Реальные KMS, медиа, PITR и RPO/RTO
  этим не проверены.
- [x] После overrides полный локальный MVP gate и `quality:backend` PASS
  (frontend lint/unit, Next build, source/tooling checks, responsive Chromium,
  backend build/unit). Vite build и PWA Chromium 12/12 PASS; backend
  unit 463/1723 и seeded
  PostgreSQL/Redis integration 30 файлов / 153 PASS / 1 skip.
- [x] Отметить прежние subscription/billing-фазы в архитектурных reference
  документах как историческое предложение, отменённое pilot scope freeze;
  пользовательский runtime и визуальный дизайн не изменены.
- [ ] Применённый migration inventory staging, KMS/IAM, strict U02 cutover
  на исторических строках, privileged MFA/recovery staging, реальные
  домены/HTTPS/SMTP/S3/AV, restore/alerts/две реплики, ручная и независимая
  приёмка требуют внешнего окружения или участия владельца. Локальный
  preflight честно BLOCKED по пяти конфигурационным группам.

## Protected release of the promotion wait fix — 2026-11-06

- [x] PR #50 с увеличенным окном ожидания и проверками exact-SHA вошёл в
  `dev` как `ba95bca`. GitHub создал PR #51; его Quality и Application CI,
  обязательное review и повторный promotion run прошли.
- [x] PR #51 вошёл в защищённый `main` merge commit `8417792` со вторым
  родителем `ba95bca`; деревья `main` и `dev` совпадают. Отдельный main push
  Quality не запускался после bot merge через `GITHUB_TOKEN`.
- [ ] Реальные KMS/IAM, staging, база с историческими строками, restore,
  домен/HTTPS/SMTP, ручная и независимая приёмка остаются условиями пилота;
  локальные тесты их не заменяют.

## Promotion PR approval window — 2026-11-05

- [x] PR #48 вошёл в `dev` как `20c578a`; `Quality PR-push` и
  `Application CI` на этом коммите прошли. Bot создал PR #49 с тем же SHA;
  после ручного разрешения workflow его собственный `Quality PR-49` и
  `Application CI` тоже прошли.
- [x] Исправить локально выявленный лимит: promotion job ждал PR CI только
  45 минут и завершился до конца браузерного теста PR #49. Увеличить время
  ожидания проверки до 110 минут, общий лимит job до 160 минут и число
  bounded polling attempts до 540. Проверка не ослабляет exact-SHA, PR-number,
  required-check и code-owner gates; policy/PR tests PASS.
- [x] Повторный promotion job PASS; code-owner `Dima163163` одобрил PR #49,
  auto-merge создал `main` merge commit `2dfa294` с проверенным `dev`
  `20c578a` вторым родителем. Trees совпадают. Отдельный main push Quality
  не запустился после bot merge через `GITHUB_TOKEN`; это свойство GitHub,
  а не пройденный post-merge check.
- [x] Опубликовать увеличение лимита через PR #50 в `dev`, проверить PR #51
  и повторить защищённое продвижение в `main` (`8417792`).

## Promotion run-name follow-up — 2026-11-05

- [x] PR #47 merge commit `38cc855` вошёл в `dev`; exact-SHA push Quality
  (`Quality PR-push`) и `Application CI` завершились PASS.
- [x] Исправить выявленное в опубликованном запуске несоответствие: GitHub
  возвращает `run.name = Quality PR-push` / `Quality PR-<номер>`, а promotion
  workflow и PR waiter искали старое `Quality`. Точный push selector проверен
  на реальном формате ответа; локальные negative/positive tests 23/23 и
  полный root tooling 188/188 PASS.
- [x] Повторить опубликованный `dev` push и защищённый PR Quality с этим fix:
  push `Quality PR-push`, собственный `Quality PR-49` и оба `Application CI`
  PASS; code-owner review и auto-merge в `main` завершены.

## Локальная проверка кандидата и U02, 2026-11-05

- [x] Повторить полный локальный gate после CI/MFA изменений: frontend
  204 файла / 671 тест PASS, lint и Next build PASS; backend unit
  463 файла / 1723 теста, build и `quality:backend` PASS; disposable
  PostgreSQL/Redis integration 30 файлов / 153 PASS / 1 skip.
- [x] Выполнить все 35 read-only `encryption:backfill-* --mode verify`
  вариантов на disposable БД: все завершились `exhausted:true`.
  Только пять проверок прочли строки (14 user email, 14 user profile,
  14 user secondary, 20 outbox, 6 trust evidence); остальные 30 таблиц пусты.
- [ ] Проверить старые строки, объём и restore на подготовленном staging перед
  U02/N09 cutover. Эти локальные команды не доказывают готовность реальных данных.

## U03 — старые административные отзывы, 2026-11-05

- [x] Потребовать свежий MFA перед списком, сменой статуса и удалением старых
  отзывов. Положительные и отрицательные сценарии для admin/super-admin на
  disposable PostgreSQL/Redis прошли (полный authorization suite 33/33);
  backend build и targeted lint PASS.
- [ ] Повторить защищённые маршруты с реальными учётными записями на staging.
  Локальное исправление само по себе не закрывает U03 и pilot acceptance.

## PR-specific promotion Quality gate — 2026-11-05

- [x] PR #46 вошёл в `main` как `1c57fe0` с проверенным `dev` `4c969e4`;
  его собственный Quality завершился PASS позднее. Зафиксирован release gap:
  workflow принимал успешный `Application CI` старого PR #30 для того же SHA.
- [x] Дать каждому PR Quality run имя с номером PR и до включения auto-merge
  требовать успешный Quality run и `Application CI` именно текущего PR.
  Отрицательные тесты старого PASS/нового pending и failure проходят локально:
  19/19 promotion/policy tests PASS.
- [x] Проверить исправленный workflow на опубликованном кандидате PR #49:
  auto-merge был включён только после его собственного `Quality PR-49` /
  `Application CI` PASS. Защита GitHub по общему check name всё ещё может
  принять старый результат для того же SHA при ручном включении auto-merge;
  включать его следует только через promotion workflow.

## PR #30 promotion scan follow-up — 2026-11-04

- [x] Определить два Gitleaks finding релизного PR #30: публичный RFC 6238
  TOTP vector получил новые fingerprints после squash PR #43 в `78ba6a0`.
- [x] Добавить только эти два fingerprint в `.gitleaksignore`; исторический
  commit/path/rule/line указан полностью, другие секреты не игнорируются.
- [x] Quality для `dev` push и PR #30 прошёл; затем PR #46 от GitHub Actions
  получил code-owner approval и вошёл в `main` merge commit `1c57fe0`.
  Повторный PR #46 Quality также завершился PASS.

## PR #43 CI follow-up — 2026-11-04

- [x] Добавить существующую таблицу reschedule text-binding checkpoint в
  обязательный AutoCare integrity manifest; миграция и PlantUML уже отражают её.
- [x] Ограничить два ложных срабатывания Gitleaks публичного RFC 6238 TOTP
  вектора точными историческими fingerprint; другие секреты не исключать.
- [x] Исправить три frontend regression tests, которые смешивали Blob/Response
  из разных окружений Node 22 и jsdom; CI первый запуск дал 3/671 failure.
- [x] Подготовить admin/super-admin MFA для disposable real E2E БД и
  одноразовые recovery codes для browser sign-in вместо входа без MFA.
- [x] Повторить локальный release integrity gate: 179 миграций,
  44 таблицы в manifest, 30 pending constraints validated на disposable PostgreSQL.
- [x] Зафиксировать, что PR #43 уже squash-merged в dev как `78ba6a0`
  до завершения Quality; dev push Quality упал, main не продвинут.
- [x] Остаточный CI fix вошёл через PR #44 и #45; exact-SHA `dev` push
  Quality и protected PR Quality прошли, PR #46 вошёл в `main` с review.

## Exact-candidate local quality replay — 2026-11-04

- [x] Обновить два source-level quality guard после внедрения MFA:
  owner/admin route-auth checker распознаёт проверенные обёртки,
  проверяет auth до валидации и verified email для owner mutations;
  threat-surface checker требует MFA на admin moderation queue.
  Негативные контрактные сценарии и проверка реализации обёрток PASS.
- [x] Повторить локальные проверки кандидата: frontend 204 файла / 671 тест,
  полный lint, Next production build; `quality:backend` с тестовой конфигурацией
  PASS, backend unit 463 файла / 1723 теста; isolated seeded PostgreSQL/Redis
  integration 30 файлов / 149 PASS / 1 skip. Временные контейнеры удалены.
- [ ] Получить exact-SHA CI, опубликованный staging/browser replay, KMS/restore,
  MFA/recovery и pilot evidence. Локальные PASS не закрывают U01–U03 и pilot
  остаётся NO-GO.

## U03 — служебные чаты admin в mock, 2026-11-04

- [x] Согласовать mock с backend: admin читает историю support/escalation
  и вложения служебного чата без назначения на приватную жалобу. Доступ к
  request chat остаётся ограниченным назначением. Mock regression 8/8
  PASS, TypeScript noEmit и targeted lint PASS.
- [ ] Проверить опубликованный browser/staging сценарий;
  U03 и pilot NO-GO сохраняются.

## U03 — область обычной блокировки в mock, 2026-11-04

- [x] Запретить admin/super-admin создавать participant block через обычный
  POST; блокировка допускает только другого участника переписки. Mock
  regression 7/7 PASS, TypeScript noEmit и targeted lint PASS.
- [ ] Проверить в опубликованном browser/staging окружении;
  U03 и pilot NO-GO сохраняются.

## U03 — изоляция санкции от обычной блокировки в mock, 2026-11-04

- [x] Повторное создание participant block выбирает только собственную
  действующую обычную блокировку. Запись санкции с `sourceReportId` больше
  не перезаписывается, остаётся активной после удаления обычной блокировки
  и требует апелляции. Mock regression 6/6 PASS, TypeScript noEmit и
  targeted lint PASS.
- [ ] Проверить тот же сценарий в опубликованном browser/staging окружении;
  U03 и pilot NO-GO сохраняются.

## U03 — mock parity приватной модерации, 2026-11-04

- [x] Согласовать mock с backend: super-admin список не содержит private
  request chats, независимый direct emergency read разрешён по ID с причиной,
  сторона жалобы получает 403 даже по закрытому делу. Служебная очередь,
  решение и назначение также учитывают стороны всей истории; быстрый
  request → chat-thread маршрут закрыт для privileged ролей. Mock 9/9 PASS,
  TypeScript noEmit и targeted lint PASS.
- [ ] Проверить эти же сценарии в опубликованном browser/staging окружении.

## U03 — прямой аварийный доступ к собственному делу, 2026-11-04

- [x] Запретить super-admin стороне жалобы прямое открытие приватного чата,
  вложений и live WebSocket через общий `assertThreadAccess`, включая
  закрытую жалобу. Независимый super-admin сохраняет доступ с причиной и
  аудитом. Boundary 39 PASS, isolated seeded PostgreSQL 11/11 PASS;
  backend build и targeted lint PASS.
- [ ] Проверить staging с реальной ролью, MFA, причиной и аудитом; U03
  остаётся открытым, pilot NO-GO.

## U03 — снятие блокировки через обычный маршрут, 2026-11-04

- [x] Убрать обход апелляции: `DELETE /v1/chats/:chatId/blocks/:blockId`
  снимает только собственную participant block; ограничение от жалобы
  (`sourceReportId`) отвергается для всех ролей, включая super-admin.
  Mock и OpenAPI согласованы. Boundary 38 PASS, mock 4 PASS, isolated
  seeded PostgreSQL integration 10/10 PASS, backend build и targeted lint PASS.
- [ ] Проверить реальное решение апелляции, отзыв блокировки и аудит на
  staging; U03 и pilot NO-GO сохраняются.

## U03 — исторический конфликт при модерации чата, 2026-11-04

- [x] Распространить запрет модерации на стороны закрытых жалоб той же
  переписки. Admin и super-admin не получают конфликтную переписку в
  служебном списке; назначение, чтение admin, продление и решение проверяют
  всю историю. Только текущая pending жалоба даёт ограниченный доступ
  независимому модератору. Boundary 38 PASS, isolated seeded PostgreSQL
  integration 8/8 PASS, backend build и targeted lint PASS.
- [ ] Проверить правило в staging с действительными ролями, сессиями и
  журналом аудита. U03 и pilot NO-GO сохраняются.

## Local gate replay — 2026-10-29

- [x] Backend unit 463 файла / 1722 PASS, isolated seeded integration
  30 файлов / 144 PASS / 1 skip, static security 7/7 и migration filenames
  179/179 PASS. Тестовые контейнеры и файлы убраны.
- [ ] Получить реальные pilot evidence, CI/staging, KMS/restore и browser
  acceptance; `docs/operations/pilot-evidence.json` ещё отсутствует.
  Локальный replay не меняет pilot NO-GO.

## Integration setup — disposable DB, 2026-10-29

- [x] Дописать в README миграции и оба seed шага перед full integration;
  назвать route test по фактической seeded зависимости. Empty-table fallback
  отдельно покрыт unit. Последний full integration 30 файлов / 144 PASS /
  1 skip.

## PostgreSQL schema parity — broadcast photoUrls, 2026-10-29

- [x] Согласовать `AutoCareBroadcastRequest.photoUrls` с миграцией
  PostgreSQL (`text[]` вместо ошибочного `jsonb`): реальный insert с
  непустым массивом и удаление аккаунта теперь проходят на isolated DB.
  Account deletion integration 1/1 PASS; полный seeded backend integration
  30 файлов / 144 PASS / 1 skip.

## U03 — границы привилегированных чатов, 2026-10-29

- [x] Повторить на isolated PostgreSQL новые chat conflict проверки:
  admin список исключает конфликтную переписку, super-admin не решает
  соседнюю жалобу, приватное описание собственной жалобы скрыто;
  сторона жалобы не получает назначение, чтение и продление, независимый
  назначенный модератор сохраняет доступ. Integration 1 файл / 6 тестов PASS.
- [x] Прогнать полный backend unit на 463 файлах / 1722 сценариях и
  isolated PostgreSQL/Redis integration: исправить cleanup MFA fixture,
  который пытался удалить append-only security events без разрешённого
  transaction flag. Targeted MFA integration 2 файла / 5 тестов PASS.
  После исправления `photoUrls` и обязательных seeds полный integration
  30 файлов / 144 PASS / 1 skip. DB replay новых chat conflict
  сценариев выполнен отдельно; staging acceptance остаётся открытым.
- [x] Повторно проверить под lock весь набор pending жалоб той же
  переписки перед решением: super-admin, бывший участник другого дела,
  не может решить соседнее. Boundary 38 PASS; PostgreSQL replay открыт.
- [x] Исключить участника жалобы из назначения модератором, чтения
  приватного request-чата, продления доступа и решения жалобы после смены
  роли. Для admin список скрывает дела конфликтной переписки; super-admin
  не получает приватное описание собственного дела. Boundary 37 PASS;
  PostgreSQL/staging replay открыт.
- [x] Запретить admin/super-admin решение собственной appeal, включая
  chat restriction, под row lock до смены статуса и отзыва блока.
  Boundary suite 6 PASS; PostgreSQL replay открыт.
- [x] Запретить решение собственной provider change request после смены
  owner → admin/super-admin; проверка под row lock до изменения provider и
  outbox. Boundary suite 6 PASS; PostgreSQL replay открыт.
- [x] Запретить admin/super-admin решать собственную catalog-gap заявку
  под row lock до создания определения или смены статуса; независимый
  reviewer может отклонить заявку. Boundary suite 7 PASS.
- [x] Потребовать fresh MFA у admin/super-admin перед 14 маршрутами
  переходов service/broadcast request: сообщения, офферы, смета, перенос,
  подтверждение, отмена и завершение. PostgreSQL negative matrix добавлена.
- [x] Потребовать fresh MFA у admin/super-admin перед 16 provider workspace
  mutations: ресурсы, доступ, catalog/change request, бонусы, отзывы,
  медиа и создание сервиса. PostgreSQL negative matrix добавлена.
- [x] Потребовать fresh MFA у admin/super-admin перед 12 приватными GET
  маршрутами provider workspace, сохранив email verification; негативная
  PostgreSQL матрица добавлена для обеих ролей.
- [x] Потребовать fresh MFA у admin/super-admin перед broadcast detail и
  owner inbox; PostgreSQL negative matrix добавлена для обеих ролей.
- [x] Потребовать fresh MFA у admin/super-admin перед чтением detail и
  timeline заявки, а также owner списка заявок; PostgreSQL negative matrix
  добавлена для обеих ролей. Локальный replay без БД остаётся открытым.
- [x] Закрыть доступ admin к приватному чату через provider membership при
  отсутствии действующего назначенного moderation report; быстрый маршрут
  request → chat-thread отказывает admin/super-admin до чтения БД.
- [x] Проверить отрицательные пути и положительный путь назначенной жалобы:
  chat service boundary 30 PASS, backend build и targeted lint PASS.
- [x] Закрыть legacy request conversation, attachment и WebSocket для
  admin/super-admin; read receipt не меняет состояние. Request boundary
  12 PASS, backend build и targeted lint PASS.
- [x] Защитить `/v1/chats` свежим MFA, ограничить super-admin список
  support/escalation, исключить расширение через provider membership и
  записывать привилегированные чтения в аудит без тем сообщений.
- [x] Защитить admin/super-admin действия с чатами и вложениями свежим MFA;
  mock-список синхронизирован. Unit backend 5 PASS, frontend mock 1 PASS;
  TypeScript, targeted lint и backend build PASS.
- [x] Повторить локальную PostgreSQL/Redis integration: 30 файлов,
  153 PASS / 1 skip. Отдельные frontend step-up/CSV/attachment unit 5/5 PASS.
- [ ] Провести browser/staging replay с реальными привилегированными ролями;
  U03 и pilot NO-GO сохраняются.

## U02 — автомобили автопарка, 2026-10-28

- [x] Привязать label и vehicleSnapshot к vehicle/fleet UUID; не отдавать bindings в API.
- [x] Подготовить migration 178680, bounded compare-write backfill, полный verify и opt-in strict reader. Удаление владельца переподписывает оба обезличенных поля каждой строки.
- [ ] Подтвердить PostgreSQL/browser CI, staging KMS/restore и strict cutover. Общая приёмка U02 остаётся открытой.


## U02 — автопарки, 2026-10-28

- [x] Привязать name и notes к fleet/owner UUID; не отдавать bindings в API.
- [x] Подготовить migration 178679, bounded compare-write backfill, полный verify и opt-in strict reader. Удаление владельца переподписывает обезличенное название и очищает notes/binding; invariant проверяет название.
- [ ] Подтвердить PostgreSQL/browser CI, staging KMS/restore и strict cutover. Поля автомобилей автопарка остаются открытыми.


## U02 — вопросы эксперту, 2026-10-28

- [x] Привязать vehicleSnapshot, symptoms и answer к question/client UUID; не отдавать bindings в API.
- [x] Подготовить migration 178678, bounded compare-write backfill, полный verify и opt-in strict reader. Удаление клиента переподписывает symptoms каждой строки и очищает snapshot/answer с bindings.
- [ ] Подтвердить PostgreSQL/browser CI, staging KMS/restore и strict cutover. Другие зашифрованные поля U02 остаются открытыми.


## U02 — гарантийные обращения, 2026-10-28

- [x] Привязать summary и resolution к claim/request/client/provider UUID и claimType; не отдавать bindings в API.
- [x] Подготовить migration 178677, bounded compare-write backfill, полный verify и opt-in strict reader. Удаление клиента переподписывает summary каждой строки и очищает resolution/binding.
- [ ] Подтвердить PostgreSQL/browser CI, staging KMS/restore и strict cutover. Другие зашифрованные поля U02 остаются открытыми.


## U02 — предложения по рассылке, 2026-10-28

- [x] Привязать offerSnapshot к offer/broadcast/provider/location UUID; не отдавать binding в API.
- [x] Подготовить migration 178676, bounded compare-write backfill, полный verify и opt-in strict reader. Удаление клиента переподписывает redacted snapshot каждой строки и проверяет invariant.
- [ ] Подтвердить PostgreSQL/browser CI, staging KMS/restore и strict cutover. Другие зашифрованные поля U02 остаются открытыми.


## U02 — рассылка заявки сервисам, 2026-10-28

- [x] Привязать issueDescription и vehicleSnapshot к broadcast/client/definition UUID; не отдавать bindings в API.
- [x] Подготовить migration 178675, bounded compare-write backfill, полный verify и opt-in strict reader. Удаление аккаунта переподписывает issueDescription каждой строки и очищает vehicleSnapshot/binding.
- [ ] Подтвердить PostgreSQL/browser CI, staging KMS/restore и strict cutover. Другие зашифрованные поля U02 остаются открытыми.


## U02 — журнал работ по заявке, 2026-10-28

- [x] Привязать title, notes и metadata к event/request UUID и eventType; не отдавать bindings в API.
- [x] Подготовить migration 178674, bounded compare-write backfill, полный verify и opt-in strict reader. Удаление аккаунта переподписывает redacted title/metadata каждой строки и очищает notes/binding.
- [ ] Подтвердить PostgreSQL/browser CI, staging KMS/restore и strict cutover. Другие зашифрованные поля U02 остаются открытыми.


## U02 — заявки на расширение каталога, 2026-10-28

- [x] Привязать labels, comparisonAttributes, rationale и reviewReason к
  gap/requester UUID, nullable provider UUID, двум slug и priceType; API не
  отдаёт bindings.
- [x] Подготовить migration 178673, bounded compare-write backfill, полный
  verify и opt-in strict reader. Удаление аккаунта переподписывает три
  redacted поля отдельно для каждой строки и очищает reviewReason/binding.
- [ ] Подтвердить PostgreSQL/browser CI, staging KMS/restore и strict cutover.
  Другие зашифрованные поля U02 остаются открытыми.

## U02 — тексты апелляций, 2026-10-28

- [x] Привязать reason и decisionReason к appeal/subject/submitter UUID,
  предмету обращения и nullable provider UUID; API не отдаёт bindings.
- [x] Подготовить migration 178672, bounded compare-write backfill, полный
  verify и opt-in strict reader. Удаление аккаунта переподписывает redacted
  reason каждой строки и очищает decisionReason/binding.
- [ ] Подтвердить PostgreSQL/browser CI, staging KMS/restore и strict cutover.
  Другие зашифрованные поля U02 открыты.

## U02 — заявки на изменение профиля сервиса, 2026-10-28

- [x] Привязать payload и reviewReason к request/provider/requester UUID и kind;
  исключить bindings из API и сохранить полный ORM-контекст при решении.
- [x] Подготовить migration 178671, bounded compare-write backfill, полный
  verify и opt-in strict reader. При удалении аккаунта переподписывать
  redacted payload отдельно для каждой строки и очищать reason/binding.
- [ ] Подтвердить PostgreSQL/browser CI, staging KMS/restore и strict cutover.
  Остальные зашифрованные поля U02 открыты.

## U03 — обязательный сеанс для привилегированных токенов, 2026-10-28

- [x] Требовать свежий MFA для оставшихся admin/platform-review mutations
  (модерация, сервисы, каталог, рынки, кабинеты). Backend build, targeted
  lint и полный unit suite 463/1704 PASS; PostgreSQL negative matrix добавлена.
- [x] Выполнить mutation matrix на isolated PostgreSQL: полный admin
  authorization suite 33/33 PASS и общий integration 153 PASS / 1 skip.
- [ ] Повторить mutation matrix на staging с реальными ролями и MFA.

- [x] Требовать свежий MFA перед чтением персональных/операционных admin
  dashboards и очереди отзывов платформы; public market hierarchy не меняется.
  Backend build/targeted lint PASS; negative PostgreSQL matrix добавлена,
  локально не запускалась.
- [x] Проверить admin read matrix на isolated PostgreSQL: полный admin
  authorization suite 33/33 PASS и общий integration 153 PASS / 1 skip.
- [ ] Повторить admin read matrix на staging.

- [x] Добавить свежий MFA перед admin/super-admin чтением жалоб и приватного чата,
  вложений, chat WebSocket и super-admin просмотром заявки; live WebSocket
  перепроверяет свежесть. Unit, backend build и targeted lint PASS 29.10;
  PostgreSQL negative case добавлен, локально не запускался.
- [x] Сохранить JSON код отказа вместо Blob для приватного attachment GET,
  чтобы общий frontend step-up повторил запрос; frontend unit и Next build PASS.
- [x] Повторить локальный PostgreSQL/Redis integration и frontend
  step-up/attachment/CSV unit: 153 PASS / 1 skip и 5/5 PASS соответственно.
- [ ] Проверить browser/staging и остальные чувствительные чтения до приёмки U03.

- [x] Запретить access и refresh без persisted session для текущих
  admin/super-admin, включая токены с устаревшей ролью client.
- [x] Проверить положительный путь с активным сеансом и отказ для двух ролей.
- [x] Реализовать TOTP/recovery и step-up, повторить локальный PostgreSQL/Redis
  integration и frontend transport unit; 153 PASS / 1 skip, 5/5 PASS.
- [ ] Проверить browser/staging сценарии с реальными ролями, внешний
  identity/recovery и операционный rollout до закрытия V2-SEC-02.

## U02 — вторичные поля пользователя, 2026-10-28

- [x] Привязать avatar URL, community display name и preferred city к UUID
  пользователя; включить bindings в частичные ORM выборки.
- [x] Перевести обновление preferred city на блокировку строки и ORM save.
- [x] Подготовить migration 178661, bounded compare-write backfill, verify и
  opt-in strict reader.
- [ ] Подтвердить PostgreSQL/browser CI, staging KMS/restore и strict cutover.


## U02 — привязка полей автомобиля клиента, 2026-10-28

- [x] Привязать четыре зашифрованных поля к UUID автомобиля и владельца;
  исключить служебные подписи из ответа API.
- [x] Подготовить migration 178660, bounded compare-write backfill, полный
  verify и opt-in strict reader.
- [x] PR #38 прошёл PostgreSQL/browser CI и объединён в `dev` как `27953bf`.
- [ ] Подтвердить staging KMS/restore и включить strict после полной проверки.
  Другие зашифрованные поля U02 открыты.

## U02 service request note record binding — 2026-10-27

- [x] Новые примечания заявки привязаны HMAC к request UUID и UUID клиента,
  сервиса, филиала и услуги; ORM отвергает перенос текста и смену scope.
- [x] Подготовить migration 178659, bounded compare-write backfill,
  полный verify и opt-in strict reader. Удаление аккаунта очищает binding.
- [x] PR #37 прошёл PostgreSQL/browser CI и объединён в `dev` как `a90a79b`.
- [ ] Провести staging KMS/restore и включить strict на всех процессах.
  Остальные зашифрованные поля U02 открыты.

## U02 vehicle snapshot record binding — 2026-10-27

- [x] Новые снимки автомобиля привязаны HMAC к request UUID, UUID клиента,
  сервиса, филиала, услуги и nullable vehicle UUID; ORM отвергает перенос
  ciphertext и смену owner/service/vehicle scope.
- [x] Подготовить migration 178658, bounded compare-write backfill,
  полный verify и opt-in strict reader. Удаление аккаунта очищает binding.
- [x] PR #36 прошёл PostgreSQL/browser CI и объединён в `dev` как `f13d72d`.
- [ ] Провести staging KMS/restore и включить
  strict на всех процессах. Остальные зашифрованные поля U02 открыты.

## U02 contact snapshot record binding — 2026-10-27

- [x] Новые контактные снимки привязаны HMAC к request UUID и UUID клиента,
  сервиса, филиала и услуги; ORM отвергает перенос ciphertext и смену scope.
- [x] Подготовить migration 178657, bounded compare-write backfill,
  полный verify и opt-in strict reader. Удаление аккаунта очищает binding.
- [x] PR #35 прошёл PostgreSQL/browser CI и объединён в `dev` как `c637e6b`.
- [ ] Провести staging KMS/restore и включить
  strict на всех процессах. Остальные зашифрованные поля U02 открыты.

## U02 estimate snapshot record binding — 2026-10-27

- [x] Новые сметы привязаны HMAC к request UUID и UUID клиента, сервиса,
  филиала и услуги; ORM отвергает перенос ciphertext и смену scope.
- [x] Подготовить migration 178656, bounded compare-write backfill,
  полный verify и opt-in strict reader. Удаление аккаунта очищает binding.
- [x] Частичная выборка аналитики получает binding и полный scope вместе со
  сметой; regression test проверяет эти поля.
- [x] PR #34 прошёл PostgreSQL/browser CI и объединён в `dev` как `7a7224e`.
- [ ] Провести staging KMS/restore и включить
  strict на всех процессах. Остальные зашифрованные поля U02 открыты.

## U02 accepted quote record binding — 2026-10-27

- [x] Новые принятые котировки привязаны HMAC к request UUID и UUID клиента,
  сервиса, филиала и услуги; ORM отвергает перенос ciphertext и смену scope.
- [x] Подготовить migration 178655, bounded compare-write backfill,
  полный verify и opt-in strict reader. Удаление аккаунта очищает binding.
- [x] PR #33 прошёл PostgreSQL/browser CI и объединён в `dev` как `2edb1b6`.
- [ ] Провести staging KMS/restore и включить
  strict на всех процессах. Остальные зашифрованные поля U02 открыты.

## U02 booking snapshot record binding — 2026-10-26

- [x] Новые booking snapshots привязаны HMAC к request UUID и UUID клиента,
  сервиса, филиала и услуги; ORM отвергает перенос ciphertext и смену scope.
- [x] Подготовить migration 178654, bounded compare-write backfill,
  полный verify и opt-in strict reader. Удаление аккаунта очищает binding.
- [x] PR #32 прошёл PostgreSQL/browser CI и объединён в `dev` как `c4035a9`.
- [ ] Провести staging KMS/restore и включить
  strict на всех процессах. Остальные зашифрованные поля U02 открыты.

## U02 private chat subject binding — 2026-10-26

- [x] Новые темы чатов привязаны HMAC к UUID чата, типу и связям доступа
  request/provider/client/creator; ORM отвергает перенос ciphertext и смену связей.
- [x] Подготовить migration 178653, bounded compare-write backfill,
  полный verify и opt-in strict reader. Анонимизация пересчитывает binding
  каждой темы после удаления клиентских связей.
- [x] PR #31 прошёл PostgreSQL/browser CI и объединён в `dev` как `ec6e2df`.
- [ ] Провести staging KMS/restore и включить strict на всех процессах.
  Остальные зашифрованные поля U02 открыты.

## U02 encrypted service offer binding — 2026-10-26

- [x] Новые предложения получают HMAC по JSON, UUID сообщения, заявки/чата,
  отправителя и виду сообщения; ORM отвергает перенос ciphertext и смену связей.
- [x] Подготовить migration 178652, ограниченный compare-write backfill,
  полный verify и opt-in strict reader; при удалении offer binding очищается.
- [x] PR #29 прошёл PostgreSQL/browser CI и объединён в `dev` как `6ce7be0`.
  Promotion PR #30 открыт для защищённого `main`.
- [ ] Провести staging KMS/restore и включить strict на всех процессах.
  Остальные зашифрованные поля U02 открыты.

## U02 private message body binding — 2026-10-26

- [x] Новые непустые message body привязаны HMAC к UUID сообщения, заявки,
  чата, отправителя и виду сообщения; ORM-чтение отвергает перенос ciphertext или смену
  нешифрованных связей доступа.
- [x] Подготовить migration 178651, bounded compare-write backfill,
  полный verify и opt-in strict reader; при удалении body binding очищается.
- [x] PR #28 прошёл PostgreSQL/browser CI и объединён в `dev` как `f3d06a4`.
- [ ] Провести staging KMS/restore и включить strict на всех процессах.
  Остальные поля U02 открыты.

## U02 user name/phone binding — 2026-10-25

- [x] PR #27 прошёл PostgreSQL/browser CI и объединён в `dev` как `ba04e68`.
  Staging KMS/restore, strict cutover и остальные поля U02 остаются открытыми.
- [x] Для новых users.name/phone сохранять HMAC по расшифрованному значению,
  полю и user UUID; на ORM-чтении отклонять переставленный ciphertext.
- [x] Подготовить migration 178650, bounded compare-write backfill, полный
  verify и opt-in strict reader для старых users; флаг по умолчанию выключен.
- [ ] Выполнить staging KMS/restore и включить strict на всех процессах.
  Остальные поля U02 и pilot NO-GO открыты.

## U02 OAuth subject record binding expansion — 2026-10-25

- [x] Новые OAuth subject envelopes привязаны MAC к identity UUID, user UUID
  и Google/Yandex provider; чтение отвергает перестановку согласованной пары
  blind index + ciphertext между строками.
- [x] Подготовить bounded backfill старых OAuth subjects, полный verify и
  opt-in strict reader. Флаг по умолчанию выключен.
- [x] PR #25 прошёл полный CI и объединён в `dev` как `8351f89`; PR #26
  проверил migration/backfill в CI/PostgreSQL/browser и объединён как `109b07e`.
- [ ] Выполнить staging KMS/restore и cutover. До этого legacy rows читаются;
  остальные поля U02 и pilot NO-GO остаются открытыми.

## U02 outbox binding backfill and strict cutover — 2026-10-25

- [x] PR #23 прошёл полный CI, включая PostgreSQL и browser E2E, и объединён
  в `dev` как `ff48fda`; promotion PR #19 обновлён.
- [x] Подготовить ограниченный возобновляемый перенос legacy outbox recipients
  с JSONB compare-write и checkpoint в одной транзакции на партию.
- [x] Добавить полный verify-проход и opt-in strict reader для outbox;
  флаг по умолчанию выключен.
- [x] PR #24 прошёл полный CI/PostgreSQL/browser E2E и объединён в `dev`
  как `2407982`.
- [ ] Выполнить staging прогон с реальным KMS/restore и переключить strict на
  всех процессах.
  До этого legacy downgrade и остальные поля U02 остаются открытыми.

## U02 outbox record binding expansion — 2026-10-25

- [x] Новые ORM и atomic raw outbox INSERT заранее получают event UUID;
  email/toEmail и recipientName envelopes подписываются с этим UUID.
- [x] При чтении проверяются MAC поля и соответствие сохранённого UUID строке;
  secret redaction сохраняет scope при повторной записи.
- [x] Проверить PostgreSQL/worker цикл в CI; следующий пакет переноса legacy
  событий подготовлен отдельно. U02 остаётся открытым.

## U02 identity email backfill and strict cutover — 2026-10-25

- [x] PR #21 прошёл полный CI, включая PostgreSQL и browser E2E, и объединён
  в `dev` как `d66007c`; promotion PR #19 обновился на новый SHA.
- [x] Подготовить bounded compare-write backfill с durable checkpoint для
  users/invitations; проверять AES, row/provider MAC и blind index до записи.
- [x] Добавить полный verify-проход и opt-in strict reader, который отвергает
  envelopes без binding после подтверждённого cutover.
- [ ] Проверить миграцию и backfill в CI/PostgreSQL, затем применить на staging
  с реальным KMS и восстановлением. До этого strict режим в production не
  включён и U02 остаётся открытым.

## U02 user/invitation email binding expansion — 2026-10-25

- [x] Добавить MAC по ciphertext, row ID и provider ID invitation для новых
  записей, сохранив совместимость старого reader при rolling deployment.
- [x] Проверить перестановку согласованной пары index+ciphertext между строками
  на unit и добавить PostgreSQL integration regression.
- [ ] Выполнить bounded backfill старых email envelopes, затем запретить
  отсутствие binding; защитить прямые SQL и остальные поля. До этого downgrade
  и legacy row swaps сохраняют U02 открытым.

## Защищённое продвижение dev → main — 2026-10-24

- [x] PR #18 прошёл Application CI и объединён в `dev` как `c51eeb5`.
- [x] Подтвердить, что дерево `main` после squash PR #15 совпадает с
  проверенным `dev` `4a16c2d`; записать `main` в историю `dev` без изменения
  файлов проекта.
- [x] Перевести будущие promotion PR на merge commit и добавить контрактную
  проверку, чтобы squash снова не разорвал общую историю веток.
- [ ] Дождаться CI нового `dev` и PR #19, затем обязательного code-owner review
  для защищённого `main`.

## U02 outbox identity integrity — 2026-10-24

- [x] Сверять outbox email/toEmail ciphertext с HMAC index при чтении;
  покрыть mismatch/missing pair unit и PostgreSQL regression.
- [ ] Привязать согласованную пару и recipientName к event ID/owner через
  versioned envelope и staged migration. U02 остаётся открытым.

## CI dependency gate — 2026-10-24

- [x] Обновить четыре уязвимые версии в web lockfile после отказа проверки PR #17;
  локальный npm audit показывает 0.
- [x] Обновить API fast-uri, zod и nodemailer после следующего отказа CI;
  `npm --prefix server audit` показывает 0.
- [x] PR #17 прошёл Application CI и объединён в dev как `0186aa5`.
- [ ] Дождаться push Quality dev SHA и провести защищённое продвижение в main
  с обязательным code-owner review.

## U02 identity integrity — 2026-10-24

- [x] Проверять соответствие расшифрованного email сохранённому HMAC index
  при ORM-чтении users и provider invitations; добавить negative unit и
  PostgreSQL integration test подмены только ciphertext.
- [ ] Ввести versioned row/owner AAD для остальных полей и защитить перенос
  согласованной пары email index + ciphertext; подготовить миграцию/backfill,
  прямые SQL-пути и restore evidence. U02 не закрыт.

## Production KMS — 2026-10-23

- [x] Добавить fail-closed AWS KMS загрузку versioned keyring до API/worker
  startup и TypeORM migrations, конфигурацию Render и негативные тесты.
- [ ] Подтвердить U01 на staging: реальные KMS/IAM, один keyring в API/worker/
  migrations/restore, отказ KMS, restart и восстановление. Не запускать
  provisioning заново для базы с зашифрованными строками.
- [ ] Завершить U02 row/owner AAD и U03 privileged MFA/step-up до pilot GO.

## Продвижение dev → main — 2026-10-23

- [x] Закрепить выбор именно push-события в раннем ожидании Quality по точному
  SHA: PR-событие для того же SHA больше не может завершить этот этап раньше.
  Поздний gate уже требовал оба события. Локальная policy-проверка и негативный
  тест PASS; опубликованный CI на новом кандидате и code-owner review открыты.

## Повторная проверка всех файлов — 2026-10-21

- [x] Инвентаризировать и механически проверить 2 585 tracked files: текст,
  JSON/SVG/YAML/PlantUML, 195 изображений, JS/shell syntax и локальные ссылки.
- [x] Повторить frontend 647/647, backend 1408/1408, lint, Next/Vite builds,
  статические contracts и production fixture leakage; сохранить границы
  в `docs/audits/REPOSITORY_FILE_RECHECK_2026-10-21.md`.
- [x] Повторить 15 прежних synthetic defect cases без устаревшего U14
  assertion; подтвердить открытые U15–U20/N24–N30/N32–N33 без live-DB claims.
- [x] Исправить неверные security claims, неразбираемый YAML и непереносимую
  ссылку на внешний отчёт; обновить `docs/INDEX.md` и coverage evidence.
- [ ] Проверить открытые code blockers и 54 pilot gates на опубликованном
  exact candidate с PostgreSQL+Redis/staging/real users; локальный unit PASS
  не закрывает этот пункт.

## Финальная локальная проверка пилота — 2026-10-21

- [x] Прогнать полные frontend/backend unit suites, lint, production Next real
  build, boundary/design/CI checks, mock leakage и карту PlantUML; результаты
  и пределы зафиксировать в `docs/audits/PILOT_READINESS_RECHECK_2026-10-21.md`.
- [x] Сверить pilot readiness и operations gates, доступность реального pilot
  evidence, migration manifest и свежие npm advisories; зафиксировать NO-GO
  для реальных данных и порядок исправлений.
- [x] U20: заменить stale full-entity writes предпочтений/логина на narrow CAS,
  смену пароля сериализовать row lock и отзывом сессий в одной транзакции;
  пересмотреть остальные UserEntity saves. Unit 1410/1410 и build PASS; PostgreSQL race
  integration добавлен, локально не запущен без server PostgreSQL/Redis.
- [x] U15: единая chat write policy для нового chat API и legacy request
  messages/attachments; admin/superadmin не пишут private request thread.
  Targeted unit 45/45, полный backend unit 1419/1419 и API build PASS;
  реальный HTTP/DB regression ожидает CI.
- [x] U17: доставлять acceptance link письмом через encrypted outbox в одной
  транзакции с invitation; production response не раскрывает token. Unit/build
  PASS; DB/SMTP интеграционная приёмка ожидает CI/staging.
- [x] U18: истечение учитывает FIFO по ближайшему expiresAt и потраченный
  остаток каждого lot; возврат создаёт отдельный бессрочный credit. Unit/build
  PASS; PostgreSQL integration добавлен, но локально не запущен.
- [x] U19: одна каноническая жалоба на заявку, проверка booking state,
  повтор возвращает тот же case; public trust считает только канонические
  открытые cases, неподтверждённый тип не становится moderation violation.
  Unit/build и migration filename PASS; реальная migration/DB gate открыта.
- [x] U21: обновить web/API lockfiles и прямые версии до исправленных;
  оба npm audit 0, `npm ci`, 647/647 web, 1436/1436 API, lint,
  Vite/API/Next real builds и fixture leakage PASS. Integration/E2E/staging
  на exact candidate остаются открыты.
- [ ] Подтвердить
  U01–U03 и остальные 54 pilot gates на точном опубликованном кандидате.

## Повторный UI / security аудит — 2026-10-20

- [x] Сверить remote dev, карту и выбранные UI/security contracts; явно
  перечислить непроверенные документы и ограничения в docs/INDEX.md/evidence.
- [x] Собрать отдельный production Next mock artifact; выполнить 240/240
  route/role/profile cases, сохранить 120 screenshots и targeted interactions.
- [x] Добавить U22/UX16–UX18: wrong-recipient chat draft, clipped report dialog,
  booking time restore и semantic mismatch comparison. Runtime не менять.
- [x] Перепроверить U14/U15/U20 synthetic service/ORM cases, npm audit U21,
  104 security unit tests, 5 source contracts, 5 HTTP CSP samples и API build.
- [x] U22: изолировать composer/pending/offer/cursor/preview по user/request;
  проверить два разных сервиса, A→B→A, failed send, поздний ответ и identity
  switch. Локальный fix branch, unit и production Next mock browser PASS;
  публикация и real-API приёмка отдельно.
- [x] UX16: ограничить высоту ConfirmDialog, дать содержимому прокрутку поверх
  мобильной навигации и перенос действий на узком экране. Production Next mock
  browser: пять viewport, hit-testing обеих кнопок, axe 0, Escape/focus PASS;
  targeted unit 26/26. Real device/zoom и deployed проверка отдельно.
- [x] UX17: восстановить selectedTime из draft; URL имеет приоритет, абсолютная
  дата сервиса сохраняется против перехода через полночь. Недоступный слот
  требует нового выбора и блокирует submit. Unit и production Next mock browser
  PASS; real-API/deployed проверка остаётся отдельно.
- [x] UX18: единый formatter для price types, bookingMode и warranty в карточке,
  таблице и карте; таблица прокручивается внутри мобильной grid column.
  Unit RU/EN и production Next mock browser 1440/360 PASS; публикация и
  real-API/deployed приёмка отдельно.
- [x] U14: raw outbox enqueue применяет шифрующий transformer до INSERT;
  миграция 178642 backfill шифрует legacy email/name. Unit 13/13,
  API build, 140 миграций на собственной disposable PostgreSQL16 и raw JSONB /
  retry / account-deletion index smoke PASS. Production backfill отдельно.

## Карта PlantUML — 2026-10-15

- [x] Создать `docs/diagrams/` с 9 схемами текущего dev: система/runtime,
  frontend/backend, данные, заявки, auth, outbox и privacy boundaries.
- [x] Добавить task-to-file index, source fingerprints и scoped drift checker;
  привязать первый просмотр к карте через repository/workspace AGENTS.
- [x] Завершить local PlantUML syntax/render и проверку previews/links; сохранить
  verification metadata вместе с картой. Ранее сделанные audit-файлы сохранить.

## Дополнение аудита — 2026-10-13

- [x] Сверить текущую ветку `origin/dev` и рабочий реестр, добавить три
  подтверждённые source-based находки N21–N23 с последствиями, приёмкой и
  ограничением проверки в `docs/audits/FULL_PROJECT_AUDIT_2026-10-03.md`.
- [x] Углублённый аудит локального dev `8840ae8`: U14–U20/N24–N34,
  16 synthetic reproductions, browser failure/metadata checks, unit/build/lint
  и tooling coverage. Отчёт: `docs/audits/DEEP_PROJECT_AUDIT_2026-10-13.md`.
- [x] Продолжение на собственных PostgreSQL17/Redis7: 139 migrations,
  23/88 integration без skip, 10 реальных defect cases, 30 VALIDATE,
  encrypted backup/restore 76 tables, PG/Redis multi-process smoke, 29/29
  production real E2E, 17/17 metadata + 17/17 JS + 5 CSP; load samples.
  Remote dev равен baseline; PR CI action_required не заявлен PASS.
  Отчёт: `docs/audits/RUNTIME_VERIFICATION_2026-10-13.md`.
- [x] U21: обновлены vulnerable dependency entries в обоих lockfiles,
  audit/build/unit и real-mode Next artifact PASS; integration/real E2E
  ожидают PostgreSQL/Redis и staging exact candidate.
- [x] U15: единая private write policy для request/chat messages и attachments;
  локальные unit/сборка PASS, real-stack acceptance открыта.
- [x] U20: narrow/CAS user writes и row locks для security transitions;
  PostgreSQL race acceptance остаётся до запуска integration в CI/staging.
- [x] U18: корректное истечение bonus lots по остатку; real-DB gate открыт.
- [x] U19: уникальные guarantee cases и отделение complaint от доказанного
  нарушения в trust score; real-DB gate открыт.
- [x] U16: searchable HMAC index для encrypted evidence reference;
  backfill migration и unit/API build PASS, PostgreSQL lookup открыт.
- [x] U17: production invite delivery подготовлена через encrypted outbox;
  фактическая SMTP доставка и published acceptance остаются открыты.
- [x] N26: единый 72-byte UTF-8 limit на создание и проверку bcrypt пароля;
  длинные legacy secrets требуют email reset. Unit/build PASS, deployed recovery
  flow открыт.
- [x] N28: denied `sessionStorage` не прерывает in-memory auth cleanup;
  expiry hint использует безопасный fallback. Unit/type/lint PASS, browser
  denial на опубликованном кандидате открыт.
- [x] N24: review row lock, revision-scoped moderation evidence and stale
  decision guard; unit/build/frontend tests PASS, PostgreSQL race gate open.
- [x] N25: due trust queue with NULLS FIRST, successful scan watermark and
  failed-provider retry; unit/build PASS, PostgreSQL scheduling gate open.
- [x] N30: последние 50 quote revisions сохраняют current в конце истории;
  проверка 51-й версии и stale decision добавлена, PostgreSQL gate открыт.
- [x] N32: notification identity включает quote ID, retry одной версии
  дедуплицируется; PostgreSQL/outbox delivery gate открыт.
- [x] N27: AST runtime-boundary guard покрывает зарегистрированные domain
  factories (136 endpoints), отказывает при пропущенном transform или нулевом
  coverage; negative fixtures и CI step PASS локально.
- [x] N31: обновлены threat/Render fixtures; полный root tooling inventory
  (172 tests) включён в обязательный `quality:backend`. Локальный suite PASS,
  опубликованный CI ещё открыт.
- [x] N29: для новых сессий absolute expiry согласован с JWT/cookie; unit и
  build PASS, PostgreSQL rotation integration ожидает среды с БД.
- [x] N33: parsing/timeout/5xx показывают локализованный текст с retry;
  централизованная клиентская telemetry остаётся открытой.
- [x] N34: SeoHead на уровне маршрутизатора и общая server/client политика
  auth copy/noindex; SEO quality guard сверяет вынесенную shared policy;
  browser chain после публикации остаётся открытым.
- [x] N21: полный статусный backlog считается SQL-агрегацией; bounded анализ
  аномалий/калибровки помечен в API и интерфейсе. Server unit/build, web
  focused test/lint/build PASS; повторная проверка >1000 на PostgreSQL ожидает
  доступной БД.
- [x] N22: единая политика первого ответа для owner analytics, admin quality
  и public trust score; негативные случаи system/чужой филиал/отзыв доступа/
  ответ до заявки покрыты unit. Историческая семантика использует актуальное
  membership, пока нет audit intervals; PostgreSQL flow остаётся открытым.
- [x] N23 (код): cursor pages и batch hydration списка заявок, legacy array
  cap 100, bounded request/message scan и SQL aggregates для аналитики.
  Частичные UI счётчики помечены `+` и пояснением. PostgreSQL >1000,
  query plan, latency/память и production budget остаются отдельной приёмкой;
  приоритетную серверную выборку старых активных заявок нужно добавить для пилота.
- [x] CI secret scan: исторический SHA-256 `npm-api-audit.json` подтверждён
  хэшем evidence-файла; точечный fingerprint внесён в `.gitleaksignore`.
  Новый exact-candidate CI должен подтвердить результат.

## Дополнение после публикации — 2026-10-04

- [x] PR #14 слит в protected main; tree equality, push/PR Quality и promotion PASS.
- [x] UX15: accessible onboarding progress group; отдельный локальный коммит.
- [x] QA02: verified role/locale/theme, обычный admin и client/owner onboarding;
  240/240, 120 screenshots, full axe, build/types/lint и 635 unit PASS.
- [ ] Опубликовать дополнительные UX15/QA02 следующей порцией по новому
  указанию пользователя «доделывай»: один atomic push feature/dev, protected
  dev→main PR и обязательные exact-candidate CI. Фактический результат —
  PR/Actions/publication.json; основной checkout сохраняется без изменений.

## Автономная UI/UX-порция — 2026-10-04

- [x] U08: mock graph, login fixtures и demo favorites исключены из real Next/Vite;
  Next guard сканирует static/server JS, HTML/RSC; 8 positive/negative tests PASS.
- [x] UX01: actionable event readiness, delayed-query Enter/Space regression; 6/6 browser first-attempt PASS без retries/увеличения timeout.
- [x] UX02–UX10, UX12–UX14: modal semantics/focus/layer, main/landmarks,
  tablet sign-in label, contrast, vehicle header, guest real favorites, unique SVG
  IDs, semantic groups и clipped toolbar исправлены отдельными коммитами.
- [x] UI/UX 200/200 и 100 screenshots; mock 192/192 + финальные targeted 18/18;
  real production Next 29/29, Vite PWA 12/12, responsive 30/30, unit 196/635,
  full ESLint/types/builds, 17 metadata + 17 initial JS, HTTP/browser CSP PASS.
- [x] UX11: 44px touch recommendation и внешние device/screen-reader/CWV
  ограничения записаны; отложенные 10 дизайнов и U01/U02/U03/N09 сохраняются.
- [x] DOC01: published N11 PR #12 / выбранные 36 дизайнов PR #13 актуализированы.

Публикация этой порции: один atomic push feature/dev и protected PR main;
actual exact-candidate CI/source/main evidence — PR/Actions и publication.json
в `ui-ux-audit-2026-10-04` локального workspace. Все implementation шаги завершены;
внешний pilot GO/NO-GO не изменяется локальной UI/UX-приёмкой.

Реестр: `docs/audits/UI_UX_AUTONOMOUS_2026-10-04.md`.

## N11 — разделение ответственностей, 2026-10-04

- [x] Заявки: отдельные создание/чтение, переписка, сметы, расписание,
  переходы, вложения, доступ и DTO; исходные транзакции сохранены.
- [x] Каталог и сервисы: discovery/geo/markets, профиль, ресурсы, media,
  настройки и review workflows.
- [x] Чаты: сообщения, вложения, reports, назначения и санкции с общим access policy.
- [x] Frontend: 136 endpoint bodies и 212 DTO/schema declarations перенесены
  в доменные модули; единая RTK registration и прежние hooks сохранены.
- [x] MSW: 244 callbacks в 18 route families, единое состояние и прежний
  порядок; contract checks читают зарегистрированные handler modules.
- [x] Strict types, ESLint, Next/backend builds, frontend 189/609,
  backend unit 387/1406, isolated PostgreSQL integration 23/88 и full 410/1494 PASS.
- [x] Полные mock browser scenarios: 171 PASS, первый запуск, desktop/tablet/mobile (18.8m).
- [x] Protected dev→main: PR #12 merged `955b12a`, оба Quality events PASS.
- [x] Визуальный обзор: 46 пар; выбранные 36 реализованы и опубликованы
  PR #13 (`3ab9661`). Остальные 10 вариантов остаются отложенными.

Карта: `docs/architecture/AUTOCARE_RESPONSIBILITIES.md`. Каждый implementation
шаг — отдельный коммит; весь N11 пакет — одним push. Исходная dirty-копия не
используется для работы. Новые дизайн-находки фиксируются в отдельном обзоре.

N11 step 2: discovery/catalog/provider management/reviews получили 14 отдельных
ответственностей; токены исходных 58 declarations, сборка и регрессии сохранены.

N11 step 3: chat mutations/attachments/report decisions/assignments/blocks
разделены на 11 модулей с прямыми imports общей политики доступа. PostgreSQL,
unit и TypeScript PASS; исходные 40 declarations сохранены.

N11 step 4: API types/schemas/endpoint factories разделены по 10 доменам;
единственная registration сохраняет cache identity, original hooks и transforms.
212 DTO/schema + 136 endpoint token comparisons и frontend 609 PASS.

N11 step 5: MSW workflows в 18 группах с общей fixture initialization и
оригинальными ordinal priorities. Все 244 route declarations по прежнему
проверяются parity/snapshot guards; новая regression ловит modular drift.

## Несрочный пакет аудита — 2026-10-03, один итоговый push

Пользователь разрешил выполнить несрочные N01–N20 отдельными коммитами и
отправить пакет одним push. Основной агент явно допущен к frontend work;
публичных контактных каналов пока нет. Design lock и внешние pilot gates сохраняются.

- [x] N18: безопасная загрузка backup dotenv с allowlist и сохранением пробелов;
  17 synthetic parser/backup/restore tests PASS. Публикация ожидает весь пакет.
- [x] N19: required-only bounded promotion wait с обоими Quality events и
  точным head SHA; 12 runner/policy tests PASS. Live replay ожидает общий push.
- [x] N15: официальные action refs закреплены полными SHA, CI mutable-ref guard
  и 3 tests PASS; provenance/update procedure записаны, permissions сохранены.
- [x] N05: nonce CSP в production Next; исправлена composite-extension detection
  Next 16.3.6, 7 runtime samples и 6 policy/checker tests PASS, CI HTTP guard.
- [x] N06: Next initial-route raw/gzip budgets на выбранном artifact; 17 HTTP
  metadata + 17 JS checks и 10 checker tests PASS. Device Core Web Vitals открыты.
- [x] N12: SQL scope до LIMIT; реальный PostgreSQL regression older-match за 120
  чужими requests PASS. Quotes исправлены после воспроизведения; integration 23/88 PASS.
- [x] N04: bounded scoped chats, SQL unread aggregation и batch summaries;
  legacy array/explicit page/invalid limit/branch HTTP regressions PASS (23/88 integration).
- [x] N05 browser regression: parser-inserted inline payload и foreign WebSocket
  заблокированы на production Next после hydration; 26 existing real cases + 1 CSP PASS.
- [x] N01/N02: portable canonical rules, актуальная disposition исторических audits.
- [x] N03: неподтверждённый production Next PWA claim снят; compatibility 12 PASS.
- [x] N07/N08: whole-frontend strict; HMAC exact email и bounded partial search.
- [x] N10: отсутствие public contacts подтверждено владельцем; footer/year и
  automotive copy launch locales исправлены без изменения дизайна.
- [x] N13/N14: manifest-aware SEO, automatic test profiles и собственный admin
  concurrency fixture; disposable PostgreSQL integration 23/88 PASS без skip.
- [x] N16/N17: полный root/server audit 0; идентичный MIT CSS сохранён; mock privacy parity.
- [x] N20: 171 mock E2E first-attempt PASS; отдельно 9 strict-MSW city repeats PASS.
- [ ] N09: engine/runbook готовы, production DB adapter и масштабный rollout
  ожидают U01/U02 key/envelope решения и recovery evidence.
- [x] N11: завершён дополнительной порцией 04.10; карта responsibilities и
  полная локальная regression-приёмка находятся выше.

Итог локальной приёмки пакета: frontend 189/609; backend unit 387/1406;
backend full с isolated DB 410/1494; integration 23/88 без skip; migrations,
seed/integrity и PostgreSQL multi-process smoke PASS. Next mock/real, Vite,
ESLint/strict types/server build и contracts PASS; 17 HTTP metadata + 17 initial
JS budgets PASS; 26 existing real-API + 1 CSP case и 12 PWA compatibility PASS.
Primary dirty hashes 3/3 unchanged. Одно общее отправление feature/dev, затем
protected dev→main PR по exact-candidate Quality; remote evidence фиксируется
в PR/Actions. External NO-GO/54-gate denominator сохраняются.

> Status: historical implementation roadmap
>
> Updated: 2026-09-05 (historical roadmap; final audit completed)
>
> **Canonical local-MVP and pilot go/no-go plan:**
> [`docs/operations/PILOT_SCOPE_FREEZE.md`](docs/operations/PILOT_SCOPE_FREEZE.md), v2.0.
> This file remains a historical implementation timeline only.
>
> Architecture source of truth: `ARCHITECTURE.md`
>
> Git flow: `main` is production; active implementation branch is `dev`; all
> reviewed implementation commits are pushed only to `dev`
>
> Latest verification (2026-09-07, current published feature branch): the branch is
> published and clean; frontend unit tests pass at **151 files / 480 tests** and
> the backend pilot-focused unit profile passes **291 files / 1051 tests**. The
> autonomous 100-item execution plan remains **93 complete / 7 partial**; the
> separate next-plan contract is **100/100**. These figures are local evidence
> and do not override the canonical external NO-GO gates.

## Final audit handoff — 2026-09-05

- [x] Classified the same 54 gates by urgency and SELF/JOINT/USER ownership in
  [PILOT_TASK_ALLOCATION.md](docs/operations/PILOT_TASK_ALLOCATION.md), without
  adding product gates. Cumulative execution is separate from current GO/NO-GO;
  necessary extras use separate fixed batches, optional features have no readiness percentage.
- [x] Consolidated release, backend/security and frontend read-only audits in
  [FINAL_PROJECT_AUDIT_2026-09-05.md](docs/operations/FINAL_PROJECT_AUDIT_2026-09-05.md).
- [x] Replaced the readiness baseline with 54 fixed, versioned V2 gates;
  documented acceptance evidence, execution order, external owners and NO-GO.
- [x] Corrected primary handoff/security documents: platform commercial features
  are excluded; configured backups and production protection are not proven.
- [x] Closed the local code slice for CHANGE-C004/C010: availability slots now
  carry the service-local instant as `startsAt`, the request form submits that
  server value without browser timezone arithmetic, and malformed URL dates are
  bounded, normalized and recoverable. Frontend/backend tests, lint, builds and
  API/OpenAPI parity checks pass in the current working tree.
- [x] Added local browser-level evidence for CHANGE-C004/C010: a real Chrome
  context in `America/New_York` preserved the provider `Europe/Moscow` label and
  submitted the selected 10:00 service-local slot as the expected UTC instant;
  staging replay and pilot acceptance remain external.
- [x] Closed the local code slice for CHANGE-C001: both private chat WebSocket
  routes revalidate the session and resource authorization before delivery and
  on heartbeat; revoked, blocked, deleted or expired access fails closed and
  removes the subscription. Gateway regression tests and backend build pass;
  two-replica Redis replay remains release evidence.
- [x] Closed the local code slice for CHANGE-C002/C003: quote accept/decline
  carries and checks the client-visible quote revision inside the transaction,
  while account-deletion cancellation locks the request row and preserves
  terminal-state idempotency. Focused policy tests and backend build pass;
  PostgreSQL stale-quote and deletion interleavings remain integration evidence.
- [x] Closed the local code slice for CHANGE-C009: logout clears credentials,
  CSRF, private RTK/PWA state and mock identity before awaiting the server; a
  credential-generation guard prevents a late refresh from restoring the old
  account. Focused auth-token regression and lint/build checks pass; browser
  offline/500 and A→B replay remain release evidence.
- [x] Closed the local code slice for CHANGE-C014: request drafts are scoped by
  account/provider/location/offering/vehicle and persist only appointment
  fields; duplicate submits are guarded, idempotency is context-bound, and
  late create/upload completions are ignored after context changes. Parser,
  request-form, lint and Next build checks pass; slow browser replay remains
  release evidence.
- [x] Added local browser evidence for CHANGE-C009 identity isolation: UI logout
  cleared the mock session, client A switched to owner B, and Back navigation did
  not restore A's private profile; real API/staging replay remains external.
- [x] Repaired the Vite/Rolldown bundle-splitting contract: React, Redux/RTK and
  UI runtime groups now win over the API group by explicit priority, restoring a
  separate `state-runtime` chunk. `build:vite`, bundle-splitting and performance
  budget checks pass without raising limits.
- [x] Rechecked active runtime boundaries and demo safety: Bookly/payment legacy
  guards, legacy file classification, Render production config and fixture-scoped
  demo reset all pass; deployed artifact inventory remains external.
- [x] Separated the neutral service catalog and preview fixtures from mock
  provider profile runtime imports. Home, favorites and MSW consumers no longer
  pull profile-only contact fixtures; `check:production-fixture-leakage` scans
  every generated JS asset, with no lazy-chunk exception. Deployed artifact
  inventory remains release evidence.
- [x] Replayed the mock browser regression after the boundary refactor: the first
  full run was 166/168 because two mobile cold-start readiness checks timed out;
  the exact two filtered scenarios then passed 2/2. Keep the transient harness
  caveat explicit until a stable CI runner produces one clean full run.
- [x] Stabilized those two mobile readiness assertions with bounded hydration
  waits in the test harness; strict shell, overflow and localized-content checks
  remain unchanged, and the targeted replay is 2/2 PASS.
- [x] Replaced admin/profile review mock provider lookups with API-native provider
  labels, added the same field to the mock/real review contract, and tightened
  fixture scanning across all JS assets. No generated JS asset retains contact
  fixtures; frontend 151/480 and backend 288/1043 suites pass.
- [x] Replayed the complete browser suite after the preview/profile fixture split:
  167/168 passed on the first run, the only mobile long-label cold-start case
  passed 1/1 on exact rerun, and the caveat remains explicit until a stable CI
  runner produces one clean 168/168 run.
- [x] Rechecked local interaction, discovery-form, PWA update, Next route/runtime
  and SEO contracts; all repository checks pass. Lighthouse and rendered
  production HTML remain explicitly manual deployed-URL gates.
- [x] Replayed PWA preview and visual baselines after the fixture split: 12/12
  PWA cases and 18/18 visual cases pass across desktop/tablet/mobile; real-device
  assistive technology and deployed sign-off remain external.
- [x] Removed the remaining cold-start harness flake by giving the mobile
  long-label matrix its own bounded 120-second test budget; the full mock browser
  suite now passes 168/168 across desktop/mobile/tablet without changing product
  assertions.
- [x] Ran the canonical `check:local-mvp` gate on commit `59b2675e829c`; all
  local lint, tests, builds, API/security/contracts, backup/media, accessibility,
  concurrency, SEO and responsive checks pass. Deployment and manual evidence
  remain separate gates.
- [x] Ran the production operations preflight: worker/outbox, backup, alerts,
  rollback/migration and Redis fail-closed contracts pass. Runtime secrets,
  SMTP/S3/ClamAV, staging endpoint and external rehearsals remain blocked or
  manual; no credentials were invented.
- [x] Rechecked autonomous pilot-plan contracts: the main 100-item execution
  plan is 93 complete / 7 partial, while the separate strict next-plan is 100/100
  complete. Keep both metrics separate from the 54 canonical launch gates.
- [x] Replayed the backend unit profile: 288 files / 1043 tests pass, including
  authorization, input policies, concurrency, outbox, media, deletion and
  Redis fail-closed cases; real infrastructure replays remain external.
- [x] Rechecked security headers, Render production config, fixture-scoped demo
  reset, Bookly/payment runtime guards and legacy cleanup/migration inventory;
  all repository contracts pass and historical migrations remain preserved.
- [x] Hardened demo reset with fixture-scoped outbox cleanup for current demo
  user/booking/request IDs and demo emails; static reset checks are 4/4 and the
  backend build/unit profile remains green. A fresh `check:local-mvp` passes all
  local checks; real API browser replay is 25/25 PASS with no new dead-letter
  events in the post-replay window. The historical 106-row backlog and missing
  Redis/SMTP operations remain release blockers and were not manually cleared.
- [x] Revalidated the dependency surface: build/CLI-only packages are dev-only,
  `react-router` and Vite are patched, `concurrently` no longer pulls the
  critical shell-quote advisory, and web/server production audits report 0
  vulnerabilities. `npm ci --dry-run`, Vite/Next builds, lint, frontend tests
  and `check:local-mvp` pass; dev-only transitive tooling findings remain
  separately tracked and do not change production-scope evidence.
- [x] Repaired the React Router transition compatibility boundary by replacing
  the obsolete transition prop with supported `useTransitions={false}` in both
  entrypoints. Targeted real logout/owner legacy coverage is 3/3 PASS and the
  final full real API browser replay is 25/25 PASS; readiness remains locally
  degraded only for unconfigured Redis and 106 historical dead-letter rows.
- [x] Added a shell-free Router compatibility contract and negative regression
  test; both entrypoints reject the removed `unstable_useTransitions` prop, and
  the two checks now run inside `check:local-mvp`.
- [x] Replayed visual regression after the Router guard: desktop/tablet/mobile
  Chromium is 18/18 PASS with unchanged baselines; real-device and deployed
  visual evidence remain separate pilot gates.
- [x] Added and replayed a real-browser malformed request-date regression: the
  request page remains usable and removes the invalid date query (1/1 PASS).
  The subsequent full real API replay is 26/26 PASS; after the worker interval
  outbox returned to pending=0 with 106 historical dead-letter rows. Full
  booking/timezone and staging evidence remain separate gates.
- [x] Repaired the frontend performance budget without changing its limits:
  vendor splitting now stays below the 300 kB chunk ceiling, and login plus
  OAuth callback share one deferred auth route bundle. The rebuilt artifact
  has 90/90 JS assets, a 152.0 kB entry, 230.0 kB largest non-entry chunk,
  75.5 kB largest locale and 166.3 kB CSS; performance and bundle-splitting
  contracts pass. Full real API replay remains 26/26 PASS.
- [x] Rechecked production operations, pilot evidence and SEO boundaries:
  Docker plus all six repository operations contracts pass, the pilot evidence
  toolkit passes, and SEO budgets/prerender/metadata checks pass for 12 local
  HTML routes. The preflight still reports 8 missing configuration gates and
  6 manual rehearsals; pilot evidence and metrics fail closed without real
  anonymized source rows, while deployed Lighthouse/HTML and staging remain
  external.
- [x] Fixed the server pilot-evidence runner's relative-path boundary: default
  evidence is now resolved from the repository root when invoked via
  `npm --prefix server`, while explicit absolute paths remain unchanged. Added
  3/3 path-resolution regressions and verified the server build; missing real
  anonymized evidence still blocks acceptance by design.
- [x] Added the pilot-evidence path regression to the curated backend unit
  profile. Fresh `npm run test:server:unit` now passes **290 files / 1049 tests**;
  expected Redis-unavailable logs remain fail-closed coverage. Real anonymized
  pilot rows and staging acceptance remain external.
- [x] Replayed the local Docker-backed database boundary: schema check and
  idempotent migration smoke pass through migration 216; AutoCare integrity
  checks 42 critical tables with zero ownership/context violations, and the
  deletion-retention rehearsal passes for zero completed rows. This remains
  synthetic local evidence and does not replace Redis fail-closed, S3/SMTP,
  staging or real-participant evidence.
- [x] Replayed the Redis probe under a process-only synthetic production
  configuration: local Docker Redis returned `status=pass` with
  `mode=fail-closed` and the bounded timeout. No secrets were persisted; the
  multi-process outage/reconnect and external worker/alert rehearsals remain
  open.
- [x] Added the root integration-test wrapper and replayed the Docker-backed
  server profile: **14 test files / 63 tests pass**, including AutoCare
  discovery bounds and authorization/ownership route coverage. This is local
  synthetic evidence; staging, production credentials and real-participant
  acceptance remain external.
- [x] Added a cross-process Redis limiter smoke and root wrapper. Two independent
  workers sharing one synthetic bucket produce exactly one allowed and one
  denied result, with cleanup verified; the existing two-subscriber realtime
  smoke also passes. Staging outage/reconnect and production Redis evidence
  remain external.
- [x] Extended the Docker PostgreSQL account-deletion retention fixture with a
  repeated terminal `Completed` call and a second full invariant check. The
  targeted integration passes **1/1** with zero invariant counters; staging
  restore/storage replay and operational retention evidence remain external.
- [x] Added the local release-provenance slice for CHANGE-C005/C006/C007/C008:
  local reports bind full commit and dirty-manifest hashes; promotion fails closed
  without signed mandatory-gate evidence and an operator-supplied applied-migration
  checksum manifest; migration sources are compared by per-file SHA-256; CI real
  API browser smoke uses production Next build/start. External release replay and
  approvals remain open evidence.
- [x] Closed the local policy slice for CHANGE-C013: suspended providers no
  longer receive normal workspace/WS authorization, while the owner-only appeal
  path remains available for recovery and is separately audited. Negative policy
  tests and backend build pass; staging role/branch replay remains evidence.
- [x] Closed the local evidence slice for CHANGE-C011/C012: anonymized pilot
  CSV rows reject duplicate actor/journey IDs, aggregate metrics are recomputed
  from those rows, and the combined gate enforces the approved response/confirmation
  thresholds. It still requires real staging/production evidence and owner review.
- [x] Hardened CHANGE-C012 reliability aggregation: provider responses are
  attributed only to the request owner or an active provider membership scoped to
  the request location, system/client/out-of-order messages are excluded, and
  the earliest valid response is selected independent of input ordering. Added
  owner/manager/staff and branch-isolation regression coverage; real pilot SLO
  evidence remains external.
- [ ] Implement the remaining recorded CHANGE-C findings, starting with
  staging/runtime evidence, applied-migration reconciliation and manual/legal
  acceptance; the local code slices still require release-candidate replay evidence.
- [ ] Complete staging, data protection, manual/legal acceptance and real pilot
  evidence. No real-data pilot approval follows from local checks alone.

## Autonomous pilot follow-up — 2026-09-06

- [x] Corrected the provider-review layout: cards preserve the existing visual
  system while their service label and publication date stay anchored to the
  lower edge whether review photos are present or absent. The rating summary
  now occupies the available content width.
- [x] Aligned the provider-page main content with the public chrome container:
  desktop content uses the same maximum width and horizontal gutters as the
  public header, while its internal two-column booking layout is unchanged.
- [x] Unified Leaflet map theming across results, owner, provider-location and
  cabinet maps: light theme uses normal keyless OSM tiles, dark theme uses a
  moderated night profile, and provider-location tiles now share the one-shot
  keyless fallback.
- [x] Restored visible OpenStreetMap attribution on every Leaflet surface,
  including provider and owner maps that previously disabled Leaflet's
  attribution control; light and dark variants keep the text readable.
- [x] Added an append-only `user_data_exported` audit event for self-service
  data exports. It records only actor/target/request provenance and no export
  payload, private attachment metadata or content-derived values.
- [x] Hardened the self-service data export: private attachment storage keys and
  content checksums are omitted, while the export-level integrity checksum is
  retained. Regression coverage preserves the no-store/bounded export contract.
- [x] Hardened pilot quality metrics so catalog and supply coverage only use
  active providers, their locations, active service definitions and attached
  offers; orphan/inactive records no longer inflate public coverage.
- [x] Added valid-price-range validation for quality metrics, with regressions
  for negative, inverted and non-finite price values.
- [x] Expanded the pilot-focused backend unit profile by 12 pure contract
  suites. The profile now passes **288 files / 1042 tests**; the complete
  backend suite now passes **371 files / 1246 tests**.
- [x] Refreshed local evidence and the 100-step execution batch without
  changing the canonical V2 gate denominator or its NO-GO external gates.

Historical commercial phases below are superseded and confer no implementation
authority. Historical task checkmarks are evidence of their own date/scope only.

## 1. Purpose of this plan

AutoCare Hub is a web-first aggregator for automotive services: general repair
shops, tire services, oil-change services, diagnostics, detailing, car washes,
body repair, painting, air-conditioning work, and related categories.

The product is being created from a legacy cabinet-booking baseline. This is not
a greenfield repository: the copied project already contains a production-oriented React
frontend, Fastify backend, PostgreSQL migrations, authentication, roles,
bookings, reviews, notifications, audit logs, uploads, CI checks, Redis support,
and operational tooling. The plan therefore separates reusable platform
infrastructure from legacy cabinet-rental and booking-payment domain code.

The delivery order is:

1. approve product and architecture documents;
2. approve the AutoCare Hub design direction and screen mocks;
3. replace the legacy domain with the automotive-service domain;
4. ship and stabilize the responsive web application;
5. complete the local quality gate and data-security pilot gate;
6. start iOS and Android only after the mobile-readiness gate passes.

All implementation pushes target `dev` or a feature branch. No push, merge or
deployment to production `main` happens before the user reviews the local
diff/commit and explicitly approves that action.

## 1.1 Approved competitor-parity expansion (2026-08-14)

The product owner approved implementation of the full competitor-parity set.
These features extend the AutoCare roadmap without changing the first-release
payment boundary: repair and service payment remains directly between the
customer and provider.

- [x] Fair-price benchmark: market/service/vehicle-aware range with an
  explainable parts + labour basis; always labelled as an estimate.
- [x] Structured quotes: parts, labour, consumables, tax/fees, validity,
  price-lock state and immutable accepted snapshot.
- [x] Multi-provider request: broadcast one request to matched providers,
  receive bounded offers, compare them and close the request without spam.
- [~] Guided issue intake: symptoms, photos and VIN become clarifying
  questions and suggested service categories before provider selection.
- [~] Mobile and pickup workflows: coverage areas, dispatch state, ETA,
  hand-off notes and proof-of-delivery for mobile mechanics and towing.
- [~] Repair timeline and photo report: milestones, approvals, before/after
  media, customer-visible updates and immutable event history.
- [x] Trust evidence: documents, qualifications, insurance, expiry dates,
  verification reasons, periodic reassessment and transparent explanations.
- [~] AutoCare guarantee: separate provider warranty from optional platform
  guarantee with claim, evidence, escalation and resolution states.
- [~] Verified reviews: completed-visit eligibility, one-review-per-service,
  photos, revision after resolution, anti-fraud, moderation and replies.
- [~] Scheduling completion: timezone-aware availability, specialist/resource
  selection, overlap/no-show protection, reschedule/cancel/rebook and reminders.
- [x] Expert help: moderated automotive Q&A and symptom guidance, separated
  from a provider diagnosis or repair promise.
- [x] Fleet and partner tools: multi-vehicle fleet workspace, approvals,
  reporting and a versioned partner API after consumer workflows stabilize.

Online payment, preauthorisation and platform collection of repair money remain
explicitly out of scope until a separate legal and product decision reopens it.

`[x]` means the endpoint, browser mock, seed data and at least one user-facing
flow are wired. `[~]` means the first contract and persistence foundation is
ready, while the remaining production workflow still needs its dedicated slice
(for example dispatch hand-off, media moderation or resource-level scheduling).

## 2. Confirmed product decisions

- [x] The product name is AutoCare Hub.
- [x] It is an aggregator of automotive service businesses and locations.
- [x] The first usable product is a responsive browser application.
- [x] Native iOS and Android development starts only after the web product is
  stable and the shared API is ready.
- [x] Customers compare equivalent offers by price, rating, reviews, distance,
  included work, warranty, and availability.
- [x] The marketplace needs a transparent trust layer: reliable providers can
  earn a quality badge and additional organic visibility, while clients get
  enough verified signals to avoid repeatedly poor or dishonest services. A
  deterministic score policy, persisted provider score/badge fields, bounded
  worker reassessment, aggregate calibration cohorts, deterministic rollout
  controls, appeal withdrawal and moderator evidence queue now exist. Production
  calibration remains a release gate against real pilot data.
- [x] Providers can communicate with customers about a specific service.
- [x] Customers can attach photos of damage or the vehicle to an inquiry.
- [x] Providers can respond with a detailed estimate/quote.
- [x] Providers can run customer bonus programs.
- [x] Provider access is free during the first acquisition phase.
- [x] Later monetization uses provider subscriptions for configurable periods.
- [x] A super admin can grant subscription access manually.
- [x] A super admin can create subscription promo codes and discounts.
- [x] Native clients must use the same backend domain and versioned API as web.
- [x] Launch coverage includes Russia (first million-plus city), Spain and
  Moldova/Transnistria with a data-driven country/city registry.
- [x] Interface locale is independent from service location; Russian, Spanish,
  Romanian and English are the first maintained packs with an extensible
  world-locale model.
- [x] Deployment capabilities are selected by one environment profile,
  `VITE_DEPLOYMENT_MARKET` (`ru`, `global`, and future market profiles). The
  profile controls which authentication providers and market-specific UI
  actions are shown: for example, `ru` hides Google sign-in while `global`
  exposes all providers approved for that deployment. The backend remains the
  source of truth and enforces the same provider allow-list through
  `DEPLOYMENT_MARKET` and `/api/v1/deployment-capabilities`; hiding a button is
  not a security control. Unknown values fail closed to `ru` and emit a startup
  warning.
- [x] The five supplied screens are the approved design baseline; improvements
  may be proposed during design work.
- [x] Every application shell (public, auth, client, owner and admin) uses the
  generated automotive pattern assets: the dark WebP for dark mode and the
  light WebP for light mode, switched by the existing theme provider and
  persisted theme preference. Header and footer expose the same theme control.
- [x] Homepage testimonials use the public `/api/v1/reviews/featured` contract
  (and its browser mock equivalent), with approved seed reviews spanning ratings
  5–2 and publication dates anchored to the bottom of equal-height cards.
- [x] Provider profiles support a separately uploaded normalized WebP logo;
  discovery, provider pages and owner listings expose `logoUrl`, with initials
  fallback when no logo is available.
- [x] Dark-mode color audit completed: separate midnight background, card,
  popover, secondary and muted surface levels; readable cool-white text;
  blue action controls; and distinct accessible status colors are defined in
  the shared token layer. The SVG logo now follows the inherited foreground
  color so it remains legible in every shell.
- [x] The home-page mobile application block is explicitly marked as “In
  development” with a diagonal translucent status ribbon while preserving the
  approved app preview and store badges.
- [x] Design implementation is explicitly authorized in the current thread;
  logo alternatives are proposed for owner selection.
- [x] Booking/service confirmation is two-sided: provider confirms the work or
  quote and customer confirms the appointment/terms.
- [x] The initial catalog covers major and minor automotive services through
  moderated definitions and service-specific comparison attributes.
- [x] Repository history and reusable platform infrastructure should be
  preserved where practical.
- [x] Legacy files may be removed inside the AutoCare Hub workspace when a
  reviewed migration step proves they are no longer needed.

## 3. Working assumptions requiring confirmation

These assumptions keep planning unblocked. They are not permission to implement
irreversible product choices.

- Customer payment for repair/service work happens directly with the provider
  in the first release. The platform does not take a repair commission, split
  repair payments, or pay providers.
- Client access is permanently free: customers never pay AutoCare Hub for
  searching, comparing, messaging or arranging a service. They pay the chosen
  provider directly for the completed repair, detailing, tyre or other work.
- Provider subscription billing is separate from customer repair payments.
- The first bonus implementation is provider-funded and provider-scoped. Bonus
  units are not withdrawable platform money and cannot move between providers.
- Messaging requires an authenticated customer account; public visitors may
  browse and compare without signing in.
- The booking model is hybrid: a provider can offer instant slots for a
  standardized offer or require confirmation/quote for complex work.
- A fresh AutoCare Hub database is preferred over importing AutoCare Hub cabinet
  data. If legacy data must be preserved, a separate backfill plan is required.
- The existing React/TypeScript and Fastify/TypeScript domain remains the
  baseline, but the web entrypoint is being migrated to Next.js App Router.
  The current React Router feature tree is mounted behind a catch-all route so
  approved UI and API contracts stay stable; Vite remains the PWA fallback.
  A FastAPI rewrite is still out of scope.
- Russian, Spanish, Romanian and English are the maintained launch language
  packs; the country set is Russia, Spain and Moldova/Transnistria. The exact
  first million-plus pilot city, legal entity, exchange-rate provider and
  launch currency policy still need an operational decision.

## 4. Current repository audit

### 4.0 Implementation snapshot — 2026-08-24

The repository is no longer at the planning-only stage. The following is the
current, reviewed implementation state and is the source for the next slices of
work.

### 4.0.1 Automated release-gate evidence — 2026-08-26

The following checks were run against a clean Next.js dev server on Chromium
and are now closed for the local/mock release gate:

- [x] Next.js direct-route smoke: 15/15 — representative public and protected
  URLs return successfully, provider deep links hydrate after reload, unknown
  URLs return a real 404, and unauthenticated protected URLs redirect to login.
- [x] Next.js route inventory: all 57 route constants are documented with their
  runtime owner, access guard and redirect behavior; six dynamic patterns and
  their concrete variants are covered by `check:next-route-inventory` and the
  production browser matrix.
- [x] Next.js runtime boundary: `npm run build` and `npm run start` are the
  required production commands, Render uses the Next.js web process, and the
  compatibility-only Vite/PWA/Vitest dependencies were audited and retained
  because each is still referenced by a non-production workflow.
- [x] Production-server smoke: the isolated `next start` process passed the
  desktop/mobile/tablet route suite (15/15) without a Vite runtime.
- [x] Chromium release audit: 21/21 — responsive widths 360, 390, 414, 540,
  682, 768, 790, 1024, 1280 and 1440; filter/sort controls; burger boundary;
  gallery Escape/focus restoration; Axe checks; owner workspace; and locale
  overflow checks.
- [x] Full mock E2E matrix: 84/84 — public/client states, garage, comparison,
  attachment viewer, bonuses, reviews (empty/one/many/photo), removed and
  suspended providers, API error/stale/offline/permission states, mobile
  journeys, profile privacy, security center and workspace routes.
- [x] Frontend unit suite: 105 files / 362 tests.
- [x] Local contract gates: staging API parity, Next route contract, security
  headers, interaction contract and PWA update checks all pass. The external
  staging probe remains intentionally skipped when `STAGING_API_BASE_URL` is
  not configured.

These results close the corresponding local/mock UI, loading-state,
responsive, accessibility and localization checklist items. They do not close
production-device, screen-reader, staging, infrastructure, legal or real-pilot
evidence gates.

| Area | Current state | Next required work |
| --- | --- | --- |
| Public shell | AutoCare SVG logo, responsive header with grouped help/client/provider navigation, locale selector, shared footer, SEO foundation, role-aware Help Center, themed registration and non-duplicated footer navigation are implemented. At 1120px and below the desktop shell hides primary links and exposes a working burger menu; from 1121px regular desktop links return, while below 768px the dedicated mobile header remains active. Legal links now resolve to detailed `/agreement`, `/rules` and `/privacy` pages with client/provider sections, table of contents, stable anchors and SEO metadata. The provider pricing route/components remain preserved but pricing navigation and promotional blocks are hidden during the free MVP launch. | Have the legal entity review and approve the draft texts for Russia, Spain and Moldova/Transnistria; then test every footer route at all maintained locales and publish the final controller/contact/retention details. Enable provider pricing only after the monetization gate is approved. |
| Home `/` | Desktop home is approved and locked: map hero, search form, comparison cards, category/location blocks, partner CTA, reviews and app promotion are implemented. Location and comparison blocks now expose reserved skeletons, localized empty states and inline retry actions without changing the approved composition. | Do not redesign desktop home; add stale/offline copy and long-localized-content fixtures only. |
| Discovery `/services` | Interactive dark map, automotive SVG markers, filter UI, selected-filter clearing, brand specialization, comparison tray and eight-result pagination are implemented. Real discovery now applies market/zone scope, radius, price/rating/type, availability-by-schedule, warranty, bonus, inclusion, verification and multibrand filters with stable cursor sorting. The accepted launch strategy is portable PostgreSQL BBOX + exact SQL distance with composite indexes, bounded candidates, cursor pagination and discovery rate limiting; concurrent p50/p95/p99 benchmark gates, broad-radius (5/25/100/500 km) coverage, bounded cache hints and selected-market density checks are automated. A PostGIS/GiST comparison runner validates result parity and `EXPLAIN` index usage when the extension/index are available. On narrow screens the map is ordered immediately below the filter form and before the provider list; desktop keeps the two-column list/map composition. | Run the benchmark, density and PostGIS/GiST commands against restored production-like data before a market launch; add model/year compatibility once provider specialization data is persisted. |
| Provider profile `/services/:id` | Public profile API, approved hero/gallery layout, service offers, amenities, map, live availability, public approved review aggregates/media, provider inquiry chat with image attachments and authenticated provider favorites are implemented. Contact data now preserves all provider phone numbers. Provider gallery media and verified reviews enter an auditable moderation-evidence queue; rejection removes the relevant public item. | Replace remaining demo vehicle/contact fallbacks and run the moderator queue against pilot media. |
| Service request `/services/:id/request` | Durable request flow now includes client/provider-scoped reads, confirmations, provider estimates with client accept/decline, request conversation, image attachments, connected follow-up UI, idempotent creation, outbox-backed event notifications, transactional repair events, timezone-aware schedules and branch-capacity reservations. Accepted bookings lock the branch row and reject overlapping confirmations above its configured capacity; direct PostgreSQL concurrency tests cover instant and manual booking races. In-app and email reminders are localized and idempotently added to the outbox. | Configure the provider calendar/work queue, external push subscriptions and production delivery credentials; run the reminder worker against staging mail/push infrastructure before pilot. |
| Owner acquisition `/for-owners` | Approved AutoCare business landing is implemented: generated workshop hero, request-preview panel, product benefits, onboarding steps and free-start CTA. | Connect registration to provider creation and replace preview metrics with owner API data. |
| Client cabinet | AutoCare requests/bookings dashboard now includes API-backed service requests, conversation messages, preliminary estimate visibility and client accept/decline actions; persistent provider favorites and automotive review terminology are implemented; profile and notifications retain the shared account shell. Client profiles now support up to 20 vehicles with dependent make/model selectors, year, fuel, engine, horsepower, colour, plate, internal number and optional VIN, including generated neutral vehicle imagery. Saved `vehicleId` values and immutable identity snapshots (year, plate, internal number, VIN) flow through requests and accepted booking snapshots; bonus redemption, expiry/refund history and real review-edit mutations are rendered in the client cabinet. | Verify the identity fields and deleted-vehicle/unavailable-service states against a running PostgreSQL API and complete real-device acceptance. |
| Provider/admin workspaces | The owner dashboard now uses only AutoCare data: service locations, customer requests, conversion, confirmed estimates, rating and clear next actions. It includes an interactive branch-capacity calendar plus a working queue, onboarding checklists, auditable verification/profile change requests, scoped staff invitations and notification delivery, owner bonus-liability ledger and analytics for requests, response time, reviews, repeat customers, impressions and profile opens. Provider memberships enforce owner/manager/staff permissions and exact branch scope across requests, offers, reviews, analytics, marketplace and chat APIs; workspace navigation reflects each role. The administrator dashboard exposes automotive provider/review/catalog moderation, provider change-request decisions with rationale and audit records plus an appeals queue with reasoned accept/reject decisions. A separate super-admin dashboard is protected by the `super_admin` role and surfaces markets, locales, access counts, trust signals and the future billing state. Owner creation, service details, the owner profile and the provider list now expose a clear “Связь с клиентами” control with chat on/off, communication mode, response window, phone booking, callback and photo-request settings; compact per-service chat switches provide fast access, while phone-only mode disables chat and online slots at the API boundary. Provider cards now use the approved trust-first composition: dark identity header, publication and verification status, rating/reviews, response-time and warranty stats, icon-led amenities, price/bonus summary and a responsive contact footer. Chat navigation and owner “open chat” actions are enabled by default for the MVP, with the existing feature flag retained as an emergency rollback; phone-based contact and the audited promo flow stay available. Workspace shells keep header and navigation fixed, scroll only the content pane, and intentionally omit the public footer on every cabinet tab. The owner calendar now exposes branch occupancy plus specialist, bay, lift and equipment availability; persisted resource reservations are assigned transactionally to instant bookings, quote acceptance, owner confirmations and accepted reschedules, and released on cancellation, no-show or completion. | Add durable document/evidence storage and media moderation, true multi-location provider records (rather than the current provider-card projection), production analytics retention/consent and the super-admin grant/promo workflows. |
| Backend | Fastify/TypeScript + TypeORM/PostgreSQL covers all 202 MSW routes used by the browser and 232 backend routes including operational/auth/upload/WebSocket routes; OpenAPI and parity checks are automated. Markets, canonical localized zones, service definitions, discovery, provider profiles/offers/reviews, request lifecycle, unified chat threads, image attachments, immutable quote history, accepted-quote booking snapshots, verified-review submission, idempotent requests, availability and persisted appeals routes are implemented with migrations and mock handlers. Clean local databases now expose the same read-only market/zone/service catalog fallback as mock mode until optional seed data is present; persisted PostgreSQL rows take precedence. Docker migration, seed, real-mode endpoint checks and the integration suite pass locally. P0 hardening now scopes owner broadcasts/clients, validates AutoCare response payloads, protects attachment media, makes quote/offer/confirmation transitions transactional with repair events, rejects expired/negative quotes, consumes security tokens atomically, validates persisted sessions, enforces account-deletion retention/anonymization, and adds WebSocket Origin/protocol/payload/rate guards. Provider membership authorization, timezone-aware weekly schedules, blackout dates and locked slot-overlap checks are persisted. Trust scoring now has a deterministic policy, persisted score/badge fields, deterministic rollout controls, aggregate calibration and bounded worker reassessment from current evidence. Browser mutations with session cookies are covered by a shared production CSRF guard, while bearer-only native clients remain supported. API and worker Render services are split; production Redis is fail-closed. Confirmed AutoCare visits now receive idempotent outbox reminders. Production configuration now requires S3-compatible private attachment storage plus ClamAV quarantine, exposes authorized signed access and removes media as part of retention/account deletion. The legacy financial-provider runtime is fully removed: dependencies, routes, UI, configuration, jobs, tests and active documentation are gone; only immutable historical migrations remain for existing databases. Aggregate admin quality monitoring now reports provider/review/request/trust coverage, calibration and pending appeal count without exposing private review or chat content. | Configure actual S3/ClamAV secrets, provider alerting and production-like restore evidence; extend resource-level scheduling and run real-market performance/pilot checks. Python rewrite is explicitly deferred until a later approved phase. |
| Deployment configuration | Typed frontend and backend deployment profiles are now fail-closed. `GET /api/v1/deployment-capabilities` keeps mock/real capability negotiation in sync; OAuth buttons, profile linking and server OAuth routes use the deployment allow-list. | Add deployment smoke tests for every supported profile and extend the capability matrix with legal links, currencies and market-specific features. |
| Legacy cleanup | Public, owner and admin routes for the former cabinet product now redirect to their AutoCare counterparts; compatibility source remains isolated. Dead legacy cabinet/owner/admin lazy imports were removed from the route manifest, reducing the production bundle without deleting compatibility source. Unused Bookly browser suites and the retired cabinet action-center implementation are archived under `docs/archive/bookly/`. | Remove the remaining inherited entities, mocks and migrations only after every AutoCare replacement is live and covered by tests. |

The remaining public pages use the AutoCare visual shell, but Blog, Partners,
Contacts, Rules and Privacy still use a shared generic information composition;
their final policy/content pass is not complete. The responsive pass covers
the main stacked layouts, and public/workspace header tablet overlap handling is
implemented; the automated 360/390/414/540/682/768/790/1024/1280/1440 release
matrix is green. Production-device and screen-reader evidence is still open.
PWA install prompting and the service-worker contract exist. Anonymous AutoCare
markets, zones, service definitions, provider search, provider profiles and
platform reviews are cached for offline use; the production preview verifies
offline search, offline provider details, deep-link fallback, mutation safety
and cache isolation in desktop and mobile Chromium. A one-time cache migration
removes the retired Bookly public cache without touching private identity
caches. Final release/device smoke testing against the deployed real API
remains.
Locale loading is also split by active language: the initial entry no longer
ships the complete translation catalog, and each locale family is emitted as a
separate deferred chunk. The largest locale and aggregate deferred assets are
tracked for trend monitoring; the runtime remains cycle-free and the English
entry renders without waiting for every language.

Quality baseline for this snapshot: frontend lint, unit tests and production
build pass; backend build and unit tests pass; API parity, contract shape,
migration inventory and Docker-backed integration checks pass. The performance
gate now passes for the initial entry, largest route chunk, largest locale
chunk, CSS asset and chunk count; aggregate deferred locale totals remain
informational and are tracked for trend monitoring without blocking a release.

Release evidence artifacts are now prepared alongside the code: the threat
model, pilot sequence, backup/restore rehearsal, responsive/accessibility/
locale matrix, SEO/prerender/media gate and native readiness gate live under
`docs/security`, `docs/operations`, `docs/product` and `docs/native`. They turn
the remaining crosses into explicit executable checklists; real providers,
customers, production infrastructure and product/legal approvals are still
required to close their gates.

Current page delivery order:

1. client cabinet: requests/bookings, multi-vehicle garage, favorites, messages and bonuses;
2. provider profile and request follow-up: timezone-aware availability and reminder hardening;
3. provider workspace: onboarding, locations, offerings, inbox, calendar and
  team;
4. complete provider workspace operations and the remaining admin/super-admin workflows;
5. real-API hardening, pilot and mobile-readiness gate.

Delivery order for the remaining client-facing work:

1. finalize public information/legal copy and run footer/header route QA;
2. run a responsive pass at mobile (360/390), tablet (768/1024) and desktop
   widths, including long translated labels, maps, galleries and forms;
3. finish the PWA release slice with deployed real-API/device smoke testing and
   release evidence; the install prompt, offline shell, cached public AutoCare
   discovery, safe update prompt, manifest/icons, deep-link fallback and local
   Chromium smoke tests are implemented;
4. only after these gates, start native iOS/Android implementation from the
   versioned API and shared domain contracts.

### 4.0.1 Audit findings and next approved slice

The audit confirms that UI mocks and mock handlers must not be counted as
production workflow completion. The approved service-request vertical slice
and follow-up contract are now delivered:

1. [x] Add authenticated client request creation with server-side ownership and
   provider/location/offer validation.
2. [x] Persist the selected offer, vehicle/contact snapshot, preferred time and
   customer note using the existing AutoCare request entity.
3. [x] Add client/provider-scoped request reads and explicit client/provider
   confirmation transitions; keep repair payment direct to the provider.
4. [x] Connect `/services/:id/request` to the mutation and show a real success or
   validation state instead of only a local form result.
5. [x] Cover validation and authorization boundaries with backend schema/unit
   tests; frontend build, lint and mock handlers cover the UI contract.
6. [x] Notify the client and provider through the existing transactional outbox
   when a request, message, estimate or confirmation changes the workflow.
7. [x] Expose provider/location/offer availability and use the returned slots in
   the request form; keep occupied active requests out of the response.
8. [x] Add an owner-only AutoCare request inbox route with provider-scoped
   request list, conversation replies, confirmation and preliminary quote
   actions; keep the legacy cabinet booking page separate.

Real schedules, notifications, bonuses and
subscriptions are the following slices and should not be mixed into this
request contract.

### 4.0.2 Backend contract parity — 2026-08-21

- [x] Inventory all MSW handlers and compare method/path signatures with the
  Fastify source (198 mock routes, 228 real routes including operational and
  WebSocket routes).
- [x] Implement the only missing mock route, `GET /cabinets/all`, with the
  same active-only public behavior in MSW and PostgreSQL-backed mode.
- [x] Keep the route in OpenAPI and add `npm run check:api-parity` to the
  backend quality gate; backend-only health, auth, admin, upload and
  WebSocket routes are intentionally allowed and documented.
- [x] Document mock mode, Docker PostgreSQL/Redis mode, idempotent demo and
  AutoCare seeds, migration and real-mode E2E verification in
  `docs/backend-api-parity.md`.
- [x] Keep the real market and zone selectors usable on a clean local database:
  when the catalog tables are empty, the API exposes the same read-only
  country/city/zone registry as the mock catalog until the optional seed is
  run; the service-definition picker uses the same guarded fallback until its
  table is seeded, and persisted database rows remain the source of truth once
  available.
- [x] Run the Docker-backed migration/seed/E2E flow with PostgreSQL and Redis;
  migration smoke and the integration suite (9 files / 22 tests, including
  market/zone/discovery/request-auth smoke) now pass locally.
- [~] Add response-schema and authorization integration coverage for the
  remaining high-risk workflows (membership administration, trust ranking,
  schedules/reminders and subscription administration). Unauthenticated
  membership, invitation, schedule and chat-moderation paths now have route
  coverage, and the public trust route validates malformed identifiers; the
  Docker-backed role matrix and subscription administration response schemas
  remain pending until those environments/contracts are enabled.

### 4.0.3 Security and reliability hardening — 2026-08-21

The audit was run against the current browser, Fastify, migration and
deployment contracts. These items are now part of the delivery gate rather
than informal follow-up notes.

- [x] Scope owner client lists and broadcast reads/offers to an owned provider
  or eligible location; add negative ownership tests.
- [x] Make password reset/setup and email-verification tokens single-use under
  a database lock; reject revoked/expired persisted sessions during JWT auth.
- [x] Guard account deletion by the retention period and anonymize identity,
  private AutoCare payloads, sessions, media references and free text in one
  transaction while preserving required financial references.
- [x] Validate uploaded attachment bytes and image signatures; apply scoped
  mutation/upload limits and WebSocket Origin, subprotocol, frame-size and
  event-rate checks.
- [x] Make quote, service-offer and two-sided confirmation transitions use a
  pessimistic request lock, explicit state allow-lists, expiry checks and
  idempotent replay behavior.
- [x] Add additive chat/review foreign keys and parent checks as `NOT VALID`
  constraints so existing data can be repaired before validation.
- [x] Separate Render API and worker runtime declarations and fail closed when
  production Redis or PostgreSQL TLS verification is not configured.
- [x] Add frontend route/auth boundaries, mock attachment reads, market/zone
  filtering, Leaflet marker escaping, API response runtime boundaries and
  identity-cache clearing on refresh failure.
- [x] Add an integrity-check command for the expand-phase aggregate
  invariants; it reports provider/location/offering/request/claim mismatches
  and can validate the constraints after repair.
- [x] Apply migrations `178594` and `178595` (aggregate invariants and quote
  history) in Docker, repair/validate constraints, and run the new checks.
- [~] Add those AutoCare-specific database-backed authorization, concurrency,
  migration-validation and anonymization scenarios to CI; production
  readiness still needs deployment secrets and external evidence.
  - Route-level authorization and unit/migration coverage are now in CI; the
    PostgreSQL/Redis integration profile is defined but still requires a
    runnable environment and staging evidence.
- [~] Replace in-process chat fan-out with the Redis pub/sub bridge. The bridge
  waits for initialization before publishing, bounds realtime payloads and has
  local gateway coverage plus `npm --prefix server run smoke:autocare-realtime`,
  which verifies cross-process delivery. A Redis-enabled staging run and
  reconnect/backfill evidence remain release gates.
- [x] Add provider memberships, timezone-aware schedules, blackout dates and
  transactional slot-overlap checks; owner authorization accepts provider-wide
  or branch-scoped active memberships while legacy ownerId remains compatible.
- [x] Add expand-phase composite provider/location/offering/request/claim
  invariants as `NOT VALID` foreign keys; repair and `VALIDATE CONSTRAINT`
  remain a release-gated data migration.
- [x] Composite provider/location invariants and immutable quote history now
  have expand-phase migrations, Docker validation, zero-mismatch checks and
  release commands; concurrent DB authorization tests remain.
- [~] Complete durable object storage/quarantine, resource-capacity
  reservations, PostGIS/keyset discovery and trust-score policy before pilot.
  Branch-level and resource-level capacity (specialists, bays, lifts and
  equipment) are now persisted, transactionally reserved and released across
  booking transitions; concurrent/p99 discovery gates, broad-radius checks,
  cache and rate-limit contracts, supply-density reporting and a PostGIS/GiST
  parity runner are implemented. Production-like execution, GiST cutover
  decision and live search/trust calibration remain required.

### 4.1 Reuse as platform foundation

- [x] React 19, TypeScript, Vite compatibility build, React Router, Redux
  Toolkit/RTK Query.
- [x] Next.js App Router production shell with a catch-all migration route and
  `/api` rewrite to Fastify; route-by-route server-aware migration remains in
  the SEO gate.
- [x] Responsive layouts, custom i18n, light/dark themes, PWA support.
- [x] Fastify, TypeScript, PostgreSQL, TypeORM migrations, Zod validation.
- [x] Email/password and Google/Yandex authentication foundations.
- [x] JWT access tokens, refresh sessions, CSRF protections, role guards.
- [x] Super-admin role, admin safeguards, audit logs, security center.
- [x] Redis-backed distributed rate-limit support.
- [x] Transactional outbox, notification and email foundations.
- [x] Media validation/re-encoding patterns using `sharp`.
- [x] Health/readiness endpoints, metrics, structured logging, incident tools.
- [x] Unit/integration/E2E foundations, OpenAPI foundation, CI quality gates.
- [x] Booking concurrency, schedule, reschedule, review and moderation patterns.

### 4.2 Replace or redesign

- [~] `Cabinet` domain -> `ServiceProvider` + `ServiceLocation`: first
  automotive entities/API are present; legacy ownership and workspaces remain.
- [~] Provider-owned free-text `Service` -> platform `ServiceDefinition` plus
  provider `ServiceOffering`: catalog foundations and discovery fixtures exist;
  moderation and provider editing are pending.
- [x] Hourly cabinet price -> automotive price types and explicit inclusions.
- [x] Cabinet owner role assumptions -> provider memberships and location roles.
- [~] Cabinet search -> vehicle-aware geospatial offering search: browser/API
  discovery contract, filters and brand specializations are implemented; real
  geospatial indexes and schedule availability are pending.
- [~] Cabinet details -> service-location public profile: `/services/:id`
  exists with gallery, offers, amenities, map, reviews and request CTA; visual
  polish and real availability remain.
- [x] Existing booking snapshot -> immutable AutoCare offer/quote snapshot.
- [~] Existing cabinet uploads -> provider, location, inquiry, and message media;
  validation and private-storage migration are still release-gated.
- [x] Existing generic favorites -> authenticated automotive provider favorites with canonical location/offer snapshots and guest local fallback.
- [~] Legacy mock data, translations, route names, tests, and assets: public
  AutoCare routes, provider owner profiles, client favorites/bookings/reviews,
  and shared layouts are migrated; protected admin/location adapters remain.

### 4.3 Quarantine and later remove

The copied project contained legacy commission and customer-payment provider
flows. They conflict with the current AutoCare Hub direction and are not part
of the AutoCare product.

- [x] Remove legacy repair-payment, commission and provider-payment runtime
  modules. Customers always use AutoCare for free and pay the chosen provider
  directly; AutoCare does not collect repair payments or provider payouts.
- [x] Remove the payment-provider dependency, environment configuration, route
  parser, APIs, UI, mocks, background tasks, tests and active documentation.
- [x] Prevent new AutoCare domain code from depending on legacy financial
  entities. Future subscription billing, if approved, starts with a separate
  contract and implementation.
- [x] Preserve immutable historical migrations so existing databases can still
  replay their already-applied schema history. Dropping historical tables is a
  separate destructive data-retention decision and is not part of this change.
- [x] Record removed paths and migration consequences in the reviewed commit.

## 5. Product roles and workspaces

### Guest

- Browse catalog, search, compare and read public reviews.
- View provider and service-location pages.
- Must sign in to message, book, save a vehicle/favorite, or leave a review.

### Client

- Manage profile, vehicles, favorites and notification preferences.
- Create inquiries and attach photos.
- Receive and accept/decline provider quotes.
- Book, cancel or request rescheduling according to policy.
- View conversations, quotes, bookings, bonuses and history.
- Leave one verified review for an eligible completed booking.

### Provider owner

- Own/manage a provider organization and its locations.
- Manage memberships, profiles, opening hours and media.
- Select platform service definitions and configure offerings.
- Manage inquiries, messages, quotes and bookings.
- Configure provider-scoped bonus programs.
- View operational and subscription status.

### Provider manager/staff

- Receive permissions through provider membership, not a global platform role.
- Access only assigned provider/locations and allowed actions.
- Permission examples: manage profile, offerings, schedule, inquiries,
  bookings, bonuses, team, or billing.

### Moderator/admin

- Manage catalog and provider verification/moderation.
- Moderate reviews, reports and prohibited media/content.
- View operational audit data allowed by role.
- Cannot manage super admins or platform-owner-only billing settings.

### Super admin

- All administrative safeguards plus platform-owner capabilities.
- Manage admins and critical configuration.
- Manage subscription plans/prices after monetization approval.
- Grant/revoke time-bounded provider entitlements with reason and audit trail.
- Create, pause and revoke subscription promo codes.
- Review promo redemptions and billing incidents.
- Must not read private conversations by default; exceptional access requires a
  support/moderation reason and audit event.

## 6. Web MVP scope

### Customer journey

- [x] Choose a standardized service.
- [x] Optionally choose/save a vehicle and carry the selected vehicle snapshot
  into the service request created from a provider profile.
- [x] Set location or use consented geolocation and search radius. Market/zone
  selection, radius filters and the map's consented browser geolocation control
  now share one discovery query.
- [x] See list and map results from the same query.
- [x] Filter/sort by relevant attributes.
- [x] Select 2–4 equivalent offers for side-by-side comparison.
- [x] Open a provider/service-location page.
- [x] Book an available slot or start an inquiry for a quote.
- [x] Exchange messages and photos for the selected service.
- [x] Receive, accept or decline a versioned quote.
- [x] View booking/conversation status and notifications. The client request
  panel shows request states, confirmed booking snapshots and opens the durable
  conversation; participant notifications are emitted by the backend outbox.
- [x] Complete the visit and leave a verified review. Owners complete confirmed
  visits server-side and clients can submit one review from a closed request;
  the service-request unique index prevents duplicate reviews.
- [~] See provider bonus balance and immutable bonus history. The customer API and
  mock parity expose provider-scoped account balances and ledger entries;
  expiry presentation and customer UI remain before the stable-web gate.

### Provider journey

- [x] Apply as a provider and pass the initial provider profile workflow.
- [x] Create an organization and one or more service locations.
- [x] Invite staff with scoped permissions. Invitations, branch scope, expiry,
  acceptance, invitation revocation and explicit active-membership revocation
  share the real/mock API. Existing users receive invitation/revocation
  notifications; owners receive acceptance notifications; manager/staff
  workspace navigation and APIs are limited to their exact allowed branches.
- [x] Configure hours, blocked periods and booking mode. Provider onboarding
  persists timezone-aware weekly/blackout schedules and the owner offer editor
  now persists `request` versus `instant` booking mode.
- [~] Activate standardized offerings with comparable price data. Standard
  definitions, comparison attributes, price ranges, inclusions and owner offer
  editing are live; admin publication tooling and catalog completeness remain.
- [x] Handle inquiries, photos, messages and quotes.
- [x] Confirm/decline/reschedule/complete bookings.
- [x] Respond to reviews when policy permits.
- [x] Configure the initial simple bonus program. The owner API and mock editor
  persist a provider-scoped earning program; owners can inspect active account
  balances, immutable ledger entries and current points liability.
- [x] See acquisition/booking/response metrics that demonstrate platform value.
  Owner analytics exposes request, quote, completion, response, repeat-customer
  and review metrics plus daily impressions and profile opens. Branch-scoped
  staff never receive provider-wide tracking or bonus figures.

### Admin journey

- [~] Maintain standardized categories, definitions and comparison attributes.
  The canonical catalog, comparison attributes and admin catalog-gap queue with
  decision reasons are implemented; a complete admin catalog editor is still
  pending.
- [~] Moderate provider publication status from an audited AutoCare queue;
  location, service-request, review, complaint and public-content moderation
  are still pending.
- [x] Inspect reports, audit logs, incidents and data-quality issues. Admin API
  routes expose cursor-safe audit logs/export, system incidents, outbox health
  and retry/dead-letter actions. The dashboard also exposes the aggregate
  data-quality queue, detailed evidence context and audited incident decisions.
- [ ] Manage provider subscriptions, grants and promo codes when monetization is
  activated.

### Super-admin journey

- [x] Open a role-protected overview of markets, locales, platform access,
  provider trust signals and the billing-launch state.
- [x] Create and govern launch markets, country/city locales and operating rules.
  The super-admin hierarchy editor and audited API manage country → city → zone
  without frontend releases. Each country and city carries its own locales,
  timezone, currency, capabilities and legal links; zones support hierarchy,
  geometry, order and publication state. The same contract is available in MSW
  and the real TypeORM/PostgreSQL server.
- [~] Define transparent trust metrics, verification evidence, ranking boosts,
  suspensions and appeals without allowing a paid plan to alter organic ranking.
  Versioned trust snapshots, evidence, suspension-safe ranking and the
  no-paid-placement policy are implemented; provider appeals and final rollout
  controls remain.
- [ ] Grant/revoke provider subscription access and manage promo codes only after
  the separate monetisation phase is approved.

## 7. Delivery roadmap

### Phase 0 — Documentation and repository separation (current)

Goal: make the copied repository safe to evolve without confusing current and
target behavior.

- [x] Audit the actual frontend/backend stack and reusable infrastructure.
- [x] Compare the supplied plans with the current repository.
- [x] Identify the FastAPI/Next.js proposal as incompatible with the copied
  implementation unless a full rewrite is explicitly chosen.
- [x] Create the AutoCare Hub architecture and migration roadmap.
- [x] Record open product decisions instead of guessing.
- [x] Add machine-readable YAML maps for the target domain, phase dependencies,
  and legacy reuse/replacement/deletion gates.
- [x] Move the inherited AutoCare Hub `.git` metadata to the recoverable archive
  `/Users/a1/Desktop/my-projects/AutoCareHub/.legacy-git/legacy-booking.git-2026-08-12`.
- [x] Initialize a new empty Git repository on `main` with no configured remote.
- [x] Ignore real `.env.*` files while keeping `.env.example` templates
  eligible for the initial commit.
- [x] User reviewed the documentation/product direction and authorized design
  implementation.
- [x] New repository initialized with an isolated history and `origin` set to
  `git@github.com:Dima163163/auto-care-hub.git`.
- [x] Establish `dev` as the integration branch; commits are pushed there only.
- [~] Keep `main` protected as the production branch; the local policy,
  CODEOWNERS and CI contract are documented, but the GitHub administrator must
  still enable the remote branch-protection toggles.

Exit gate:

- Target product, reuse strategy, destructive boundaries and open decisions are
  visible in the reviewed docs.

### Phase 1 — Product decisions and domain contract

Goal: resolve decisions that would otherwise force schema/API redesign.

- [x] Select launch countries/regions and the data-driven market/locale model.
- [x] Select priority launch language packs; keep currency/timezone provider- and
  market-scoped.
- [~] Define and approve the deployment capability matrix for
  `VITE_DEPLOYMENT_MARKET`: allowed OAuth providers, payment methods, legal
  links, currencies and market-specific features for `ru`, `global` and future
  profiles. OAuth providers and fail-closed unknown-value handling are now
  implemented; payment methods, legal links, currencies and other market
  capabilities still require explicit product approval.
- [x] Select the first moderated catalog expansion: 18 service definitions now
  cover maintenance, diagnostics, tires, body work, auto electrics, tow trucks,
  mobile diagnostics, roadside assistance, batteries, alignment, washing and
  glass repair. The catalog remains data-driven so additional countries and
  categories can be added without changing the discovery API.
- [x] For each P0 service, define comparable attributes and price rules in
  `docs/product/MVP_POLICY_BASELINE.md`.
- [x] Decide exact booking modes per service class in the MVP policy baseline.
- [x] Define the conservative provider verification requirements and badge
  meaning; legal/entity review remains a publication gate.
- [x] Define cancellation/reschedule/no-show policies in the MVP policy
  baseline; the remaining API/UI delivery is tracked in Phases 5 and 7.
- [x] Define review eligibility/edit/reply/report rules in the MVP policy
  baseline; moderation implementation remains tracked in Phases 4, 5 and 7.
- [x] Decide the default data strategy: fresh AutoCare database; preserve legacy
  data only if a separate backfill decision is approved.
- [x] Decide public SEO expectations: keep the SPA for private workspaces and
  prerender selected public routes before the production web gate.
- [x] Approve ADRs before schema implementation. The AutoCare domain now has
  ADRs for the modular-stack evolution, web-first/mobile gate, payment/bonus
  separation, durable conversations, provider memberships and the provider-
  scoped bonus ledger (`docs/adr/0001`–`0006`).

Exit gate:

- Catalog v1, state machines, policy rules and launch-market constraints are
  explicit and testable.

### Phase 2 — Design system and complete mocks

Goal: keep the approved AutoCare experience explicit before replacing the
remaining legacy domain UI.

The five supplied images are the approved baseline for hierarchy and interaction
patterns. They cover:

1. homepage with service/location search, map and recommendation cards;
2. search results with filters, list/map sync and comparison selection;
3. provider/service-location details with services, reviews and booking entry;
4. booking wizard;
5. customer requests/bookings dashboard.

Required design work:

- [x] Audit existing AutoCare Hub tokens/components and decide what can be reused.
- [x] Establish AutoCare Hub identity, typography, palette, spacing, elevation,
  icons, maps, automotive imagery and data-density rules.
- [x] Define desktop, tablet and mobile responsive grids.
- [x] Implement and approve the desktop homepage and search/compare journey
  with real AutoCare content. The desktop homepage should not be visually
  redesigned without a new request.
- [~] Bring provider profile and client dashboard to the approved AutoCare
  visual system; initial implementations exist.
- [x] Implement the approved service-request screen and the approved
  owner-acquisition landing page.
- [x] Add missing customer mocks: service-request conversation, quote
  visibility and quote acceptance are connected; comparison table, vehicle
  garage, attachment viewer, bonuses and reviews are covered by the mock/API
  contracts and the 84-test Chromium E2E matrix. Real-device media acceptance
  remains an external release check.
- [~] Add missing provider mocks: the request inbox, conversation, confirmation
  and quote composer are now connected; onboarding, location/offer editor,
  calendar, bookings, bonus program, analytics and team remain.
- [~] Add missing admin mocks: catalog, moderation, subscription plans, manual
  grants, promo codes, redemption history and billing incidents.
  Catalog-gap, provider/review/chat moderation, system incidents and the
  launch-disabled billing state now have mock/API coverage; subscription plan,
  grant, promo-redemption and billing-incident workflows stay disabled until
  monetization is approved.
- [~] Include loading, empty, error, stale, offline, success,
  permission-denied, suspended, partial-data and session-expired states. The
  local/mock state matrix now includes `partial` and `expired-session`; protected
  cabinet consumers pass the session-expired state consistently and the real-mode
  browser smoke checks the `/auth/me` 401 boundary and protected redirect. Real
  API/offline delivery and PostgreSQL idempotency evidence remain gated by
  staging/database prerequisites.
- [~] Include keyboard focus, contrast, reduced-motion, localization and long
  content examples. Focus-visible, design-token, interaction-contract, Axe,
  locale and responsive checks are green in the automated release matrix;
  real screen-reader/device evidence remains before the stable-web gate.
- [~] Generate or render proposal images for review; the approved homepage and
  public state matrix are documented, while remaining admin/workspace state
  boards are still pending.
- [x] Apply the owner-approved visual direction to the first homepage slice;
  subsequent screens remain reviewable as local diffs before commit.
- [x] Add the next homepage visual pass: a self-contained map preview with
  search-radius context, price markers, trust signals, and market-aware currency;
  the real geocoded map remains scoped to catalog results.
- [x] Align the public shell with the approved AutoCare header/footer pattern:
  dark navy desktop header, compact brand lockup, and a shared flex layout that
  keeps the footer at the viewport bottom on short pages.
- [x] Rebuild the complete homepage composition against the supplied reference:
  compact navigation; full-height map hero; four-card comparison row; services,
  locations and provider CTA grid; four-step explainer and trust brands; customer
  reviews, mobile-app promo and matching dark footer.
- [x] Add a repeatable AutoCare mock asset pipeline: generated provider WebP
  assets are referenced by backend seed data, and missing/invalid photos resolve
  to a safe placeholder in both API data and the browser UI.

Exit gate:

- Page inventory, component/state contracts and responsive mocks are approved.

### Phase 3 — AutoCare domain foundation

Goal: build the new automotive domain beside reusable platform services.

- [x] Establish `/api/v1` conventions and versioned OpenAPI schemas for the
  first discovery/service-request slice.
- [x] Define the initial stable market, price-type, request-state, private
  attachment and two-sided-confirmation contracts.
- [x] Create the first isolated TypeORM migration and entities for markets,
  service definitions, providers, locations and service offerings.
- [x] Replace the temporary city/area fixture with a full location model:
  country and region metadata on markets, city centers, hierarchical districts
  and service areas with localized names, images, radius and active-service
  counts. Service locations carry a zone reference and public APIs expose
  market zones, parent traversal and nearest-zone ordering by coordinates.
- [x] Seed canonical launch zones for Moscow, Samara, Kaliningrad, Saint
  Petersburg and Transnistria; keep the same hierarchy in MSW and PostgreSQL,
  resolve city-code requests in both modes and cap the homepage discovery card
  at four zones while preserving the complete map catalog.
- [x] Add isolated service-request, message and private-attachment persistence
  with request status and two-sided confirmation timestamps.
- [~] Extend the new TypeORM domain with:
  - service categories and definitions;
  - [x] providers, locations and provider memberships;
  - [x] client-owned vehicle garage with dependent make/model selection and VIN metadata;
  - [x] versioned public vehicle catalog shared by mocks and the Fastify API, with 30+ makes, 100+ models, production ranges and fuel/engine metadata; native select arrows are globally disabled and replaced with one custom indicator;
  - provider vehicle compatibility rules;
  - service offerings and vehicle rules;
  - [x] timezone-aware weekly schedules, blackout dates and location exceptions.
- [~] Add PostGIS or an approved geospatial alternative with proper indexes;
  migration `178612` now adds portable market/latitude/longitude indexes and
  SQL bounding-box filtering followed by exact distance checks. A PostGIS
  GiST cutover remains optional and requires a production infrastructure
  decision before the pilot.
- [~] Add service/repository layers and object-level authorization guards.
- [x] Add seed data for realistic services, providers, locations and offers.
- [x] Add negative authorization, constraint and migration tests. AutoCare
  owner/client bonus boundaries, unfinished-visit guards, idempotent ledger
  replay, bonus migration DDL and Docker schema-contract checks are covered in
  unit/integration suites.
- [x] Generate/update the shared TypeScript API contract used by web and future
  mobile clients.

Exit gate:

- The API can create/moderate providers and return vehicle-aware, geospatially
  filtered offerings without legacy cabinet dependencies.

### Phase 4 — Search, comparison and provider profiles

Goal: deliver the core marketplace value in the browser.

- [~] Implement service-first search and vehicle/location inputs.
- [x] Use the versioned vehicle catalog for profile and results selectors instead of the former ten-brand fixture. Keep the normalized catalog in the backend and expose it through `GET /api/v1/vehicle-catalog`; schedule a production importer/refresh from the official vPIC dataset before launch.
- [~] Implement radius, category, price type, price, rating, distance,
  availability, warranty, bonus and inclusion filters. The browser mock and
  Fastify API share the full filter contract; availability now reads persisted
  timezone-aware schedules and locked branch/resource reservations, while
  reminder delivery and production evidence remain pending.
- [x] Add vehicle-brand-aware discovery: providers declare their primary brand
  specializations or mark themselves as multibrand; selecting a brand returns
  matching specialists plus every multibrand provider in both mock and Fastify
  discovery responses.
- [x] Ensure list/map results share one server query and stable pagination.
- [x] Encode discovery cursors with the selected sort, complete numeric sort
  tuple and provider/location tie-breakers so changing sort cannot skip or
  duplicate results between pages.
- [x] Keep the results page reliable with ordinary provider pagination (8 cards
  per page) so result cards stay in normal document flow, the map is bounded
  to the current page, and the shared footer remains reachable.
- [x] Add explicit labels for `FIXED`, `FROM`, `RANGE` and `QUOTE_REQUIRED` in result cards, including range totals and quote-required copy.
- [x] Define deterministic recommended-sort inputs and prevent paid plan status
  from silently changing organic ranking. The score is explicit, reproducible,
  auditable and uses only rating, trust, review confidence, verification and
  distance signals.
- [~] Define the provider trust score and “Надёжный сервис” badge policy before
  production ranking is enabled. The explainable deterministic policy and
  persisted score/badge recalculation are implemented; versioned snapshots,
  completed-interaction evidence and ranking activation remain gated. The
  recalculation now uses only approved verified-visit reviews and counts
  confirmed completed visits, cancellations and no-shows; badges require real
  completed interactions, while the remaining policy thresholds and ranking
  activation stay gated.
- [x] Implement comparison for equivalent `ServiceDefinition` results only. The
  results query scopes every card to one service definition and changing that
  definition clears the comparison selection and map focus.
- [~] Implement provider/location profiles, galleries, hours, contacts,
  offerings, amenities, verified reviews and policies. The data API and base
  screen exist; current work is matching the approved profile composition and
  replacing mock-only interactions.
- [x] Add authenticated AutoCare provider favorites with guest local fallback, sync and removal endpoints.
- [x] Add the service request wizard with photo intent, direct-provider payment
  copy, durable request persistence, conversation, image attachments, provider
  quote and explicit customer/provider confirmation boundary.
- [~] Validate accessibility, mobile web behavior and performance budgets.
  The Chromium release matrix now covers all maintained widths from 360 to
  1440px, keyboard/Axe checks pass, and the route-level JS/CSS plus public
  map/media budget gates are green. Physical-device evidence, production
  Lighthouse and deployed Open Graph checks remain external release gates.

Exit gate:

- A user can find and honestly compare the same service across multiple places.

#### Trust score, quality badges and organic visibility

This is a product and backend requirement, not decorative UI. The first version
must be conservative: no provider receives a quality badge or ranking boost
because of a subscription, promo code, payment, self-reported review count or
an admin override without an auditable reason.

- [x] Define a versioned `ProviderTrustSnapshot` for each service location with
  `score`, `badge`, `computed_at`, `valid_until`, input counters and reason
  codes. Migration `178597` stores immutable location-level versions and the
  reassessment worker/API expose the current valid snapshots; ranking rollout
  and policy expansion remain gated.
- [~] Use only attributable signals: completed/confirmed requests, one review
  per eligible completed visit, Bayesian/sample-size-adjusted rating, recent
  rating trend, complaint/dispute and refund rate, cancellation/no-show rate,
  response time, quote-to-final-price consistency, profile/verification
  completeness, and active moderation/policy violations. The deterministic
  scorer now consumes completed/cancelled/no-show visits, verified reviews,
  Bayesian rating confidence, rating trend, complaint claims, response time,
  profile/evidence completeness and critical claim types. Refund and final-price
  observations remain explicitly unavailable until those persisted events exist;
  production calibration remains required.
- [~] Add anti-gaming controls: verified-booking review eligibility, duplicate
  and coordinated-review detection, recency decay, anomaly flags, moderation
  queue, provider appeal flow and immutable moderation/audit events. Verified
  booking eligibility, integrity signals, provider appeals, evidence decisions,
  suspension restoration and audited trust refresh are implemented. Production
  abuse calibration and final moderation UI rehearsal remain before ranking
  activation.
- [x] Define “Надёжный сервис” eligibility as a documented threshold policy:
  verified provider/location, minimum completed interactions and review sample,
  rating confidence above the threshold, low complaint/dispute and no-show
  rates, acceptable price accuracy, and no unresolved serious violation. The
  implementation and `docs/product/MVP_POLICY_BASELINE.md` now use the same
  10-visit/5-review, Bayesian 4.2, 10% complaint/no-show and critical-violation
  thresholds; the badge expires or is suspended when the policy is no longer met.
- [~] Expose the badge and a short “why this service is trusted” explanation on
  result cards, provider pages and map markers. Result cards, the map focus and
  provider details now use the API badge; the provider page includes factors,
  policy version, last recalculation date and the location snapshot contract.
  A full accessible explanation audit remains before ranking activation.
- [~] Keep organic ranking deterministic and observable. Combine service and
  vehicle relevance, distance, availability, comparable price completeness,
  response/booking reliability and the trust score; trust can improve ordering
  among comparable offers but cannot override an incompatible service or hide a
  materially worse match. Any sponsored placement is separate and labelled.
  - The scorer now accepts explicit optional operational signals, keeps missing
    evidence neutral, and does not accept subscription/promo placement inputs;
    persisted signal collection, dashboards and production monitoring remain.
- [~] Add monitoring for badge rate, complaint rate, review anomalies, ranking
  changes, provider appeals and false-positive/false-negative quality outcomes.
  Revisit thresholds using pilot data before broad rollout.
  - Admin API/mock parity now exposes aggregate provider, review-anomaly,
    request-outcome and trust-snapshot coverage telemetry. Provider appeals and
    pilot-driven threshold review remain intentionally gated.

### Phase 5 — Booking, dashboards and verified reviews

Goal: replace the cabinet booking flow with automotive booking workflows.

- [x] Create an immutable AutoCare quote history and accepted-quote snapshot;
  accepting the latest quote now also persists a separate booking snapshot with
  the quote version, locked amount, line items, schedule, timezone and provider
  location context.
- [~] Implement hybrid booking modes: provider offerings persist `request` or
  `instant`; instant slots create a confirmed booking snapshot after schedule
  validation and the owner editor can change the mode. A branch-level
  `appointmentCapacity` plus specialist, bay, lift and equipment resources are
  locked transactionally for instant creation, owner confirmation, quote
  acceptance and accepted reschedules; overlapping requests beyond capacity
  return `409`, with PostgreSQL race coverage. The owner calendar and work
  queue expose branch and resource occupancy; production-like concurrency and
  calendar evidence remain before pilot.
- [x] Implement idempotent AutoCare request creation; retain overlap protection for the scheduling slice.
- [~] Implement explicit state transitions and actor permissions. Request,
  quote, service-offer and two-sided confirmation transitions now use locked
  allow-lists and idempotent replay; the remaining role-specific transition
  matrix and staging authorization evidence remain open.
- [~] Implement transactional cancellation, reschedule, no-show and completion
  workflows: client cancellation, provider-proposed time changes, client
  accept/reject decisions, confirmed missed visits and post-visit completion are
  live with audit events and participant notifications; full calendar conflict
  policy now includes branch/resource reservations and terminal release;
  rebooking and reminder templates remain open.
- [~] Update customer bookings dashboard and provider calendar/work queue.
  Customer requests, owner request inbox and owner analytics are connected;
  the provider calendar/work queue now shows confirmed appointments, branch
  capacity and resource occupancy for each location.
- [~] Connect AutoCare request notifications to the transactional outbox;
  localized in-app and email reminders are idempotently produced for confirmed
  AutoCare visits. Browser push templates/subscriptions and operational mail
  delivery verification remain open.
- [~] Implement verified review eligibility, rating aggregation and the trust
  snapshot inputs described in the “Trust score, quality badges and organic
  visibility” policy. A closed AutoCare request now creates one pending
  verified review through `POST /v1/autocare-reviews`; persisted score
  reassessment is live, while trust snapshots and broader completed-visit
  evidence remain.
- [~] Add concurrency, timezone, authorization and E2E tests.
  Locked transition/slot-overlap logic, timezone unit tests, route-level
  authorization tests and direct PostgreSQL races for instant/manual branch
  and specialist capacity are present. The integration suite now covers
  concurrent reschedule proposals, idempotent reschedule decisions, client
  cancellation retries and no-show/completion terminal races; multi-process
  staging evidence and the remaining actor/role matrix remain
  environment-gated.

Exit gate:

- Search -> provider -> booking -> completion -> review works against the real
  backend and survives retries/concurrency.

### Phase 6 — Unified messenger, photo assessment and quotes

Goal: support complex services such as painting and body repair.

- [x] Create a durable chat-thread domain for service requests, pre-booking
  provider inquiries, owner support and admin-to-super-admin escalation.
- [x] Expose one authenticated full-width chat workspace with client, owner,
  admin and super-admin routes; owner request inboxes link into the workspace.
- [x] Keep provider questions usable before booking, with an optional service
  and optional vehicle rather than forcing a request record.
- [x] Limit participants to the customer and authorized provider members.
- [x] Add durable messages with cursor pagination and idempotent sends. Durable
  REST messages expose bounded cursor/limit pages for both request and general
  chats, with matching mock/API `nextCursor` contracts, reconnect-safe
  WebSocket invalidation, `Idempotency-Key` replay protection and explicit
  “load older” controls with cursor state in both chat workspaces.
- [x] Add secure image attachments: allowlisted formats, decode/re-encode,
  per-conversation size/count limits and orphan cleanup are implemented.
  Production now requires S3-compatible private object storage plus ClamAV:
  files are quarantined, scanned, promoted to a private key, served only by a
  short-lived signed URL and removed by retention cleanup. Deployment-bucket,
  scanner and retention rehearsal evidence remain a release gate.
- [x] Add read markers, today/yesterday timestamps and notification events;
  delivery/read/attachment events are broadcast to the active chat channel.
- [x] Add quote versions with items, totals/ranges, currency, expiry, notes,
  inclusions, exclusions and warranty. Append-only quote history is persisted,
  exposed by mock and Fastify APIs, rendered in the client cabinet and converted
  into an immutable booking snapshot on acceptance.
- [x] Add owner-to-customer chat offers for percentage coupons and alternative
  service options, with customer accept/decline decisions and immutable message
  history.
- [x] Accepting a quote creates/updates a booking snapshot from the server-side
  quote row; the response and mock contract expose the confirmed booking shape.
- [x] Add report/block/moderation workflows without routine admin access to
  private conversation content. Scoped report/block entities, participant
  authorization, admin metadata-only queue, optional moderation block and
  mock/REST parity are implemented. The moderation queue links authorized
  admins to reported conversations, while navigation is enabled by default for
  the MVP and can be rolled back with the feature flag.
- [x] Use REST as the source of truth and add WebSocket delivery for live
  invalidation, with mock event parity, polling fallback and reconnect-safe
  refetch.
- [x] Add upload abuse, authorization, ordering and retry tests. Attachment
  byte/signature abuse, per-file/aggregate limits and exact-boundary behavior
  are now covered; chat report/block authorization is scoped in the service and
  mock contract. Database-backed multi-actor ordering/retry tests remain as a
  staging evidence gate.

Exit gate:

- A customer can ask a provider a general question or send damage photos,
  receive a detailed quote, and convert it to a booking without losing
  conversation history; owners can contact support and admins can escalate to
  the super-admin without leaving the chat workspace.

### Phase 7 — Provider onboarding and administration

Goal: let real businesses operate safely on the platform.

- [x] Provider application, verification and change-request workflow. Owner
  verification/profile submissions persist with one pending request per kind;
  the onboarding UI makes profile, gallery, offers and verification progress
  visible. Administrators approve/reject with a required rationale, audited
  changes activate approved drafts and requester notifications are delivered.
  Durable document upload/evidence storage remains a separate media-security
  release gate.
- [~] Multi-location provider profiles and membership invitations. Provider
  invitations target one branch or the whole provider, expire after seven days,
  are single-use and are available in real/mock APIs; owner UI, invitation
  delivery and role-aware branch screens are live. The public/owner provider
  projection still needs a true multi-location record model.
- [x] Scoped staff permissions and revocation. Manager/staff acceptance,
  invitation revocation and explicit active-membership revocation are persisted
  behind owner authorization. Owner UI, notification delivery and exact
  branch-scoped authorization now apply to requests, offers, reviews,
  analytics, marketplace and chat access. Mock and local PostgreSQL seeds now
  include a ProService Staff account limited to its Moscow branch, so owner
  and staff visibility can be checked side by side.
- [~] Catalog gap requests for missing standardized services. Authenticated users can submit a normalized request; admins can approve it into the active service-definition catalog or reject it with a reason. Owner/admin UI, localization review and a richer audit queue remain.
- [~] Provider moderation queue: administrators can list service profiles and
  move their publication status through audited API actions; verification and
  profile-change decisions now have a dedicated admin queue with rationale and
  requester notifications. Appeals now include full status/subject history,
  evidence counts, owner withdrawal, reasoned decisions and notification
  outbox delivery. The evidence queue renders related provider/address,
  review text and photos before an audited decision; provider documents enter
  the same queue through opaque private-storage references. Durable
  location-document, gallery and complaint evidence review still requires the
  production storage/quarantine deployment and rehearsal.
- [x] Admin audit viewer and operational issue queues. Backend/API support
  cursor-safe audit logs/export, system incidents, outbox health and retry/
  dead-letter actions; the admin UI wiring is tracked in the public-state work.
- [x] Provider dashboard: AutoCare locations, latest requests, confirmed-estimate
  totals, conversion, rating, impressions, profile opens, response time,
  booking-completion, repeat-customer and bonus-liability signals are available.
  Tracking uses daily provider-level counters; retention/consent calibration is
  a production policy gate.
- [x] Unified owner reviews workspace: filter approved reviews by any owned
  service location/address, inspect aggregate rating distribution, contact a
  client by phone from the linked request and issue an auditable service promo
  without creating a second review flow inside the services catalog. Chat
  actions are available by default and remain behind the feature flag only as
  an emergency rollback.
- [x] Provider analytics: inquiries, response time, quote conversion, confirmed
  bookings, completion, repeat customers, reviews, bonus liability, impressions
  and profile opens come from the owner-scoped API/mock endpoint and dashboard
  card. Provider-wide tracking is deliberately hidden from branch-scoped staff.

Exit gate:

- A provider can onboard and operate without direct database/admin intervention.

### Phase 8 — Provider-funded client bonuses

Goal: add a simple, auditable loyalty system without becoming a financial
wallet.

- [x] Approve bonus unit, earning, redemption, expiry and refund rules. The
  launch policy is versioned in `docs/product/BONUS_POLICY.md`: points are
  provider-funded, non-cash and provider-scoped; award follows a closed visit,
  spend is capped to an accepted booking, cancellation creates a typed refund,
  and a non-two-decimal currency requires a separate market rule.
- [x] Create provider-scoped bonus program and rules. Owner API and mock parity
  persist the provider program, caps, expiry and active flag.
- [x] Create one customer bonus account per provider. The schema enforces a
  client/provider unique account.
- [x] Use an immutable ledger for earn, redeem, expire, refund and audited
  adjustment. All entries are typed, append-only and idempotent; an
  owner-facing history UI remains a separate usability enhancement.
- [x] Award only on eligible completed bookings. Points are awarded inside the
  locked close-visit transaction and use the immutable booking amount snapshot.
- [x] Make redemption idempotent and transactional with booking completion.
  Accepted-request redemption locks the request/account, snapshots discount and
  payable amount, rejects cross-provider or insufficient-balance spends, and
  is covered by PostgreSQL concurrency tests.
- [x] Prevent negative balance, cross-provider use and cash withdrawal.
  Database constraints, provider-scoped accounts, redemption/expiry
  reconciliation and no-cash API surface enforce the rule.
- [x] Show balance/history to customer and program/liability metrics to provider.
  Customer balance/history is available through `/v1/bonuses/my`; owner analytics
  includes provider-scoped liability points and the dashboard card. The client
  cabinet supports transactional redemption and explicitly shows expiry/refund
  operations; mock and API contracts expose the same ledger states.
- [x] Add manual provider grants only with permission, reason, limits and audit.
  Owner-scoped grants enforce provider access, client role, a 100k-point limit,
  reason and idempotency; each grant records an audit action. The owner provider
  detail page now lets an authorized owner select a related client, enter a
  bounded grant and see the updated liability history.
- [x] Add expiry, cancellation, concurrency and abuse tests. Unit and
  PostgreSQL integration tests cover idempotent award, concurrent redemption,
  refund, expiry and the negative-balance boundary.

Exit gate:

- [x] Bonuses are explainable from the ledger and cannot be double spent.

### Phase 9 — Pilot and stable web gate

Goal: prove the browser product is ready before monetization or native apps.

- [~] Real provider pilot in the first launch area. The executable sequence,
  anonymized evidence gate and evidence table are documented in
  `docs/operations/PILOT_READINESS_RUNBOOK.md` and
  `docs/operations/PILOT_EVIDENCE_TEMPLATE.md`; two recruited providers and a
  selected launch market are still required.
- [~] Real customer pilot across fixed-price and quote-required services. The
  browser journeys and evidence validator are implemented; 5–10 recruited
  customers, real vehicles and support consent evidence remain external.
- [ ] Validate catalog/price quality and supply density. The canonical catalog,
  comparison attributes and quality-monitoring aggregate now expose catalog,
  price-coverage and per-market supply metrics; pilot supply and price review
  remain external.
- [~] Validate provider response time and booking reliability. Instrumentation,
  locked transitions, the pilot SLO checklist and `npm run check:pilot-evidence`
  now expose response p50/p95, confirmation reliability,
  cancellation/no-show and duplicate-request evidence; real traffic
  measurements remain external.
- [~] Complete security/privacy threat review, data export/deletion and retention.
  PII-aware logging, CSRF duplicate-header rejection, provider-scoped deletion
  invariants, private-media deletion and database-backed retention tests are
  implemented. The threat model and evidence procedure are in
  `docs/security/THREAT_MODEL.md`; independent review and production rehearsal
  remain before the stable-web gate.
- [~] Complete responsive browser, accessibility and localization matrix. The
  AutoCare-only release gate now covers 360/390/414/540/682/768/790/1024/1280/
  1440px, public keyboard traversal, city-listbox Arrow/Home/End/Escape
  behavior, Axe, and mobile Spanish/Romanian long-label checks. Production
  device, VoiceOver/TalkBack and full protected-cabinet keyboard evidence is
  still required.
- [~] Complete performance, SEO/prerender, map and media budgets. The public
  indexing contract, selected Next.js ISR provider prerender and executable
  `npm run check:seo` budget/metadata gate are recorded in
  `docs/SEO_PRERENDER_MEDIA_BUDGET.md`; repository and local production-preview
  checks pass, while deployed Lighthouse and production OG evidence remain.
- [~] Complete dashboards, alerts, backups and restore rehearsal. Encrypted
  backup/restore scripts, an alert-rule template and the runbook are present;
  deployment alert routing, managed backup storage and a production-like timed
  rehearsal remain external gates.
- [~] Complete API contract and backward-compatibility tests. Mock/backend
  parity, OpenAPI shape/structure and local checks pass in CI; release-mode
  staging compatibility now fails closed without `STAGING_API_BASE_URL`, while
  a real staging probe and versioned deprecation evidence remain.
- [~] Remove or archive proven-unused AutoCare Hub domain/payment code. The
  legacy payment runtime and its unused commission service are removed; the
  migration audit, replacement manifest and no-legacy checks are green. Unused
  Bookly browser suites and the retired cabinet action-center implementation
  are reversible under `docs/archive/bookly/`. Inherited runtime entities,
  compatibility modules and immutable migrations remain retained until the
  executable replacement-coverage gates in
  `docs/architecture/legacy-cleanup-manifest.json` prove they can be deleted
  safely. Run `npm run check:legacy-cleanup` before each removal.

Stable web criteria:

- All P0 real-API E2E journeys pass in CI and staging.
- No open P0 security/data-loss/authorization defects.
- Booking and message delivery SLOs are defined and met during pilot.
- Provider and customer support procedures are exercised.
- Product works on the agreed desktop/tablet/mobile-web matrix.
- Versioned API changes have a documented compatibility policy.

### Phase 10 — Provider subscriptions, grants and promo codes

Goal: monetize provider software access after the free phase without affecting
repair payments or corrupting organic comparison. The decision and explicit
disabled state are documented in `docs/product/MONETIZATION_GATE.md`.

This phase only applies to provider software access. The client account and all
customer discovery, comparison and request flows remain free permanently.

- [ ] Validate provider willingness to pay and approve plan feature matrix.
- [ ] Define configurable plan periods (for example 1/3/6/12 months; final set
  remains a product decision).
- [ ] Research currently available billing providers for the launch legal
  entity/country before selecting one.
- [ ] Create plans, plan prices, subscriptions and effective entitlements.
- [ ] Keep launch-free/founding access as explicit grants, not provider-age logic.
- [ ] Let super admin grant/revoke time-bounded access with reason and audit.
- [ ] Create promo codes with scope, percent/fixed discount, currency,
  validity, redemption limits, eligible plans/periods and status.
- [ ] Make promo redemption atomic and retain historical discount snapshots.
- [ ] Implement billing webhooks, idempotency, retry/reconciliation, invoices and
  entitlement changes for failed/cancelled/expired payments.
- [ ] Add grace-period and downgrade behavior that never deletes provider data.
- [ ] Separate paid placement, if ever approved, from organic ranking and label
  it clearly.
- [ ] Add super-admin/admin negative tests and billing incident runbooks.

Exit gate:

- Provider billing and access rights reconcile deterministically, including
  manual grants and promo discounts.

### Phase 11 — Native mobile readiness gate

Do not start Expo/React Native until every item passes. The evidence contract is
documented in `docs/native/MOBILE_READINESS_GATE.md`:

- [ ] Web product meets Phase 9 stable criteria.
- [ ] `/api/v1` covers all customer journeys without browser-only business logic.
- [ ] OpenAPI/client generation and compatibility tests are reliable.
- [ ] Mobile auth/refresh/revocation strategy is threat-modeled.
- [ ] Private media access and upload flows work without web cookies.
- [ ] Cursor pagination exists for search, messages, bookings and notifications.
- [ ] Push event model and deep-link contract are documented.
- [ ] Product analytics confirms native apps solve a real retention/usage need.

### Phase 12 — iOS and Android

Goal: build customer mobile clients on the stable platform API.

- [ ] Create Expo/React Native TypeScript app after gate approval.
- [ ] Share generated API contracts and pure domain utilities only.
- [ ] Use platform secure storage for mobile credentials.
- [ ] Implement search/map, compare, provider, vehicle, inquiry/chat, quote,
  booking, notifications, bonuses and profile flows.
- [ ] Implement image picker/camera permissions and background upload recovery.
- [ ] Add push notifications and deep links.
- [ ] Add offline-safe drafts and explicit stale data handling.
- [ ] Add accessibility, crash reporting, device matrix and release channels.
- [ ] Complete App Store/Google Play privacy, screenshots, metadata and review.

Provider/admin native apps are separate decisions; responsive web remains their
default workspace unless research proves otherwise.

## 8. Design/reference risks already identified

- The reference screens communicate the intended information architecture well,
  but are very dense and require separate tablet/mobile compositions.
- Map markers and comparison cards must be driven by the same server result set.
- Ratings, discounts, “verified” badges and “original parts” claims require
  explicit source/policy rules; they cannot be decorative mock data in production.
- “From” prices and strike-through discounts must not be compared as exact
  prices without clear qualifiers.
- Placeholder partner logos, testimonials, phone numbers, review counts and app
  store badges must not ship as real claims.
- The reference booking screen suggests payment/prepayment. That is not an
  approved first-release rule.
- The customer dashboard includes “Write to service,” bonuses and payments but
  does not show the full conversation/quote or bonus-ledger experiences; those
  require dedicated mocks.
- Public SEO, map accessibility, keyboard navigation, long translations, empty
  supply areas, unavailable slots and upload failures need explicit designs.

## 9. Definition of done for implementation tasks

### Backend/domain task

- Schema change has a forward TypeORM migration and rollback/data strategy.
- External input is validated with Zod and matching DB constraints where useful.
- Business logic is outside route handlers.
- Tenant/provider/location ownership is explicit in every query.
- Negative authorization and concurrency/idempotency cases are tested.
- API/OpenAPI and frontend mock/contract fixtures stay in sync.
- Logs/metrics contain identifiers needed for operations but no secrets or
  private message/photo contents.
- Backend build and relevant unit/integration tests pass.

### Frontend task

- Uses the approved design/state contract and current FSD-style boundaries.
- Real API and mock API contracts match.
- Loading, empty, error, stale, offline, success and permission states exist.
- Keyboard, focus, touch targets, contrast and reduced motion are verified.
- Desktop, tablet and mobile web are verified with long localized content.
- Relevant tests, lint and production build pass.

### Release task

- Migration backup/restore and rollout/rollback steps are documented.
- Critical E2E flows pass against a real backend.
- Security/privacy/observability gates pass.
- User reviews local diff/commit before push or merge.

## 10. Decisions still required from the product owner

1. The exact first Russian million-plus pilot city and pilot locations in Spain
   and Moldova/Transnistria.
2. Whether any old AutoCare Hub user/booking data must be preserved.
3. Bonus model for v1: points, provider currency credit, percentage cashback,
   or a simpler visit/stamp mechanic; also expiry and cancellation rules.
4. Exact subscription periods and whether a permanent Free plan remains after
   paid plans launch.
5. Whether an authenticated customer may message any provider before booking,
   and required conversation/photo retention duration.
6. Provider verification documents and badge meaning in the launch market.
7. SEO importance at launch: SPA with selected prerendered pages or a later SSR
   migration within the React ecosystem.
8. New Git repository URL and desired visibility/organization.

Until these are resolved, implementation must isolate the decision behind
configuration/policy or stop at the affected phase rather than guessing.

## MVP / pilot audit follow-up — 2026-09-23

Use [`docs/operations/MVP_PILOT_IMPROVEMENT_PLAN_2026-09-23.md`](docs/operations/MVP_PILOT_IMPROVEMENT_PLAN_2026-09-23.md)
for the current evidence-backed recommendation list, implemented local fixes,
design-locked UX follow-ups and owner/operations steps. The canonical
`PILOT_SCOPE_FREEZE.md` v2.0 remains authoritative: no gates or readiness
denominators were added, and real-user data remains NO-GO until external gates
are accepted. The current follow-up branch adds encrypted, keylessly-attested
release evidence and behavior-only accessible keyboard support for search-mode
tabs; it does not waive the protected-environment secret, real evidence,
production acceptance or design-approval requirements.

## Implementation progress — 2026-09-23

- [x] SMTP verification no longer blocks API startup; health readiness reports
  optional mail degradation without taking core API readiness offline. Render
  now probes `/health/ready`.
- [x] Public market/discovery/profile/review/trust/benchmark reads are limited
  to launch-ready markets; new availability and requests are blocked in
  unlaunched markets; owner-created markets remain drafts. Existing request
  management and the super-admin all-market controls are preserved.
- [x] Client DTO validation, chat initialization ordering, owner calendar
  location-timezone formatting and request-button navigation were hardened.
  Stale market preferences now normalize with the existing URL/storage controls.
- [x] Demo reset now verifies the connected/configured disposable database and
  requires exact operator confirmation before opening the deletion transaction.
  CI also exercises the release migration integrity command after fixture seed.
- [x] Auth hardening now persists/revokes setup sessions, protects blocked and
  unverified accounts during setup, clears logout cookies reliably, and
  serializes bootstrap/super-admin status changes. Unit coverage passes; the
  PostgreSQL concurrency integration test is restricted to the disposable CI
  fixture, so real PostgreSQL lock evidence remains a CI/release gate.
- [~] Role-based browser smoke covers client, owner, staff-like account, admin,
  super-admin and signed-out access. The AutoCare seed already upserts an active
  staff membership scoped to the ProService location, and branch-access
  integration coverage exists. This task did not run that seed or create test
  records against the unspecified local database, so a live demo-staff login
  remains unverified; no business mutations were submitted.
- [x] Root-caused and fixed Moscow discovery returning zero despite a matching
  active offer: the launch-market query selected `id`/`countryId` but omitted
  `launchReady`, which a shared policy helper then checked and rejected. Added
  a regression test. HTTP returns ProService at 3.1 km for both 10 km and 50 km
  searches; the real browser renders its card and map marker.
- [x] Home supply count and map offer markers now use live discovery data; the
  boot shell makes no fixed supply claim, and empty/loading/error states avoid
  inventing a count. Discovery returns `totalCount` plus an explicit
  lower-bound flag for the bounded scan. Result-count strings use locale-aware
  plural forms, including Russian 1/2/5 cases. No layout or visual-system
  changes were made.
- [~] Public ratings/counts no longer trust stale stored provider counters.
  Public aggregates, review lists and featured reviews include only approved
  `verifiedVisit` rows linked to closed, mutually confirmed requests at a
  launch-ready public location; owner summaries derive from actual approved
  rows and respect review membership scope. Approved but unlinked/unverified
  demo rows may remain visible to an authorized owner and intentionally not
  appear publicly. Mock mode now follows the same boundary. They must not be
  published until attached to a valid, mutually confirmed visit/location.
- [x] Fixed Russian singular/plural for one provider/result and one review;
  count labels use locale-aware forms on home, result and provider surfaces.
- [!] Local operator dashboard reports 126 dead-letter outbox items and 208
  open incidents (187 critical), while Redis and antivirus are disabled and
  media storage is filesystem-backed. These are observed local environment/data
  conditions, not release-environment evidence; they keep pilot readiness at
  NO-GO. This task did not retry, delete or resolve any event or incident, and
  did not provision external services. Demo data includes past pending request
  dates, two “Capacity Test” market rows and test-like user records; provenance
  was not changed or assumed.
- [x] Verification completed: frontend 539 tests, backend 1,108 tests, frontend
  and backend builds, lint, API parity, OpenAPI structure and diff whitespace
  checks passed. No database reset, seed, migration, commit or push was
  performed in this batch. External legal/privacy approval, market choice, protected
  environment secrets, CI PostgreSQL concurrency evidence and independent
  review remain owner/platform/reviewer gates.
- External privacy/legal approval, participant recruitment, launch-market
  choice, protected-environment secrets and production infrastructure remain
  owner/platform/reviewer gates; this implementation does not change pilot
  status or the frozen readiness denominator.

## AutoCare security audit fixes — 2026-09-24

- [x] Implemented code changes for all 11 findings in the 2026-09-24 security
  audit: AC-01 block checks share transaction lock ordering across chat/request
  paths; AC-02 revokes access after report closure and audits read-only
  moderation, while AC-10 prevents request-PII access from chat reports;
  AC-03/04/07/09 enforce quote, reschedule and offer lifecycle
  rules; AC-05 fetches private media with bearer authorization; AC-06/08 harden
  WebSocket rate limiting and reconnect tokens; AC-11 makes generic chat sends
  idempotent with a database uniqueness migration.
- [x] AC-02 report-specific moderation and message-action policy implemented:
  SuperAdmin assignment grants one ordinary Admin 24-hour read-only access to
  the complete reported request conversation and attachments, with one
  reasoned 24-hour extension. Reads, assignment/reassignment and emergency
  SuperAdmin access are audited; expired, closed or reassigned grants stop
  access. The reporter must confirm the full-thread review notice; Cancel sends
  no report and grants no access. Only the reporter sees status, and the other
  participant does not learn their identity. Counter-reports on messages posted
  after review starts are blocked; a distinct later threat requires explicit
  threat category and 20+ characters of context and links to the active case.
  Message deletion is limited to the sender's text within five minutes; later
  hide is local to the current user/device. Legacy unanchored reports are
  metadata-only and cannot grant access.
- [x] Final mock browser role pass covered the client and service owner report
  entry, SuperAdmin assignment, and assigned Admin access. The assigned Admin
  opened the scoped read-only request chat; no message or attachment controls
  were exposed and the UI stated that reads do not mark messages as read. A
  synthetic case was resolved with a reason and without blocking anyone.
  Unassigned Admin metadata-only behavior was also verified. Since the seed
  had no attachment, a temporary local mock image was added only for this check;
  the assigned Admin rendered it successfully, then the fixture was removed.
  Private-attachment authorization and viewing are also covered by server and
  UI tests. SPA logout/login preserved the temporary assignment, while Vite
  HMR reset the in-memory mock state; PostgreSQL persistence remains unverified.
  Emergency access was inspected but not activated. A
  graduated sanctions proposal is in
  [`docs/security/CHAT_REPORT_ENFORCEMENT_POLICY_DRAFT_2026-09-24.md`](docs/security/CHAT_REPORT_ENFORCEMENT_POLICY_DRAFT_2026-09-24.md);
  automatic penalties remain disabled pending policy approval. Production
  object-storage GET CORS still needs the exact frontend origins. The two new
  migrations were validated only against a disposable local database; the
  developer's `autocarehub` database was not migrated. Production-origin
  browser verification and external release checks remain open; pilot remains
  NO-GO.
- [x] Latest verification: frontend **175 files / 553 tests**, backend **306
  files / 1,139 unit tests**, frontend/backend builds, full ESLint, API parity
  (**236/236 mock routes; 2/2 WebSocket routes**), migration-order validation
  (**134 migrations**) and `git diff --check` passed. A fresh disposable
  PostgreSQL database accepted all 134 migrations and the migration smoke
  check; the main local database remained at 132 migrations through
  `1786340000000`. The full backend integration suite passed **15 files / 64
  tests**, with 1 skipped. One first run had a transient 401 in an admin
  authorization test; that file passed alone and the repeated full suite passed.
  Real-mode Chromium E2E against the local API and disposable PostgreSQL passed
  **26/26 scenarios**, including client, owner, staff, admin and super-admin
  access, real discovery, request submission/idempotency, expired sessions and
  recovery states. During that run, an outbox edge case was found and fixed:
  notifications whose recipient account was deleted now complete without
  repeated foreign-key failures, with the user row locked across creation.
  After verification the temporary database was dropped. No production
  database, commit or push was used.

### Product audit remediation — 2026-09-26

- [x] Implemented the code-fixable findings from `docs/audits/PRODUCT_AUDIT_2026-09-25.md`: request lead-time validation; preserved moderation evidence and scoped access; complaint decisions, sanctions, appeals, anti-retaliation, notifications and outbox idempotency; cursor pagination for discovery and the admin report queue; accurate offer, availability, location, vehicle, rating and promotion data; security headers, robots/canonical/sitemap, business error codes, 404 handling, localized counts/labels/metadata, and retryable partial photo uploads.
- [x] Fixed the unbounded-block edge case where a missing expiry field caused a runtime exception: absent expiry remains an active restriction. Server unit tests cover this boundary.
- [x] Verified frontend **177 files / 564 tests**, backend **306 files / 1150 unit tests**, ESLint, TypeScript, API build, Next production build, security-header/threat-surface, migration inventory/order, error-code and SEO source contracts.
- [x] Complete A21 report-history behavior: clients can page through their own reports; the admin queue supports active/archive scope, report/chat ID search, assignment and category filters applied before cursor pagination, matching counts, and retryable stale/error states. Browser-checked the Super Admin assignment+category filter combination; requester scoping and pagination are covered by frontend and server boundary tests. The queue remains metadata-only and shows no conversation text.
- [x] Complete A29 server-rendered public profile content without changing the existing composition: allowlisted public DTOs provide provider details, published offers and prices to first HTML; RTK Query is seeded before hydration; mock mode uses the same public fixture source; closed/unknown profiles remain 404/noindex. Provider-specific title, description and image persist after hydration. Browser-checked the first render, hydrated page, metadata and 390px layout with no horizontal overflow.
- [x] Re-ran A32 dependency advisories after the lockfile changes: root and backend `npm audit` both report **0 vulnerabilities**.
- [x] Rechecked the final production mock build in a browser: Russian home/provider page titles, loaded provider profile, and Russian owner-profile role/status labels. The earlier full user/service/admin/super-admin moderation walkthrough is recorded in `PROJECT_CONTEXT.md`.
- [x] Walked the provider profile and booking flow as a client, owner, and admin moderator. The selected date, time, and service timezone stay in sync through the client form; a local mock request now carries the branch timezone into the owner queue, which renders Moscow local time. The admin moderator sees report metadata but no conversation without assignment. No moderation assignment or decision was changed during this pass.
- [x] Added regression coverage for service-timezone propagation across mock client submission and owner request listing, plus owner-side local-time rendering. Full frontend verification passes: 179 test files / 569 tests, ESLint, TypeScript, and Vite/Next production builds.
- [ ] Production-domain, external database, mail, object-storage and HTTPS checks remain launch-environment work.

- [x] Final complaint-flow pass fixed the local conversation response so both
  participants receive active-review/evidence-protection flags. The owner UI
  now falls back to the reporter's own pending-report history when that
  response is stale; it hides new-report and delete actions for the reported
  participant. Mock deletion now blocks every message in an active case and
  preserves all thread evidence for 90 days after a decision, matching the
  server policy. Focused verification: **3 files / 10 tests**, targeted ESLint,
  and the Vite production build pass.
- [x] The SuperAdmin assigned `QA Moderator` to one local synthetic
  harassment report for 24 hours. The report remains pending; no decision or
  restriction was applied. The page confirms the moderator assignment.
- [x] Recorded visual proposal **01** for the `/admin/users` heading, with the
  live before view in the QA session and generated opaque-card after concept
  in [`docs/design/proposals/2026-09-26-final-pass/README.md`](docs/design/proposals/2026-09-26-final-pass/README.md).
- [ ] Still needs one final browser login as the assigned QA Moderator to open
  this exact report and verify its attachments. The QA account's current
  password is not available in the workspace; do not guess or reset it.

### Client community badges, public profiles and helpful votes — 2026-09-26

- [x] Added client-only achievement badges based on mutually confirmed visits,
  approved verified reviews and distinct verified clients who found reviews
  useful. Complaint counts and star ratings do not contribute to reputation.
- [x] Added an explicit, default-off public profile consent control. The
  disclosure names the data that will appear, including the alias and avatar on
  published verified reviews. Revoking consent hides the profile, restores
  anonymous review authorship and leaves the consent record; re-enabling rotates
  the public profile ID. Public profile responses are allowlisted, no-store and
  noindex.
- [x] Added authenticated helpful-vote actions with email-verification and
  self-vote checks, unique voter/review storage, a public aggregate count,
  private vote state, and user-data export coverage. The profile metrics query
  batches authors rather than issuing per-review queries.
- [x] Added the PostgreSQL migration, mock behavior and focused frontend and
  backend regressions for opt-in/revocation, privacy projection, self-vote
  rejection, idempotent vote removal, display-name normalization, migration
  structure and export privacy. API/OpenAPI route checks and migration
  inventory/order checks pass.
- [ ] The new migration has not been applied to the developer database, and
  the feature has not yet been rehearsed against a running PostgreSQL API.

### Additional full project audit — 2026-10-03

- [x] Maintained an incremental urgent/nonurgent register in
  [`docs/audits/FULL_PROJECT_AUDIT_2026-10-03.md`](docs/audits/FULL_PROJECT_AUDIT_2026-10-03.md):
  13 urgent and 16 nonurgent open items, with evidence, limitations, proposed
  improvements, acceptance criteria and implementation order. No runtime fixes
  or dependency updates were requested or performed.
- [x] Fresh verification: frontend 187 files / 603 tests, backend unit 309 files /
  1165 tests, plus 12 omitted pure-policy files / 26 tests pass. Lint, TypeScript,
  backend build, real/mock Next builds, API parity and migration source checks
  pass. All 17 HTTP metadata probes pass; the combined SEO gate still blocks on
  absent static HTML for dynamic routes.
- [ ] Resolve the production encryption-provider startup blocker, record-bound
  encryption/rotation, raw SQL-error logging, privileged broadcast read bypass,
  MFA, backup authentication, unsafe integration DB setup and current dependency
  advisories. Other findings and specific acceptance criteria are in the register.
- [ ] Fresh DB integration, migrations, KMS, backup restore and external services
  remain unverified: Docker is unavailable and ordinary developer DB isolation
  was not established. Pilot remains NO-GO; canonical gates were not recalculated.

### Urgent audit fixes, batch 1 — 2026-10-03

- [x] U09: replaced raw unhandled-error logging with an allowlisted projection
  and configured the Fastify error serializer. SQL diagnostics retain the
  machine code and request ID while dropping query values, driver details,
  cause and stack. Aggregate traversal is bounded and malformed error getters
  cannot break serialization. External reports use the same safe SQL projection.
- [x] U09 verification: backend unit **309 files / 1171 tests**, backend build,
  full lint plus final targeted lint and `git diff --check` pass. Added regression
  tests first reproduced the unsafe logs/SQL diagnostics and now pass, including
  actual Fastify/Pino output, external reports, HTTP 500 envelopes and cycles.
- [x] U11: removed role-only admin/super-admin access from broadcast authorization
  and complete-offer projection. Privileged callers need an ordinary active
  provider request scope and receive only its authorized branch offers; the
  request's client retains all eligible offers. No new support/moderation access
  was added without a scoped workflow.
- [x] U11 verification: backend **309 files / 1177 tests**, focused authorization
  **4 files / 31 tests**, backend build, targeted lint, API contract/parity/route
  snapshot and threat-surface source checks pass. Four new regression cases
  reproduced the bypass before the fix. Existing owner/client behavior passes.
- [ ] Remaining: **11 urgent / 17 nonurgent**. Added N17 for existing overly broad
  mock broadcast access; production backend access is fixed. Live DB/production
  evidence and external pilot gates remain open.

### Urgent audit fixes, batch 2 — 2026-10-03

- [x] Published U09/U11 to `dev` as separate commits `6ebd62e` / `de701c6`,
  cherry-picked onto current remote dev in an isolated worktree. Preserved the
  primary checkout's unrelated integrity-script/manifest changes.
- [x] U12: pinned Next to `16.3.6` and refreshed its lock entries. Production
  npm audit reports **0 vulnerabilities**. Frontend **187 files / 603 tests**,
  TypeScript, full lint and isolated real/mock production builds pass.
- [x] U12 browser verification: production mock catalog/provider/login redirect
  and real production login hydration pass. Full live API/DB flows await CI.
- [x] U13: Fastify `5.12.5`, Nodemailer `10.0.13`, brace-expansion `2.1.7`;
  removed global fast-uri override, resolved compatible `3.1.8` / `4.2.1`.
  Removed obsolete external Nodemailer typings in favor of its bundled types.
  Both full and production backend audits report **0 vulnerabilities**.
- [x] U13 verification: backend **310 files / 1184 tests**, build and full lint
  pass. Seven actual-SDK offline tests cover RU/EN auth templates, recipient
  envelopes and multipart UTF-8; no real recipient or SMTP credentials were used.
- [ ] Promotion: main requires green Quality and dev-to-main PR checks. The
  U09/U11 CI dependency gate fails on the known Next advisory; U12/U13 address it.
- [ ] Remaining after U12/U13: **9 urgent / 17 nonurgent**; pilot stays NO-GO.
- [x] Created promotion PR [#6](https://github.com/Dima163163/auto-care-hub/pull/6)
  and synchronized dev with the previous main squash. Conflict resolution keeps
  the already verified runtime tree unchanged and preserves each urgent commit.
- [x] Both push and PR Quality workflows PASS on exact candidate `14c04ba`,
  including dependency/secret scanning, backend migrations/tests, browser E2E,
  real full-stack production smoke and aggregate Application CI.
- [x] Owner removed the approval requirement for this solo repository; PR,
  Application CI, up-to-date branches and other protection settings remain.
  PR #6 merged into main as `a81749b`; its tree exactly matches tested `14c04ba`.

### Urgent audit fixes, batch 3 — 2026-10-03

- [x] U07: validate explicit disposable local PostgreSQL/Redis targets before
  importing configuration in the shared integration/full-suite setup. Reject
  production environment/names, remote hosts, URL overrides and Redis DB 0.
  Configure CI's ephemeral services explicitly; document the new local command.
- [x] U07 verification: **24 policy cases**, strict setup/policy type check,
  full lint and backend **311 files / 1208 tests** pass. Actual integration
  command without test targets rejects before importing tests or connecting.
- [ ] Valid live PostgreSQL/Redis replay awaits this batch's own isolated CI.
- [x] U06: use transformer-aware invitation lookup in a locked transaction,
  expire old pending records before replacement, classify only the scope's
  unique race as 409 and notify after commit. No migration is required.
- [x] U06 verification: four pre-fix regressions reproduced; five new cases
  PASS, including actual TypeORM SQL/HMAC binding without a DB connection.
  Backend **312 files / 1213 tests**, build, full lint and focused test types
  pass. Added three HTTP/PG replay cases for duplicate, expiry and concurrency.
- [ ] U06 HTTP cases and valid U07 targets await this batch's isolated CI.
- [ ] Remaining after U07/U06: **7 urgent / 17 nonurgent**. Each has its own
  commit on `codex/urgent-audit-batch-3`; PR #6 keeps candidate `14c04ba`.
- [x] U07/U06 commits `6845517` / `676f22a` synchronized with published main.
  The only conflicts were handoff/audit documents; before this status update,
  the resolved index exactly matched the verified U06 tree. Publish to dev and
  require this batch's own CI before its next main promotion.

- [x] Published this pair to dev `fde2d05` and created promotion PR
  [#7](https://github.com/Dima163163/auto-care-hub/pull/7). Its backend job passes:
  unit **312/1213**, integration **16 files / 68 pass / 1 skipped**, full suite
  **403 files / 1435 pass / 1 skipped**. Three new invitation HTTP cases pass;
  positive U07 service isolation is exercised. The old skipped admin race is N14.
- [ ] Browser E2E and aggregate Quality checks must complete before main.

### Urgent audit fixes, batch 4 — 2026-10-03

- [x] U10: default all API responses to private/no-store, with only four explicit
  anonymous public GET/HEAD exceptions. Preserve their TTL/304/ETag; deny public
  caching for credentials, Set-Cookie, errors or mutations. Register after cookie
  serialization; keep redirect/download headers intact.
- [x] U10 verification: 18 cases failed before the fix; **28 actual Fastify
  cases PASS**, backend **313 files / 1241 tests**, build, full lint and focused
  strict test types PASS. Added real HTTP error and owner projection assertions.
- [ ] U10 live replay awaits its own future candidate; keep PR #7 unchanged.
- [ ] Remaining after U10: **6 urgent / 17 nonurgent**; no pilot gates recounted.


### U04 completion and PR #7 publication — 2026-10-03

- [x] PR #7 merged normally into main as `2f99bf1`. Both exact-head Quality
  workflows passed on `fde2d05`; fetched main's tree exactly matches it.
- [x] U04: authenticated ACHBKP01 AES-256-GCM backups, complete authentication,
  gzip validation and private SQL staging before psql. Clean staging on exit;
  refuse existing outputs, legacy CBC and production plaintext restore.
- [x] A corrupt gzip started fake psql before the fix. All **13 new offline
  regressions PASS**, server tooling **18 PASS**, root backup/ops tests **7 PASS**,
  contracts, shell syntax and lint PASS. Synthetic SQL/fake commands only.
- [ ] U10/U04 exact-candidate CI, then dev-to-main publication. U10 already has
  its own commit `977f927`; U04 receives a separate commit.
- [ ] Existing CBC archives require fresh trusted-source backups or controlled
  offline recovery. Live PostgreSQL/RPO/RTO restore evidence remains external.
- [x] Added N18: backup dotenv word splitting loses quoted spaces; N19: promotion
  waits for its own check. Both have evidence, improvements and acceptance.
- [ ] Remaining: **5 urgent / 19 nonurgent**. No pilot gates recounted; NO-GO.


Main synchronization before U10/U04 publication: origin/main `2f99bf1` is a
squash of tested dev `fde2d05` with exactly the same tree. The merge conflicts
were only audit/handoff documents; after resolving them, the index exactly
matched U04 `3abded7` before this note. Runtime changes and both urgent commits
are preserved. Publish dev normally, run complete candidate CI, then merge main.


PR #8 CI correction: backend on `0b0defc` failed the old production operations
source contract, which still demanded AES-CBC. Updated the contract to require
ACHBKP01/GCM/AAD/tag and completed SQL staging, preserving all restore guards.
Both failed preflight cases reproduced locally; all 15 ops harness tests and
complete `quality:backend` now PASS (18 tooling, 313/1241 unit, build). Publish
this follow-up and require complete CI on the new exact head before main.


U10 CI contract correction: `ba8d843` passes all backend quality, migration and
new cache cases; integration is 74 pass / 1 fail / 1 old skip. The one failure
is an old exact `no-store` expectation for private user export; final HTTP now
correctly returns `private, no-store`. Align user export and admin revoke HTTP
assertions, keeping cache denial intact. Both updated files pass lint. U04
crypto/tooling passes in CI (18 tests). Repeat full Quality on the new head.


PR #8 exact-head evidence `0969405`: push Quality `37137798572` fully PASS.
Both backend jobs pass: unit 313/1241, integration 16 files / 75 pass / 1 old
skip, full 404 files / 1470 pass / 1 old skip; crypto/tooling 18 PASS and real
production Next smoke PASS. PR Quality `37137801742` fails only the tablet
city-listbox 5-second disabled-trigger assertion after all retries (169 pass,
1 flaky, 1 fail). Same frontend SHA passes push; N20 records nondeterminism,
not a proven production defect. One failed-jobs rerun, attempt 2, started on
the unchanged head. Do not merge main until this required run is green.
Remaining audit: 5 urgent / 20 nonurgent. These documentation edits stay local
until the current immutable candidate is published; no new push yet.


03 Oct — U10/U04 published; U05 next urgent batch:
PR #8 is merged into main `5b6d36e`; fetched tree exactly equals tested dev
`0969405` (tree `430a920bc9515c01c1f3606a311abc18ae85ec36`). Both Quality
runs PASS. PR rerun attempt 2 passes 171 E2E and 12 PWA without source changes;
N20 remains open because passing a rerun does not resolve its earlier race.
Batch 5 starts from this main, with a no-content merge of origin/dev to preserve
normal push ancestry. U05 separates stable HMAC getIndexKey() from rotating
KEKs, rejects inconsistent keyrings/provider replacement, and captures envelope
keyId once. Existing h1/keyring/envelope formats are preserved. Local focused
17 tests, strict test types, full lint and complete quality:backend PASS
(314 files / 1249 unit, 18 tooling, build). One new live PostgreSQL case covers
password login/OAuth/email uniqueness/invitation conflict/new KEK writes; its
acceptance is pending CI. Never delete historical keys; HMAC migration and
backup-key retirement remain N09. Cross-restart external HMAC identity must be
pinned by the future U01 adapter. Audit remains 5 open urgent / 20 nonurgent.
Primary dirty-file hashes remain unchanged. No subagents or skill installs.


U05 live backend acceptance on immutable `14afc34`: PR Quality `37143037677`,
backend `111261237103` PASS. Both field-encryption integration cases pass in
integration and full suite, including actual password login, OAuth, uniqueness,
invitation lookup/conflict and writes with the new KEK. Integration 16/76 PASS
with 1 old skip; full 405/1479 PASS with 1 old skip; unit 314/1249 PASS.
Push backend is also green, as are both frontend/real-stack/scanning jobs.
Wait for browser and Application CI before main; do not change candidate SHA.
U05 functional acceptance of stable-HMAC rotation is complete; audit now has
4 remaining urgent / 20 nonurgent, publication still pending. These evidence
notes stay local until publication. U01 service selection, U03 MFA approach,
and U08 frontend ownership questions are pending; no answer/approval inferred.


03 Oct — U05 published and next-batch decisions:
PR #9 merged into main `0830e40d360fe5799026a55a8a637156c24d9a74`.
Fetched main tree exactly equals candidate `14afc34`
(`e612e882e5763b43d4d075fdf2056e2d0563bc6b`). Both Quality runs PASS:
PR `37143037677`, push `37142990185`; 171 E2E / 12 PWA first-run PASS.
U05 is published; remaining audit is 4 urgent / 20 nonurgent. Original primary
dirty-file hashes are unchanged (3/3). The next implementation batch needs:
external KMS selection for U01/U02 and its sync-cache/async encryption boundary;
MFA/SSO and recovery choice for U03; explicit frontend ownership decision for
U08 under the local role rule and user's no-subagents-by-default instruction.
All three questions remain unanswered. No subagent or skill installation is
authorized by silence. Final status-only publication records verified work;
it does not introduce another runtime fix or claim pilot readiness.


04 Oct — N13: исправлен manifest-aware SEO runner и custom Next distDir; 7 синтетических тестов PASS. HTTP/static ошибки остаются blocking; финальный runtime replay ещё впереди. Отдельный коммит, общего push пока нет.


04 Oct — N10: по подтверждению владельца публичных контактных каналов пока нет. В существующих footer slots заменены вымышленные телефон/email на честные локализованные статусы; copyright использует текущий год. ES/RO launch landing copy исправлен на автосервисы. Native app уже обозначено In development, store badges не являются download links; это состояние сохранено. Translation contract: 12 PASS, TypeScript и targeted lint PASS; visual layout/style не менялись. Отдельный коммит; общий push ещё впереди.


04 Oct — N17: mock broadcast detail/inbox применяют active provider, requests permission, branch/market/service scope, expiry и prior-offer participant policy. Offers скрываются вне разрешённых филиалов; admin/super-admin без membership доступа не имеют. Offer creation больше не зависит от отсутствующих providerId/locationId на broadcast-заявке и проверяет выбранный филиал. 3 MSW HTTP сценария PASS (guest/foreign/privileged denial, scope/inbox, competing offers/prior participant); TypeScript и lint PASS. Отдельный коммит; общий push ожидает остальные исправления.


04 Oct — N14: backend unit/integration profiles используют auto-discovery вместо 300+ whitelist. Все pure *.test/*.spec включаются; 17 *.integration.test плюс 5 именованных DB fixtures идут в integration с обязательным isolated setup. Известный старый maintenance lease test исправлен на dual-lock mock. Unit: 384 files / 1396 PASS без DB setup (loopback port 9). Admin concurrency создаёт собственные 2 CI fixtures, временно приостанавливает и восстанавливает остальные synthetic CI admins; прежние seed/session prerequisites больше не вызывают silent skip. Свежий PostgreSQL replay расширенных 22 integration files ожидает итогового CI; обычная developer DB не использовалась. Отдельный коммит N14, общий push ещё не выполнен.


04 Oct — N08: полный email ищется одним SQL запросом по stable HMAC blind index с сохранением role/status/cursor filters. Частичный поиск ограничен 1000 расшифрованных строк и проверкой elapsed budget между batches; при неполном сканировании возвращается явный ADMIN_SEARCH_TOO_BROAD (422), а не ложный пустой/полный список. UI error translation объясняет, как уточнить поиск. 4 tests PASS (index, 5-batch bound, exhausted empty, page+one/cursor), backend build, frontend types, lint PASS. Hard database statement timeout не заменяется elapsed check; production load evidence остаётся внешним. Отдельный коммит; общий push ещё впереди.


04 Oct — N16: fresh full npm audit показал 6 frontend high entries только через неиспользуемый shadcn generator; backend уже 0. Generator удалён из devDependencies, вместе с 197 исключительно его transitive packages; остальные версии не изменились. После изменения полный root/server audit: 0 vulnerabilities. CI audit включает dev-зависимости с high threshold; force/downgrade/blanket overrides не применялись. Проверка npm ci конечного lockfile и полный candidate suite впереди. Отдельный коммит N16.


04 Oct — N01: AGENTS и tracked docs/agent-rules теперь описывают одну политику feature/dev → protected dev/main PR с exact-candidate Quality, сохранением branches/dirty files и существующего разрешения пользователя. Устранены ссылки на отсутствующие в clean checkout ignored rules и старое Bookly/Vite-only описание. Agent profiles/skills и primary ignored rules не изменялись; explicit human frontend ownership/no-subagents policy закреплены по приоритету. Проверены tracked links и diff; docs-only изменение. Отдельный коммит N01.


04 Oct — N12: permissions/active provider branch/market/service/expiry eligibility теперь находится в SQL EXISTS до ORDER/LIMIT 100. Дополнительная detail authorization сохраняется. Existing 12 market/access cases и backend build PASS; добавлен PostgreSQL replay с session-local temp shadow tables: 120 новых нерелевантных записей, older match, wrong branch, private market и expiry. Его запуск ожидает isolated CI. Bounded cursor UI/full inbox остаётся отдельным продуктовым улучшением после согласования визуального scope; исправление полноты SQL не меняет текущий array API. Отдельный коммит N12.


04 Oct — N04: chat thread list фильтрует роль/assigned moderation/branch scope в SQL до bounded limit (legacy ≤100; optional cursor pages ≤100). Unread count агрегируется SQL без body/offer decryption; providers, latest sanctions и pending appeals грузятся batches вместо N+1. Attachment read ограничен существующей квотой 20+1; сверхлимитная legacy беседа явно отклоняется для review, а не читается целиком/молча обрезается. 36 focused cases PASS, включая synthetic 10000 unread aggregate, cursor и branch predicate; backend build/lint/API contract/parity PASS. Cursor UI и legacy attachment cleanup не внедрялись; production нагрузочная приёмка остаётся внешней. Отдельный коммит N04.


04 Oct — N05: Next proxy.page.ts выдаёт новый CSPRNG nonce на каждый HTML request, заменяет caller nonce/CSP headers и передаёт policy в SSR. Next framework scripts и theme bootstrap получают nonce; production script-src больше не содержит unsafe-inline/eval. Connect-src ограничен точными frontend/API HTTP/Ws origins; HTML private/no-store не переиспользует nonce. Inline CSS пока разрешён для существующих UI style props. 3 policy negative/positive cases, TypeScript/lint PASS; enforced policy runtime/theme/hydration/WebSocket replay ожидает финальный Next artifact. Отдельный коммит N05.


04 Oct — N03: выбран явно разрешённый аудитом вариант снятия неподтверждённого PWA обещания. README и runtime status теперь прямо говорят: production Next не поддерживает install/offline/update PWA; Vite Workbox/12 preview tests — только compatibility evidence. Новая UI-композиция/SW/private cache не добавлялись. Будущий Next PWA остаётся отдельной задачей с собственной artifact/browser приёмкой; pilot gates не закрываются Vite evidence. Отдельный коммит N03.


04 Oct — N07: strict включён для всего frontend tsconfig.app.json, а не только нового пилотного профиля. Полный tsc -b PASS; existing CI/build type gate автоматически применяет strict nullability/function checks. Sensitive response-schema, refresh lifecycle и automotive DTO malformed/null regressions: 3 files / 14 PASS. any/assertion suppressions и osлабление validators не добавлялись. Отдельный коммит N07.


04 Oct — N09: опубликованная migration/checksum сохранена. Подготовлен bounded keyset backfill engine с budgets ≤500 rows/batch, atomic compare-write/checkpoint adapter contract, failure/restart semantics и UUID/progress validation. 3 tests PASS, включая 5000 rows по 25 и interrupted commit; build/lint PASS. Runbook задаёт expand/dual write/backfill/verify/switch/rollback/restore/HMAC-retirement. Production DB adapter и фактический масштабный rollout остаются открытыми до U01 KMS/U02 envelope решения и scale/recovery приёмки; real DB/keys/backups не менялись. Отдельный коммит N09.


04 Oct — N11: выделен самостоятельный chat-read.service (permissions/cursor SQL, bounded batch read model, DTO), mutations/moderation остаются в facade без изменения публичных imports. Mock broadcast authorization/offer visibility вынесены в pure broadcast-access-policy, handler отвечает за fixtures/HTTP. Trace route→read use-case→SQL→DTO теперь отдельный; tests 36 backend + 3 MSW PASS, types/build PASS, targeted lint PASS. Это ответственная постепенная декомпозиция; прочие крупные request/provider/API модули остаются дальнейшим refactor scope, без косметического дробления по числу строк. Отдельный коммит N11.


04 Oct — N02: добавлена текущая disposition table с source/evidence/pending acceptance для WS/quote/deletion/runtime/logout, A21/A29, field/backup encryption, cache и MFA. Исторические отчёты сохранены и помечены ссылкой на актуальное состояние; security baseline больше не требует трактовать старое «нет шифрования» как текущий факт. Source presence не выдаётся за свежую production/browser приёмку и не меняет 54 pilot gates. Docs diff/links reviewed. Отдельный коммит N02.


04 Oct — N20: gotoStable теперь ждёт nonvisual Next bootstrap readiness (после MSW/locale initialization), city keyboard case — actual markets data-state=ready до исходных keyboard/assertions. Layout не изменён, global timeouts/retries/skip не увеличены. Локальный изолированный Next dev + strict MSW: 9 повторов до и 9 после PASS на desktop/mobile/tablet, cold/warm. Прежний CI failure локально не воспроизведён; proxy ECONNREFUSED не объявляется доказанной причиной. Финальная first-attempt CI/browser приёмка впереди. Отдельный коммит N20.


04 Oct — N16 follow-up: clean npm ci выявил реальный CSS import shadcn/tailwind.css. Статическая MIT CSS 4.21.0 сохранена byte-identical в src/shared/styles/vendor с license/provenance/SHA; import перенаправлен локально. CLI dependency graph не возвращён, визуальные utilities не изменены. Fresh audit остаётся 0; повтор Next build/CSS comparison обязателен перед push.

- [x] D03: карточки сравнения: один переход в профиль, различимые типы цены, ближайшее время из ответа API; fixed/from/range/quote semantic regression добавлена.

- [x] D04: категории сгруппированы по месту выполнения; одинаковые читаемые ячейки, клавиатурный focus и адаптивная сетка. Ссылки сохраняют реальные service IDs.

- [x] D05: районы ведут в поиск с market/zone; неподтверждённый счётчик убран. Regression проверяет сохранение фильтра и отсутствие 1248 из fixture.

- [x] D06: предложение владельцу вынесено в отдельную горизонтальную панель с прежним изображением, одним CTA и кратким описанием.

- [x] D07: четыре этапа поиска/заявки/согласования: обе локали явно отделяют заявку от подтверждённого визита; шаги читаемы на узком экране.

- [x] D08: блок платформенных отзывов подписан по предмету оценки, добавлено отличие от отзывов о ремонте; соседний app-блок D09 не изменён.

- [x] D12: единый price formatter для главной и выдачи; основной CTA учитывает quote/instant/request без изменения server flow; сравнение, карта и избранное сохранены.

- [x] D13: hero профиля: спокойная иерархия имени/адреса/проверки, одна основная кнопка и вторичная ссылка на переписку; фото/факты и phone-only guards сохранены.

- [x] D14: общие условия показываются один раз только при совпадении всех предложений; различающиеся включения/гарантии, тип цены и длительность сохранены в строках.

- [x] D15: дата и время в сетке с 44px touch targets, pressed/disabled states, явным provider timezone и полноширинными error/loading состояниями; логика availability сохранена.

- [x] D16: видимая область рейтинга и выборки, переход к существующим основаниям trust; фиктивное распределение при отсутствии серверных данных удалено, реальные voting/moderation guards сохранены.

- [x] D17: единые четыре этапа; текущий этап следует фокусу формы, сводка не показывает ошибочные 3 этапа, отправка не названа подтверждением сервиса. Progress regression добавлена.

- [x] D44: на телефоне четыре коротких этапа и компактная сводка непосредственно перед отправкой; slot pressed/disabled, touch targets и safe-area padding. Сводка desktop и обязательные согласия сохранены.

- [x] D20: заявки со сметой/переносом ждут первыми, затем активные и история; бонусы ниже очереди и операции раскрываются отдельно. Быстрый переход в сообщения ведёт в чаты.

- [x] D21: mobile list/dialog переключаются по URL с кнопкой назад; выбранный диалог имеет ограниченную высоту и scroll сообщений, composer остаётся внизу. Desktop, drafts, realtime и actions сохранены; navigation regression добавлена.

- [x] D35: отказ модератору имеет заголовок и реальный путь к очереди жалоб; regression подтверждает отсутствие приватного текста/ввода и skip=true при истёкшем доступе.

- [x] D23: экспорт/данные первыми, необязательные функции честно недоступны, запрос удаления в отдельной зоне. Сохранённые согласия можно отозвать; новые не включают несуществующие каналы.

- [x] D24: список с all/unread переключателем, отдельное пустое состояние загруженной выборки и раскрываемые настройки доставки; pagination и optimistic read rollback сохранены.

- [x] D25: рабочая очередь выше аналитики, ответы первыми, метрики компактнее; ссылка открывает конкретную заявку по существующему request query.

- [x] D26: существующие точки первыми, карта вторична и раскрывается отдельно; создание открывается явным CTA, форма разделена на три группы без скрытия обязательной валидации/черновиков.

- [x] D27: шесть областей выбранного сервиса с явной навигацией; видна только выбранная панель, состояние форм сохраняется; панели управления по-прежнему только для direct owner.

- [x] D28: RU/EN месяц, неделя, навигация и ARIA date labels; компактный календарь/очередь с timezone филиала. Localization regression и прежние timezone booking tests включены.

- [x] D29: компактные строки услуг выбранного филиала с корректными fixed/from/range/quote ценами и локализованной длительностью; существующий полный editor/modal сохранён.

- [x] D30: активный доступ и приглашения явно показывают сервис/филиал и роль; приглашения показывают срок. Invite/revoke и защита owner membership сохранены.

- [x] D31: рейтинг показан один раз, контекст филиала в отзыве, отдельный переход к реальному bonus ledger с причинами только direct owner. История не выдумана из mock-данных; существующие promo/contact actions сохранены.

- [x] D32: actionable очереди первыми с единым переключением; статистика, data quality и outbox в отдельном раскрываемом обзоре. Мутации, причины и ограничения модерации сохранены.

- [x] D33: статус в badge, блокировка/разблокировка явными действиями; роль и дополнительная информация в раскрытии. Причина блокировки/role confirmation/permissions сохранены, self-status action недоступен.

- [x] D34: Центр безопасности: очередь событий и основные фильтры первыми; дополнительные фильтры и статистика раскрываются отдельно. Маскирование, права и действия сохранены.

- [x] D36: География: дерево стран, городов и зон слева, выбранный объект справа; обзор и глобальная политика доверия в отдельных разделах. CRUD и права не расширены.

- [x] D38: Первый запуск ведёт в автомобили, каталог и заявки; владелец — в создание профиля, предложения и очередь заявок. Термины кабинетов заменены; обязательного подтверждения визита не обещаем.

- [x] D39: Помощь: короткое вступление, сценарий, поиск, ответ и рабочий переход. Убраны вымышленные счётчики материалов и неподтверждённый mailto; контакты честно обозначены как отсутствующие.

- [x] D40: Правовые страницы: компактное вступление, самостоятельное оглавление и ограниченная ширина текста. Содержание, статус проекта и ссылки документов сохранены.

- [x] D41: Вход и регистрация: короткий выбор роли, сгруппированные поля и отдельные обязательные согласия. Валидация, OAuth-условия и переходы ролей сохранены.

- [x] D42: Публичный профиль: loading, приватный/отсутствующий профиль и сбой загрузки различаются; каталог и повторная загрузка доступны по состоянию. Ошибка доступа скрывает кешированный профиль. Недействительные ссылки пароля используют общую карточку состояния.

- [x] D45: О сервисе: RU/EN, текущая web-версия, приложения не опубликованы; количество опубликованных филиалов из unscoped public discovery API с учётом lower-bound/loading/error. Неподтверждённые 100+/20+ убраны из активного hero.

- [x] D46: Собственные и назначенные сервисы разделены; контекст роли/адреса из workspace scope, доступных заявок и public profile. Глобальная owner-возможность создавать сервис сохранена. Очередь фильтруется только по уже разрешённым заявкам; календарь показывает подтверждённые визиты без вымышленной вместимости при отсутствии catalog-доступа.

- [x] D39 (информация): Blog и Partners получили разные рабочие сценарии вместо одинаковых общих блоков; отсутствие публикаций обозначено явно. Contacts и прочие невыбранные страницы не менялись.


04 Oct — выбранный дизайн: 36 / 36 завершены. Закрытые находки: срочная D21 (форма предложения обрезала отправку), несрочные D32 (прямые ссылки не раскрывали очереди) и D17 (второй h1). Frontend 196 / 635, real API production 27 / 27, responsive 30 / 30, PWA Vite compatibility 12 / 12 PASS; browser matrix и целевые navigation / permission / draft cases проверены. Реестр фактов и ограничения: docs/audits/SELECTED_DESIGN_IMPLEMENTATION_2026-10-04.md. Публикация одним пакетом через dev и protected PR; статус сообщается по фактическому результату GitHub.

## Локальные исправления после аудита 20 ноября 2026

- Ограничены `demo:seed` и `autocare:seed` локальной Compose или одноразовой БД.
- Отключены исходные демоучётные записи и объявления прямой миграцией.
- Исчерпанные зависшие задачи переводятся в dead letter. Повтор
  писем без обязательного одноразового токена отклоняется.
- Язык и тема инициализируются при отказе браузерного хранилища.
- Временный сбой refresh сохраняет сессию и даёт повторить проверку.
- Язык en/ru из прямой ссылки используется при серверном рендеринге.
- Основной Next build проверяется на отсутствие демоданных в CI.
- Доступность применяется до пагинации. Старый плоский каталог ограничен
  50 активными записями.
- После CI прогона PR №57 исправлено повторное обнуление кэша при истёкшей
  сессии. Закрытая страница переходит на вход даже во время перезагрузки
  запроса профиля.
