# Fac Modo — всё для App Store

Готовые тексты и ответы для App Store Connect. Копировать в соответствующие поля.
Скриншоты 1320×2868 (iPhone 6.9″) лежат в папке пользователя `Клод\Костя\AppStore-для-товарища\скриншоты\` по языкам: `ru\`, `en\`, `uk\` (по 8 штук, сняты 03.12.2026; там же `ПРОЧТИ.txt`). Там же — полный набор для владельца аккаунта: инструкция, тексты, товары, анкеты, заметки для проверяющего.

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
**Подзаголовок (≤30):** Помощник моряка в рейсе
**Ключевые слова (≤100):** моряк,судно,вахта,штурман,электромеханик,морской,рейс,квесты,флот,экипаж,навигация,механик
**Рекламный текст (≤170):** Квесты на день, вахта и сон, документы и сроки, знания и инструменты штурмана — всё в одном приложении и без интернета.

**Описание:**
Fac Modo — помощник для моряков всех судовых профессий: палуба, машина, электрики, сервис. Приложение подстраивается под вашу специальность. Оно помогает держать форму в длинном рейсе, расти в профессии и готовиться к жизни на берегу. Почти всё работает без интернета, а данные хранятся только на вашем телефоне.

МИССИИ НА ДЕНЬ
• Квесты дня по расписанию, опыт и уровни, серия дней и награды
• Вахта и сон: график 4/8, 6/6 или свой, окна для сна, перевод судовых часов
• Часы отдыха по нормам МОТ и ПДНВ
• Документы и сроки: напоминания до окончания сертификатов
• Дом и семья, «До дома», когда удобно позвонить близким

МОЯ ДОЛЖНОСТЬ
• «🎖️ Моя должность»: все инструменты вашего чина в одном месте, обязанности, чек-листы на вахту, неделю и рейс
• Шаг вверх: что нужно для следующего чина. Для 3-го и 2-го помощника, старпома, 4-го, 3-го и 2-го механика, стармеха и электромеханика
• Уроки «▶ По шагам» с живыми схемами: приём вахты, приём лоцмана, подготовка к погрузке и к PSC, ввод ДГ в параллель, замер изоляции, вывод фидера в ремонт; кнопка «❓ как» у пунктов чек-листа

ЗНАНИЯ И РАБОТА НА СУДНЕ
• Инструменты штурмана с живыми схемами и теорией: поправка компаса, секстан, место по звёздам, широта по Полярной, счисление, течение и дрейф, расхождение (CPA/TCPA), прилив, запас под килем, переход
• Прокладка и погода: точка начала поворота, дальность видимости огня, параллельный индекс, корректура карт, тропический циклон, манёвр расхождения, время и пояса, дальность радара, безопасная глубина ЭКНИС, потеря скорости, поправка лага, ETA с течением
• Безопасность: сроки спасательного и пожарного снабжения, журнал учений, сигнал бедствия (MAYDAY), человек за бортом и схемы поиска, места в шлюпках и плотах
• Инструменты механика: замер танков и бункеровка, баланс цилиндров, скольжение винта, теплообменник, насос, сепаратор, анализ масла, котловая вода и др.
• Инструменты электромеханика: генераторы в параллель, поиск замыкания на корпус, пуск двигателя, аккумуляторы, селективность автоматов и др.
• Остойчивость: загрузка и GM, свободная поверхность, крен, диаграмма GZ с проверкой критериев IMO; драфт-сюрвей от осадок до веса груза; осадка после погрузки, опасные грузы (IMDG), крепление груза, замена балласта, вентиляция трюмов, темп погрузки, обледенение, швартовы; теория со схемами
• Расчёты электромеханика и механика: ток, сопротивление, расход топлива, вязкость
• Тренажёры МППСС и МАМС: кто уступает, огни судов ночью, какой это буй
• 25 тренажёров: электростанция, пуск двигателя, котёл, синхронизация генераторов, питание навигации; «Порядок действий» — пожар, лоцман, якорь, параллель ДГ и др.
• Журнал ремонтов с фото
• Библиотека знаний, глоссарии, чек-листы, английский для моряков, подготовка к собеседованию

ДОСУГ
• Игры: танчики, самолётики, шахматы, шашки, нарды, дурак, деберц, морской бой, судоку
• Книги и фильмы без авторских прав, звуки для сна, дыхательные упражнения, звёздное небо
• Зал: программы тренировок и питание

БЕРЕГ
• Курс на берег, дерево навыков, трекер откликов
• Генератор резюме с PDF прямо в телефоне

ПОЛНЫЙ ДОСТУП
Скачивание бесплатное, покупка внутри. Бесплатно остаются: квесты, вахта и сон, часы отдыха, документы, дом, игры, справочник моряка. Попробовать всё можно бесплатно 3 дня использования — через бесплатную покупку «Пробный доступ на 3 дня». Одна покупка «Полный доступ» (один раз навсегда, не подписка) открывает: «Моя должность» с уроками по шагам, все инструменты штурмана, механика и электромеханика, тренажёры МППСС, остойчивость и драфт-сюрвей, расчёты и тренажёры, «Берег и карьера», «Дипломы и экзамены».

Без регистрации, рекламы и слежки. Три языка: русский, английский, украинский.

Навигационные расчёты — учебный помощник: всегда сверяйте их с картой, альманахом и судовыми приборами. Советы по сну, питанию и тренировкам — общие, не медицинские.

## English
**Name:** Fac Modo
**Subtitle:** Seafarer's companion at sea
**Keywords:** seafarer,sailor,ship,watch,navigation,ETO,marine,engineer,crew,maritime,offshore,deck,officer
**Promotional text:** Daily quests, watch and sleep, documents and expiry dates, knowledge and navigator's tools — all in one app that works offline.

**Description:**
Fac Modo is a companion app for seafarers of all ship professions: deck, engine, electrical and hotel crew. It adapts to your specialty. It helps you stay in shape on a long voyage, grow in your profession and prepare for life ashore. Almost everything works offline, and your data stays only on your phone.

DAILY MISSIONS
• Daily quests on a schedule, XP and levels, streaks and rewards
• Watch and sleep: 4/8, 6/6 or your own rota, sleep windows, ship clock changes
• Rest hours under ILO and STCW rules
• Documents and expiry dates with reminders
• Home and family, countdown to home, best time to call your loved ones

MY RANK
• "🎖️ My rank": every tool for your rank in one place, duties, checklists for the watch, the week and the voyage
• Step up: what you need for the next rank. For 3rd and 2nd officer, chief officer, 4th, 3rd and 2nd engineer, chief engineer and ETO
• "▶ Step by step" lessons with live diagrams: taking over the watch, embarking the pilot, preparing to load and for PSC, paralleling generators, insulation testing, isolating a feeder; a "❓ how" button next to checklist items

KNOWLEDGE AND WORK ON BOARD
• Navigator's tools with live diagrams and theory: compass error, sextant, star fix, latitude by Polaris, dead reckoning, current and leeway, collision risk (CPA/TCPA), tides, under-keel clearance, passage planning
• Passage plan and weather: wheel-over point, light range, parallel indexing, chart corrections, tropical cyclones, collision avoidance manoeuvre, time zones, radar detection range, ECDIS safety depth, speed loss in waves, log calibration, ETA with currents
• Safety: LSA and fire-fighting equipment due dates, drill log, distress message (MAYDAY), man overboard and search patterns, lifeboat and liferaft capacity
• Engineer's tools: tank sounding and bunkering, cylinder balance, propeller slip, heat exchanger, pump, purifier, oil analysis, boiler water and more
• ETO's tools: generators in parallel, earth fault finding, motor starting, batteries, breaker discrimination and more
• Stability: loading and GM, free surface, heel, GZ curve with IMO criteria check; draught survey from draughts to cargo weight; draughts after loading, dangerous goods (IMDG), cargo securing, ballast water exchange, hold ventilation, loading rate, icing, mooring line loads; theory with diagrams
• Electrician's and engineer's calculations: current, resistance, fuel consumption, viscosity
• COLREG and IALA trainers: who gives way, vessel lights at night, which buoy
• 25 trainers: power plant, motor starting, boiler, generator synchronisation, navigation power; "Order of actions" — fire, pilot, anchoring, paralleling generators and more
• Repair log with photos
• Knowledge library, glossaries, checklists, maritime English, job interview practice

LEISURE
• Games: tanks, planes, chess, checkers, backgammon, card games, battleship, sudoku
• Public-domain books and films, sleep sounds, breathing exercises, star sky
• Gym: workout programmes and nutrition

ASHORE
• Path to a shore job, skill tree, application tracker
• CV generator with a PDF made right on the phone

FULL ACCESS
The download is free, the purchase is inside the app. These stay free: quests, watch and sleep, rest hours, documents, home, games, the seafarer's reference. You can try everything free for 3 days of use with the free “3-day Trial” purchase. One purchase, Full access (once, for good, no subscription), unlocks: My rank with step-by-step lessons, all navigator's, engineer's and ETO tools, COLREG trainers, stability and draught survey, calculations and trainers, Shore and career, Certificates and exams.

No sign-up, no ads, no tracking. Three languages: Russian, English, Ukrainian.

Navigation calculations are a study aid: always check them against the chart, the almanac and the ship's instruments. Sleep, nutrition and workout tips are general, not medical advice.

## Українська
**Назва:** Fac Modo
**Підзаголовок:** Помічник моряка в рейсі
**Ключові слова:** моряк,судно,вахта,штурман,електромеханік,морський,рейс,квести,флот,екіпаж,навігація,механік
**Рекламний текст:** Квести на день, вахта й сон, документи й терміни, знання та інструменти штурмана — усе в одному застосунку й без інтернету.

**Опис:**
Fac Modo — помічник для моряків усіх суднових професій: палуба, машина, електрики, сервіс. Застосунок підлаштовується під вашу спеціальність. Він допомагає тримати форму в довгому рейсі, зростати в професії й готуватися до життя на березі. Майже все працює без інтернету, а дані зберігаються лише на вашому телефоні.

МІСІЇ НА ДЕНЬ
• Квести дня за розкладом, досвід і рівні, серія днів і нагороди
• Вахта й сон: графік 4/8, 6/6 або свій, вікна для сну, переведення суднового годинника
• Години відпочинку за нормами МОП і ПДНВ
• Документи й терміни: нагадування до закінчення сертифікатів
• Дім і сім’я, «До дому», коли зручно подзвонити рідним

МОЯ ПОСАДА
• «🎖️ Моя посада»: усі інструменти вашого чину в одному місці, обов’язки, чек-листи на вахту, тиждень і рейс
• Крок угору: що потрібно для наступного чину. Для 3-го і 2-го помічника, старпома, 4-го, 3-го і 2-го механіка, стармеха й електромеханіка
• Уроки «▶ Крок за кроком» з живими схемами: приймання вахти, приймання лоцмана, підготовка до навантаження і до PSC, паралель ДГ, вимірювання ізоляції, виведення фідера в ремонт; кнопка «❓ як» біля пунктів чек-листа

ЗНАННЯ Й РОБОТА НА СУДНІ
• Інструменти штурмана з живими схемами й теорією: поправка компаса, секстан, місце за зірками, широта за Полярною, числення, течія й дрейф, розходження (CPA/TCPA), приплив, запас під кілем, перехід
• Прокладка й погода: точка початку повороту, дальність видимості вогню, паралельний індекс, коректура карт, тропічний циклон, маневр розходження, часові пояси, дальність радара, безпечна глибина ЕКНІС, втрата швидкості, поправка лага, ETA з течією
• Безпека: терміни рятувального й протипожежного постачання, журнал навчань, сигнал лиха (MAYDAY), людина за бортом і схеми пошуку, місця в шлюпках і плотах
• Інструменти механіка: заміри танків і бункерування, баланс циліндрів, ковзання гвинта, теплообмінник, насос, сепаратор, аналіз оливи, котлова вода та ін.
• Інструменти електромеханіка: генератори паралельно, пошук замикання на корпус, пуск двигуна, акумулятори, селективність автоматів та ін.
• Остійність: завантаження і GM, вільна поверхня, крен, діаграма GZ з перевіркою критеріїв IMO; драфт-сюрвей від осадок до ваги вантажу; осадка після навантаження, небезпечні вантажі (IMDG), кріплення вантажу, заміна баласту, вентиляція трюмів, темп навантаження, обледеніння, швартови; теорія зі схемами
• Розрахунки електромеханіка та механіка: струм, опір, витрата палива, в’язкість
• Тренажери МППЗС і МАМС: хто поступається, вогні суден уночі, який це буй
• 25 тренажерів: електростанція, пуск двигуна, котел, синхронізація генераторів, живлення навігації; «Порядок дій» — пожежа, лоцман, якір, паралель ДГ та ін.
• Журнал ремонтів із фото
• Бібліотека знань, глосарії, чек-листи, англійська для моряків, підготовка до співбесіди

ДОЗВІЛЛЯ
• Ігри: танчики, літачки, шахи, шашки, нарди, дурень, деберц, морський бій, судоку
• Книжки й фільми без авторських прав, звуки для сну, дихальні вправи, зоряне небо
• Зал: програми тренувань і харчування

БЕРЕГ
• Курс на берег, дерево навичок, трекер відгуків
• Генератор резюме з PDF просто в телефоні

ПОВНИЙ ДОСТУП
Завантаження безкоштовне, покупка всередині. Безкоштовними лишаються: квести, вахта й сон, години відпочинку, документи, дім, ігри, довідник моряка. Спробувати все можна безкоштовно 3 дні користування — через безкоштовну покупку «Пробний доступ на 3 дні». Одна покупка «Повний доступ» (один раз назавжди, не підписка) відкриває: «Моя посада» з уроками крок за кроком, усі інструменти штурмана, механіка й електромеханіка, тренажери МППЗС, остійність і драфт-сюрвей, розрахунки й тренажери, «Берег і кар’єра», «Дипломи та іспити».

Без реєстрації, реклами й стеження. Три мови: російська, англійська, українська.

Навігаційні розрахунки — навчальний помічник: завжди звіряйте їх із картою, альманахом і судновими приладами. Поради щодо сну, харчування й тренувань — загальні, не медичні.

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
