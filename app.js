(() => {
  'use strict';

  /* =========================================================
   * Telegram bridge — works inside Telegram, falls back in a browser
   * ========================================================= */
  const tg = window.Telegram && window.Telegram.WebApp;
  const inTG = !!(tg && tg.platform && tg.platform !== 'unknown');
  const can = (v) => inTG && typeof tg.isVersionAtLeast === 'function' && tg.isVersionAtLeast(v);

  const haptic = {
    tap: () => can('6.1') && tg.HapticFeedback.impactOccurred('light'),
    select: () => can('6.1') && tg.HapticFeedback.selectionChanged(),
    success: () => can('6.1') && tg.HapticFeedback.notificationOccurred('success'),
    warn: () => can('6.1') && tg.HapticFeedback.notificationOccurred('warning'),
  };

  const askConfirm = (msg) =>
    can('6.2') ? new Promise((res) => tg.showConfirm(msg, res)) : Promise.resolve(window.confirm(msg));

  // CloudStorage syncs across the user's devices; localStorage is the browser fallback.
  const store = {
    async get(key, fallback) {
      try {
        const raw = can('6.9')
          ? await new Promise((res, rej) => tg.CloudStorage.getItem(key, (e, v) => (e ? rej(e) : res(v))))
          : localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
      } catch {
        return fallback;
      }
    },
    set(key, value) {
      const raw = JSON.stringify(value);
      try { localStorage.setItem(key, raw); } catch { /* ignore */ }
      if (can('6.9')) tg.CloudStorage.setItem(key, raw, () => {});
    },
    clear(keys) {
      keys.forEach((k) => { try { localStorage.removeItem(k); } catch { /* ignore */ } });
      if (can('6.9')) tg.CloudStorage.removeItems(keys, () => {});
    },
  };

  /* =========================================================
   * Data & i18n
   * ========================================================= */
  const { categories, products } = window.MENU;
  const byId = Object.fromEntries(products.map((p) => [p.id, p]));
  const KHR_RATE = 4100;
  const SIZES = [{ id: 'R', delta: 0 }, { id: 'L', delta: 0.5 }];
  const SUGARS = [0, 25, 50, 75, 100];
  const PICKUPS = [10, 20, 30];
  const STAMP_GOAL = 10;

  const I18N = {
    en: {
      morning: 'Good morning', afternoon: 'Good afternoon', evening: 'Good evening',
      guest: 'Guest', search: 'Search drinks & bakery…',
      rewards: 'Mekong Rewards', rewardsTitle: '{n} more to a free drink',
      freeReady: '🎉 You have {n} free drink(s) waiting', stamps: '{n}/{g} stamps',
      menu: 'Menu', orders: 'Orders', profile: 'Profile',
      all: 'All', favs: 'Favourites', popular: 'Popular', popularNow: 'Popular right now',
      noResults: 'Nothing found', noResultsSub: 'Try another word or category.',
      size: 'Size', regular: 'Regular', large: 'Large', temp: 'Temperature', hot: 'Hot', iced: 'Iced',
      sugar: 'Sugar level', sugarN: '{n}% sugar', qty: 'Quantity',
      add: 'Add to order · {p}', viewOrder: 'View order ({n}) · {p}', place: 'Place order · {p}',
      added: '{name} added', yourOrder: 'Your order', clear: 'Clear',
      emptyCart: 'Your order is empty', emptyCartSub: 'Add something delicious from the menu.',
      browse: 'Browse menu', pickup: 'Pickup time', inMin: '{n} min',
      note: 'Note for the barista', notePh: 'e.g. less ice, oat milk…',
      subtotal: 'Subtotal', items: 'Items', earn: 'Stamps you will earn', total: 'Total',
      confirmPlace: 'Place this order for {p}?', confirmClear: 'Remove all items from your order?',
      placed: 'Order placed!', placedSub: 'We are preparing it now.',
      orderNo: 'Order', readyAt: 'Ready at', showCounter: 'Show this number at the counter.',
      backMenu: 'Back to menu', sendChat: 'Send receipt to chat',
      noOrders: 'No orders yet', noOrdersSub: 'Your past orders will appear here.',
      reorder: 'Reorder', prep: 'Preparing', ready: 'Ready for pickup', done: 'Completed',
      totalSpent: 'Spent', freeDrinks: 'Free drinks', language: 'Language', theme: 'Theme',
      themeV: 'Follows Telegram', dark: 'Dark', light: 'Light', platform: 'Platform',
      clearData: 'Clear my data', confirmData: 'Delete your cart, orders and stamps?', cleared: 'Data cleared',
      browserMode: 'Browser preview mode', reordered: 'Added to your order',
    },
    km: {
      morning: 'អរុណសួស្តី', afternoon: 'ទិវាសួស្តី', evening: 'សាយ័ណ្ហសួស្តី',
      guest: 'ភ្ញៀវ', search: 'ស្វែងរកភេសជ្ជៈ និងនំ…',
      rewards: 'កាតសន្សំពិន្ទុ', rewardsTitle: 'នៅសល់ {n} ទៀត ទទួលភេសជ្ជៈឥតគិតថ្លៃ',
      freeReady: '🎉 អ្នកមានភេសជ្ជៈឥតគិតថ្លៃ {n}', stamps: '{n}/{g} ត្រា',
      menu: 'ម៉ឺនុយ', orders: 'ការកុម្ម៉ង់', profile: 'គណនី',
      all: 'ទាំងអស់', favs: 'ចំណូលចិត្ត', popular: 'ពេញនិយម', popularNow: 'ពេញនិយមបំផុត',
      noResults: 'រកមិនឃើញ', noResultsSub: 'សាកល្បងពាក្យ ឬប្រភេទផ្សេង។',
      size: 'ទំហំ', regular: 'ធម្មតា', large: 'ធំ', temp: 'សីតុណ្ហភាព', hot: 'ក្តៅ', iced: 'ទឹកកក',
      sugar: 'កម្រិតស្ករ', sugarN: 'ស្ករ {n}%', qty: 'ចំនួន',
      add: 'បន្ថែម · {p}', viewOrder: 'មើលការកុម្ម៉ង់ ({n}) · {p}', place: 'បញ្ជាទិញ · {p}',
      added: 'បានបន្ថែម {name}', yourOrder: 'ការកុម្ម៉ង់របស់អ្នក', clear: 'លុបទាំងអស់',
      emptyCart: 'មិនទាន់មានមុខទំនិញ', emptyCartSub: 'សូមជ្រើសរើសពីម៉ឺនុយ។',
      browse: 'មើលម៉ឺនុយ', pickup: 'ពេលមកយក', inMin: '{n} នាទី',
      note: 'ចំណាំសម្រាប់បារីស្តា', notePh: 'ឧ. ទឹកកកតិច ស្ករតិច…',
      subtotal: 'សរុបរង', items: 'មុខ', earn: 'ត្រាដែលនឹងទទួលបាន', total: 'សរុប',
      confirmPlace: 'បញ្ជាទិញក្នុងតម្លៃ {p}?', confirmClear: 'លុបមុខទំនិញទាំងអស់?',
      placed: 'បញ្ជាទិញជោគជ័យ!', placedSub: 'យើងកំពុងរៀបចំឥឡូវនេះ។',
      orderNo: 'លេខ', readyAt: 'រួចនៅម៉ោង', showCounter: 'បង្ហាញលេខនេះនៅបញ្ជរ។',
      backMenu: 'ត្រឡប់ទៅម៉ឺនុយ', sendChat: 'ផ្ញើវិក្កយបត្រទៅឆាត',
      noOrders: 'មិនទាន់មានការកុម្ម៉ង់', noOrdersSub: 'ការកុម្ម៉ង់របស់អ្នកនឹងបង្ហាញនៅទីនេះ។',
      reorder: 'កុម្ម៉ង់ម្តងទៀត', prep: 'កំពុងរៀបចំ', ready: 'រួចរាល់ មកយកបាន', done: 'បានបញ្ចប់',
      totalSpent: 'ចំណាយ', freeDrinks: 'ឥតគិតថ្លៃ', language: 'ភាសា', theme: 'ពណ៌',
      themeV: 'តាម Telegram', dark: 'ងងឹត', light: 'ភ្លឺ', platform: 'ប្រព័ន្ធ',
      clearData: 'លុបទិន្នន័យ', confirmData: 'លុបកន្ត្រក ការកុម្ម៉ង់ និងត្រា?', cleared: 'បានលុប',
      browserMode: 'កំពុងមើលក្នុង Browser', reordered: 'បានបន្ថែមទៅការកុម្ម៉ង់',
    },
  };

  /* =========================================================
   * State
   * ========================================================= */
  const S = {
    lang: 'en', view: 'menu', cat: 'all', q: '',
    cart: [], favs: [], orders: [], stamps: 0, freeUsed: 0,
    pickup: 20, note: '', sheet: null, lastOrder: null, busy: false,
  };

  const $ = (sel) => document.querySelector(sel);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const t = (k, vars) => {
    let s = I18N[S.lang][k] ?? I18N.en[k] ?? k;
    if (vars) for (const [a, b] of Object.entries(vars)) s = s.replaceAll(`{${a}}`, b);
    return s;
  };
  const L = (o) => o[S.lang] || o.en;
  const usd = (n) => '$' + n.toFixed(2);
  const khr = (n) => (Math.round((n * KHR_RATE) / 100) * 100).toLocaleString('en-US') + '៛';
  const hhmm = (ts) => new Date(ts).toLocaleTimeString(S.lang === 'km' ? 'km-KH' : 'en-US', { hour: '2-digit', minute: '2-digit' });

  const tgUser = () => (inTG && tg.initDataUnsafe && tg.initDataUnsafe.user) || null;
  const displayName = () => {
    const u = tgUser();
    return u ? [u.first_name, u.last_name].filter(Boolean).join(' ') : t('guest');
  };
  const initials = () => displayName().split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
  const avatarHTML = () => {
    const u = tgUser();
    return u && u.photo_url ? `<img src="${esc(u.photo_url)}" alt="">` : esc(initials());
  };

  // Cart maths
  const unitPrice = (l) => byId[l.id].price + (SIZES.find((s) => s.id === l.size)?.delta || 0);
  const cartCount = () => S.cart.reduce((a, l) => a + l.qty, 0);
  const cartTotal = () => S.cart.reduce((a, l) => a + unitPrice(l) * l.qty, 0);
  const isDrink = (id) => byId[id] && byId[id].cat !== 'bakery';
  const drinksIn = (lines) => lines.reduce((a, l) => a + (isDrink(l.id) ? l.qty : 0), 0);
  const lineKey = (l) => [l.id, l.size, l.temp, l.sugar].join('|');
  const freeAvailable = () => Math.floor(S.stamps / STAMP_GOAL) - S.freeUsed;

  const defaultLine = (p) => ({
    id: p.id, qty: 1,
    size: p.sizes ? 'R' : null,
    temp: p.temps ? p.temps[p.temps.length - 1] : null,
    sugar: p.sugar ? 50 : null,
  });

  function optsText(l, lang) {
    const tr = (k, v) => (lang ? I18N[lang][k].replace('{n}', v) : t(k, { n: v }));
    const parts = [];
    if (l.size) parts.push(tr(l.size === 'L' ? 'large' : 'regular'));
    if (l.temp && byId[l.id].temps && byId[l.id].temps.length > 1) parts.push(tr(l.temp));
    if (l.sugar != null) parts.push(tr('sugarN', l.sugar));
    return parts.join(' · ');
  }

  function addLine(line) {
    const k = lineKey(line);
    const ex = S.cart.find((l) => lineKey(l) === k);
    if (ex) ex.qty += line.qty; else S.cart.push({ ...line });
    persist();
  }

  function persist() {
    store.set('cart', S.cart);
    store.set('favs', S.favs);
    store.set('orders', S.orders);
    store.set('stamps', { n: S.stamps, used: S.freeUsed });
    store.set('lang', S.lang);
  }

  /* =========================================================
   * Main / Back button (Telegram native, or in-page fallback)
   * ========================================================= */
  let mainFn = null;
  const fakeMain = $('#fake-main');

  function setMain(text, fn) {
    mainFn = fn;
    if (inTG) {
      const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();
      tg.MainButton.setParams({ text, color: accent, text_color: '#ffffff', is_active: true, is_visible: true });
    } else {
      fakeMain.textContent = text;
      document.body.classList.add('has-fake-main');
    }
  }
  function hideMain() {
    mainFn = null;
    if (inTG) tg.MainButton.hide();
    else document.body.classList.remove('has-fake-main');
  }
  function mainLoading(on) {
    if (inTG) on ? tg.MainButton.showProgress(false) : tg.MainButton.hideProgress();
    else fakeMain.disabled = on;
  }
  fakeMain.addEventListener('click', () => mainFn && mainFn());

  const TABS = ['menu', 'orders', 'profile'];

  function updateChrome() {
    const v = S.view;
    document.body.classList.toggle('no-tabbar', !TABS.includes(v));
    document.body.classList.toggle('sheet-open', !!S.sheet);
    document.querySelectorAll('.tabbar button').forEach((b) => b.classList.toggle('on', b.dataset.tab === v));

    if (can('6.1')) {
      (S.sheet || v !== 'menu') ? tg.BackButton.show() : tg.BackButton.hide();
    }

    if (S.sheet) {
      setMain(t('add', { p: usd(unitPrice(S.sheet) * S.sheet.qty) }), addFromSheet);
    } else if (v === 'cart') {
      S.cart.length ? setMain(t('place', { p: usd(cartTotal()) }), placeOrder) : hideMain();
    } else if (v === 'success') {
      setMain(t('backMenu'), () => go('menu'));
    } else if (S.cart.length) {
      setMain(t('viewOrder', { n: cartCount(), p: usd(cartTotal()) }), () => go('cart'));
    } else {
      hideMain();
    }
  }

  function goBack() {
    if (S.sheet) return closeSheet();
    if (S.view !== 'menu') return go('menu');
  }

  /* =========================================================
   * Navigation
   * ========================================================= */
  function go(view) {
    S.view = view;
    document.querySelectorAll('.view').forEach((el) => el.classList.toggle('active', el.id === 'view-' + view));
    render();
    window.scrollTo({ top: 0 });
  }

  function render() {
    document.body.classList.toggle('lang-km', S.lang === 'km');
    document.documentElement.lang = S.lang;
    document.querySelectorAll('[data-i18n]').forEach((el) => (el.textContent = t(el.dataset.i18n)));
    if (S.view === 'menu') renderMenu();
    if (S.view === 'orders') renderOrders();
    if (S.view === 'profile') renderProfile();
    if (S.view === 'cart') renderCart();
    if (S.view === 'success') renderSuccess();
    updateChrome();
  }

  /* =========================================================
   * Views
   * ========================================================= */
  const ICON = {
    plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
    minus: '<svg viewBox="0 0 24 24"><path d="M5 12h14"/></svg>',
    heart: '<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/></svg>',
    bag: '<svg viewBox="0 0 24 24"><path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
    back: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
    check: '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  };

  function renderMenu() {
    const h = new Date().getHours();
    const greet = h < 12 ? t('morning') : h < 18 ? t('afternoon') : t('evening');
    const n = cartCount();
    $('#menu-head').innerHTML = `
      <div class="avatar">${avatarHTML()}</div>
      <div class="hello"><small>${greet} 👋</small><strong>${esc(displayName())}</strong></div>
      <button class="icon-btn" data-action="lang" aria-label="Language">${S.lang === 'en' ? 'ខ្មែរ' : 'EN'}</button>
      <button class="icon-btn" data-action="go" data-view="cart" aria-label="Cart">${ICON.bag}${n ? `<span class="dot">${n}</span>` : ''}</button>`;

    const inCycle = S.stamps % STAMP_GOAL;
    const free = freeAvailable();
    $('#rewards').innerHTML = `
      <div class="rewards">
        <div class="row"><span class="label">${t('rewards')}</span><span class="count">${t('stamps', { n: inCycle, g: STAMP_GOAL })}</span></div>
        <h3>${t('rewardsTitle', { n: STAMP_GOAL - inCycle })}</h3>
        <div class="stamps">${Array.from({ length: STAMP_GOAL }, (_, i) => `<span class="stamp ${i < inCycle ? 'on' : ''}">${i < inCycle ? '☕' : ''}</span>`).join('')}</div>
        ${free > 0 ? `<div class="free">${t('freeReady', { n: free })}</div>` : ''}
      </div>`;

    const search = $('#search');
    search.placeholder = t('search');

    const cats = [...categories];
    if (S.favs.length) cats.splice(1, 0, { id: 'fav', en: '♥ ' + I18N.en.favs, km: '♥ ' + I18N.km.favs });
    if (S.cat === 'fav' && !S.favs.length) S.cat = 'all';
    $('#chips').innerHTML = cats
      .map((c) => `<button class="chip ${S.cat === c.id ? 'on' : ''}" data-action="cat" data-cat="${c.id}">${esc(L(c))}</button>`)
      .join('');

    renderGrid();
  }

  function renderGrid() {
    const q = S.q.trim().toLowerCase();
    const list = products.filter((p) => {
      if (S.cat === 'fav' && !S.favs.includes(p.id)) return false;
      if (S.cat !== 'all' && S.cat !== 'fav' && p.cat !== S.cat) return false;
      if (q && !(p.name.en + ' ' + p.name.km + ' ' + p.desc.en).toLowerCase().includes(q)) return false;
      return true;
    });
    const cat = categories.find((c) => c.id === S.cat);
    $('#grid-title').textContent = q ? `“${S.q.trim()}”` : S.cat === 'all' ? t('popularNow') : S.cat === 'fav' ? t('favs') : L(cat);

    if (!list.length) {
      $('#grid').innerHTML = `<div class="empty" style="grid-column:1/-1"><div class="big">🔍</div><strong>${t('noResults')}</strong>${t('noResultsSub')}</div>`;
      return;
    }
    // On "All", show popular items first.
    if (S.cat === 'all' && !q) list.sort((a, b) => (b.popular ? 1 : 0) - (a.popular ? 1 : 0));

    $('#grid').innerHTML = list
      .map((p) => `
        <article class="card" data-action="open" data-id="${p.id}">
          <div class="art" style="--tint:${p.tint}">
            <span class="emoji">${p.emoji}</span>
            ${p.popular ? `<span class="badge">★ ${t('popular')}</span>` : ''}
            <button class="fav ${S.favs.includes(p.id) ? 'on' : ''}" data-action="fav" data-id="${p.id}" aria-label="Favourite">${ICON.heart}</button>
          </div>
          <div class="card-body">
            <h3>${esc(L(p.name))}</h3>
            <p>${esc(L(p.desc))}</p>
            <div class="card-foot">
              <span class="price">${usd(p.price)}</span>
              <button class="add" data-action="quick" data-id="${p.id}" aria-label="Add">${ICON.plus}</button>
            </div>
          </div>
        </article>`)
      .join('');
  }

  // ---- Product sheet ----
  function openSheet(id) {
    S.sheet = defaultLine(byId[id]);
    renderSheet();
    $('#sheet').classList.add('open');
    $('#backdrop').classList.add('open');
    haptic.tap();
    updateChrome();
  }
  function closeSheet() {
    S.sheet = null;
    $('#sheet').classList.remove('open');
    $('#backdrop').classList.remove('open');
    updateChrome();
  }
  function seg(key, options, current) {
    return `<div class="seg">${options
      .map((o) => `<button class="${String(o.v) === String(current) ? 'on' : ''}" data-action="opt" data-k="${key}" data-v="${o.v}">${o.label}${o.sub ? `<small>${o.sub}</small>` : ''}</button>`)
      .join('')}</div>`;
  }
  function renderSheet() {
    const l = S.sheet;
    const p = byId[l.id];
    let opts = '';
    if (p.sizes) {
      opts += `<div class="opt"><h4>${t('size')}</h4>${seg('size', SIZES.map((s) => ({ v: s.id, label: t(s.id === 'L' ? 'large' : 'regular'), sub: s.delta ? '+' + usd(s.delta) : usd(p.price) })), l.size)}</div>`;
    }
    if (p.temps && p.temps.length > 1) {
      opts += `<div class="opt"><h4>${t('temp')}</h4>${seg('temp', p.temps.map((x) => ({ v: x, label: (x === 'hot' ? '☕ ' : '🧊 ') + t(x) })), l.temp)}</div>`;
    }
    if (p.sugar) {
      opts += `<div class="opt"><h4>${t('sugar')}</h4>${seg('sugar', SUGARS.map((x) => ({ v: x, label: x + '%' })), l.sugar)}</div>`;
    }
    $('#sheet').innerHTML = `
      <div class="grab"></div>
      <div class="hero" style="--tint:${p.tint}"><span>${p.emoji}</span></div>
      <div class="info">
        <div class="row"><h2>${esc(L(p.name))}</h2><span class="price">${usd(unitPrice(l))}</span></div>
        <p>${esc(L(p.desc))}</p>
      </div>
      ${opts}
      <div class="opt qty-row"><h4 style="margin:0">${t('qty')}</h4>
        <div class="stepper lg">
          <button data-action="sheet-qty" data-d="-1" aria-label="-">${ICON.minus}</button>
          <span>${l.qty}</span>
          <button data-action="sheet-qty" data-d="1" aria-label="+">${ICON.plus}</button>
        </div>
      </div>`;
  }
  function addFromSheet() {
    const name = L(byId[S.sheet.id].name);
    addLine(S.sheet);
    closeSheet();
    haptic.success();
    toast(t('added', { name }));
    render();
  }

  // ---- Cart ----
  function renderCart() {
    const backBtn = inTG ? '' : `<button class="back-btn" data-action="back" aria-label="Back">${ICON.back}</button>`;
    if (!S.cart.length) {
      $('#view-cart').innerHTML = `
        <div class="page-head">${backBtn}<h1>${t('yourOrder')}</h1></div>
        <div class="empty"><div class="big">🛍️</div><strong>${t('emptyCart')}</strong>${t('emptyCartSub')}
        <div><button class="btn" data-action="go" data-view="menu">${t('browse')}</button></div></div>`;
      return;
    }
    const sub = cartTotal();
    $('#view-cart').innerHTML = `
      <div class="page-head">${backBtn}<h1>${t('yourOrder')}</h1><button class="link" data-action="clear-cart">${t('clear')}</button></div>
      <div class="panel">
        ${S.cart.map((l, i) => {
          const p = byId[l.id];
          return `<div class="line">
            <div class="thumb" style="--tint:${p.tint}">${p.emoji}</div>
            <div class="meta"><strong>${esc(L(p.name))}</strong><small>${esc(optsText(l))}</small><span class="price">${usd(unitPrice(l) * l.qty)}</span></div>
            <div class="stepper">
              <button data-action="line-qty" data-i="${i}" data-d="-1" aria-label="-">${ICON.minus}</button>
              <span>${l.qty}</span>
              <button data-action="line-qty" data-i="${i}" data-d="1" aria-label="+">${ICON.plus}</button>
            </div>
          </div>`;
        }).join('')}
      </div>
      <div class="label">${t('pickup')}</div>
      ${seg('pickup', PICKUPS.map((n) => ({ v: n, label: t('inMin', { n }) })), S.pickup)}
      <div class="label">${t('note')}</div>
      <textarea id="note" maxlength="140" placeholder="${esc(t('notePh'))}">${esc(S.note)}</textarea>
      <div class="panel sum" style="margin-top:14px">
        <div class="r"><span>${t('items')}</span><span>${cartCount()}</span></div>
        <div class="r"><span>${t('subtotal')}</span><span>${usd(sub)}</span></div>
        <div class="r earn"><span>☕ ${t('earn')}</span><span>+${drinksIn(S.cart)}</span></div>
        <div class="r total"><span>${t('total')}</span><span>${usd(sub)}<small>≈ ${khr(sub)}</small></span></div>
      </div>`;
  }

  async function placeOrder() {
    if (!S.cart.length || S.busy) return;
    const total = cartTotal();
    if (!(await askConfirm(t('confirmPlace', { p: usd(total) })))) return;

    S.busy = true;
    mainLoading(true);
    await new Promise((r) => setTimeout(r, 900)); // simulate a server call

    const order = {
      no: 'K' + Math.floor(100 + Math.random() * 900),
      ts: Date.now(),
      pickup: S.pickup,
      note: S.note.trim(),
      total,
      items: S.cart.map((l) => ({ ...l })),
    };
    S.orders.unshift(order);
    S.orders = S.orders.slice(0, 8); // keep CloudStorage values small (4 KB limit)
    S.stamps += drinksIn(order.items);
    S.cart = [];
    S.note = '';
    S.lastOrder = order;
    persist();

    S.busy = false;
    mainLoading(false);
    haptic.success();
    go('success');
  }

  // ---- Success ----
  function renderSuccess() {
    const o = S.lastOrder;
    if (!o) return go('menu');
    const readyAt = o.ts + o.pickup * 60000;
    $('#view-success').innerHTML = `
      <div class="success">
        <div class="check">${ICON.check}</div>
        <h1>${t('placed')}</h1>
        <p>${t('placedSub')}</p>
        <div class="ticket">
          <div class="head">
            <div><small>${t('orderNo')}</small><div class="no">#${o.no}</div></div>
            <div class="time"><small>${t('readyAt')}</small><b>${hhmm(readyAt)}</b></div>
          </div>
          <div class="cut"></div>
          <div class="body">
            ${o.items.map((l) => `<div class="r"><span>${l.qty}× ${esc(L(byId[l.id].name))}</span><span>${usd(unitPrice(l) * l.qty)}</span></div>`).join('')}
            ${o.note ? `<div class="r"><span>📝 ${esc(o.note)}</span><span></span></div>` : ''}
            <div class="r total"><span>${t('total')}</span><span>${usd(o.total)}</span></div>
          </div>
        </div>
        <p class="hint">${t('showCounter')}</p>
        ${inTG ? `<button class="btn ghost block" style="margin-top:16px" data-action="send-chat">💬 ${t('sendChat')}</button>` : ''}
      </div>`;
  }

  // Delivered to the bot as message.web_app_data — only when the app was opened
  // from the bot's reply-keyboard button (Telegram's rule for sendData).
  function sendReceipt() {
    const o = S.lastOrder;
    if (!o || !inTG) return;
    const payload = {
      v: 1, no: o.no, total: o.total, pickup: o.pickup, readyAt: hhmm(o.ts + o.pickup * 60000), note: o.note,
      items: o.items.map((l) => ({ n: byId[l.id].name.en, q: l.qty, o: optsText(l, 'en'), p: +(unitPrice(l) * l.qty).toFixed(2) })),
    };
    tg.sendData(JSON.stringify(payload).slice(0, 4096));
  }

  // ---- Orders ----
  function orderStatus(o) {
    const elapsed = Date.now() - o.ts;
    const due = o.pickup * 60000;
    if (elapsed < due) return { cls: 'prep', label: t('prep'), pct: Math.max(6, (elapsed / due) * 100) };
    if (elapsed < due + 3600000) return { cls: 'ready', label: t('ready') };
    return { cls: 'done', label: t('done') };
  }
  function renderOrders() {
    const head = `<div class="page-head"><h1>${t('orders')}</h1></div>`;
    if (!S.orders.length) {
      $('#view-orders').innerHTML = `${head}<div class="empty"><div class="big">🧾</div><strong>${t('noOrders')}</strong>${t('noOrdersSub')}
        <div><button class="btn" data-action="go" data-view="menu">${t('browse')}</button></div></div>`;
      return;
    }
    $('#view-orders').innerHTML = head + S.orders.map((o, i) => {
      const st = orderStatus(o);
      const when = new Date(o.ts).toLocaleString(S.lang === 'km' ? 'km-KH' : 'en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
      return `<div class="order">
        <div class="top-row"><span class="no">#${o.no}</span><span class="pill ${st.cls}">${st.label}</span></div>
        <div class="when">${when}</div>
        <div class="items">${o.items.map((l) => `${l.qty}× ${esc(L(byId[l.id]?.name || { en: '?' }))}`).join(', ')}</div>
        ${st.pct ? `<div class="progress"><i style="width:${st.pct}%"></i></div>` : ''}
        <div class="bottom"><span class="price">${usd(o.total)}</span><button class="btn ghost sm" data-action="reorder" data-i="${i}">↻ ${t('reorder')}</button></div>
      </div>`;
    }).join('');
  }

  // ---- Profile ----
  function renderProfile() {
    const u = tgUser();
    const spent = S.orders.reduce((a, o) => a + o.total, 0);
    const dark = document.documentElement.dataset.theme === 'dark';
    $('#view-profile').innerHTML = `
      <div class="page-head"><h1>${t('profile')}</h1></div>
      <div class="profile-card">
        <div class="avatar">${avatarHTML()}</div>
        <div><strong>${esc(displayName())}</strong><small>${u && u.username ? '@' + esc(u.username) : inTG ? 'ID ' + (u ? u.id : '') : t('browserMode')}</small></div>
      </div>
      <div class="stats">
        <div class="stat"><b>${S.orders.length}</b><span>${t('orders')}</span></div>
        <div class="stat"><b>${usd(spent)}</b><span>${t('totalSpent')}</span></div>
        <div class="stat"><b>${Math.max(0, freeAvailable())}</b><span>${t('freeDrinks')}</span></div>
      </div>
      <div class="settings">
        <div class="setting"><span class="k">${t('language')}</span>${seg('lang', [{ v: 'en', label: 'English' }, { v: 'km', label: 'ខ្មែរ' }], S.lang)}</div>
        <div class="setting"><span class="k">${t('theme')}</span><span class="v">${t('themeV')} · ${t(dark ? 'dark' : 'light')}</span></div>
        <div class="setting"><span class="k">${t('platform')}</span><span class="v">${inTG ? esc(tg.platform) + ' · Bot API ' + esc(tg.version) : 'Browser'}</span></div>
        <div class="setting"><button class="danger" data-action="clear-data">${t('clearData')}</button></div>
      </div>
      <p class="foot-note">Kafe Mekong · Telegram Mini App demo</p>`;
  }

  /* =========================================================
   * Events (one delegated listener)
   * ========================================================= */
  let toastTimer;
  function toast(msg) {
    const el = $('#toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 1600);
  }

  document.addEventListener('click', async (e) => {
    const el = e.target.closest('[data-action]');
    if (!el) return;
    const { action, id } = el.dataset;

    switch (action) {
      case 'tab': haptic.select(); go(el.dataset.tab); break;
      case 'go': go(el.dataset.view); break;
      case 'back': goBack(); break;
      case 'lang': S.lang = S.lang === 'en' ? 'km' : 'en'; haptic.select(); persist(); render(); break;
      case 'cat': S.cat = el.dataset.cat; haptic.select(); renderMenu(); break;
      case 'open': openSheet(id); break;
      case 'close-sheet': closeSheet(); break;
      case 'fav': {
        S.favs = S.favs.includes(id) ? S.favs.filter((x) => x !== id) : [...S.favs, id];
        haptic.tap(); persist(); renderMenu();
        break;
      }
      case 'quick': {
        addLine(defaultLine(byId[id]));
        haptic.success(); toast(t('added', { name: L(byId[id].name) })); render();
        break;
      }
      case 'opt': {
        const { k, v } = el.dataset;
        haptic.select();
        if (k === 'pickup') { S.pickup = Number(v); renderCart(); break; }
        if (k === 'lang') { S.lang = v; persist(); render(); break; }
        S.sheet[k] = k === 'sugar' ? Number(v) : v;
        renderSheet(); updateChrome();
        break;
      }
      case 'sheet-qty': {
        S.sheet.qty = Math.min(20, Math.max(1, S.sheet.qty + Number(el.dataset.d)));
        haptic.select(); renderSheet(); updateChrome();
        break;
      }
      case 'line-qty': {
        const l = S.cart[Number(el.dataset.i)];
        l.qty += Number(el.dataset.d);
        if (l.qty <= 0) S.cart.splice(Number(el.dataset.i), 1);
        haptic.select(); persist(); render();
        break;
      }
      case 'clear-cart':
        if (await askConfirm(t('confirmClear'))) { S.cart = []; haptic.warn(); persist(); render(); }
        break;
      case 'reorder': {
        S.orders[Number(el.dataset.i)].items.forEach((l) => byId[l.id] && addLine(l));
        haptic.success(); toast(t('reordered')); go('cart');
        break;
      }
      case 'send-chat': sendReceipt(); break;
      case 'clear-data':
        if (await askConfirm(t('confirmData'))) {
          Object.assign(S, { cart: [], favs: [], orders: [], stamps: 0, freeUsed: 0 });
          store.clear(['cart', 'favs', 'orders', 'stamps']);
          haptic.warn(); toast(t('cleared')); render();
        }
        break;
    }
  });

  $('#search').addEventListener('input', (e) => { S.q = e.target.value; renderGrid(); });
  document.addEventListener('input', (e) => { if (e.target.id === 'note') S.note = e.target.value; });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') goBack(); });

  /* =========================================================
   * Theme
   * ========================================================= */
  function applyTheme() {
    const dark = inTG ? tg.colorScheme === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    const bg = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
    document.querySelector('meta[name="theme-color"]').content = bg;
    if (can('6.9')) { tg.setHeaderColor(bg); tg.setBackgroundColor(bg); }
    if (can('7.10')) tg.setBottomBarColor(bg);
    if (S.view === 'profile') renderProfile();
    if (mainFn) updateChrome(); // re-colour the MainButton
  }

  /* =========================================================
   * Boot
   * ========================================================= */
  async function init() {
    if (inTG) {
      tg.ready();
      tg.expand();
      if (can('7.7')) tg.disableVerticalSwipes();
      tg.MainButton.onClick(() => mainFn && mainFn());
      if (can('6.1')) tg.BackButton.onClick(goBack);
      tg.onEvent('themeChanged', applyTheme);
    } else {
      window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);
    }
    applyTheme();

    const u = tgUser();
    const [lang, cart, favs, orders, stamps] = await Promise.all([
      store.get('lang', u && u.language_code === 'km' ? 'km' : 'en'),
      store.get('cart', []),
      store.get('favs', []),
      store.get('orders', []),
      store.get('stamps', { n: 0, used: 0 }),
    ]);
    Object.assign(S, {
      lang: I18N[lang] ? lang : 'en',
      cart: cart.filter((l) => byId[l.id]),
      favs: favs.filter((id) => byId[id]),
      orders,
      stamps: stamps.n || 0,
      freeUsed: stamps.used || 0,
    });

    go('menu');
    // Keep order statuses fresh while the app is open.
    setInterval(() => S.view === 'orders' && renderOrders(), 15000);
  }

  init();
})();
