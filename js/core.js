'use strict';
// Ядро: настройки, тексты, иконки, связь с API, общие UI-хелперы, эффекты

// ======================= настройки =======================
const USER_CFG = window.VOIDPLAY_CONFIG || {};
const qs = new URLSearchParams(location.search);

// ?api=https://... в адресе — временно сменить адрес API (запоминается на этом устройстве)
(() => {
  const a = qs.get('api');
  try {
    if (a === 'reset') localStorage.removeItem('vp_api');
    else if (a) localStorage.setItem('vp_api', a.replace(/\/+$/, ''));
  } catch (e) { /* ignore */ }
})();
const storedApi = (() => { try { return localStorage.getItem('vp_api'); } catch (e) { return null; } })();

const CONFIG = {
  API_BASE: String(storedApi ?? USER_CFG.API_BASE ?? '').replace(/\/+$/, ''),
  APP_NAME: USER_CFG.APP_NAME || 'Void Play',
  BOT_USERNAME: USER_CFG.BOT_USERNAME || 'voidplay_bot',
  CHANNEL_URL: USER_CFG.CHANNEL_URL || 'https://t.me/voidplay',
  SUPPORT_URL: USER_CFG.SUPPORT_URL || 'https://t.me/voidplay_support',
  TERMS_URL: USER_CFG.TERMS_URL || 'https://telegra.ph/',
  GIFTS_ACCOUNT: USER_CFG.GIFTS_ACCOUNT || '@voidplay',
  SUBSCRIBE_REWARD: 10,
  // ?dev=42 — локальная проверка с бэкендом в DEV_MODE (без Telegram)
  DEV_USER: qs.get('dev') || '',
  TOAST_MS: 3000,
  FEED_POLL: 5000,
  BONUS_INTERVAL: 6000,
  MODAL_CLOSE_DELAY: 3000,
};

// Слабый телефон → «лёгкий режим» (без постоянных анимаций). Telegram Android пишет класс устройства в User-Agent
const LITE = qs.get('lite') !== '0' && (/\b(LOW|AVERAGE)\)?$/i.test(navigator.userAgent) || /Telegram-Android.*\b(LOW|AVERAGE)\b/i.test(navigator.userAgent)
  || (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 3 || qs.get('lite') === '1');
if (LITE) document.documentElement.classList.add('is-lite');

