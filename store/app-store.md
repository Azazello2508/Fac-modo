# Fac Modo — всё для App Store

Готовые тексты и ответы для App Store Connect. Копировать в соответствующие поля.
Скриншоты 1320×2868 (iPhone 6.9″) лежат в папке пользователя `Клод\Костя\AppStore-для-товарища\скриншоты\` по языкам: `ru\`, `en\`, `uk\` (по 10 штук, сняты 16.12.2026: должность, радар, обход машинного, «Как посчитано», огни МППСС, остойчивость, алармы, циклон, «Найди причину», день в рейсе; прежние — в `скриншоты-старые-03.12\`). Там же — полный набор для владельца аккаунта: инструкция, тексты, товары, анкеты, заметки для проверяющего.

## Основное
| Поле | Значение |
|---|---|
| Bundle ID | `io.github.azazello2508.facmodo` |
| SKU | `facmodo-ios` |
| Основной язык | Русский |
| Категория | Основная — Производительность (Productivity), дополнительная — Образование (Education) |
| Цена | Бесплатно + **одна разовая покупка «Полный доступ»** (решено 04.11.2026, цена — 9,99 $): In-App Purchase, тип **Non-Consumable** (один раз навсегда, не подписка), Product ID `fm_full`. Пробный период — 3 дня использования, на iPhone — после бесплатной покупки `fm_trial3` «3-day Trial» за 0 $ (правило 3.1.1). Нужны договор Paid Apps, банк и налоги; комиссия 15 % в Small Business Program. Шаги — раздел «Покупка «Полный доступ» в App Store Connect» ниже |
| Устройства | Только iPhone (сборка с `TARGETED_DEVICE_FAMILY=1`) |
| Privacy Policy URL | https://azazello2508.github.io/Fac-modo/privacy.html |
| Support URL | https://azazello2508.github.io/Fac-modo/support.html |
| Marketing URL | https://azazello2508.github.io/Fac-modo/ |
| Copyright | © 2026 Fac Modo |
| Версия | из `package.json` → `version` (сейчас 1.0.0); для каждой новой версии в магазине увеличить: 1.0.1, 1.1.0 … |

## Русский
**Название (≤30):** Fac Modo
**Подзаголовок (≤30):** Наставник моряка в рейсе
**Ключевые слова (≤100):** судно,вахта,штурман,механик,электромеханик,МППСС,радар,тренажёр,остойчивость,флот,навигация,ПДНВ
**Рекламный текст (≤170):** Тренажёры радара, МППСС и машинной вахты, инструменты штурмана, механика и старпома с разбором «Как посчитано» — под вашу должность и без интернета.

**Описание:**
Fac Modo — карманный наставник и помощник моряка. Для палубы, машины и электриков: от кадета и 3-го помощника до старпома, стармеха и ЭТО. Выберите должность, и приложение соберёт ваши инструменты, обязанности, чек-листы и тренажёры в одном месте. Работает в море без интернета, данные остаются только на вашем телефоне.

🎖️ МОЯ ДОЛЖНОСТЬ
• 8 должностей: 3-й и 2-й помощник, старпом, 4-й, 3-й и 2-й механик, стармех, электромеханик
• Обязанности, чек-листы на вахту, неделю, месяц и рейс, «Шаг вверх» к следующему чину
• Уроки «▶ По шагам» с живыми схемами: приём вахты, лоцман, погрузка, PSC, ввод ДГ в параллель, LOTO

🎓 ТРЕНАЖЁРЫ — УЧИСЬ НА ОШИБКАХ, А НЕ В РЕЙСЕ
• Радиолокационная прокладка: CPA/TCPA, курс цели, правило МППСС, манёвр и разбор по шагам
• Радиообмен по УКВ (SMCP), судовой журнал — найди ошибку в записи
• МППСС: кто уступает, огни ночью, буи, звуковые сигналы, знаки днём, знаки на карте
• Машинная вахта: обход машинного, алармы, «найди причину» неисправности, машинный журнал и ORB, цвета труб и знаки схем, английский в машинном и телеграф
• 25 симуляторов: электростанция и блэкаут, пуск ГД, котёл, синхронизация генераторов; «Порядок действий» при пожаре, лоцмане, якоре

🧮 ИНСТРУМЕНТЫ, КОТОРЫЕ ОБЪЯСНЯЮТ
У каждого расчёта — «Как посчитано»: формула, ваши числа и результат по шагам, подсказка, откуда взять каждое число, и цветной итог 🟢🟡🔴.
• Штурман: поправка компаса, секстан, место по звёздам, счисление, течение, расхождение, прилив, запас под килем, переход, якорь, истинный ветер
• Прокладка и погода: точка поворота, дальность огня и радара, параллельный индекс, ЭКНИС, циклон, манёвр расхождения, пояса, ETA с течением
• Груз: остойчивость и диаграмма GZ по IMO, драфт-сюрвей, танки и балласт, осадка после погрузки, IMDG, крепление, замена балласта, вентиляция трюмов, обледенение, швартовы
• Механик: замер танков и бункеровка, баланс цилиндров, SFOC, сепаратор, насос, теплообменник, масло, котловая вода; MARPOL — откачка льял, пожар в подпоршневом
• Электромеханик: генераторы в параллель, замыкание на корпус, пуск и просадка, аккумуляторы, селективность

🛟 БЕЗОПАСНОСТЬ
Сроки снабжения, журнал учений, MAYDAY, человек за бортом, дыхательный аппарат, чем тушить, CO₂, вход в закрытое помещение, подготовка к PSC, расписание по тревогам, спуск шлюпки, выживание в воде.

⚓ ДЕНЬ В РЕЙСЕ
• Квесты, опыт и уровни, серия дней
• Вахта и сон, часы отдыха по МОТ и ПДНВ
• Документы и сроки, «До дома», звонок близким
• Справочник моряка: флаги, огни, ГМССБ, буи, конвенции
• Библиотека знаний, английский для моряков

🍿 ОТДЫХ И 🏝️ БЕРЕГ
• Игры, в том числе вдвоём по Wi-Fi без интернета, книги и фильмы, звуки для сна, звёздное небо, зал
• Курс на берег, резюме в PDF прямо в телефоне, трекер откликов

ПОЛНЫЙ ДОСТУП
Скачивание бесплатное. Бесплатно навсегда: квесты, вахта и сон, часы отдыха, документы, дом, игры, справочник моряка. Попробовать всё — 3 дня использования через бесплатную покупку «Пробный доступ на 3 дня». Одна покупка «Полный доступ» (один раз навсегда, не подписка) открывает должности, все инструменты, тренажёры, «Берег и карьера» и «Дипломы и экзамены».

Без регистрации, рекламы и слежки. Русский, английский, украинский.

Расчёты — учебный помощник: сверяйтесь с картой, судовыми документами и правилами компании. Советы по сну и питанию — общие, не медицинские.

## English
**Name:** Fac Modo
**Subtitle:** Seafarer's mentor at sea
**Keywords:** ship,sailor,mariner,officer,engineer,ETO,COLREG,radar,stability,watch,navigation,STCW,maritime
**Promotional text:** Radar, COLREG and engine-room trainers, plus navigator, engineer and cargo tools that show how every number is worked out. Built for your rank, works offline.

**Description:**
Fac Modo is a pocket mentor and assistant for seafarers. For deck, engine and electrical crew: from cadet and 3rd officer to chief officer, chief engineer and ETO. Pick your rank and the app gathers your tools, duties, checklists and trainers in one place. It works at sea without internet, and your data stays only on your phone.

🎖️ MY RANK
• 8 ranks: 3rd and 2nd officer, chief officer, 4th, 3rd and 2nd engineer, chief engineer, ETO
• Duties, checklists for the watch, week, month and voyage, plus a "Step up" plan for the next rank
• "▶ Step by step" lessons with live diagrams: taking over the watch, pilot boarding, loading, PSC, paralleling generators, LOTO

🎓 TRAINERS — LEARN FROM MISTAKES HERE, NOT ON BOARD
• Radar plotting: CPA/TCPA, target course and speed, COLREG rule, manoeuvre and a step-by-step debrief
• VHF radio (SMCP) and logbook — spot the error in the entry
• COLREG: who gives way, lights at night, buoys, sound signals, day shapes, chart symbols
• Engine-room watch: machinery rounds, alarms, find the fault, engine log and Oil Record Book, pipe colours and P&ID symbols, engine-room English and the telegraph
• 25 simulators: power plant and blackout, main engine start, boiler, generator synchronising; "Order of actions" for fire, pilot, anchoring

🧮 TOOLS THAT EXPLAIN THEMSELVES
Every calculation shows "How it is calculated": the formula, your numbers and the result step by step, a hint for where to find each number, and a colour verdict 🟢🟡🔴.
• Navigator: compass error, sextant, star fix, dead reckoning, current, CPA, tides, under-keel clearance, passage, anchoring, true wind
• Passage and weather: wheel-over point, light and radar range, parallel index, ECDIS safety contour, tropical cyclone, collision avoidance, time zones, ETA with current
• Cargo: stability and GZ curve with IMO criteria, draft survey, tanks and ballast, draft after loading, IMDG segregation, lashing, ballast exchange, hold ventilation, icing, mooring loads
• Engineer: tank sounding and bunkering, cylinder balance, SFOC, separator, pump, heat exchanger, oil analysis, boiler water; MARPOL — bilge discharge, scavenge fire
• ETO: generators in parallel, earth fault, motor start and voltage dip, batteries, breaker selectivity

🛟 SAFETY
LSA/FFE due dates, drill log, MAYDAY, man overboard, breathing apparatus, which extinguisher, CO₂, enclosed space entry, PSC preparation, muster list, lifeboat launching, survival in water.

⚓ YOUR DAY ON BOARD
• Quests, XP and levels, streaks
• Watch and sleep, hours of rest under MLC and STCW
• Documents and expiry dates, "Days to home", calling home
• Seafarer's handbook: flags, lights, GMDSS, buoys, conventions
• Knowledge library, maritime English

🍿 LEISURE AND 🏝️ SHORE
• Games, including two-player over Wi-Fi without internet, books and films, sleep sounds, star sky, gym
• Path ashore, CV builder with PDF right on the phone, job application tracker

FULL ACCESS
Free to download. Free forever: quests, watch and sleep, hours of rest, documents, home, games, seafarer's handbook. Try everything for 3 days of use with the free "3-day Trial" purchase. One purchase, Full access (once, for good, no subscription), unlocks ranks, all tools, trainers, "Shore and career" and "Certificates and exams".

No sign-up, no ads, no tracking. English, Russian, Ukrainian.

Calculations are a training aid: always check them against the chart, ship's documents and company rules. Sleep and nutrition tips are general, not medical advice.

## Українська
**Назва:** Fac Modo
**Підзаголовок:** Наставник моряка в рейсі
**Ключові слова:** судно,вахта,штурман,механік,електромеханік,МППЗС,радар,тренажер,остійність,флот,навігація,ПДНВ
**Рекламний текст:** Тренажери радара, МППЗС і машинної вахти, інструменти штурмана, механіка й старпома з розбором «Як пораховано» — під вашу посаду й без інтернету.

**Опис:**
Fac Modo — кишеньковий наставник і помічник моряка. Для палуби, машини й електриків: від кадета і 3-го помічника до старпома, стармеха й ЕТО. Оберіть посаду, і застосунок збере ваші інструменти, обов'язки, чек-листи й тренажери в одному місці. Працює в морі без інтернету, дані залишаються тільки на вашому телефоні.

🎖️ МОЯ ПОСАДА
• 8 посад: 3-й і 2-й помічник, старпом, 4-й, 3-й і 2-й механік, стармех, електромеханік
• Обов'язки, чек-листи на вахту, тиждень, місяць і рейс, «Крок угору» до наступного чину
• Уроки «▶ Крок за кроком» із живими схемами: прийом вахти, лоцман, навантаження, PSC, ввімкнення ДГ на паралель, LOTO

🎓 ТРЕНАЖЕРИ — ВЧИСЯ НА ПОМИЛКАХ ТУТ, А НЕ В РЕЙСІ
• Радіолокаційна прокладка: CPA/TCPA, курс і швидкість цілі, правило МППЗС, маневр і розбір крок за кроком
• Радіообмін УКХ (SMCP), судновий журнал — знайди помилку в записі
• МППЗС: хто поступається, вогні вночі, буї, звукові сигнали, знаки вдень, знаки на карті
• Машинна вахта: обхід машинного, аларми, «знайди причину» несправності, машинний журнал і ORB, кольори труб і знаки схем, англійська в машинному й телеграф
• 25 симуляторів: електростанція і блекаут, пуск ГД, котел, синхронізація генераторів; «Порядок дій» при пожежі, лоцмані, якорі

🧮 ІНСТРУМЕНТИ, ЯКІ ПОЯСНЮЮТЬ
У кожного розрахунку — «Як пораховано»: формула, ваші числа й результат крок за кроком, підказка, звідки взяти кожне число, і кольоровий підсумок 🟢🟡🔴.
• Штурман: поправка компаса, секстант, місце за зірками, числення, течія, розходження, приплив, запас під кілем, перехід, якір, справжній вітер
• Прокладка й погода: точка повороту, дальність вогню й радара, паралельний індекс, ЕКНІС, циклон, маневр розходження, пояси, ETA з течією
• Вантаж: остійність і діаграма GZ за IMO, драфт-сюрвей, танки й баласт, осадка після навантаження, IMDG, кріплення, заміна баласту, вентиляція трюмів, обмерзання, швартови
• Механік: замір танків і бункерування, баланс циліндрів, SFOC, сепаратор, насос, теплообмінник, масло, котлова вода; MARPOL — відкачування льял, пожежа в підпоршневому
• Електромеханік: генератори на паралель, замикання на корпус, пуск і просідання, акумулятори, селективність

🛟 БЕЗПЕКА
Терміни постачання, журнал навчань, MAYDAY, людина за бортом, дихальний апарат, чим гасити, CO₂, вхід у закрите приміщення, підготовка до PSC, розклад за тривогами, спуск шлюпки, виживання у воді.

⚓ ДЕНЬ У РЕЙСІ
• Квести, досвід і рівні, серія днів
• Вахта й сон, години відпочинку за МОП і ПДНВ
• Документи й терміни, «До дому», дзвінок рідним
• Довідник моряка: прапори, вогні, ГМЗЛБ, буї, конвенції
• Бібліотека знань, англійська для моряків

🍿 ВІДПОЧИНОК І 🏝️ БЕРЕГ
• Ігри, зокрема удвох через Wi-Fi без інтернету, книжки й фільми, звуки для сну, зоряне небо, зал
• Курс на берег, резюме в PDF просто в телефоні, трекер відгуків

ПОВНИЙ ДОСТУП
Завантаження безкоштовне. Безкоштовно назавжди: квести, вахта й сон, години відпочинку, документи, дім, ігри, довідник моряка. Спробувати все — 3 дні використання через безкоштовну покупку «Пробний доступ на 3 дні». Одна покупка «Повний доступ» (один раз назавжди, не підписка) відкриває посади, усі інструменти, тренажери, «Берег і кар’єра» та «Дипломи та іспити».

Без реєстрації, реклами й стеження. Українська, англійська, російська.

Розрахунки — навчальний помічник: звіряйтеся з картою, судновими документами й правилами компанії. Поради щодо сну й харчування — загальні, не медичні.

## Конфиденциальность в App Store Connect (App Privacy)
- «Do you or your third-party partners collect data from this app?» → **No, we do not collect data from this app.**
- Итог в карточке: **Data Not Collected**.
- Tracking (ATT): не используется.

## Возрастной рейтинг (анкета)
- Cartoon or Fantasy Violence → **Infrequent/Mild** (аркадные игры «Танчики», «Самолётики», «Морской бой»)
- Realistic Violence, Sexual Content, Nudity, Profanity, Horror, Drugs, Alcohol/Tobacco references, Gambling, Simulated Gambling, Contests, Medical/Treatment info, Mature/Suggestive themes → **None**
- Unrestricted Web Access → **No** (ссылки открываются во внешнем браузере)
- User-generated content / chat → **No**
- Ожидаемый рейтинг: **9+**

## Заметки для проверяющего (App Review Information → Notes)
```
Fac Modo is a companion app for merchant seafarers. It works fully offline; there is no login, no account and no server — all user data is stored locally on the device (WKWebView storage), so no demo account is needed.

