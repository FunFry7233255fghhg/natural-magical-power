/*
 * Natural Magical Power — витрина плагинов (статический сайт)
 * ----------------------------------------------------------------
 * Генерирует те же 100 плагинов и те же коды активации, что и игра.
 * Покупки — демонстрационные: баланс хранится в localStorage браузера.
 * Полученный код можно ввести в игре: Магазин → «Код активации с сайта».
 */
(function () {
  'use strict';

  var TIERS = ['Ученика', 'Адепта', 'Мастера', 'Архимага', 'Легенды'];
  var ARCH = [
    { cat: 'Движение', icon: '👟', base: 'Сапоги ветра', one: { stat: 'speed', v: 2 }, fmt: function (v) { return 'Скорость передвижения +' + v + '%'; } },
    { cat: 'Бой', icon: '⚔', base: 'Клинок ярости', one: { stat: 'damage', v: 3 }, fmt: function (v) { return 'Урон оружием и чарами +' + v + '%'; } },
    { cat: 'Защита', icon: '❤', base: 'Сердце дуба', one: { stat: 'maxHp', v: 8 }, fmt: function (v) { return 'Максимум здоровья +' + v; } },
    { cat: 'Магия', icon: '🔷', base: 'Чаша маны', one: { stat: 'maxMana', v: 8 }, fmt: function (v) { return 'Максимум маны +' + v; } },
    { cat: 'Магия', icon: '💧', base: 'Родник силы', one: { stat: 'regen', v: 0.7 }, fmt: function (v) { return 'Восстановление маны +' + v + '/с'; } },
    { cat: 'Экономика', icon: '💰', base: 'Кошель гоблина', one: { stat: 'gold', v: 8 }, fmt: function (v) { return 'Золото с врагов +' + v + '%'; } },
    { cat: 'Развитие', icon: '📜', base: 'Свиток знаний', one: { stat: 'xp', v: 8 }, fmt: function (v) { return 'Опыт +' + v + '%'; } },
    { cat: 'Бой', icon: '🎯', base: 'Глаз охотника', one: { stat: 'crit', v: 1.5 }, fmt: function (v) { return 'Шанс критического удара +' + v + '%'; } },
    { cat: 'Магия', icon: '⏳', base: 'Песочные часы', one: { stat: 'cooldown', v: 2.5 }, fmt: function (v) { return 'Перезарядка заклинаний −' + v + '%'; } },
    { cat: 'Магия', icon: '🪶', base: 'Экономия чар', one: { stat: 'manaCost', v: 2.5 }, fmt: function (v) { return 'Стоимость заклинаний −' + v + '%'; } },
    { cat: 'Защита', icon: '🛡', base: 'Щит коры', one: { stat: 'armor', v: 2.5 }, fmt: function (v) { return 'Получаемый урон −' + v + '%'; } },
    { cat: 'Бой', icon: '🩸', base: 'Клык вампира', one: { stat: 'lifesteal', v: 0.7 }, fmt: function (v) { return 'Вампиризм +' + v + '% от урона'; } },
    { cat: 'Инвентарь', icon: '🧪', base: 'Пояс алхимика', one: { stat: 'potions', v: 1 }, fmt: function (v) { return 'Стартовые зелья +' + v + ' каждого вида'; } },
    { cat: 'Защита', icon: '🔥', base: 'Оберег феникса', one: { stat: 'respawn', v: 6 }, fmt: function (v) { return 'Возвращение после смерти быстрее на ' + v + '%'; } },
    { cat: 'Экономика', icon: '✧', base: 'Ловец искр', one: { stat: 'essence', v: 8 }, fmt: function (v) { return 'Эссенция +' + v + '%'; } },
    { cat: 'Косметика', icon: '✨', base: 'Светлячковый ореол', one: { stat: 'aura', v: 1 }, fmt: function (v) { return 'Косметический ореол вокруг мага (ур. ' + v + ')'; } },
    { cat: 'Социальное', icon: '💬', base: 'Голос леса', one: { stat: 'chat', v: 1 }, fmt: function (v) { return 'Цветное имя в чате сети (ур. ' + v + ')'; } },
    { cat: 'Утилиты', icon: '🗺', base: 'Карта следопыта', one: { stat: 'minimap', v: 1 }, fmt: function (v) { return 'Расширенная метка на миникарте (ур. ' + v + ')'; } },
    { cat: 'Магия', icon: '🔮', base: 'Печать стихий', multi: { damage: 1, speed: 1 }, fmt: function (v) { return 'Урон и скорость +' + v + '%'; } },
    { cat: 'Экономика', icon: '🍀', base: 'Талисман удачи', multi: { gold: 4, essence: 4 }, fmt: function (v) { return 'Золото и эссенция +' + v + '%'; } }
  ];

  function buildPlugins() {
    var out = [];
    ARCH.forEach(function (a, ai) {
      for (var t = 1; t <= 5; t++) {
        var id = 'p' + String(ai * 5 + t).padStart(2, '0');
        var effects = {}, desc;
        if (a.multi) {
          for (var k in a.multi) effects[k] = +(a.multi[k] * t).toFixed(1);
          desc = a.fmt(t);
        } else {
          var v = +(a.one.v * t).toFixed(1);
          effects[a.one.stat] = v;
          desc = a.fmt(v);
        }
        out.push({ id: id, name: a.base + ' ' + TIERS[t - 1], cat: a.cat, icon: a.icon, price: 20, tier: t, effects: effects, desc: desc });
      }
    });
    return out;
  }

  var PLUGINS = buildPlugins();
  var BY_ID = {};
  PLUGINS.forEach(function (p) { BY_ID[p.id] = p; });

  /* Тот же алгоритм, что и в игре (nmpPluginCode). */
  function pluginCode(id) {
    var h = 0, s = 'NMP2026' + id;
    for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    return 'NMP-' + String(id).toUpperCase() + '-' + h.toString(36).toUpperCase().slice(0, 6);
  }
  var DLC_CODE = pluginCode('dlc2d');
  var DLC_PRICE = 50;
  var PLUGIN_PRICE = 20;

  var WALLET_KEY = 'nmp_site_wallet_v1';
  var OWNED_KEY = 'nmp_site_owned_v1';

  function readNum(key, def) {
    try { var v = localStorage.getItem(key); return v == null ? def : (parseInt(v, 10) || 0); } catch (e) { return def; }
  }
  function readOwned() {
    try { var v = JSON.parse(localStorage.getItem(OWNED_KEY) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; }
  }
  function writeOwned(arr) { try { localStorage.setItem(OWNED_KEY, JSON.stringify(arr)); } catch (e) {} }
  function getWallet() { return readNum(WALLET_KEY, 1000); }
  function setWallet(n) { try { localStorage.setItem(WALLET_KEY, String(n)); } catch (e) {} }
  function money(n) { return (Math.round(n || 0)).toLocaleString('ru-RU') + ' ₽'; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  var walletEl, gridEl, dlcEl, codesEl, searchEl, filterEl, walletValEl;
  var flash = '';

  function render() {
    var owned = readOwned();
    var wallet = getWallet();
    if (walletValEl) walletValEl.textContent = money(wallet);
    if (walletEl) walletEl.textContent = money(wallet);

    // DLC
    var dlcOwned = owned.indexOf('dlc2d') >= 0;
    if (dlcEl) {
      dlcEl.innerHTML =
        '<div class="shop-dlc-ico">🕹</div>' +
        '<div class="shop-dlc-txt"><b>2D-классика — DLC</b>' +
        '<span>Старая 2D-версия: вид сверху, тот же город и лес. Открывается в меню «Создать мир» после активации.</span></div>' +
        (dlcOwned
          ? '<div class="shop-dlc-owned"><span class="shop-pill">Куплено</span><code>' + esc(DLC_CODE) + '</code></div>'
          : '<button class="shop-buy" data-buy="dlc2d" type="button">Купить · ' + DLC_PRICE + ' ₽</button>');
    }

    // grid
    var q = (searchEl && searchEl.value || '').toLowerCase().trim();
    var cat = (filterEl && filterEl.value) || '';
    var list = PLUGINS.filter(function (p) {
      return (!cat || p.cat === cat) && (!q ||
        p.name.toLowerCase().indexOf(q) >= 0 ||
        p.desc.toLowerCase().indexOf(q) >= 0 ||
        p.cat.toLowerCase().indexOf(q) >= 0);
    });
    if (gridEl) {
      gridEl.innerHTML = list.map(function (p) {
        var own = owned.indexOf(p.id) >= 0;
        return '<div class="shop-card' + (own ? ' owned' : '') + '">' +
          '<div class="shop-top"><div class="shop-ico">' + p.icon + '</div><div>' +
          '<div class="shop-name">' + esc(p.name) + '</div>' +
          '<div class="shop-cat">' + esc(p.cat) + '</div></div></div>' +
          '<div class="shop-desc">' + esc(p.desc) + '</div>' +
          '<div class="shop-foot"><span class="shop-price">' + p.price + ' ₽</span>' +
          (own
            ? '<span class="shop-owned-tag">Куплено</span>'
            : '<button class="shop-buy" data-buy="' + p.id + '" type="button">Купить</button>') +
          '</div></div>';
      }).join('') || '<div class="shop-empty">Ничего не найдено.</div>';
    }

    // codes list
    if (codesEl) {
      var rows = [];
      if (dlcOwned) rows.push('<div class="shop-code-row"><span>2D-классика</span><code>' + esc(DLC_CODE) + '</code><button class="shop-copy" data-copy="' + esc(DLC_CODE) + '" type="button">Копировать</button></div>');
      owned.forEach(function (id) {
        if (id === 'dlc2d') return;
        var p = BY_ID[id];
        if (!p) return;
        rows.push('<div class="shop-code-row"><span>' + p.icon + ' ' + esc(p.name) + '</span><code>' + esc(pluginCode(id)) + '</code><button class="shop-copy" data-copy="' + esc(pluginCode(id)) + '" type="button">Копировать</button></div>');
      });
      codesEl.innerHTML = rows.length
        ? '<div class="shop-codes-title">Ваши коды активации — введите их в игре</div>' + rows.join('') +
          '<div class="shop-codes-note">Магазин → «Код активации с сайта» → вставьте код.</div>'
        : '';
    }

    if (flash) {
      var f = document.getElementById('shopFlash');
      if (f) { f.textContent = flash; f.style.opacity = '1'; setTimeout(function () { f.style.opacity = '0'; }, 4000); }
      flash = '';
    }
  }

  function buy(id) {
    var owned = readOwned();
    if (owned.indexOf(id) >= 0) return;
    var price = id === 'dlc2d' ? DLC_PRICE : (BY_ID[id] ? BY_ID[id].price : PLUGIN_PRICE);
    var wallet = getWallet();
    if (wallet < price) {
      flash = 'Не хватает демо-баланса — нажмите «+1000 ₽».';
      render();
      return;
    }
    wallet -= price;
    owned.push(id);
    setWallet(wallet);
    writeOwned(owned);
    var p = BY_ID[id];
    flash = 'Готово! Код: ' + pluginCode(id) + (p ? ' · ' + p.name : ' · 2D-классика');
    render();
  }

  function copy(text) {
    function done() { flash = 'Код скопирован: ' + text; render(); }
    function fallback() {
      try {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.top = '-1000px';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        done();
      } catch (e) {}
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, fallback);
    } else {
      fallback();
    }
  }

  function init() {
    walletEl = document.getElementById('siteWallet');
    walletValEl = document.getElementById('siteWallet2');
    gridEl = document.getElementById('siteGrid');
    dlcEl = document.getElementById('siteDlc');
    codesEl = document.getElementById('siteCodes');
    searchEl = document.getElementById('siteSearch');
    filterEl = document.getElementById('siteFilter');
    if (!gridEl) return;

    var topup = document.getElementById('siteTopup');
    if (topup) topup.addEventListener('click', function () {
      setWallet(getWallet() + 1000);
      flash = 'Демо-баланс пополнен на 1000 ₽.';
      render();
    });
    if (searchEl) searchEl.addEventListener('input', render);
    if (filterEl) filterEl.addEventListener('change', render);
    var box = document.getElementById('siteShop');
    if (box) box.addEventListener('click', function (e) {
      var b = e.target.closest('[data-buy]');
      if (b) { buy(b.getAttribute('data-buy')); return; }
      var c = e.target.closest('[data-copy]');
      if (c) copy(c.getAttribute('data-copy'));
    });

    render();
  }

  window.NMP_SITE = {
    plugins: PLUGINS,
    byId: BY_ID,
    pluginCode: pluginCode,
    dlcCode: DLC_CODE,
    getWallet: getWallet,
    getOwned: readOwned,
    buy: buy
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