// ======================= тексты RU / EN =======================
const dict = {
  ru: {
    'nav.home': 'Игры', 'nav.leaders': 'Топ', 'nav.bonus': 'Бонусы', 'nav.profile': 'Профиль',
    'common.soon': 'Скоро', 'common.soonToast': 'Скоро будет доступно', 'common.showMore': 'Показать ещё {n}',
    'common.showAll': 'Все', 'common.empty': 'Пока пусто', 'common.copied': 'Скопировано!', 'common.error': 'Что-то пошло не так',
    'common.back': 'Назад', 'common.play': 'Играть', 'common.close': 'Закрыть', 'common.retry': 'Повторить',

    'conn.loading': 'Подключаемся…', 'conn.offTitle': 'Нет связи с сервером', 'conn.offText': 'Сервер игры не отвечает. Проверь интернет или попробуй чуть позже — мы переподключимся сами.',
    'conn.lost': 'Связь потеряна — переподключаемся…', 'conn.back': 'Связь восстановлена', 'conn.demo': 'Демо-режим — открой через бота, чтобы играть по-настоящему',
    'conn.details': 'Подробнее',

    'home.live': 'Живая лента', 'home.games': 'Игры', 'home.bonuses': 'Бонусы', 'home.heroTag': 'Хит',
    'home.heroTitle': 'Апгрейдер', 'home.heroText': 'Поставь звёзды или подарок — и забери NFT дороже до x100',
    'home.online': 'Работает', 'feed.empty': 'Здесь появятся выигрыши игроков',

    'bonus.daily.title': 'Ежедневный бонус', 'bonus.daily.text': 'Звёзды каждый день для тех, кто пополнял баланс', 'bonus.daily.btn': 'Забрать', 'bonus.daily.taken': 'Уже получено — приходи завтра',
    'bonus.invite.title': 'Пригласи друга', 'bonus.invite.text': 'Получай долю с комиссии проекта за каждого друга', 'bonus.invite.btn': 'Пригласить',
    'bonus.deposit.title': 'Пополни баланс', 'bonus.deposit.text': 'Пополняй через Telegram Stars — моментально', 'bonus.deposit.btn': 'Пополнить',
    'bonus.tasks.title': 'Задания', 'bonus.tasks.text': 'Выполняй задания и получай награды звёздами', 'bonus.tasks.btn': 'Открыть',

    'promo.title': 'Промокод', 'promo.text': 'Свежие коды — в нашем Telegram-канале', 'promo.btn': 'Активировать',
    'promo.placeholder': 'Введите код', 'promo.invalid': 'Промокод не найден',

    'game.mines': 'Мины', 'game.lottery': 'Розыгрыши', 'game.cases': 'Кейсы', 'game.crash': 'Самолётик',
    'game.upgrade': 'Апгрейдер', 'game.waterball': 'Шарик с водой', 'game.ball': 'Шарик', 'game.hockey': 'Хоккей',
    'game.mines.d': 'Открывай клетки — не попадись', 'game.crash.d': 'Забери, пока не улетел', 'game.cases.d': 'Выбивай звёзды и NFT', 'game.ball.d': 'Брось шарик — лови x73', 'game.waterball.d': 'Качай и не дай лопнуть', 'game.upgrade.d': 'Прокачай до NFT',

    'sub.title': 'Забирай {n} Stars!', 'sub.text': 'Подпишись на наш канал и получи звёзды на баланс',
    'sub.s1': 'Жми кнопку и подпишись на канал', 'sub.s2': 'Вернись в приложение', 'sub.s3': 'Звёзды уже на балансе',
    'sub.btn': 'Подписаться и забрать', 'sub.checking': 'Проверяем подписку…', 'sub.notYet': 'Подписка не найдена',

    'toast.noStars': 'Недостаточно звёзд', 'toast.lose': 'Не повезло', 'toast.win': 'Победа!',
    'toast.gotStars': '+{n} Stars на баланс', 'toast.pickTarget': 'Выбери цель апгрейда', 'toast.pickStake': 'Введи ставку',

    'up.title': 'Апгрейдер', 'up.stake': 'Ставка', 'up.win': 'Цель', 'up.go': 'Прокачать', 'up.tabStars': 'Звёзды', 'up.tabGifts': 'Подарки',
    'up.enterBet': 'Сумма ставки', 'up.giftForBet': 'Подарок для ставки', 'up.noGifts': 'У тебя пока нет подарков', 'up.noTargets': 'Подарков на складе пока нет — попробуй апгрейд на звёзды', 'up.helpTitle': 'Как работает апгрейдер', 'up.h1': 'Поставь звёзды или подарок', 'up.h2': 'Выбери цель: подарок со склада или множитель звёзд (x2, x5…)', 'up.h3': 'Чем дороже цель относительно ставки, тем меньше шанс — он показан в кольце (максимум {m}%)', 'up.h4': 'Стрелка остановилась в цветном секторе — цель твоя. Преимущество игры — {e}%', 'up.tGifts': 'Подарок', 'up.tStars': 'Звёзды', 'up.starsT': 'Выбери множитель: выиграешь ставку × множитель звёздами', 'up.won': '+{n} Stars — апгрейд удался!', 'up.noMatch': 'Ничего не найдено', 'lead.noPrizes': 'Призы сезона объявим в канале', 'free.dailyLock': 'Откроется после пополнения от {n} ⭐', 'free.ref3': 'Пригласи 3 друзей', 'free.ref3T': 'Считаются друзья, которые пополнили баланс',
    'up.topUpGifts': 'Добавить подарок', 'up.target': 'Цель апгрейда', 'up.search': 'Поиск', 'up.chance': 'шанс',
    'up.pickStake': 'Выбери ставку', 'up.pickTarget': 'Выбери цель', 'up.auto': 'Авто-цель',

    'gift.title': 'Как добавить подарок', 'gift.warnTitle': 'Не отправляйте подарки с маркетплейсов',
    'gift.warnText': 'Зачисляются только подарки, отправленные напрямую с вашего аккаунта.',
    'gift.s1': 'Открой чат с {acc}', 'gift.s2': 'Напиши любое сообщение', 'gift.s3': 'Передай свой NFT-подарок', 'gift.s4': 'Через пару секунд он появится в инвентаре',
    'shop.title': 'Магазин подарков', 'shop.sub': 'Настоящие NFT — покупай за звёзды и забирай в Telegram', 'shop.empty': 'Подарки скоро появятся', 'shop.buy': 'Купить за {n}', 'shop.done': 'Подарок твой! Он в инвентаре', 'shop.open': 'Забрать подарком',
    'nft.pvp': 'Играть в PvP', 'nft.wd': 'Вывести в Telegram', 'nft.fee': 'Комиссия за вывод', 'nft.done': 'Подарок отправлен тебе в Telegram', 'nft.noPrice': 'Подарок ещё оценивается — попробуй чуть позже',
    'nft.failed': 'Не получилось передать подарок — попробуй позже', 'nft.upg': 'В апгрейдер', 'nft.bet': 'Поставить подарок', 'nft.pick': 'Выбери подарок для ставки', 'nft.pricing': 'оценка',
    'nft.none': 'Подарков пока нет — добавь свой NFT', 'pay.wdFee': 'Комиссия {p}% · получишь {n}',

    'pay.title': 'Кошелёк', 'pay.dep': 'Пополнить', 'pay.wd': 'Вывести', 'pay.balance': 'Баланс',
    'pay.amount': 'Сумма', 'pay.packs': 'Быстрый выбор', 'pay.min': 'Введи сумму', 'pay.payStars': 'Оплатить {n} ⭐',
    'err.needDeposit': 'Доступно после первого пополнения от 50 ⭐', 'ball.title': 'Шарик', 'ball.drop': 'Бросить шарик', 'ball.low': 'Низкий риск', 'ball.mid': 'Средний', 'ball.high': 'Высокий', 'ball.wait': 'Дождись, пока шарики упадут', 'ball.note': 'Максимальный выигрыш за бросок — {n} ⭐', 'ball.helpTitle': 'Как играть в Шарик', 'ball.h1': 'Выбери ставку и риск и брось шарик', 'ball.h2': 'Шарик отскакивает от штырьков и падает в лунку — ставка умножается на её множитель', 'ball.h3': 'Чем выше риск, тем больше множители по краям и меньше в центре. Преимущество игры — {e}%', 'water.title': 'Шарик с водой', 'water.next': 'Дальше', 'water.safe': 'Не лопнет', 'water.pump': 'Накачать', 'water.start': 'Начать', 'water.easy': 'Лёгкий', 'water.mid': 'Средний', 'water.hard': 'Сложный', 'water.burst': 'Шарик лопнул!', 'water.inGame': 'Ставка {n} ⭐ — качай или забирай', 'water.helpTitle': 'Как играть в Шарик с водой', 'water.h1': 'Сделай ставку и выбери сложность', 'water.h2': 'Каждое «Накачать» добавляет воды и поднимает множитель', 'water.h3': 'Шарик может лопнуть на любом накачивании — тогда ставка сгорает', 'water.h4': 'Нажми «Забрать», чтобы получить ставку × множитель. Преимущество игры — {e}%', 'cases.title': 'Кейсы', 'cases.sub': 'Открывай кейсы — забирай звёзды и настоящие NFT', 'cases.upTo': 'до', 'cases.open': 'Открыть за {n}', 'cases.fast': 'Быстро', 'cases.inside': 'Что внутри', 'cases.rtp': 'Возврат {r}%', 'cases.got': '+{n} Stars на баланс', 'cases.helpTitle': 'Как работают кейсы', 'cases.h1': 'Выбери кейс и открой его за звёзды', 'cases.h2': 'Лента остановится на призе: звёзды сразу на баланс, NFT — в инвентарь', 'cases.h3': 'Шансы каждого приза указаны в кейсе. В среднем кейсы возвращают {r}% цены — это преимущество игры', 'crash.title': 'Самолётик', 'crash.soon': 'Взлёт', 'crash.betsOpen': 'Ставки принимаются · {n} с', 'crash.gone': 'Улетел!', 'crash.bet': 'Поставить', 'crash.next': 'В следующий полёт', 'crash.cash': 'Забрать', 'crash.cancel': 'Отменить ставку', 'crash.unqueue': 'Отменить', 'crash.queued': 'Ставка {n} ⭐ уйдёт в следующий полёт', 'crash.inRound': 'Твоя ставка {n} ⭐ в этом полёте', 'crash.autoAt': 'автовывод {x}', 'crash.took': 'Забрал {x} · +{n}', 'crash.won': '+{n} Stars на {x}!', 'crash.lost': 'Самолётик улетел на {x}', 'crash.late': 'Не успел — самолётик уже улетел', 'crash.auto': 'Автовывод', 'crash.autoT': 'Забрать само на множителе', 'crash.ifAuto': 'Заберёшь', 'crash.note': 'Максимальный выигрыш за ставку — {n} ⭐', 'crash.bets': 'Ставки', 'crash.empty': 'В этом полёте ещё никто не играет', 'crash.helpTitle': 'Как играть в Самолётик', 'crash.h1': 'Сделай ставку, пока идёт отсчёт до взлёта', 'crash.h2': 'Самолётик взлетает — множитель растёт с x1.00', 'crash.h3': 'Жми «Забрать», пока он не улетел: получишь ставку × множитель. Не успел — ставка сгорает', 'crash.h4': 'Автовывод заберёт выигрыш сам на нужном множителе. Преимущество игры — {e}%: на дистанции игроки получают назад {e}% меньше поставленного, это честно и проверяемо', 'crash.fairT': 'Точка, где улетит самолётик, зашифрована в hash ещё до взлёта. После полёта раскрывается seed — по формуле ниже результат пересчитает кто угодно.', 'err.wdPending': 'Дождись выплаты прошлой заявки — потом можно новую', 'err.slow': 'Слишком быстро — подожди секунду', 'boot.tgTitle': 'Игра открывается в Telegram', 'boot.tgText': 'Запусти бота и нажми «Играть»', 'boot.tgBtn': 'Открыть бота',
    'pay.wdStars': 'Вывести ≈ {n} TON', 'pay.wdWallet': 'Твой TON-кошелёк', 'pay.wdWalletPh': 'Адрес UQ… или EQ…', 'pay.wdGet': 'Получишь', 'pay.wdRate': 'Вывод только в TON · комиссия {p}% · обычно до 24 часов', 'pay.wdNeedDep': 'Вывод откроется после пополнения от {n}', 'pay.badWallet': 'Проверь адрес TON-кошелька', 'pay.cash': 'Вывод временно недоступен — попробуй позже или забери подарком', 'ph.title': 'История раундов', 'ph.btn': 'История', 'ph.empty': 'Сыгранных раундов пока нет', 'ph.round': 'Раунд #{n}', 'ph.took': 'забрал банк', 'ph.replay': 'Повтор раунда', 'ph.again': 'Прокрутить ещё раз', 'ph.players': 'Участники', 'ph.you': 'ты', 'ph.gifts': 'подарков в банке: {n}', 'ph.ago': '{n} назад', 'qc.title': 'Быстрые ставки', 'qc.text': 'Настрой кнопки под себя. Число — поставить ровно столько, +N или −N — прибавить или убавить, x2 — удвоить, max — весь баланс', 'qc.save': 'Сохранить', 'qc.reset': 'По умолчанию', 'qc.bad': 'Кнопка {n}: непонятное значение', 'pvp.minBet': 'Минимальная ставка — {n} ⭐', 'pvp.noFee': 'Без комиссии — весь банк победителю', 'pvp.mult': 'Множитель', 'pvp.chanceIf': 'Шанс с этой ставкой', 'pvp.winIf': 'Заберёшь при победе', 'pvp.last': 'Успей!', 'pvp.lucky': 'Удача!', 'pvp.chance': 'шанс', 'pay.via': 'Оплата через Telegram Stars', 'pay.wdNote': 'Заявка уходит администратору, вывод — подарком или звёздами',
    'pay.paid': 'Оплата прошла!', 'pay.wdSent': 'Заявка на вывод отправлена', 'pay.minWd': 'Минимум для вывода: {n}',

    'set.title': 'Настройки', 'set.sounds': 'Звуки', 'set.volume': 'Громкость', 'set.lang': 'Язык',
    'set.terms': 'Пользовательское соглашение', 'set.support': 'Поддержка', 'set.server': 'Сервер',

    'prof.inventory': 'Инвентарь', 'prof.invite': 'Приглашай друзей — получай долю комиссии с их выводов',
    'prof.inviteBtn': 'Пригласить', 'prof.more': 'Реферальная программа', 'prof.history': 'История',
    'prof.historyEmpty': 'Транзакций пока нет', 'prof.shareText': 'Залетай — играй и забирай подарки!',
    'prof.balance': 'Баланс', 'prof.items': 'Подарков', 'prof.friends': 'Друзей', 'prof.settings': 'Настройки',

    'tx.sell': 'Продажа подарка', 'nft.sell': 'Продать за {n}', 'nft.sellQ': 'Продать {g}?', 'nft.sellT': 'Звёзды сразу придут на баланс, а подарок уйдёт проекту. Отменить продажу нельзя.', 'nft.sellOk': 'Продано! +{n} Stars', 'nft.sellYes': 'Да, продать', 'common.cancel': 'Отмена', 'tx.fee': 'Ставка', 'tx.win': 'Выигрыш', 'tx.dep': 'Пополнение', 'tx.wd': 'Вывод', 'tx.bonus': 'Бонус', 'tx.ref': 'Реферальный бонус',

    'ref.title': 'Друзья', 'ref.systemText': 'Зови друзей и зарабатывай вместе с ними',
    'ref.perFriend': '+{n} ⭐ за друга', 'ref.perDeposit': '{n}% с комиссии',
    'ref.count': 'Друзей', 'ref.earned': 'Заработано', 'ref.link': 'Твоя ссылка', 'ref.copy': 'Копировать', 'ref.share': 'Поделиться',
    'ref.level': 'Твой уровень', 'ref.levelN': 'Уровень {n}', 'ref.percent': '{n}% с комиссии друзей',
    'ref.from': 'от {n} ⭐ депозитов друзей', 'ref.moreLevels': 'Все уровни',
    'ref.all': 'Приглашённые', 'ref.none': 'Пока никого — отправь ссылку другу', 'ref.levels': 'Реферальные уровни',

    'task.title': 'Бонусы', 'task.text': 'Забирай звёзды за активность',
    'task.reward': '+{n}', 'task.inProgress': 'В процессе', 'task.done': 'Получено', 'task.claim': 'Забрать', 'task.list': 'Задания',
    'task.left': 'осталось {t}',

    'lead.season': 'Сезон {n}', 'lead.active': 'идёт', 'lead.members': '{n} участников', 'lead.until': 'до {d}',
    'lead.d': 'дн', 'lead.h': 'ч', 'lead.m': 'мин', 'lead.s': 'сек', 'lead.how': 'Как это работает', 'lead.soonTag': 'Скоро', 'lead.soonTitle': 'ТОП сезона', 'lead.soonText': 'Скоро запустим первый сезон: самые активные игроки заберут призы. Следи за анонсом в канале', 'lead.soonBtn': 'Следить в канале', 'lead.prizes': 'Призы сезона',
    'lead.empty': 'В этом сезоне ещё никто не играл', 'lead.rating': 'Рейтинг по обороту',

    'err.already': 'Уже получено', 'err.notFound': 'Не найдено', 'err.notReady': 'Ещё не выполнено',
    'err.badAmount': 'Неверная сумма', 'err.checkFailed': 'Не удалось проверить подписку, попробуй позже',
    'err.auth': 'Открой приложение через бота', 'err.banned': 'Аккаунт заблокирован', 'err.network': 'Нет связи с сервером', 'err.timeout': 'Сервер долго отвечает',

    'pp.title': 'Профиль игрока', 'pp.dm': 'Написать в Telegram', 'pp.hidden': 'Игрок скрыл юзернейм', 'pp.games': 'Игр', 'pp.won': 'Выиграно', 'pp.wins': 'Побед', 'pp.best': 'Лучший выигрыш', 'pp.fav': 'Любимая игра', 'pp.rank': 'Место по обороту', 'pp.gifts': 'Коллекция', 'pp.noGifts': 'Пока без подарков', 'pp.since': 'Играет с {d}', 'pp.me': 'Так твой профиль видят другие', 'pp.hide': 'Скрыть мой юзернейм', 'pp.hideT': 'Другие не смогут написать тебе из профиля', 'pp.priv': 'Приватность', 'player.dm': 'Написать в ЛС', 'player.won': 'выиграл(а)', 'player.noUser': 'У игрока нет юзернейма',

    'mines.title': 'Мины', 'mines.count': 'Мин на поле', 'mines.play': 'Играть', 'mines.cash': 'Забрать {n}',
    'mines.mult': 'Множитель', 'mines.next': 'Следующий', 'mines.win': 'Выигрыш',
    'mines.helpTitle': 'Как играть в Мины', 'mines.h1': 'Введи ставку и выбери, сколько мин спрятать',
    'mines.h2': 'Открывай клетки — каждая звезда увеличивает множитель', 'mines.h3': 'Забирай выигрыш в любой момент',
    'mines.h4': 'Попал на мину — ставка сгорает', 'mines.boom': 'Бум! Это была мина', 'mines.won': 'Ты забрал {n} Stars!',

    'how.title': 'Как это работает', 'how.sub': 'Делай ставки, поднимайся в топ, забирай призы',
    'how.turnH': 'Оборот', 'how.turn1': 'Сумма всех твоих ставок за сезон во всех играх',
    'how.prizesH': 'Призы ТОП-3', 'how.prizesNote': 'Призы выдаются после завершения сезона.',
    'how.datesH': 'Сроки', 'how.dur': 'Сезон длится 1 месяц, окончание — {d}. После этого оборот обнуляется.',
    'how.warnH': 'Честная игра', 'how.warn': 'Мультиаккаунты, накрутки и использование багов наказываются: место аннулируется, приз не выдаётся.',
    'how.ok': 'Понятно',
    'win.title': 'Поздравляем!', 'win.btn': 'Забрать',
    'nav.pvp': 'PvP',
    'pvp.title': 'PvP арена', 'pvp.sub': 'Игроки против игроков — проект не играет против тебя',
    'pvp.roulette': 'Рулетка', 'pvp.fireice': 'Огонь и лёд', 'pvp.rouletteD': 'Больше ставка — выше шанс забрать банк', 'pvp.fireiceD': 'Выбери сторону и раздели банк соперников',
    'pvp.pot': 'Банк', 'pvp.players': 'Игроки', 'pvp.yourChance': 'Твой шанс', 'pvp.fee': 'Комиссия', 'pvp.feeNote': 'только с выигрыша',
    'pvp.waiting': 'Ждём игроков', 'pvp.waitOne': 'Нужен ещё игрок', 'pvp.waitSide': 'Ждём соперников', 'pvp.rolling': 'Разыгрываем…', 'pvp.next': 'Новый раунд через {n}',
    'pvp.bet': 'Поставить', 'pvp.betMore': 'Добавить к ставке', 'pvp.betOn': 'Поставить на {s}', 'pvp.cancel': 'Забрать ставку', 'pvp.yourBet': 'Твоя ставка',
    'pvp.empty': 'Пока никого — сделай первую ставку', 'pvp.history': 'Последние раунды', 'pvp.fair': 'Честная игра', 'pvp.fairT': 'Хэш раунда известен заранее, после розыгрыша раскрывается ключ — результат нельзя подменить.',
    'pvp.won': '{u} забирает банк', 'pvp.youWon': 'Ты забрал банк!', 'pvp.youLost': 'В этот раз не повезло', 'pvp.sideWon': 'Победил {s}',
    'pvp.fire': 'Огонь', 'pvp.ice': 'Лёд', 'pvp.pickSide': 'Выбери сторону', 'pvp.sideLocked': 'В этом раунде ты уже за другую сторону', 'pvp.ifWin': 'при победе',
    'pvp.closed': 'Игра временно закрыта', 'pvp.closedT': 'Загляни чуть позже', 'pvp.full': 'Раунд заполнен — дождись следующего', 'pvp.wait': 'Раунд разыгрывается — подожди пару секунд',
    'game.closed': 'Закрыто', 'game.closedToast': 'Игра временно закрыта',
    'up.maxStake': 'Макс. ставка для этой цели: {n}', 'up.tooBig': 'Ставка слишком большая для этой цели', 'up.needBigger': 'Для этого подарка нужна цель дороже',
    'w.title': 'TON-кошелёк', 'w.connect': 'Подключить кошелёк', 'w.connected': 'Кошелёк подключён', 'w.change': 'Сменить', 'w.off': 'Отключить', 'w.sub': 'Пополняй и выводи TON в один тап — Wallet, Tonkeeper и другие', 'w.pay': 'Оплатить {n} TON из кошелька', 'w.manual': 'Перевести вручную', 'w.sent': 'Перевод отправлен — ждём подтверждения сети', 'w.cancel': 'Перевод отменён', 'w.fail': 'Не удалось открыть кошелёк', 'w.use': 'Подставить мой кошелёк', 'ton.pay': 'Оплатить ≈ {n} TON', 'ton.title': 'Оплата в TON', 'ton.send': 'Переведи ровно', 'ton.addr': 'Адрес', 'ton.comment': 'Комментарий',
    'ton.warn': 'Обязательно укажи комментарий — по нему мы найдём твой перевод', 'ton.open': 'Открыть кошелёк', 'ton.wait': 'Ждём перевод… Зачислим автоматически, обычно за минуту',
    'ton.off': 'Оплата в TON сейчас недоступна', 'ton.min': 'Минимум для TON: {n}', 'ton.rate': '1 TON ≈ {n}', 'ton.later': 'Можно закрыть это окно — звёзды придут, как только дойдёт перевод',
    'free.title': 'Первый заработок без вложений', 'free.sub': 'Собери до {n} ⭐ бонусами',
    'free.go': 'Начать', 'free.done': 'Готово', 'free.left': 'Осталось шагов: {n}', 'free.all': 'Все бесплатные шаги пройдены — так держать!',
    'free.welcome': 'Стартовый бонус', 'free.welcomeT': 'Уже на балансе — можно играть сразу',
    'free.sub1': 'Подпишись на канал', 'free.sub1T': 'Один раз — звёзды сразу на баланс',
    'free.daily': 'Ежедневный бонус', 'free.dailyT': 'Забирай каждый день', 'free.dailyDone': 'Получено — приходи завтра',
    'free.bets': 'Сделай 5 ставок', 'free.betsT': 'Сыграй 5 раз в любой игре', 'free.betsClaim': 'Забрать награду',
    'free.ref': 'Пригласи друга', 'free.refT': '+{n} ⭐ за каждого, кто пополнит', 'free.repeat': 'повторяется',
  },
  en: {
    'nav.home': 'Games', 'nav.leaders': 'Top', 'nav.bonus': 'Bonuses', 'nav.profile': 'Profile',
    'common.soon': 'Soon', 'common.soonToast': 'Coming soon', 'common.showMore': 'Show {n} more',
    'common.showAll': 'All', 'common.empty': 'Nothing here yet', 'common.copied': 'Copied!', 'common.error': 'Something went wrong',
    'common.back': 'Back', 'common.play': 'Play', 'common.close': 'Close', 'common.retry': 'Retry',

    'conn.loading': 'Connecting…', 'conn.offTitle': 'No connection', 'conn.offText': 'The game server is not responding. Check your internet or try again a bit later — we will reconnect automatically.',
    'conn.lost': 'Connection lost — reconnecting…', 'conn.back': 'Connection restored', 'conn.demo': 'Demo mode — open via the bot to play for real',
    'conn.details': 'Details',

    'home.live': 'Live wins', 'home.games': 'Games', 'home.bonuses': 'Bonuses', 'home.heroTag': 'Hot',
    'home.heroTitle': 'Upgrader', 'home.heroText': 'Bet stars or a gift and grab an NFT worth up to x100',
    'home.online': 'Live', 'feed.empty': 'Players\' wins will appear here',

    'bonus.daily.title': 'Daily bonus', 'bonus.daily.text': 'Daily stars for players who made a deposit', 'bonus.daily.btn': 'Claim', 'bonus.daily.taken': 'Already claimed — come back tomorrow',
    'bonus.invite.title': 'Invite a friend', 'bonus.invite.text': 'Earn a share of the project fee from every friend', 'bonus.invite.btn': 'Invite',
    'bonus.deposit.title': 'Top up', 'bonus.deposit.text': 'Top up instantly with Telegram Stars', 'bonus.deposit.btn': 'Top up',
    'bonus.tasks.title': 'Tasks', 'bonus.tasks.text': 'Complete tasks and earn stars', 'bonus.tasks.btn': 'Open',

    'promo.title': 'Promo code', 'promo.text': 'Fresh codes are posted in our Telegram channel', 'promo.btn': 'Activate',
    'promo.placeholder': 'Enter code', 'promo.invalid': 'Promo code not found',

    'game.mines': 'Mines', 'game.lottery': 'Giveaways', 'game.cases': 'Cases', 'game.crash': 'Plane',
    'game.upgrade': 'Upgrader', 'game.waterball': 'Water ball', 'game.ball': 'Ball', 'game.hockey': 'Hockey',
    'game.mines.d': 'Open tiles, avoid the bombs', 'game.crash.d': 'Cash out before it flies away', 'game.cases.d': 'Win stars and NFTs', 'game.ball.d': 'Drop the ball — catch x73', 'game.waterball.d': 'Pump it, don\'t let it burst', 'game.upgrade.d': 'Upgrade to an NFT',

    'sub.title': 'Grab {n} Stars!', 'sub.text': 'Subscribe to our channel and get stars on your balance',
    'sub.s1': 'Tap the button and subscribe', 'sub.s2': 'Come back to the app', 'sub.s3': 'Stars are on your balance',
    'sub.btn': 'Subscribe & claim', 'sub.checking': 'Checking subscription…', 'sub.notYet': 'Subscription not found',

    'toast.noStars': 'Not enough stars', 'toast.lose': 'No luck this time', 'toast.win': 'You won!',
    'toast.gotStars': '+{n} Stars added', 'toast.pickTarget': 'Pick an upgrade target', 'toast.pickStake': 'Enter a bet',

    'up.title': 'Upgrader', 'up.stake': 'Bet', 'up.win': 'Target', 'up.go': 'Upgrade', 'up.tabStars': 'Stars', 'up.tabGifts': 'Gifts',
    'up.enterBet': 'Bet amount', 'up.giftForBet': 'Gift to bet', 'up.noGifts': "You don't have gifts yet",
    'up.topUpGifts': 'Add a gift', 'up.noTargets': 'No gifts in stock yet — try upgrading to stars', 'up.helpTitle': 'How the upgrader works', 'up.h1': 'Bet stars or a gift', 'up.h2': 'Pick a target: a gift from stock or a star multiplier (x2, x5…)', 'up.h3': 'The pricier the target versus your bet, the lower the chance — it is shown in the ring (max {m}%)', 'up.h4': 'If the arrow stops in the coloured sector, the target is yours. Game edge — {e}%', 'up.tGifts': 'Gift', 'up.tStars': 'Stars', 'up.starsT': 'Pick a multiplier: win your bet × multiplier in stars', 'up.won': '+{n} Stars — upgrade succeeded!', 'up.noMatch': 'Nothing found', 'lead.noPrizes': 'Season prizes will be announced in the channel', 'free.dailyLock': 'Unlocks after a deposit of {n} ⭐ or more', 'free.ref3': 'Invite 3 friends', 'free.ref3T': 'Friends who made a deposit count', 'up.target': 'Upgrade target', 'up.search': 'Search', 'up.chance': 'chance',
    'up.pickStake': 'Pick a bet', 'up.pickTarget': 'Pick a target', 'up.auto': 'Auto target',

    'gift.title': 'How to add a gift', 'gift.warnTitle': "Don't send gifts from marketplaces",
    'gift.warnText': 'Only gifts sent directly from your account are credited.',
    'gift.s1': 'Open a chat with {acc}', 'gift.s2': 'Send any message', 'gift.s3': 'Transfer your NFT gift', 'gift.s4': 'It appears in your inventory within seconds',
    'shop.title': 'Gift shop', 'shop.sub': 'Real NFTs — buy with stars and take them to Telegram', 'shop.empty': 'Gifts are coming soon', 'shop.buy': 'Buy for {n}', 'shop.done': 'The gift is yours! Check your inventory', 'shop.open': 'Withdraw as a gift',
    'nft.pvp': 'Play PvP', 'nft.wd': 'Withdraw to Telegram', 'nft.fee': 'Withdrawal fee', 'nft.done': 'The gift was sent to your Telegram', 'nft.noPrice': 'This gift is still being priced — try again soon',
    'nft.failed': 'Could not transfer the gift — try later', 'nft.upg': 'To upgrader', 'nft.bet': 'Bet a gift', 'nft.pick': 'Pick a gift to bet', 'nft.pricing': 'pricing',
    'nft.none': 'No gifts yet — add your NFT', 'pay.wdFee': 'Fee {p}% · you get {n}',

    'pay.title': 'Wallet', 'pay.dep': 'Top up', 'pay.wd': 'Withdraw', 'pay.balance': 'Balance',
    'pay.amount': 'Amount', 'pay.packs': 'Quick pick', 'pay.min': 'Enter an amount', 'pay.payStars': 'Pay {n} ⭐',
    'err.needDeposit': 'Available after your first deposit of 50 ⭐ or more', 'ball.title': 'Ball', 'ball.drop': 'Drop the ball', 'ball.low': 'Low risk', 'ball.mid': 'Medium', 'ball.high': 'High', 'ball.wait': 'Wait until the balls land', 'ball.note': 'Max win per drop — {n} ⭐', 'ball.helpTitle': 'How to play Ball', 'ball.h1': 'Pick a bet and risk and drop the ball', 'ball.h2': 'The ball bounces off the pins into a slot — your bet is multiplied by it', 'ball.h3': 'Higher risk means bigger edge multipliers and smaller centre ones. Game edge — {e}%', 'water.title': 'Water balloon', 'water.next': 'Next', 'water.safe': 'Safe', 'water.pump': 'Pump', 'water.start': 'Start', 'water.easy': 'Easy', 'water.mid': 'Medium', 'water.hard': 'Hard', 'water.burst': 'The balloon burst!', 'water.inGame': 'Bet {n} ⭐ — pump or cash out', 'water.helpTitle': 'How to play Water balloon', 'water.h1': 'Place a bet and pick a difficulty', 'water.h2': 'Every Pump adds water and raises the multiplier', 'water.h3': 'The balloon may burst on any pump — then the bet is lost', 'water.h4': 'Tap Cash out to get bet × multiplier. Game edge — {e}%', 'case.start': 'Starter', 'case.star': 'Starry', 'case.gift': 'Gift case', 'case.legend': 'Legend', 'task.bets5.t': 'Place 5 bets', 'task.bets5.x': 'Play 5 times in any game', 'task.dep1.t': 'Top up', 'task.dep1.x': 'Top up 50 ⭐ or more', 'task.ref3.t': 'Invite friends', 'task.ref3.x': 'Invite 3 friends who top up', 'cases.title': 'Cases', 'cases.sub': 'Open cases — win stars and real NFTs', 'cases.upTo': 'up to', 'cases.open': 'Open for {n}', 'cases.fast': 'Fast', 'cases.inside': 'What is inside', 'cases.rtp': 'Return {r}%', 'cases.got': '+{n} Stars added', 'cases.helpTitle': 'How cases work', 'cases.h1': 'Pick a case and open it with stars', 'cases.h2': 'The strip stops on your prize: stars go to balance, NFTs to inventory', 'cases.h3': 'Every prize chance is shown in the case. On average cases return {r}% of the price — that is the game edge', 'crash.title': 'Plane', 'crash.soon': 'Take-off', 'crash.betsOpen': 'Bets are open · {n} s', 'crash.gone': 'Flew away!', 'crash.bet': 'Place bet', 'crash.next': 'Next flight', 'crash.cash': 'Cash out', 'crash.cancel': 'Cancel bet', 'crash.unqueue': 'Cancel', 'crash.queued': 'Your {n} ⭐ bet goes into the next flight', 'crash.inRound': 'Your {n} ⭐ bet is in this flight', 'crash.autoAt': 'auto cash-out {x}', 'crash.took': 'Cashed out {x} · +{n}', 'crash.won': '+{n} Stars at {x}!', 'crash.lost': 'The plane flew away at {x}', 'crash.late': 'Too late — the plane is gone', 'crash.auto': 'Auto cash-out', 'crash.autoT': 'Cash out automatically at', 'crash.ifAuto': 'You get', 'crash.note': 'Max win per bet — {n} ⭐', 'crash.bets': 'Bets', 'crash.empty': 'Nobody is in this flight yet', 'crash.helpTitle': 'How to play Plane', 'crash.h1': 'Bet while the countdown to take-off runs', 'crash.h2': 'The plane takes off and the multiplier grows from x1.00', 'crash.h3': 'Tap Cash out before it flies away to get bet × multiplier. Too late and the bet is lost', 'crash.h4': 'Auto cash-out takes the win at your multiplier. The game edge is {e}%: over time players get back {e}% less than they bet — fair and verifiable', 'crash.fairT': 'The point where the plane flies away is locked in the hash before take-off. After the flight the seed is revealed so anyone can recheck the result.', 'err.wdPending': 'Wait until your previous withdrawal is paid', 'err.slow': 'Too fast — wait a second', 'boot.tgTitle': 'The game opens in Telegram', 'boot.tgText': 'Start the bot and tap Play', 'boot.tgBtn': 'Open the bot',
    'pay.wdStars': 'Withdraw ≈ {n} TON', 'pay.wdWallet': 'Your TON wallet', 'pay.wdWalletPh': 'Address UQ… or EQ…', 'pay.wdGet': 'You get', 'pay.wdRate': 'TON only · fee {p}% · usually within 24 hours', 'pay.wdNeedDep': 'Withdrawals unlock after a deposit of {n} or more', 'pay.badWallet': 'Check the TON wallet address', 'pay.cash': 'Withdrawals are temporarily unavailable — try later or take a gift', 'ph.title': 'Round history', 'ph.btn': 'History', 'ph.empty': 'No rounds played yet', 'ph.round': 'Round #{n}', 'ph.took': 'took the pot', 'ph.replay': 'Round replay', 'ph.again': 'Spin again', 'ph.players': 'Players', 'ph.you': 'you', 'ph.gifts': 'gifts in pot: {n}', 'ph.ago': '{n} ago', 'qc.title': 'Quick bets', 'qc.text': 'Set the buttons your way. A number sets the bet, +N or −N adds or subtracts, x2 doubles, max bets the whole balance', 'qc.save': 'Save', 'qc.reset': 'Default', 'qc.bad': 'Button {n}: unknown value', 'pvp.minBet': 'Minimum bet is {n} ⭐', 'pvp.noFee': 'No fee — the winner takes the whole pot', 'pvp.mult': 'Multiplier', 'pvp.chanceIf': 'Chance with this bet', 'pvp.winIf': 'You get if you win', 'pvp.last': 'Hurry!', 'pvp.lucky': 'Lucky!', 'pvp.chance': 'chance', 'pay.via': 'Paid with Telegram Stars', 'pay.wdNote': 'The request goes to an admin; payout as a gift or stars',
    'pay.paid': 'Payment received!', 'pay.wdSent': 'Withdrawal request sent', 'pay.minWd': 'Minimum withdrawal: {n}',

    'set.title': 'Settings', 'set.sounds': 'Sounds', 'set.volume': 'Volume', 'set.lang': 'Language',
    'set.terms': 'Terms of use', 'set.support': 'Support', 'set.server': 'Server',

    'prof.inventory': 'Inventory', 'prof.invite': 'Invite friends — earn a share of the fee on their withdrawals',
    'prof.inviteBtn': 'Invite', 'prof.more': 'Referral program', 'prof.history': 'History',
    'prof.historyEmpty': 'No transactions yet', 'prof.shareText': 'Join in — play and win gifts!',
    'prof.balance': 'Balance', 'prof.items': 'Gifts', 'prof.friends': 'Friends', 'prof.settings': 'Settings',

    'tx.sell': 'Gift sold', 'nft.sell': 'Sell for {n}', 'nft.sellQ': 'Sell {g}?', 'nft.sellT': 'Stars arrive instantly and the gift goes to the project. A sale cannot be undone.', 'nft.sellOk': 'Sold! +{n} Stars', 'nft.sellYes': 'Yes, sell', 'common.cancel': 'Cancel', 'tx.fee': 'Bet', 'tx.win': 'Win', 'tx.dep': 'Deposit', 'tx.wd': 'Withdrawal', 'tx.bonus': 'Bonus', 'tx.ref': 'Referral bonus',

    'ref.title': 'Friends', 'ref.systemText': 'Invite friends and earn together',
    'ref.perFriend': '+{n} ⭐ per friend', 'ref.perDeposit': '{n}% of the fee',
    'ref.count': 'Friends', 'ref.earned': 'Earned', 'ref.link': 'Your link', 'ref.copy': 'Copy', 'ref.share': 'Share',
    'ref.level': 'Your level', 'ref.levelN': 'Level {n}', 'ref.percent': '{n}% of friends\' fees',
    'ref.from': 'from {n} ⭐ of friends\' deposits', 'ref.moreLevels': 'All levels',
    'ref.all': 'Invited', 'ref.none': 'Nobody yet — send your link to a friend', 'ref.levels': 'Referral levels',

    'task.title': 'Bonuses', 'task.text': 'Earn stars for being active',
    'task.reward': '+{n}', 'task.inProgress': 'In progress', 'task.done': 'Claimed', 'task.claim': 'Claim', 'task.list': 'Tasks',
    'task.left': '{t} left',

    'lead.season': 'Season {n}', 'lead.active': 'live', 'lead.members': '{n} players', 'lead.until': 'until {d}',
    'lead.d': 'd', 'lead.h': 'h', 'lead.m': 'min', 'lead.s': 'sec', 'lead.how': 'How it works', 'lead.soonTag': 'Soon', 'lead.soonTitle': 'Season TOP', 'lead.soonText': 'The first season starts soon: the most active players will win prizes. Watch the channel for the announcement', 'lead.soonBtn': 'Follow the channel', 'lead.prizes': 'Season prizes',
    'lead.empty': 'Nobody has played this season yet', 'lead.rating': 'Turnover ranking',

    'err.already': 'Already claimed', 'err.notFound': 'Not found', 'err.notReady': 'Not completed yet',
    'err.badAmount': 'Invalid amount', 'err.checkFailed': 'Could not check subscription, try later',
    'err.auth': 'Open the app via the bot', 'err.banned': 'Account banned', 'err.network': 'No connection to server', 'err.timeout': 'Server is slow to respond',

    'pp.title': 'Player profile', 'pp.dm': 'Message in Telegram', 'pp.hidden': 'Username is hidden', 'pp.games': 'Games', 'pp.won': 'Won', 'pp.wins': 'Wins', 'pp.best': 'Best win', 'pp.fav': 'Favourite game', 'pp.rank': 'Turnover rank', 'pp.gifts': 'Collection', 'pp.noGifts': 'No gifts yet', 'pp.since': 'Playing since {d}', 'pp.me': 'This is how others see your profile', 'pp.hide': 'Hide my username', 'pp.hideT': 'Others won\'t be able to message you from your profile', 'pp.priv': 'Privacy', 'player.dm': 'Message', 'player.won': 'won', 'player.noUser': 'This player has no username',

    'mines.title': 'Mines', 'mines.count': 'Mines on board', 'mines.play': 'Play', 'mines.cash': 'Cash out {n}',
    'mines.mult': 'Multiplier', 'mines.next': 'Next', 'mines.win': 'Win',
    'mines.helpTitle': 'How to play Mines', 'mines.h1': 'Enter a bet and choose how many mines to hide',
    'mines.h2': 'Open tiles — every star raises the multiplier', 'mines.h3': 'Cash out any time',
    'mines.h4': 'Hit a mine — the bet is lost', 'mines.boom': 'Boom! That was a mine', 'mines.won': 'You cashed out {n} Stars!',

    'how.title': 'How it works', 'how.sub': 'Place bets, climb the top, grab prizes',
    'how.turnH': 'Turnover', 'how.turn1': 'The sum of all your bets this season in all games',
    'how.prizesH': 'Top-3 prizes', 'how.prizesNote': 'Prizes are given after the season ends.',
    'how.datesH': 'Dates', 'how.dur': 'A season lasts 1 month and ends on {d}. Turnover then resets.',
    'how.warnH': 'Fair play', 'how.warn': 'Multi-accounts, boosting and bug abuse are punished: the place is cancelled and the prize withheld.',
    'how.ok': 'Got it',
    'win.title': 'Congrats!', 'win.btn': 'Claim',
    'nav.pvp': 'PvP',
    'pvp.title': 'PvP arena', 'pvp.sub': 'Players vs players — the house never plays against you',
    'pvp.roulette': 'Roulette', 'pvp.fireice': 'Fire & Ice', 'pvp.rouletteD': 'Bigger bet — higher chance to take the pot', 'pvp.fireiceD': 'Pick a side and split the rivals\' pot',
    'pvp.pot': 'Pot', 'pvp.players': 'Players', 'pvp.yourChance': 'Your chance', 'pvp.fee': 'Fee', 'pvp.feeNote': 'on winnings only',
    'pvp.waiting': 'Waiting for players', 'pvp.waitOne': 'One more player needed', 'pvp.waitSide': 'Waiting for rivals', 'pvp.rolling': 'Drawing…', 'pvp.next': 'Next round in {n}',
    'pvp.bet': 'Place bet', 'pvp.betMore': 'Add to bet', 'pvp.betOn': 'Bet on {s}', 'pvp.cancel': 'Take bet back', 'pvp.yourBet': 'Your bet',
    'pvp.empty': 'Nobody yet — place the first bet', 'pvp.history': 'Recent rounds', 'pvp.fair': 'Provably fair', 'pvp.fairT': 'The round hash is known in advance and the key is revealed after the draw — the result cannot be changed.',
    'pvp.won': '{u} takes the pot', 'pvp.youWon': 'You took the pot!', 'pvp.youLost': 'No luck this time', 'pvp.sideWon': '{s} wins',
    'pvp.fire': 'Fire', 'pvp.ice': 'Ice', 'pvp.pickSide': 'Pick a side', 'pvp.sideLocked': 'You already picked the other side this round', 'pvp.ifWin': 'if it wins',
    'pvp.closed': 'Game is temporarily closed', 'pvp.closedT': 'Check back a bit later', 'pvp.full': 'Round is full — wait for the next one', 'pvp.wait': 'Round is being drawn — wait a few seconds',
    'game.closed': 'Closed', 'game.closedToast': 'This game is temporarily closed',
    'up.maxStake': 'Max bet for this target: {n}', 'up.tooBig': 'Bet is too big for this target', 'up.needBigger': 'This gift needs a pricier target',
    'w.title': 'TON wallet', 'w.connect': 'Connect wallet', 'w.connected': 'Wallet connected', 'w.change': 'Change', 'w.off': 'Disconnect', 'w.sub': 'Top up and withdraw TON in one tap — Wallet, Tonkeeper and more', 'w.pay': 'Pay {n} TON from wallet', 'w.manual': 'Send manually', 'w.sent': 'Transfer sent — waiting for network confirmation', 'w.cancel': 'Transfer cancelled', 'w.fail': 'Could not open the wallet', 'w.use': 'Use my wallet', 'ton.pay': 'Pay ≈ {n} TON', 'ton.title': 'Pay with TON', 'ton.send': 'Send exactly', 'ton.addr': 'Address', 'ton.comment': 'Comment',
    'ton.warn': 'The comment is required — it is how we find your transfer', 'ton.open': 'Open wallet', 'ton.wait': 'Waiting for the transfer… It is credited automatically, usually within a minute',
    'ton.off': 'TON payments are unavailable right now', 'ton.min': 'Minimum for TON: {n}', 'ton.rate': '1 TON ≈ {n}', 'ton.later': 'You can close this window — stars arrive as soon as the transfer lands',
    'free.title': 'First earnings, no deposit', 'free.sub': 'Collect up to {n} ⭐ in bonuses',
    'free.go': 'Start', 'free.done': 'Done', 'free.left': 'Steps left: {n}', 'free.all': 'All free steps completed — keep it up!',
    'free.welcome': 'Welcome bonus', 'free.welcomeT': 'Already on your balance — play right away',
    'free.sub1': 'Subscribe to the channel', 'free.sub1T': 'Once — stars go straight to your balance',
    'free.daily': 'Daily bonus', 'free.dailyT': 'Claim it every day', 'free.dailyDone': 'Claimed — come back tomorrow',
    'free.bets': 'Place 5 bets', 'free.betsT': 'Play 5 times in any game', 'free.betsClaim': 'Claim reward',
    'free.ref': 'Invite a friend', 'free.refT': '+{n} ⭐ for each who tops up', 'free.repeat': 'repeats',
  },
};