How to try it: the home screen is a ship deck. On the deck, “My day” → Quests (tick a quest to earn XP); room Bridge → Navigator's tools (compass, sextant, stars, collision risk calculators); room Mess room → games, books, sleep sounds; room My cabin → Settings (backup, reset).

Content notes:
- Books (Project Gutenberg, Wikisource) and films in the "Free to download" genre (Internet Archive) are public-domain works; other films only link to JustWatch, which lists legal services. The app does not download from YouTube or any streaming service.
- External links (YouTube search, Wikipedia, official maritime sites) open in Safari.
- Navigation calculations are labelled as a study aid and must be checked against official charts and instruments.
- No self-updating: the App Store build never downloads code or content updates. All changes are shipped only as App Store updates.
- Works offline: quests, watch and sleep, rest hours, documents, calculators, navigator's tools, library, games, sleep sounds — everything except the optional online games, YouTube/web links and downloading public-domain books/films.
- No accounts, no sign-in, no server-side data, no ads, no analytics.
- Native features: local notifications (quests, document expiry), camera (photos for the repair log, QR code to connect two phones for offline games over Wi-Fi), PDF CV generated on the device, offline video and books.
- The interface, including the built-in games, is in Russian, English and Ukrainian (language button in the top bar).
- Online games "Tanks" and "Planes" have an optional two-player mode by room code that connects to our relay server (tanchiki-server.pinkovskyi2508.workers.dev, Cloudflare). Only the game state is relayed; nothing is stored, no account, no personal data. Chess, checkers, etc. "over the network" are peer-to-peer between two phones on the same Wi-Fi.
- Camera / photo library are used only when the user chooses to add a photo to the repair log or profile.
- Background audio is used only for "Sleep sounds" (white/sea noise that keeps playing with the screen locked).
- In-App Purchases: two non-consumable items. "Full access" (fm_full, 9.99 $) — one payment, forever, not a subscription. "3-day Trial" (fm_trial3, free, 0 $) — the optional free trial required by guideline 3.1.1. Paid sections (career, exams and library, professional tools, "My rank") are locked until one of them is bought. Watch and sleep, rest hours, documents, home, games and the seafarer reference are free.
- How to test: tap "🎖️ My rank" on the deck (a paid section) or open My cabin → Settings → "💎 Full access". The purchase window states the terms before anything starts: "3 days of use for free, then the paid sections close. Full access is a one-time purchase of <price>, forever, not a subscription." Buttons: "🎁 Try 3 days for free" (buys fm_trial3 → paid sections open for 3 days of use; the remaining days are shown in the window), "Buy for good — <price>" (fm_full), "Restore purchase". After the trial ends the trial button disappears and only "Buy for good" remains; the trial cannot be started twice.
- There is no developer menu, no hidden features and no access codes in the App Store build.
```
Контакт для проверяющего: имя, телефон, e-mail — заполнить при отправке (почта приложения — facmodo111@gmail.com).

## Что сделать, когда появится аккаунт Apple Developer
Перед отправкой можно убедиться, что магазинная сборка собирается: GitHub → Actions → «Проверка сборки для App Store» (она и так идёт раз в неделю, без секретов и без отправки). Первый раз прошла 16.12.2026.

1. Оплатить Apple Developer Program (99 $ в год) на developer.apple.com.
2. App Store Connect → Apps → «+» → New App: платформа iOS, имя Fac Modo, основной язык русский, Bundle ID `io.github.azazello2508.facmodo`, SKU `facmodo-ios`.
   (Если Bundle ID нет в списке — developer.apple.com → Identifiers → «+» → App IDs → тот же ID.)
3. Users and Access → Integrations → App Store Connect API → создать ключ с ролью **Admin**, скачать файл `AuthKey_XXXX.p8` (скачивается один раз!), записать Key ID и Issuer ID.
4. developer.apple.com → Membership → записать Team ID.
5. GitHub → репозиторий Fac-modo → Settings → Secrets and variables → Actions → New repository secret:
   `APPLE_TEAM_ID`, `ASC_KEY_ID`, `ASC_ISSUER_ID`, `ASC_KEY_P8` (весь текст файла .p8).
6. GitHub → Actions → «Отправка в App Store» → Run workflow. Через 10–30 минут сборка появится в App Store Connect → TestFlight.
7. Поставить приложение через TestFlight на свой iPhone и проверить.
8. Заполнить карточку тексты/скриншоты/конфиденциальность/рейтинг из этого файла → выбрать сборку → Submit for Review.

## Покупка «Полный доступ» в App Store Connect
Так же, как в Google Play: одна покупка навсегда открывает все платные пакеты (`PKG` в блоке `pro-js`), пробный период 3 дня использования, «Восстановить покупку» есть (Apple её требует). Отличие: на iPhone проба начинается только после бесплатной покупки `fm_trial3` (правило 3.1.1), до неё платное закрыто.
Покупка включена только в сборке, которую отправляет «Отправка в App Store» (`ios-store.yml`, `FM_STORE=1`, плагин `cordova-plugin-purchase` ставится только туда). ipa из «Сборки для iPhone» (`ios.yml`), сайт, ПК и APK остаются бесплатными.

Что сделать Косте или брату (по шагам, после регистрации в Apple Developer):
1. App Store Connect → **Business** (раньше «Agreements, Tax, and Banking») → договор **Paid Apps** → Accept. Без него покупки не работают даже в тесте.
2. Там же: **Bank Account** (счёт для выплат) и **Tax Forms** (налоговая анкета, для не-США — W-8BEN). Статус договора должен стать **Active**.
3. По желанию — **App Store Small Business Program** (комиссия 15 % вместо 30 %): developer.apple.com/app-store/small-business-program → заявка.
4. App Store Connect → Apps → Fac Modo → **Monetization → In-App Purchases** → «+»:
   - Type: **Non-Consumable**; Reference Name: `Full access`; Product ID: **`fm_full`** (ровно так, как в приложении);
   - Price: **9,99 $** (Apple сам пересчитает в другие валюты);
   - Localization (ru / en / uk): название «Полный доступ» / «Full access» / «Повний доступ», описание «Все тренажёры, расчёты, инструменты и курс на берег — навсегда» / «All trainers, calculators, tools and the shore course — for good» / «Усі тренажери, розрахунки, інструменти й курс на берег — назавжди»;
   - Review Information: скриншот окна покупки (💎 Полный доступ) и заметка «Unlocks paid sections; see App Review notes».
   - Family Sharing — по желанию (можно включить, тогда покупку получит и семья).
   Второй товар — бесплатная проба (правило 3.1.1), там же «+»:
   - Type: **Non-Consumable**; Reference Name: `3-day Trial`; Product ID: **`fm_trial3`** (ровно так);
   - Price: **Free** (0 $);
   - Localization: «Пробный доступ на 3 дня» / «3-day Trial» / «Пробний доступ на 3 дні», описание «3 дня использования все платные разделы открыты бесплатно, потом закроются. Полный доступ — отдельная разовая покупка.» / «All paid sections free for 3 days of use, then they close. Full access is a separate one-time purchase.» / «3 дні використання всі платні розділи відкриті безкоштовно, потім закриються. Повний доступ — окрема разова покупка.»;
   - Review Information: тот же скриншот окна покупки (с кнопкой «🎁 Попробовать 3 дня бесплатно»).
5. Первую покупку Apple проверяет **вместе с версией приложения**: на странице версии → раздел **In-App Purchases and Subscriptions** → добавить `fm_full` и `fm_trial3` → Submit for Review.
6. Проверка до выпуска: **Users and Access → Sandbox → Test Accounts** → «+» (любой новый e-mail, не настоящий Apple ID). На iPhone: Настройки → App Store → **Sandbox Account** → войти этим тестовым аккаунтом. Поставить сборку из TestFlight и купить — деньги не списываются. Проверить «Купить», затем удалить и снова поставить приложение → «Восстановить покупку».
   В TestFlight покупки тоже бесплатные (это тестовая среда).

Чем App Store отличается от Google Play (правила Apple):
- **Коды доступа `FM1.…` в версии из App Store не принимаются**, поле для кода спрятано: правило 3.1.1 запрещает открывать функции своими ключами и кодами мимо покупки Apple. Друзьям и тестировщикам — бесплатный TestFlight (до 10 000 человек), ipa из `ios.yml` или **Offer Codes** Apple (App Store Connect → In-App Purchases → `fm_full` → Offer Codes: одноразовые коды, человек вводит их в App Store). Вернуть поле кода — `ACC_IOS=1` в `pro-js` (риск отказа).
- **Пробный период (правило 3.1.1).** На iPhone проба — бесплатная покупка `fm_trial3` «3-day Trial» за 0 $. До неё платное закрыто; окно покупки заранее пишет условие (3 дня использования, что закроется, цена полного доступа). После покупки пробы (или «Восстановить покупку», если она уже была) идёт тот же счётчик «3 дня использования», что в Google Play; второй раз проба не начинается, а когда дни кончились, кнопки пробы нет — только «Купить навсегда».
- **Самообновления нет (правило 2.5.2):** версия из App Store ничего не скачивает с сайта (`fmOtaPre`/`fmOtaVerify` отказывают при `fm_store`, в журнал — `store-skip`). Все исправления и новое — только новой сборкой через App Store.
- **В версии из App Store спрятано:** «📤 Поделиться приложением» (пока в `rvw-js` не вписана ссылка `APPSTORE_URL` на страницу в App Store), вход «🛠 Для разработчиков», упоминания файла FacModo.ipa.
- Ранние пользователи: кто пользуется ipa из `ios.yml`, сайтом или ПК, ничего не платят — там покупки нет.
- Настоящую покупку Apple без аккаунта разработчика проверить нельзя: проверена только логика на макете плагина (`tests/e2e.js`, «App Store: …»).