let lang = 'ru';
const setLang = (l) => { lang = dict[l] ? l : 'ru'; document.documentElement.lang = lang; };
const getLang = () => lang;
// перевод текста, пришедшего с сервера (кейсы, задания): если перевода нет — оставляем как есть
const tr = (key, fallback) => (lang !== 'ru' && dict[lang][key]) || fallback;
function t(key, vars = {}) {
  let s = dict[lang][key] ?? dict.ru[key] ?? key;
  for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, v);
  return s;
}

// ======================= иконки (inline SVG) =======================
const svg = (body, vb = '0 0 24 24') => `<svg viewBox="${vb}" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${body}</svg>`;
const SW = 'stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
const icon = {
  // звезда как в Telegram Stars (рисунок — в index.html, #tg-star)
  star: '<svg viewBox="-0.5 -0.5 18 17" aria-hidden="true"><use href="#tg-star"/></svg>',
  games: svg(`<rect x="3" y="3" width="8" height="8" rx="2.5" fill="currentColor"/><rect x="13" y="3" width="8" height="8" rx="2.5" ${SW}/><rect x="3" y="13" width="8" height="8" rx="2.5" ${SW}/><rect x="13" y="13" width="8" height="8" rx="2.5" fill="currentColor"/>`),
  trophy: svg(`<path ${SW} d="M7 4h10v5a5 5 0 0 1-10 0V4zM7 6H4v1.5A3.5 3.5 0 0 0 7.5 11M17 6h3v1.5a3.5 3.5 0 0 1-3.5 3.5M12 14v3M8 21h8M9.5 17h5l.5 4h-6z"/>`),
  gift: svg(`<rect x="3.5" y="8" width="17" height="4.5" rx="1.2" ${SW}/><path ${SW} d="M5 12.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-7.5M12 8v13M12 8c-1.5-3.5-6-4.5-6-1.8C6 8 9 8 12 8zm0 0c1.5-3.5 6-4.5 6-1.8C18 8 15 8 12 8z"/>`),
  user: svg(`<circle cx="12" cy="8" r="4" ${SW}/><path ${SW} d="M4.5 20.5a7.5 7.5 0 0 1 15 0"/>`),
  plus: svg(`<path ${SW} stroke-width="2.6" d="M12 5v14M5 12h14"/>`),
  close: svg(`<path ${SW} stroke-width="2.4" d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>`),
  back: svg(`<path ${SW} stroke-width="2.4" d="M15 5l-7 7 7 7"/>`),
  chevron: svg(`<path ${SW} stroke-width="2.4" d="M9 5l7 7-7 7"/>`),
  arrowUp: svg(`<path ${SW} stroke-width="2.6" d="M12 19V5M5.5 11.5L12 5l6.5 6.5"/>`),
  arrowRight: svg(`<path ${SW} stroke-width="2.4" d="M5 12h14M13 6l6 6-6 6"/>`),
  help: svg(`<circle cx="12" cy="12" r="9.5" ${SW}/><path ${SW} d="M9.3 9.5a2.8 2.8 0 1 1 4 2.5c-.8.4-1.3 1-1.3 1.9v.3"/><circle cx="12" cy="17.3" r="1.2" fill="currentColor"/>`),
  gear: svg(`<circle cx="12" cy="12" r="3" ${SW}/><path ${SW} d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>`),
  search: svg(`<circle cx="11" cy="11" r="6.5" ${SW} stroke-width="2.3"/><path ${SW} stroke-width="2.3" d="M16 16l4.5 4.5"/>`),
  copy: svg(`<rect x="8.5" y="8.5" width="12" height="12" rx="3" ${SW}/><path ${SW} d="M15.5 5.5A2 2 0 0 0 13.5 3.5h-8a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2"/>`),
  share: svg(`<path ${SW} d="M12 15V3.5M7.5 8L12 3.5 16.5 8M5 12.5v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/>`),
  pen: svg(`<path ${SW} d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4zM13.5 6.5l4 4"/>`),
  eye: svg(`<path ${SW} d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle ${SW} cx="12" cy="12" r="3"/>`),
  send: svg(`<path ${SW} d="M21 3L10 14M21 3l-7 18-4-7-7-4z"/>`),
  clock: svg(`<circle cx="12" cy="12" r="9" ${SW}/><path ${SW} d="M12 7.5V12l3 2"/>`),
  sound: svg(`<path fill="currentColor" d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path ${SW} d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11"/>`),
  globe: svg(`<circle cx="12" cy="12" r="9" ${SW}/><path ${SW} d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/>`),
  doc: svg(`<path ${SW} d="M6 3h8.5L19 7.5V20a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM8.5 12h7M8.5 15.5h7M8.5 8.5h3"/>`),
  support: svg(`<path ${SW} d="M4 13v-1a8 8 0 1 1 16 0v1M4 13h3v6H5.5A1.5 1.5 0 0 1 4 17.5zM20 13h-3v6h1.5a1.5 1.5 0 0 0 1.5-1.5z"/>`),
  server: svg(`<rect x="3.5" y="4" width="17" height="7" rx="2" ${SW}/><rect x="3.5" y="13" width="17" height="7" rx="2" ${SW}/><circle cx="7.5" cy="7.5" r="1" fill="currentColor"/><circle cx="7.5" cy="16.5" r="1" fill="currentColor"/>`),
  wallet: svg(`<path ${SW} d="M4 7.5A2.5 2.5 0 0 1 6.5 5H18a1 1 0 0 1 1 1v2.5M4 7.5V18a2 2 0 0 0 2 2h13a1 1 0 0 0 1-1v-3M4 7.5A2.5 2.5 0 0 0 6.5 10H20v6h-4a3 3 0 0 1 0-6"/>`),
  down: svg(`<path ${SW} stroke-width="2.4" d="M12 4v14M6 12.5l6 6 6-6"/>`),
  up: svg(`<path ${SW} stroke-width="2.4" d="M12 20V6M6 11.5l6-6 6 6"/>`),
  people: svg(`<circle cx="9" cy="8.5" r="3.3" ${SW}/><path ${SW} d="M3 19.5c.5-3.2 2.9-5.2 6-5.2s5.5 2 6 5.2M15.5 5.6a3 3 0 0 1 0 5.8M17.8 14.2c1.8.7 3 2.4 3.2 4.6"/>`),
  calendar: svg(`<rect x="3.5" y="5" width="17" height="15.5" rx="3" ${SW}/><path ${SW} d="M3.5 10h17M8 3v4M16 3v4"/>`),
  check: svg(`<path ${SW} stroke-width="2.8" d="M4.5 12.5l4.5 4.5L19.5 7"/>`),
  lock: svg(`<rect x="5" y="10.5" width="14" height="10" rx="2.5" fill="currentColor"/><path ${SW} stroke-width="2.4" d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>`),
  bolt: svg('<path fill="currentColor" d="M13.5 2L4.5 13.5H11L9.5 22l9-11.5H12z"/>'),
  play: svg('<path fill="currentColor" d="M8 5.5v13c0 .8.9 1.3 1.6.8l9.6-6.5a1 1 0 0 0 0-1.6L9.6 4.7C8.9 4.2 8 4.7 8 5.5z"/>'),
  bomb: svg('<circle cx="11" cy="14" r="7.2" fill="currentColor"/><path stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M15.6 9.4l2.2-2.2"/><path stroke="#ffc94a" stroke-width="1.8" stroke-linecap="round" d="M18.6 4.2l.6-1.4M20.6 6.2l1.4-.6M19.9 4.9l1-1"/><circle cx="8.6" cy="11.6" r="1.6" fill="#fff" opacity=".55"/>'),
  ticket: svg(`<path ${SW} d="M4 7.5A1.5 1.5 0 0 1 5.5 6h13A1.5 1.5 0 0 1 20 7.5V10a2 2 0 0 0 0 4v2.5a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 16.5V14a2 2 0 0 0 0-4z"/><path stroke="currentColor" stroke-width="2" stroke-dasharray="2 2.5" d="M14.5 6.5v11"/>`),
  wifiOff: svg(`<path ${SW} d="M3 3l18 18M8.5 16.5a5 5 0 0 1 7 0M5 12.5a10 10 0 0 1 4.2-2.4M19 12.5a10 10 0 0 0-3-2M2 8.8A15 15 0 0 1 7 6M22 8.8a15 15 0 0 0-10-3.8"/><circle cx="12" cy="20" r="1.2" fill="currentColor"/>`),
  swords: svg(`<path ${SW} d="M14.5 17.5L3 6V3h3l11.5 11.5M13 19l6-6M16 16l4 4M19 21l2-2M14.5 6.5L18 3h3v3l-3.5 3.5M5 14l4 4M7 17l-3 3M3 19l2 2"/>`),
  snow: svg(`<path ${SW} d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7M9 3.5l3 2.5 3-2.5M9 20.5l3-2.5 3 2.5M2.6 11l3.7.7-1.2 3.6M21.4 13l-3.7-.7 1.2-3.6M5.1 8.7l1.2 3.6M18.9 15.3l-1.2-3.6"/>`),
  ton: svg('<path fill="currentColor" d="M5.6 4h12.8c1.7 0 2.8 1.9 1.9 3.4l-7.2 12.3a1.3 1.3 0 0 1-2.2 0L3.7 7.4C2.8 5.9 3.9 4 5.6 4zm5.5 2.2H6.3c-.4 0-.6.4-.4.8l5.2 9.1V6.2zm1.8 0v9.9l5.2-9.1c.2-.4 0-.8-.4-.8h-4.8z"/>'),
  fire: svg('<path fill="currentColor" d="M12 2.5c.5 3-1.3 4.6-2.8 6.2C7.6 10.4 6 12.2 6 15a6 6 0 0 0 12 0c0-2.6-1.3-4.3-2.3-5.4-.2 1.6-.9 2.6-1.9 3.1.4-3.8-.7-7.6-1.8-10.2z"/>'),
};
const star = (cls = '') => `<span class="star ${cls}">${icon.star}</span>`;

// Любой эмодзи ⭐ в интерфейсе (в т.ч. в текстах с сервера) заменяем на звезду Telegram
function starifyNode(root) {
  if (!root || !(root.nodeType === 1 || root.nodeType === 3) || !String(root.textContent).includes('⭐')) return;
  const nodes = [];
  if (root.nodeType === 3) nodes.push(root);
  else { const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) if (n.nodeValue.includes('⭐')) nodes.push(n); }
  for (const n of nodes) {
    const p = n.parentNode; if (!p || p.closest?.('input,textarea,script,style')) continue;
    const frag = document.createDocumentFragment();
    n.nodeValue.split('⭐').forEach((part, i) => {
      if (i) { const sp = document.createElement('span'); sp.className = 'star'; sp.innerHTML = icon.star; frag.appendChild(sp); }
      if (part) frag.appendChild(document.createTextNode(part.replace(/\uFE0F/g, '')));
    });
    p.replaceChild(frag, n);
  }
}
new MutationObserver((list) => {
  for (const m of list) {
    if (m.type === 'characterData') starifyNode(m.target);
    else m.addedNodes.forEach(starifyNode);
  }
}).observe(document.documentElement, { childList: true, subtree: true, characterData: true });

// ======================= картинки =======================
// Какие картинки подарков реально лежат на сайте (img/gifts/<id>.webp)
const GIFT_FILES = new Set(['pepe', 'gift-004', 'gift-020', 'gift-023', 'gift-065', 'gift-074', 'gift-090', 'gift-126', 'gift-127', 'gift-128', 'gift-129']);
// Заглушка для подарка без картинки: коробка своего цвета (цвет зависит от id)
function giftPlaceholder(id = '') {
  let h = 0; for (const c of String(id)) h = (h * 31 + c.charCodeAt(0)) % 360;
  const a = `hsl(${h},90%,62%)`, b = `hsl(${(h + 40) % 360},90%,45%)`;
  const s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect x="11" y="27" width="42" height="28" rx="6" fill="url(#g)"/><rect x="8" y="19" width="48" height="11" rx="4" fill="${a}"/><rect x="29" y="19" width="6" height="36" fill="#fff" opacity=".85"/><path d="M32 19c-4-9-14-10-14-4 0 4 7 4 14 4zm0 0c4-9 14-10 14-4 0 4-7 4-14 4z" fill="none" stroke="#fff" stroke-width="3.5" stroke-linejoin="round" opacity=".9"/></svg>`;
  return 'data:image/svg+xml,' + encodeURIComponent(s);
}
const giftSrc = (g) => {
  if (!g) return giftPlaceholder('?');
  // подарки из Telegram: картинку отдаёт сервер бота
  const path = typeof g === 'string' ? g : g.img;
  if (path && /^https:\/\//.test(path)) return path;   // NFT-подарки: картинка с Fragment
  if (path && path.startsWith('/api/')) return CONFIG.API_BASE + path;
  if (GIFT_FILES.has(g.id)) return `img/gifts/${g.id}.webp`;
  if (typeof g === 'string') { const m = g.match(/([\w-]+)\.(png|webp)$/); return m && GIFT_FILES.has(m[1]) ? `img/gifts/${m[1]}.webp` : giftPlaceholder(g); }
  return giftPlaceholder(g.id);
};
// Редкость по цене — цвет свечения карточки
function rarity(price = 0) {
  if (price >= 3000) return 'gold';
  if (price >= 1200) return 'violet';
  if (price >= 600) return 'pink';
  if (price >= 250) return 'blue';
  return 'gray';
}

// ======================= связь с API =======================
const tg = window.Telegram?.WebApp;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

class ApiError extends Error {
  constructor(code, status = 0) { super(code); this.code = code; this.status = status; }
  get isNetwork() { return this.code === 'network' || this.code === 'timeout' || this.status >= 500 || this.status === 0 && this.code.startsWith('http_'); }
}

const GIFTS = [
  ['pepe', 'Plush Pepe', 4999], ['gift-126', 'NFT #126', 3500], ['gift-128', 'NFT #128', 2400], ['gift-127', 'NFT #127', 1800],
  ['gift-129', 'NFT #129', 1500], ['gift-004', 'NFT #004', 1200], ['gift-074', 'NFT #074', 999], ['gift-090', 'NFT #090', 850],
  ['gift-020', 'NFT #020', 700], ['gift-065', 'NFT #065', 560], ['gift-023', 'NFT #023', 450], ['gift-047', 'NFT #047', 350],
  ['gift-132', 'NFT #132', 280], ['gift-103', 'NFT #103', 200], ['gift-120', 'NFT #120', 150],
];
const DEMO_CATALOG = GIFTS.map(([id, name, price]) => ({ id, name, price, img: `img/gifts/${id}.webp` }));

function letterAvatar(name = '?', id = 0) {
  const colors = [['#3d6bff', '#1b2fd6'], ['#ff3d7f', '#c3195a'], ['#a855f7', '#6d28d9'], ['#22c55e', '#15803d'], ['#ff9f1a', '#d9480f']];
  const [a, b] = colors[Math.abs(id) % colors.length];
  const ch = (String(name).trim()[0] || '?').toUpperCase().replace(/[<&"'\\]/g, '');
  const s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="64" height="64" fill="url(#a)"/><text x="32" y="42" font-family="Arial" font-size="28" font-weight="700" fill="#fff" text-anchor="middle">${ch}</text></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(s)}`;
}
window.__letterAvatar = letterAvatar;

const DEMO_PLAYERS = ['durov', 'pepe_hunter', 'void_king', 'starboy', 'nft_lady', 'lucky7', 'gift_master', 'moonwalker', 'tonfan', 'rich_kid']
  .map((u, i) => ({ id: 1000 + i, username: u, name: u.replace('_', ' ').replace(/\b\w/g, (c) => c.toUpperCase()) }));

const state = {
  user: { id: 0, name: 'Игрок', username: '', photo: '', avatar: '' },
  balance: { stars: 0 },
  rates: { tonToStars: 120, usdToStars: 50, tonOut: 150 },
  subscribed: false, wallet: null, daily: { ready: true, reward: 3 }, inventory: [], transactions: [],
  referrals: { count: 0, earned: 0, list: [], level: 1, perFriend: 10, percent: 5, refDeposits: 0 },
  tasks: [], packs: [{ stars: 100, bonus: 0 }, { stars: 500, bonus: 0 }, { stars: 1000, bonus: 0 }],
  levels: null, mines: null, config: {},
  games: { upgrade: true, mines: true, roulette: true, fireice: true },
};

function applyState(st) {
  Object.assign(state, {
    user: st.user, balance: st.balance, subscribed: st.subscribed, wallet: st.wallet, daily: st.daily || state.daily,
    inventory: st.inventory || [], transactions: st.transactions || [], referrals: st.referrals || state.referrals, tasks: st.tasks || [],
    packs: st.packs?.length ? st.packs : state.packs, levels: st.levels, rates: st.rates || state.rates, config: st.config || {},
    mines: st.mines || null, games: st.games || state.games,
  });
  if (st.catalog) api.catalog = st.catalog;   // настоящий склад бота (может быть пустым)
  state.shop = st.shop || [];
  if (st.config?.appName) CONFIG.APP_NAME = st.config.appName;
}

// Один запрос к API. idempotent=true — можно безопасно повторить при сбое сети
async function request(path, body, { method = body === undefined ? 'GET' : 'POST', timeout = 12000, retries = 0 } = {}) {
  let last;
  for (let attempt = 0; attempt <= retries; attempt++) {
    if (attempt) await wait(Math.min(4000, 600 * 2 ** (attempt - 1)));
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeout);
    try {
      const headers = { 'Content-Type': 'application/json' };
      if (tg?.initData) headers['X-Init-Data'] = tg.initData;
      else if (CONFIG.DEV_USER) headers['X-Dev-User'] = CONFIG.DEV_USER;
      const res = await fetch(CONFIG.API_BASE + path, {
        method, headers, body: method === 'POST' ? JSON.stringify(body || {}) : undefined, signal: ctrl.signal, cache: 'no-store',
      });
      let data = {};
      try { data = await res.json(); } catch (e) { /* не JSON */ }
      if (!res.ok || data.ok === false) {
        const err = new ApiError(data.error || `http_${res.status}`, res.status);
        if (res.status >= 500 || res.status === 404 && !data.error) { last = err; continue; }
        throw err;
      }
      conn.set('online');
      return data;
    } catch (e) {
      if (e instanceof ApiError) throw e;
      last = new ApiError(e.name === 'AbortError' ? 'timeout' : 'network');
    } finally { clearTimeout(timer); }
  }
  if (last?.isNetwork) conn.set('offline');
  throw last;
}

// Состояние соединения: online | offline | demo. Пока offline — пингуем /api/health
const conn = {
  status: 'online', listeners: [], timer: null,
  set(s) {
    if (this.status === s) return;
    const prev = this.status; this.status = s;
    this.listeners.forEach((fn) => fn(s, prev));
    if (s === 'offline') this.watch();
  },
  on(fn) { this.listeners.push(fn); },
  watch() {
    clearTimeout(this.timer);
    this.timer = setTimeout(async () => {
      if (this.status !== 'offline') return;
      try { await request('/api/health', undefined, { timeout: 6000 }); await api.refresh(); } catch (e) { this.watch(); }
    }, 4000);
  },
};

function demoTx(type, amount, extra = {}) {
  state.transactions.unshift({ type, amount, currency: 'STARS', date: Date.now(), ...extra });
}

const api = {
  state,
  live: false,
  catalog: DEMO_CATALOG,
  lastError: null,

  // В Telegram (или с ?dev=) — настоящий сервер; в обычном браузере — демо
  canGoLive: () => !!(tg?.initData || CONFIG.DEV_USER),

  async init() {
    if (this.canGoLive()) {
      applyState(await request('/api/auth', {}, { retries: 2 }));
      this.live = true;
      return true;
    }
    conn.status = 'demo';
    const u = tg?.initDataUnsafe?.user;
    state.user = u ? { id: u.id, name: [u.first_name, u.last_name].filter(Boolean).join(' '), username: u.username || '', photo: u.photo_url || '' }
      : { id: 7, name: 'Гость', username: 'guest', photo: '' };
    state.balance.stars = 250;
    try {
      state.subscribed = localStorage.getItem('vp_subscribed') === '1';
      state.daily = { ready: localStorage.getItem('vp_daily') !== new Date().toDateString(), reward: 5 };
    } catch (e) { /* ignore */ }
    state.config = { welcomeBonus: 5, dailyReward: 3, subscribeReward: 10, ton: { enabled: true, minStars: 50 } };
    state.inventory = [DEMO_CATALOG[9], DEMO_CATALOG[10], DEMO_CATALOG[7]].map((g, i) => ({ ...g, uid: 'd' + i }));
    state.transactions = [
      { type: 'fee', game: 'Апгрейдер', item: 'nft', amount: 390, nft: DEMO_CATALOG[10].img, date: Date.now() - 3600e3 },
      { type: 'win', game: 'Апгрейдер', item: 'nft', amount: 560, nft: DEMO_CATALOG[9].img, date: Date.now() - 7200e3 },
      { type: 'dep', currency: 'STARS', amount: 500, date: Date.now() - 86400e3 },
    ];
    state.referrals = { ...state.referrals, list: DEMO_PLAYERS.slice(0, 2).map((p, i) => ({ ...p, earned: [25, 10][i] })), count: 2, earned: 35 };
    state.tasks = [
      { id: 'bets5', title: 'Сделай 5 ставок', text: 'Сыграй 5 раз в любой игре', reward: 5, progress: 2, goal: 5, endsIn: 864e5 * 5 },
      { id: 'dep1', title: 'Пополни баланс', text: 'Пополни баланс на 50 ⭐ или больше', reward: 10, progress: 50, goal: 50, claimed: true, endsIn: 864e5 * 5 },
      { id: 'ref3', title: 'Пригласи друзей', text: 'Пригласи 3 друзей, которые пополнят баланс', reward: 30, progress: 2, goal: 3, endsIn: 864e5 * 5 },
    ];
    return false;
  },

  async refresh() {
    if (!this.live) return;
    applyState(await request('/api/auth', {}, { retries: 1 }));
    document.dispatchEvent(new Event('balance'));
    document.dispatchEvent(new Event('state'));
  },

  cfg(key, fallback) { return state.config?.[key] ?? fallback; },

  avatarUrl(u) {
    if (!u) return letterAvatar('?');
    if (u.photo) return u.photo;
    if (this.live && u.avatar) return CONFIG.API_BASE + u.avatar;
    return letterAvatar(u.name || u.username, u.id || 0);
  },
  refLink() {
    const bot = this.cfg('botUsername', '') || CONFIG.BOT_USERNAME;
    return `https://t.me/${bot}?start=ref_${state.user.id || 0}`;
  },

  // ---------- бонусы ----------
  async claimDaily() {
    if (this.live) {
      try { const r = await request('/api/daily', {}); state.balance.stars = r.balance; state.daily = { ...state.daily, ready: false }; return r.reward; }
      catch (e) { if (e.code === 'already') state.daily = { ...state.daily, ready: false }; throw e; }
    }
    const today = new Date().toDateString();
    let last = ''; try { last = localStorage.getItem('vp_daily'); } catch (e) { /* ignore */ }
    state.daily = { ...state.daily, ready: false };
    if (last === today) throw new ApiError('already');
    try { localStorage.setItem('vp_daily', today); } catch (e) { /* ignore */ }
    state.balance.stars += 5; demoTx('bonus', 5); return 5;
  },
  async checkSubscription() {
    if (this.live) {
      const r = await request('/api/subscribe/check', {});
      state.subscribed = true; state.balance.stars = r.balance;
      return { ok: true, reward: r.reward };
    }
    await wait(1000);
    state.subscribed = true;
    try { localStorage.setItem('vp_subscribed', '1'); } catch (e) { /* ignore */ }
    const n = CONFIG.SUBSCRIBE_REWARD; state.balance.stars += n; demoTx('bonus', n);
    return { ok: true, reward: n };
  },
  async activatePromo(code) {
    if (this.live) { const r = await request('/api/promo', { code }); state.balance.stars = r.balance; return r.reward; }
    await wait(400);
    if (code.trim().toUpperCase() !== 'VOID') throw new ApiError('not_found');
    state.balance.stars += 25; demoTx('bonus', 25); return 25;
  },
  async claimTask(id) {
    if (this.live) { const r = await request('/api/tasks/claim', { id }); state.balance.stars = r.balance; state.tasks = r.tasks; return r.reward; }
    const x = state.tasks.find((k) => k.id === id);
    if (!x || x.claimed || x.progress < x.goal) throw new ApiError('not_ready');
    x.claimed = true; state.balance.stars += x.reward; demoTx('bonus', x.reward); return x.reward;
  },

  gameOpen(id) { return state.games?.[id] !== false; },

  // ---------- апгрейдер ----------
  // максимальная ставка для цели: не больше 80% её цены — апгрейд всегда даёт больше, чем поставил
  maxStake(price) { return Math.floor((price || 0) * this.cfg('upgradeMaxRatio', 0.8)); },
  chance(stake, price) {
    if (!stake || !price) return 0;
    const edge = this.cfg('houseEdge', 0.1), max = this.cfg('maxChance', 0.75);
    return Math.max(0.0001, Math.min(max, (stake / price) * (1 - edge)));
  },
  async upgrade({ stakeStars = 0, stakeGift = null, target }) {
    if (this.live) {
      const r = await request('/api/upgrade', { target: target.id, stake: stakeStars, gift: stakeGift?.uid || null });
      state.balance.stars = r.balance; state.inventory = r.inventory;
      if (r.catalog) this.catalog = r.catalog;
      if (r.shop) state.shop = r.shop;
      return { ok: true, win: r.win, chance: r.chance, prize: r.prize };
    }
    const value = stakeGift ? stakeGift.price : stakeStars;
    if (!target.mult && value > this.maxStake(target.price)) throw new ApiError('stake_too_big');
    if (!stakeGift && value > state.balance.stars) throw new ApiError('no_stars');
    const chance = this.chance(value, target.price);
    const win = Math.random() < chance;
    if (stakeGift) state.inventory = state.inventory.filter((g) => g.uid !== stakeGift.uid);
    else state.balance.stars -= value;
    demoTx('fee', value, { game: 'Апгрейдер', item: stakeGift ? 'nft' : 'stars', nft: stakeGift?.img });
    if (win && target.mult) { state.balance.stars += target.price; demoTx('win', target.price, { game: 'Апгрейдер', item: 'stars' }); }
    else if (win) { state.inventory.unshift({ ...target, uid: 'd' + Date.now() }); demoTx('win', target.price, { game: 'Апгрейдер', item: 'nft', nft: target.img }); }
    return { ok: true, win, chance };
  },

  // ---------- мины ----------
  minesMult(mines, opened) {
    if (opened <= 0) return 1;
    let m = 1;
    for (let i = 0; i < opened; i++) m *= (25 - i) / (25 - mines - i);
    return Math.round(m * (1 - this.cfg('minesEdge', 0.03)) * 100) / 100;
  },
  _minesView(g) {
    const k = g.opened.length;
    return { stake: g.stake, mines: g.mines, opened: [...g.opened], mult: this.minesMult(g.mines, k), next: k < 25 - g.mines ? this.minesMult(g.mines, k + 1) : null };
  },
  async minesStart(stake, mines) {
    if (this.live) { const r = await request('/api/mines/start', { stake, mines }); state.balance.stars = r.balance; state.mines = r.game; return r.game; }
    if (stake < 1) throw new ApiError('bad_amount');
    if (stake > state.balance.stars) throw new ApiError('no_stars');
    const cells = [...Array(25).keys()];
    for (let i = cells.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [cells[i], cells[j]] = [cells[j], cells[i]]; }
    this._demoMines = { stake, mines, board: cells.slice(0, mines), opened: [] };
    state.balance.stars -= stake; demoTx('fee', stake, { game: 'Мины', item: 'stars' });
    state.mines = this._minesView(this._demoMines);
    return state.mines;
  },
  _demoFinish(g) {
    const mult = this.minesMult(g.mines, g.opened.length), win = Math.floor(g.stake * mult);
    state.balance.stars += win; demoTx('win', win, { game: 'Мины', item: 'stars' });
    this._demoMines = null; state.mines = null;
    return { win, mult, board: g.board, game: null };
  },
  async minesOpen(cell) {
    if (this.live) { const r = await request('/api/mines/open', { cell }); state.balance.stars = r.balance; state.mines = r.game; return r; }
    const g = this._demoMines; if (!g) throw new ApiError('not_found');
    await wait(90);
    if (g.board.includes(cell)) { this._demoMines = null; state.mines = null; return { boom: true, cell, board: g.board, game: null }; }
    if (!g.opened.includes(cell)) g.opened.push(cell);
    if (g.opened.length >= 25 - g.mines) return { boom: false, cell, ...this._demoFinish(g) };
    state.mines = this._minesView(g);
    return { boom: false, cell, game: state.mines };
  },
  async minesCashout() {
    if (this.live) { const r = await request('/api/mines/cashout', {}); state.balance.stars = r.balance; state.mines = null; return r; }
    const g = this._demoMines; if (!g) throw new ApiError('not_found');
    if (!g.opened.length) throw new ApiError('not_ready');
    return this._demoFinish(g);
  },

  // ---------- пополнение Stars (1 ⭐ = 1 Telegram Star) ----------
  async deposit(stars) {
    if (this.live) {
      const r = await request('/api/invoice', { stars });
      if (r.credited !== undefined) { state.balance.stars = r.balance; return { ok: true, status: 'paid', credited: r.credited }; }
      const status = await new Promise((resolve) => {
        if (tg?.openInvoice) tg.openInvoice(r.link, resolve); else { window.open(r.link, '_blank'); resolve('pending'); }
      });
      if (status !== 'paid') return { ok: false, status };
      // ждём, пока бот получит successful_payment и зачислит
      const before = state.balance.stars;
      for (let i = 0; i < 10 && state.balance.stars === before; i++) { await wait(1000); await this.refresh().catch(() => {}); }
      return { ok: true, status, credited: state.balance.stars - before };
    }
    await wait(500);
    const pack = state.packs.find((p) => p.stars === stars);
    const total = stars + (pack?.bonus || 0);
    state.balance.stars += total; demoTx('dep', total);
    return { ok: true, status: 'paid', credited: total };
  },
  async withdraw(stars, wallet) {
    const method = 'ton';
    if (this.live) { const r = await request('/api/withdraw', { stars, wallet }); state.balance.stars = r.balance; this.refresh().catch(() => {}); return r; }
    if (stars < this.cfg('minWithdraw', 100)) throw new ApiError('bad_amount');
    if (stars > state.balance.stars) throw new ApiError('no_stars');
    state.balance.stars -= stars; demoTx('wd', stars, { status: 'pending', currency: method.toUpperCase() });
    return { ok: true };
  },

  // ---------- Шарик и Шарик с водой ----------
  async ballInfo() { return this.live ? request('/api/ball') : demoGames2.ballInfo(); },
  async ballDrop(stake, risk) { return this.live ? request('/api/ball/drop', { stake, risk }) : demoGames2.ballDrop(stake, risk); },
  async waterInfo() { return this.live ? request('/api/water') : demoGames2.waterInfo(); },
  async waterStart(stake, mode) { const r = this.live ? await request('/api/water/start', { stake, mode }) : demoGames2.waterStart(stake, mode); state.balance.stars = r.balance; return r; },
  async waterPump() { const r = this.live ? await request('/api/water/pump', {}) : demoGames2.waterPump(); state.balance.stars = r.balance; return r; },
  async waterCash() { const r = this.live ? await request('/api/water/cashout', {}) : demoGames2.waterCash(); state.balance.stars = r.balance; return r; },

  // ---------- Кейсы ----------
  async cases() { return this.live ? (await request('/api/cases')).cases : demoCases.list(); },
  async caseOpen(id) {
    if (this.live) { const r = await request('/api/cases/open', { id }); state.balance.stars = r.balance; state.inventory = r.inventory; return r; }
    return demoCases.open(id);
  },

  // ---------- Самолётик ----------
  async crashState() { return this.live ? request('/api/crash', undefined, { timeout: 6000 }) : demoCrash.state(); },
  async crashBet(amount, auto) {
    if (this.live) { const r = await request('/api/crash/bet', { amount, auto }); state.balance.stars = r.balance; return r; }
    return demoCrash.bet(amount, auto);
  },
  async crashCashout() {
    if (this.live) { const r = await request('/api/crash/cashout', {}); state.balance.stars = r.balance; return r; }
    return demoCrash.cashout();
  },
  async crashCancel() {
    if (this.live) { const r = await request('/api/crash/cancel', {}); state.balance.stars = r.balance; return r; }
    return demoCrash.cancel();
  },

  // ---------- PvP ----------
  async pvpState(game) {
    if (this.live) return request(`/api/pvp?game=${game}`, undefined, { timeout: 8000 });
    return demoPvp.state(game);
  },
  async pvpHistory(game) {
    if (this.live) return (await request(`/api/pvp/history?game=${game}&limit=30`)).rounds;
    return demoPvp.fullHistory(game);
  },
  async pvpBet(game, amount, side, gift) {
    if (this.live) { const r = await request('/api/pvp/bet', { game, amount, side, gift }); state.balance.stars = r.balance; if (gift) await this.refresh().catch(() => {}); return r; }
    if (gift) throw new ApiError('not_found');
    return demoPvp.bet(game, amount, side);
  },
  async shopBuy(id) {
    if (!this.live) throw new ApiError('not_found');
    const r = await request('/api/shop/buy', { id }); state.balance.stars = r.balance; state.inventory = r.inventory; state.shop = r.shop; return r;
  },
  admin(action, data) { return action ? request('/api/admin/act', { action, ...data }, { timeout: 30000 }) : request('/api/admin'); },
  async nftSell(uid) {
    if (!this.live) {
      const g = state.inventory.find((x) => x.uid === uid); if (!g) throw new ApiError('not_found');
      const pay = g.sell || Math.floor((g.price || 0) * 0.85); state.inventory = state.inventory.filter((x) => x.uid !== uid);
      state.balance.stars += pay; demoTx('sell', pay); return { paid: pay, balance: state.balance.stars, inventory: state.inventory };
    }
    const r = await request('/api/nft/sell', { uid }); state.balance.stars = r.balance; state.inventory = r.inventory; return r;
  },
  async nftWithdraw(uid) {
    if (!this.live) throw new ApiError('not_found');
    const r = await request('/api/nft/withdraw', { uid }, { timeout: 20000 }); state.balance.stars = r.balance; state.inventory = r.inventory; return r;
  },
  async pvpCancel(game) {
    if (this.live) { const r = await request('/api/pvp/cancel', { game }); state.balance.stars = r.balance; this.refresh().catch(() => {}); return r; }
    return demoPvp.cancel(game);
  },

  // ---------- пополнение в TON ----------
  async profile(uid) {
    if (this.live) return request(`/api/user/${encodeURIComponent(uid)}`);
    const me = String(uid) === String(state.user.id), dp = DEMO_PLAYERS.find((x) => String(x.id) === String(uid)) || DEMO_PLAYERS[0], name = me ? state.user.username || 'guest' : dp.username || dp.name;
    const gifts = (me ? state.inventory : DEMO_CATALOG.slice(0, 4)).slice(0, 6);
    return { id: uid, name: me ? state.user.name : dp.name || name, username: me && state.user.hideUser ? '' : name, joined: Date.now() - 864e5 * 23, games: 148, turnover: 12840, wins: 61, won: 15320,
      rank: 7, best: { amount: 2400, game: 'Самолётик', gift: null }, favorite: 'Самолётик', gifts, giftCount: gifts.length, giftValue: gifts.reduce((a, g) => a + (g.price || 0), 0), hidden: me && !!state.user.hideUser };
  },
  async setPrivacy(hide) { if (this.live) await request('/api/privacy', { hideUser: hide }); state.user.hideUser = hide; },
  async saveWallet(address) { if (this.live) { await request('/api/wallet', { address }); state.wallet = address; } },
  async tonInvoice(stars) {
    if (this.live) return request('/api/ton/invoice', { stars });
    await wait(400);
    const per = state.rates.tonToStars || 120;
    this._demoTon = { stars, at: Date.now() };
    return { id: 1, stars, ton: (stars / per).toFixed(3), nano: Math.ceil((stars / per) * 1e9), comment: 'VP1', address: 'UQDSyfkCHWx7UZ40fJ9L2ZCL1tWFH0Kjf0wCau-ZdTTSC8Cy', link: 'https://ton.org', rate: per };
  },
  async tonCheck(id) {
    if (this.live) { const r = await request('/api/ton/check', { id }); if (r.status === 'paid') state.balance.stars = r.balance; return r; }
    const d = this._demoTon;
    if (d && Date.now() - d.at > 6000) { this._demoTon = null; state.balance.stars += d.stars; demoTx('dep', d.stars, { currency: 'TON' }); return { status: 'paid', credited: d.stars }; }
    return { status: 'pending', credited: 0 };
  },

  // ---------- лента и лидеры ----------
  async feed() {
    if (this.live) return (await request('/api/feed', undefined, { retries: 1 })).items;
    return Array.from({ length: 12 }, () => this.demoWin());
  },
  demoWin() {
    const g = this.catalog[Math.floor(Math.random() * this.catalog.length)];
    const p = DEMO_PLAYERS[Math.floor(Math.random() * DEMO_PLAYERS.length)];
    if (Math.random() < 0.25) return { id: Math.random().toString(36).slice(2), price: 50 + Math.floor(Math.random() * 400), game: 'Мины', gift: null, user: p, date: Date.now() };
    return { id: Math.random().toString(36).slice(2), price: g.price, gift: g, game: 'Апгрейдер', user: p, date: Date.now() };
  },
  async leaders() {
    if (this.live) return request('/api/leaders', undefined, { retries: 1 });
    const now = new Date();
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 1).getTime();
    return {
      season: 1, end, players: 248,
      top: DEMO_PLAYERS.map((p, i) => ({ ...p, value: 12000 - i * 1150, nft: this.catalog[i % this.catalog.length] })),
    };
  },
};

// ---------- Демо-PvP (только без сервера): раунды с ботами, логика как на сервере ----------
// демо-режим Шарика и Шарика с водой (та же математика, что на сервере)
const demoGames2 = {
  B: { rows: 10, risk: { low: [7.83, 2.94, 1.54, 1.4, 0.7, 0.55, 0.7, 1.4, 1.54, 2.94, 7.83], mid: [21.35, 4.85, 1.94, 1.36, 0.58, 0.39, 0.58, 1.36, 1.94, 4.85, 21.35], high: [73.65, 9.69, 2.91, 0.87, 0.29, 0.19, 0.29, 0.87, 2.91, 9.69, 73.65] }, minBet: 1, maxBet: 500, maxWin: 5000, edge: 0.04 },
  Q: { easy: 0.05, mid: 0.12, hard: 0.25 }, g: null,
  ballInfo() { return this.B; },
  ballDrop(stake, risk) {
    if (stake > state.balance.stars) throw new ApiError('no_stars');
    const path = Array.from({ length: 10 }, () => (Math.random() < 0.5 ? 0 : 1)), slot = path.reduce((x, y) => x + y, 0), mult = this.B.risk[risk][slot];
    const win = Math.floor(stake * mult); state.balance.stars += win - stake; demoTx('fee', stake, { game: 'Шарик', item: 'stars' }); if (win) demoTx('win', win, { game: 'Шарик', item: 'stars' });
    return { path, slot, mult, win, balance: state.balance.stars };
  },
  m(mode, k) { return k <= 0 ? 1 : Math.floor((0.96 / Math.pow(1 - this.Q[mode], k)) * 100) / 100; },
  view() { const g = this.g; return g && { stake: g.stake, mode: g.mode, pumps: g.pumps, mult: this.m(g.mode, g.pumps), next: this.m(g.mode, g.pumps + 1), win: g.pumps ? Math.floor(g.stake * this.m(g.mode, g.pumps)) : 0 }; },
  waterInfo() { return { game: this.view(), modes: Object.fromEntries(Object.entries(this.Q).map(([k, q]) => [k, { burst: q, steps: Array.from({ length: 15 }, (_, i) => this.m(k, i + 1)) }])), minBet: 1, maxBet: 500, maxWin: 5000, edge: 0.04 }; },
  waterStart(stake, mode) { if (stake > state.balance.stars) throw new ApiError('no_stars'); state.balance.stars -= stake; this.g = { stake, mode, pumps: 0 }; return { game: this.view(), balance: state.balance.stars }; },
  waterPump() { if (Math.random() < this.Q[this.g.mode]) { this.g = null; return { burst: true, game: null, balance: state.balance.stars }; } this.g.pumps++; return { burst: false, game: this.view(), balance: state.balance.stars }; },
  waterCash() { const v = this.view(); this.g = null; state.balance.stars += v.win; demoTx('win', v.win, { game: 'Шарик с водой', item: 'stars' }); return { cashed: true, win: v.win, mult: v.mult, game: null, balance: state.balance.stars }; },
};

// демо-режим кейсов (шансы — как на сервере при возврате 88%)
const demoCases = {
  C: [
    { id: 'start', name: 'Стартовый', price: 25, color: 'blue', v: [5, 15, 25, 50, 100, 250], p: [0.3166, 0.3224, 0.2149, 0.1075, 0.0322, 0.0064] },
    { id: 'star', name: 'Звёздный', price: 100, color: 'violet', v: [30, 60, 100, 200, 500, 1000], p: [0.2977, 0.3488, 0.2326, 0.093, 0.0233, 0.0047] },
    { id: 'gift', name: 'Подарочный', price: 500, color: 'pink', v: [150, 300, 500, 1000, 2500, 5000], p: [0.3217, 0.3358, 0.2239, 0.0895, 0.0224, 0.0067], nft: 4 },
    { id: 'legend', name: 'Легенда', price: 2500, color: 'gold', v: [800, 1500, 2500, 5000, 12000, 25000], p: [0.2739, 0.3822, 0.2293, 0.0892, 0.0191, 0.0064], nft: 4 },
  ],
  list() {
    return this.C.map((c) => ({ id: c.id, name: c.name, price: c.price, color: c.color, top: c.v[c.v.length - 1],
      items: c.v.map((v, i) => ({ i, kind: c.nft && i >= c.nft ? 'nft' : 'stars', value: v, chance: c.p[i], gift: null })) }));
  },
  open(id) {
    const c = this.list().find((x) => x.id === id);
    if (c.price > state.balance.stars) throw new ApiError('no_stars');
    state.balance.stars -= c.price; demoTx('fee', c.price, { game: 'Кейсы', item: 'stars' });
    let r = Math.random(), a = 0, it = c.items[0];
    for (const x of c.items) { a += x.chance; if (r < a) { it = x; break; } }
    state.balance.stars += it.value; demoTx('win', it.value, { game: 'Кейсы', item: 'stars' });
    return { prize: { i: it.i, kind: 'stars', value: it.value, gift: null }, balance: state.balance.stars };
  },
};

// демо-режим самолётика (без сервера): та же математика, что на сервере
const demoCrash = {
  r: null, hist: [], RATE: 0.0001, EDGE: 0.04,
  m(ms) { return Math.floor(Math.exp(this.RATE * Math.max(0, ms)) * 100) / 100; },
  round() {
    const n = Date.now();
    if (this.r && n < this.r.crashAt + 4000) return this.r;
    if (this.r) this.hist.unshift({ id: this.r.id, x: this.r.crash });
    this.hist = this.hist.slice(0, 24);
    const x = Math.max(1, Math.min(100, Math.floor(((1 - this.EDGE) / (1 - Math.random())) * 100) / 100));
    const start = n + 8000;
    const bots = DEMO_PLAYERS.slice().sort(() => Math.random() - 0.5).slice(0, 3 + Math.floor(Math.random() * 5))
      .map((p) => ({ ...p, amount: [10, 25, 50, 100, 250][Math.floor(Math.random() * 5)], target: 1.1 + Math.random() * Math.random() * 6 }));
    this.r = { id: (this.r?.id || 0) + 1, startAt: start, crash: x, crashAt: start + Math.ceil(Math.log(x) / this.RATE), bots, my: null };
    return this.r;
  },
  view() {
    const r = this.round(), n = Date.now();
    const phase = n < r.startAt ? 'bet' : n < r.crashAt ? 'fly' : 'crashed';
    const cur = phase === 'fly' ? this.m(n - r.startAt) : phase === 'crashed' ? r.crash : 1;
    if (r.my && !r.my.cashout && r.my.auto && cur >= r.my.auto && r.my.auto <= r.crash) this.pay(r.my.auto);
    const players = r.bots.map((b) => {
      const ok = phase !== 'bet' && b.target <= cur && b.target <= r.crash;
      return { ...b, cashout: ok ? Math.floor(b.target * 100) / 100 : null, payout: ok ? Math.floor(b.amount * b.target) : 0 };
    });
    if (r.my) players.unshift({ ...state.user, amount: r.my.amount, cashout: r.my.cashout, payout: r.my.payout });
    const out = { id: r.id, phase, now: n, startAt: r.startAt, rate: this.RATE, betSeconds: 8, hash: 'demo', open: true, players, count: players.length,
      total: players.reduce((a, p) => a + p.amount, 0), my: r.my ? { ...r.my } : null, history: this.hist, minBet: 1, maxBet: 500, maxWin: 5000, maxMult: 100, edge: this.EDGE };
    if (phase === 'fly') out.mult = cur;
    if (phase === 'crashed') Object.assign(out, { crash: r.crash, crashAt: r.crashAt, seed: 'demo', nextAt: r.crashAt + 4000 });
    return out;
  },
  pay(x) { const my = this.r.my; my.cashout = x; my.payout = Math.floor(my.amount * x); state.balance.stars += my.payout; demoTx('win', my.payout, { game: 'Самолётик', item: 'stars' }); },
  state() { return this.view(); },
  bet(amount, auto) {
    const r = this.round();
    if (Date.now() >= r.startAt) throw new ApiError('wait');
    if (r.my) throw new ApiError('already');
    if (amount > state.balance.stars) throw new ApiError('no_stars');
    state.balance.stars -= amount; demoTx('fee', amount, { game: 'Самолётик', item: 'stars' });
    r.my = { amount, auto, cashout: null, payout: 0 };
    return this.view();
  },
  cashout() {
    const r = this.round(), n = Date.now();
    if (!r.my || r.my.cashout || n < r.startAt) throw new ApiError('not_ready');
    if (n >= r.crashAt) throw new ApiError('crashed');
    this.pay(Math.min(this.m(n - r.startAt), r.crash));
    return this.view();
  },
  cancel() {
    const r = this.round();
    if (!r.my || Date.now() >= r.startAt) throw new ApiError('not_ready');
    state.balance.stars += r.my.amount; r.my = null; return this.view();
  },
};

const demoPvp = {
  fullHistory(game) {   // демо: правдоподобная история из прошедших раундов
    return Array.from({ length: 12 }, (_, k) => {
      const ps = DEMO_PLAYERS.slice(k % 4, (k % 4) + 2 + (k % 4)).map((p, i) => ({ ...p, amount: [25, 80, 150, 40, 300][(i + k) % 5], gifts: [] }));
      const pot = ps.reduce((a, p) => a + p.amount, 0); ps.forEach((p) => { p.chance = p.amount / pot; p.payout = 0; });
      const roll = ((k * 0.37) % 1) || 0.42; let acc = 0, w = ps[ps.length - 1];
      for (const p of ps) { acc += p.amount; if (roll * pot < acc) { w = p; break; } }
      w.payout = pot;
      if (game === 'fireice') ps.forEach((p, i) => { p.side = i % 2 ? 'ice' : 'fire'; });
      return { id: 900 - k, at: Date.now() - k * 95000, pot, roll, seed: 'demo', hash: 'demo', chance: w.chance, players: ps, my: null, prize: 0,
        winner: game === 'roulette' ? w : (roll < 0.5 ? 'fire' : 'ice') };
    });
  },
  R: {}, n: 1, ROUND: 12000, SHOW: 13000, FEE: 0,
  round(game) {
    let r = this.R[game];
    if (!r || (r.done && Date.now() > r.at + this.SHOW)) r = this.R[game] = { id: this.n++, game, bets: [], endsAt: null, done: false, hist: r?.hist || [] };
    return r;
  },
  add(r, u, amount, side) {
    const b = r.bets.find((x) => x.id === u.id);
    if (b) b.amount += amount; else r.bets.push({ ...u, amount, side: r.game === 'fireice' ? side : null, payout: 0 });
    const ready = r.game === 'roulette' ? r.bets.length >= 2 : new Set(r.bets.map((x) => x.side)).size === 2;
    if (!r.endsAt && ready) r.endsAt = Date.now() + this.ROUND;
  },
  tick(game) {
    const r = this.round(game);
    if (r.done) return r;
    // боты подтягиваются в раунд
    const bots = DEMO_PLAYERS.filter((p) => !r.bets.some((b) => b.id === p.id));
    if (r.bets.length < 6 && bots.length && Math.random() < (r.bets.length ? 0.3 : 0.5) && (!r.endsAt || r.endsAt - Date.now() > 1500)) {
      this.add(r, bots[Math.floor(Math.random() * bots.length)], [10, 25, 50, 80, 150][Math.floor(Math.random() * 5)], Math.random() < 0.5 ? 'fire' : 'ice');
    }
    if (r.endsAt && Date.now() >= r.endsAt) this.resolve(r);
    return r;
  },
  resolve(r) {
    const pot = r.bets.reduce((a, b) => a + b.amount, 0), roll = Math.random();
    let winner;
    if (r.game === 'roulette') {
      let acc = 0; const w = r.bets.find((b) => (acc += b.amount) > roll * pot) || r.bets[r.bets.length - 1];
      w.payout = pot - Math.floor((pot - w.amount) * this.FEE); winner = w;
      r.hist.unshift({ id: r.id, pot, winner: w, chance: w.amount / pot });
    } else {
      const fire = r.bets.filter((b) => b.side === 'fire').reduce((a, b) => a + b.amount, 0);
      winner = roll < fire / pot ? 'fire' : 'ice';
      const wp = winner === 'fire' ? fire : pot - fire, lp = pot - wp, share = lp - Math.floor(lp * this.FEE);
      r.bets.forEach((b) => { if (b.side === winner) b.payout = b.amount + Math.floor(share * b.amount / wp); });
      r.hist.unshift({ id: r.id, pot, winner, chance: wp / pot });
    }
    r.hist = r.hist.slice(0, 8);
    Object.assign(r, { done: true, at: Date.now(), roll, winner, pot });
    const me = r.bets.find((b) => b.id === state.user.id);
    if (me?.payout) { state.balance.stars += me.payout; demoTx('win', me.payout, { game: r.game === 'roulette' ? 'Рулетка' : 'Огонь и лёд', item: 'stars' }); }
  },
  view(r) {
    const pot = r.bets.reduce((a, b) => a + b.amount, 0);
    const players = r.bets.map((b) => ({ ...b, chance: pot ? b.amount / pot : 0, payout: r.done ? b.payout : 0 }));
    const mine = players.find((p) => p.id === state.user.id);
    const out = {
      game: r.game, id: r.id, open: true, phase: r.done ? 'result' : r.endsAt ? 'countdown' : 'waiting', now: Date.now(), endsAt: r.endsAt,
      roundSeconds: this.ROUND / 1000, pot, hash: 'demo', fee: this.FEE, minBet: 5, maxBet: 50000, players,
      my: mine ? { amount: mine.amount, side: mine.side, chance: mine.chance } : null, canCancel: !!mine && !r.done && !r.endsAt, history: r.hist,
    };
    if (r.game === 'fireice') {
      out.sides = {};
      for (const s of ['fire', 'ice']) { const pool = r.bets.filter((b) => b.side === s).reduce((a, b) => a + b.amount, 0); out.sides[s] = { pool, count: r.bets.filter((b) => b.side === s).length, chance: pot ? pool / pot : 0.5 }; }
    }
    if (r.done) out.result = { winner: r.winner, roll: r.roll, seed: 'demo', pot: r.pot, fee: 0, at: r.at, nextAt: r.at + this.SHOW, myPayout: mine?.payout || 0 };
    return out;
  },
  state(game) { return this.view(this.tick(game)); },
  bet(game, amount, side) {
    const r = this.round(game);
    if (r.done || (r.endsAt && Date.now() >= r.endsAt)) throw new ApiError('wait');
    if (amount < 1) throw new ApiError('bad_amount');
    if (game === 'fireice' && !['fire', 'ice'].includes(side)) throw new ApiError('bad_side');
    const mine = r.bets.find((b) => b.id === state.user.id);
    if (mine && game === 'fireice' && mine.side !== side) throw new ApiError('side_locked');
    if (amount > state.balance.stars) throw new ApiError('no_stars');
    state.balance.stars -= amount; demoTx('fee', amount, { game: game === 'roulette' ? 'Рулетка' : 'Огонь и лёд', item: 'stars' });
    this.add(r, state.user, amount, side);
    return this.view(r);
  },
  cancel(game) {
    const r = this.round(game); const i = r.bets.findIndex((b) => b.id === state.user.id);
    if (r.done || r.endsAt || i < 0) throw new ApiError('not_ready');
    state.balance.stars += r.bets[i].amount; r.bets.splice(i, 1);
    return this.view(r);
  },
};

// ======================= UI-хелперы =======================
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = (n) => Math.round(n).toLocaleString('ru-RU').replace(/\s/g, ' ');

// Картинка подарка с запасным вариантом
// big — крупный показ NFT: сначала картинка в полном качестве, если её нет — обычная, потом заглушка
const giftImg = (g, cls = '', big = false) => {
  const ph = giftPlaceholder(g?.id || g), src = giftSrc(g);
  const hi = big && g?.nft && /\.medium\.jpg$/.test(src);
  const chain = hi ? [src.replace(/\.medium\.jpg$/, '.large.jpg'), src] : [];
  return `<img class="${cls}" src="${esc(hi ? src.replace(/\.medium\.jpg$/, '.webp') : src)}" data-fb="${esc(chain.join('|'))}" alt="" loading="lazy" decoding="async" onerror="var f=(this.dataset.fb||'').split('|').filter(Boolean),n=f.shift();this.dataset.fb=f.join('|');if(n){this.src=n}else{this.onerror=null;this.src='${ph}'}" />`;
};
const deco = (name, cls = '', style = '') => `<img class="${cls}" src="img/deco/${name}.webp" alt="" loading="lazy" decoding="async" style="${style}" onerror="this.remove()" />`;

const prefs = (() => {
  let p = { sound: true, volume: 70, lang: '' };
  try { p = { ...p, ...JSON.parse(localStorage.getItem('vp_prefs') || '{}') }; } catch (e) { /* ignore */ }
  return {
    get: (k) => p[k],
    set: (k, v) => { p[k] = v; try { localStorage.setItem('vp_prefs', JSON.stringify(p)); } catch (e) { /* ignore */ } },
  };
})();

// ---------- звук (синтез, без файлов) ----------
let actx;
function sound(type = 'tap') {
  if (!prefs.get('sound')) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const vol = (prefs.get('volume') / 100) * 0.14;
    const o = actx.createOscillator(); const g = actx.createGain();
    const now = actx.currentTime;
    const map = { tap: [560, 0.05], win: [660, 0.35], lose: [200, 0.3], tick: [1300, 0.018], open: [900, 0.08], beat: [330, 0.11] };
    const [f, d] = map[type] || map.tap;
    o.type = type === 'lose' ? 'triangle' : 'sine';
    o.frequency.setValueAtTime(f, now);
    if (type === 'win') o.frequency.exponentialRampToValueAtTime(f * 2, now + d);
    if (type === 'open') o.frequency.exponentialRampToValueAtTime(f * 1.4, now + d);
    if (type === 'lose') o.frequency.exponentialRampToValueAtTime(f * 0.45, now + d);
    g.gain.setValueAtTime(vol, now); g.gain.exponentialRampToValueAtTime(0.0001, now + d);
    o.connect(g).connect(actx.destination); o.start(now); o.stop(now + d);
  } catch (e) { /* ignore */ }
}
function haptic(kind = 'light') {
  const h = tg?.HapticFeedback; if (!h) return;
  try {
    if (kind === 'success' || kind === 'error' || kind === 'warning') h.notificationOccurred(kind);
    else if (kind === 'select') h.selectionChanged();
    else h.impactOccurred(kind);
  } catch (e) { /* ignore */ }
}
function openLink(url) {
  if (!url) return;
  if (/^https:\/\/t\.me\//.test(url) && tg?.openTelegramLink) tg.openTelegramLink(url);
  else if (tg?.openLink) tg.openLink(url);
  else window.open(url, '_blank');
}

// ---------- тосты ----------
function toast(text, kind = 'info') {
  const wrap = $('#toasts');
  const el = document.createElement('div');
  el.className = `toast toast--${kind}`;
  const ic = { success: icon.check, win: icon.star, error: icon.close, lose: icon.close, info: icon.bolt }[kind] || icon.bolt;
  el.innerHTML = `<span class="toast__ico">${ic}</span><span class="toast__text">${esc(text)}</span>`;
  wrap.prepend(el);
  while (wrap.children.length > 3) wrap.lastElementChild.remove();
  requestAnimationFrame(() => el.classList.add('is-in'));
  if (kind === 'win' || kind === 'success') haptic('success');
  if (kind === 'lose' || kind === 'error') haptic('error');
  setTimeout(() => { el.classList.remove('is-in'); el.classList.add('is-out'); setTimeout(() => el.remove(), 400); }, CONFIG.TOAST_MS);
}
function errToast(e) {
  const map = {
    no_stars: 'toast.noStars', already: 'err.already', not_found: 'err.notFound', not_ready: 'err.notReady',
    bad_amount: 'err.badAmount', not_subscribed: 'sub.notYet', check_failed: 'err.checkFailed', auth: 'err.auth', banned: 'err.banned',
    network: 'err.network', timeout: 'err.timeout',
    closed: 'game.closedToast', wait: 'pvp.wait', full: 'pvp.full', side_locked: 'pvp.sideLocked', bad_side: 'pvp.pickSide',
    stake_too_big: 'up.tooBig', ton_off: 'ton.off', no_price: 'nft.noPrice', need_deposit: 'err.needDeposit', wd_pending: 'err.wdPending', crashed: 'crash.late', slow: 'err.slow', bad_wallet: 'pay.badWallet', cash: 'pay.cash', transfer_failed: 'nft.failed',
  };
  toast(t(map[e?.code] || 'common.error'), 'error');
  if (e?.code === 'closed') api.refresh().catch(() => {});   // игру закрыли — подтянем свежие статусы
}
const soonToast = () => toast(t('common.soonToast'));

// ---------- шторки и модалки ----------
const stack = [];
function syncOverlay() {
  const ov = $('#overlay');
  ov.classList.toggle('is-on', stack.length > 0);
  document.body.classList.toggle('is-locked', stack.length > 0);
  // кнопка «Назад» Telegram: открыта шторка или вложенный экран (апгрейдер, мины, друзья)
  const sub = typeof current === 'function' && ['upgrader', 'mines', 'crash', 'cases', 'ball', 'waterball', 'referrals'].includes(current());
  if (tg?.BackButton) { try { stack.length || sub ? tg.BackButton.show() : tg.BackButton.hide(); } catch (e) { /* ignore */ } }
}
function closeTop() { const top = stack[stack.length - 1]; if (top && top.closable()) { top.close(); return true; } return false; }

function sheet(html, { onClose, cls = '', title = '' } = {}) {
  const el = document.createElement('div');
  el.className = `sheet ${cls}`;
  el.innerHTML = `<div class="sheet__grab"></div>${title ? `<div class="sheet__head"><h3>${title}</h3><button class="icon-btn sheet__x" aria-label="close">${icon.close}</button></div>` : ''}<div class="sheet__body">${html}</div>`;
  document.body.appendChild(el);
  const entry = {
    el, closable: () => true,
    close() {
      const i = stack.indexOf(entry); if (i < 0) return; stack.splice(i, 1);
      el.classList.remove('is-open'); setTimeout(() => el.remove(), 320);
      syncOverlay(); onClose && onClose();
    },
    set(htmlNew) { el.querySelector('.sheet__body').innerHTML = htmlNew; },
  };
  stack.push(entry); syncOverlay();
  requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('is-open')));
  el.querySelector('.sheet__x')?.addEventListener('click', () => { sound(); entry.close(); });
  // свайп вниз
  let y0 = null, dy = 0;
  el.addEventListener('touchstart', (e) => { if (el.scrollTop <= 0 && !e.target.closest('input,.hscroll')) { y0 = e.touches[0].clientY; dy = 0; } }, { passive: true });
  el.addEventListener('touchmove', (e) => { if (y0 === null) return; dy = Math.max(0, e.touches[0].clientY - y0); if (dy > 4) el.style.transform = `translateY(${dy}px)`; }, { passive: true });
  el.addEventListener('touchend', () => { if (y0 === null) return; el.style.transform = ''; if (dy > 100) entry.close(); y0 = null; });
  return entry;
}

function modal(html, { closeDelay = 0, onClose, cls = '' } = {}) {
  const el = document.createElement('div');
  el.className = `modal ${cls}`;
  const R = 15, C = 2 * Math.PI * R;
  el.innerHTML = `<div class="modal__card">
      <button class="modal__close ${closeDelay ? 'is-locked' : ''}" aria-label="close">
        <svg class="modal__ring" viewBox="0 0 36 36"><circle cx="18" cy="18" r="${R}" style="stroke-dasharray:${C};stroke-dashoffset:${closeDelay ? C : 0};transition-duration:${closeDelay}ms"/></svg>${icon.close}
      </button>${html}</div>`;
  document.body.appendChild(el);
  let unlocked = !closeDelay;
  const entry = {
    el, closable: () => unlocked,
    close() {
      const i = stack.indexOf(entry); if (i < 0) return; stack.splice(i, 1);
      el.classList.remove('is-open'); setTimeout(() => el.remove(), 320);
      syncOverlay(); onClose && onClose();
    },
  };
  stack.push(entry); syncOverlay();
  requestAnimationFrame(() => requestAnimationFrame(() => {
    el.classList.add('is-open');
    if (closeDelay) {
      el.querySelector('.modal__ring circle').style.strokeDashoffset = 0;
      setTimeout(() => { unlocked = true; el.querySelector('.modal__close').classList.remove('is-locked'); }, closeDelay);
    }
  }));
  el.querySelector('.modal__close').addEventListener('click', () => { if (unlocked) { sound(); entry.close(); } });
  el.addEventListener('click', (e) => { if (e.target === el && unlocked) entry.close(); });
  return entry;
}
function closeAll() { while (stack.length) stack[stack.length - 1].close(); }

// ---------- игроки ----------
const tgAttr = (u) => (u?.id ? `data-uid="${esc(u.id)}"` : '');
function avatarHtml(u, cls = '') {
  const fb = letterAvatar(u?.name || u?.username || '?', Number(u?.id) || 0);
  return `<img class="ava ${cls}" src="${esc(api.avatarUrl(u))}" alt="" loading="lazy" ${tgAttr(u)} onerror="this.onerror=null;this.src='${fb}'" />`;
}
function openUser(username) {
  if (!username) return;
  sound(); haptic();
  openLink(`https://t.me/${String(username).replace(/^@/, '')}`);
}
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-uid]');
  if (el && typeof openProfile === 'function') { e.stopPropagation(); e.preventDefault(); openProfile(el.dataset.uid); }
}, true);

// Поле суммы растёт вместе с числом (звезда стоит рядом с цифрами)
const _fitCtx = document.createElement('canvas').getContext('2d');
function fitAmount(inp) {
  if (!inp) return;
  const cs = getComputedStyle(inp);
  if (!inp.dataset.fs) inp.dataset.fs = parseFloat(cs.fontSize) || 34;
  const base = +inp.dataset.fs, txt = inp.value || inp.placeholder || '0';
  _fitCtx.font = `${cs.fontWeight} ${base}px ${cs.fontFamily}`;
  let w = _fitCtx.measureText(txt).width, size = base;
  const box = inp.closest('.amount__in'), max = box && box.clientWidth ? box.clientWidth - 48 : 0;   // место под звезду и отступ
  if (max > 60 && w > max) { size = Math.max(16, Math.floor(base * max / w)); w = w * size / base; }
  inp.style.fontSize = `${size}px`;
  inp.style.width = `${Math.ceil(w + size * 0.4)}px`;
}
document.addEventListener('input', (e) => { if (e.target.matches?.('.amount__in input')) fitAmount(e.target); }, true);
const fitAmounts = (root = document) => root.querySelectorAll('.amount__in input').forEach(fitAmount);
document.fonts?.ready?.then(() => fitAmounts());
window.addEventListener('resize', () => fitAmounts());

// ======================= эффекты =======================
const reduce = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

function confetti({ x = 0.5, y = 0.45, count = LITE ? 60 : 120, colors = ['#3d6bff', '#7aa2ff', '#ffc94a', '#ff3d7f', '#ffffff', '#a855f7'] } = {}) {
  if (reduce()) return;
  const c = document.createElement('canvas');
  c.className = 'fx-confetti';
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  c.width = innerWidth * dpr; c.height = innerHeight * dpr;
  document.body.appendChild(c);
  const ctx = c.getContext('2d'); ctx.scale(dpr, dpr);
  const ox = innerWidth * x, oy = innerHeight * y;
  const parts = Array.from({ length: count }, () => {
    const a = Math.random() * Math.PI * 2, v = 5 + Math.random() * 9;
    return { x: ox, y: oy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 6, w: 5 + Math.random() * 6, h: 8 + Math.random() * 8, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4,
      c: colors[Math.floor(Math.random() * colors.length)], star: Math.random() < 0.3, life: 0 };
  });
  let raf;
  const starPath = new Path2D('M16.1994 6.84093L12.8931 9.6843C12.7782 9.78289 12.6927 9.91121 12.646 10.0552C12.5992 10.1991 12.593 10.3532 12.628 10.5005L13.632 14.7441C13.8004 15.4578 13.0254 16.021 12.3989 15.6401L8.67336 13.3738C8.40955 13.2132 8.07848 13.2132 7.8151 13.3738L4.08917 15.6401C3.46304 16.021 2.68766 15.4574 2.85645 14.7441L3.4049 12.427C3.46313 12.1792 3.57387 11.9467 3.72965 11.7454C3.88542 11.544 4.0826 11.3784 4.30785 11.2598L8.34359 9.12934C8.67249 8.95578 8.51933 8.45548 8.14964 8.49584L3.65353 8.98832C3.41062 9.01519 3.16477 8.99173 2.93133 8.91939C2.69789 8.84705 2.48186 8.72739 2.29671 8.56787L0.288603 6.84093C-0.267228 6.3632 0.0286942 5.45157 0.759388 5.39169L5.1058 5.03545C5.2567 5.02319 5.40131 4.96962 5.52377 4.88061C5.64624 4.79159 5.74182 4.67057 5.80005 4.53082L7.4823 0.507667C7.7652 -0.169222 8.72326 -0.169222 9.00617 0.507667L10.6884 4.53082C10.7466 4.67057 10.8422 4.79159 10.9647 4.88061C11.0871 4.96962 11.2318 5.02319 11.3827 5.03545L15.7286 5.39169C16.4598 5.45157 16.7557 6.3632 16.1994 6.84093Z');
  const drawStar = (s) => { const k = (s * 2) / 17; ctx.scale(k, k); ctx.translate(-8.5, -8); ctx.fillStyle = '#FFC226'; ctx.fill(starPath); };
  const frame = () => {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    let alive = 0;
    for (const p of parts) {
      p.life++; p.vy += 0.32; p.vx *= 0.985; p.vy *= 0.985; p.x += p.vx; p.y += p.vy; p.r += p.vr;
      if (p.y > innerHeight + 30) continue;
      alive++;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.globalAlpha = Math.max(0, 1 - p.life / 160); ctx.fillStyle = p.c;
      if (p.star) drawStar(p.w); else ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.life / 6)));
      ctx.restore();
    }
    if (alive && parts[0].life < 170) raf = requestAnimationFrame(frame); else c.remove();
  };
  raf = requestAnimationFrame(frame);
  setTimeout(() => { cancelAnimationFrame(raf); c.remove(); }, 4000);
}

function countUp(el, to, ms = 700) {
  if (!el) return;
  const from = Number(el.dataset.v ?? String(el.textContent).replace(/\D/g, '')) || 0;
  el.dataset.v = to;
  if (from === to || reduce()) { el.textContent = fmt(to); return; }
  const t0 = performance.now();
  const step = (now) => {
    const k = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - k, 3);
    el.textContent = fmt(from + (to - from) * e);
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
  const host = el.closest('.bal') || el;
  host.classList.remove('is-up', 'is-down'); void host.offsetWidth; host.classList.add(to > from ? 'is-up' : 'is-down');
}

function winReveal(gift, { onClose } = {}) {
  const el = document.createElement('div');
  el.className = `reveal rar-${rarity(gift.price)}`;
  el.innerHTML = `
    <div class="reveal__rays"></div>
    <div class="reveal__card">
      <div class="reveal__label">${t('win.title')}</div>
      <div class="reveal__stage"><span class="reveal__glow"></span>${giftImg(gift, 'reveal__img')}</div>
      <div class="reveal__name">${esc(gift.name)}</div>
      <div class="reveal__price">${star()}${fmt(gift.price)}</div>
      <button class="btn btn--primary btn--lg reveal__btn">${t('win.btn')}</button>
    </div>`;
  document.body.appendChild(el);
  requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('is-open')));
  haptic('success'); sound('win');
  setTimeout(() => confetti({ y: 0.4 }), 250);
  const close = () => { el.classList.remove('is-open'); setTimeout(() => el.remove(), 350); onClose && onClose(); };
  el.querySelector('.reveal__btn').addEventListener('click', () => { sound(); close(); });
  el.addEventListener('click', (e) => { if (e.target === el) close(); });
}
