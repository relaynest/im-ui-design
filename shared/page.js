/*
 * 页面运行时：纯浏览器 JavaScript，没有任何依赖，file:// 直接打开也能用。
 *
 * 每个页面由两个文件组成：
 *   Xxx.html  结构和样式，写在 <template id="view"> 里
 *   Xxx.js    示例数据和交互，class Component extends Page
 *
 * 模板写法：
 *   {{ a.b }}                          取 renderVals() 返回的值（只支持点号取值，不支持表达式）
 *   <template data-if="x">…</template>        x 为真时显示
 *   <template data-for="m in list">…</template> 循环，循环内可用 m 和 $index
 *   data-on-click="fn"                 绑定事件（click / change / pointerdown …）
 *   data-ref="fn"                      拿到真实 DOM 节点
 *   <div data-slot="x"></div>          放 h() 写出来的内容（见下），多用于弹层和共用组件
 *
 * h('div.cls', { onclick: fn, style: '…' }, 子节点…) 用 JS 写结构，更新时只改变化的部分。
 * 共用组件在 kit.js（K.cells、K.sheet、K.table …），样式在 kit.css。
 *
 * 弹层：在页面类里写 layers = { 名字(data) { return K.sheet(this, …) } }，
 *       this.open('名字', data) 打开，this.close() 关闭，可以一层叠一层。
 *
 * 演示数据：Page.store 存在浏览器本地，各页面、各标签页共用（例如用户端提现，后台能看到）。
 *           Page.mem 只在当前标签页有效（草稿、免打扰、未读）。总览页可以恢复初始数据。
 *           群、好友、申请、授权，以及钱包、账单、提现、支付密码锁定按示例品牌分开存，见 Page.sample。
 *
 * 状态写法：this.state、this.setState(对象或函数)，状态变了页面自动更新。
 */
(function () {
  'use strict';
  const HOLE = /\{\{\s*([^}]+?)\s*\}\}/g;
  const WHOLE = /^\{\{\s*([^}]+?)\s*\}\}$/;
  const root = document.documentElement;
  const inApp = /\/app\/[^/]*$/.test(location.pathname);

  /* ---------- 演示数据 ---------- */
  const LOST = '没有保存成功，这次没有改动。请重试。', BUSY = '另一个窗口正在处理，这次没有改动，填的内容还在。请稍后再试。';
  const box = (area, key) => {
    let data = {}, st = null, raw, hold = false, dirty = false;
    const load = () => { if (hold) return; try { st = window[area]; const now = st.getItem(key) || '{}'; if (now === raw) return; data = JSON.parse(now) || {}; raw = now; } catch (e) { /* 浏览器不让存就只留在内存里 */ } };
    load();
    return {
      get: (k, d) => (k in data ? data[k] : d),
      set(k, v) { load(); if (v === undefined) delete data[k]; else data[k] = v; if (hold) { dirty = true; return; } try { st.setItem(key, raw = JSON.stringify(data)); } catch (e) { /* 同上 */ } },
      reset() { data = {}; raw = undefined; try { st.removeItem(key); } catch (e) { /* 同上 */ } }, load,
      /* fn 里不管写几项，最后合成一次写入。fn 返回 false 或 { no: 原因 }、出错、存不进去，一项都不写。返回 [结果, 这一次的记号] */
      whole(fn) {
        load(); const was = raw || '{}'; let r, id = '', done = false; hold = true; dirty = false;
        try {
          r = fn();
          if (dirty && r !== false && !(r && r.no)) { id = data.tick = Date.now().toString(36) + Math.random().toString(36).slice(2, 8); const now = JSON.stringify(data); try { st.setItem(key, now); } catch (e) { return [{ no: LOST }, '']; } raw = now; done = true; }
          return [r, id];
        } finally { hold = false; if (dirty && !done) data = JSON.parse(was); }
      }
    };
  };
  const store = box('localStorage', 'im-ui-demo'), mem = box('sessionStorage', 'im-ui-demo');

  /* 示例品牌：甲（''）和乙（'b'）各存各的，切回来接着上次的进度。当前是哪个只存一处，所有标签页跟着变。
   *   Page.sample.id() / set(v)          当前品牌 / 切换
   *   Page.sample.of(Page.store)         同 Page.store 的 get、set，只是按品牌分开；Page.mem 也一样
   *   Page.sample.of(box, 1)             同上，但甲沿用原来的键名，浏览器里以前存的演示数据还在
   *   Page.sample.run(id, fn)            在指定品牌里做一件事
   *   Page.sample.later(fn, 毫秒)        过一会儿才有结果的（付款、上传）：换了品牌也记到发起时的那个，不改现在这一页的画面 */
  let fixed = null;
  const sample = {
    id: () => { if (fixed !== null) return fixed; store.load(); return store.get('sample', '') === 'b' ? 'b' : ''; },
    set(v) { store.set('sample', v === 'b' ? 'b' : ''); sampled(); },
    of: (b, plain) => { const at = k => { const id = sample.id(); return plain && !id ? k : k + '@' + (id || 'a'); }; return { get: (k, d) => b.get(at(k), d), set: (k, v) => b.set(at(k), v), load: () => b.load() }; },
    run(id, fn) { const was = fixed; fixed = id || ''; try { return fn(); } finally { fixed = was; } },
    later(fn, ms) { const id = sample.id(); return setTimeout(() => sample.run(id, fn), ms); }
  };
  /* 品牌换了：没关的弹窗、填了一半的内容都属于上一个品牌，这一页重新开始，免得确认到另一个品牌里。别的标签页整页重新打开 */
  const sampled = () => { if (!page || page.at === sample.id()) return; page.at = sample.id(); page.stack = []; applyLook(); page.moved(); };
  /* 这一页打开以后品牌已经换了，但还没来得及刷新：这一下点击不算数，先刷新 */
  const stale = () => { if (!page || page.at === sample.id()) return false; location.reload(); return true; };

  /* ---------- 几个窗口排队改 ----------
   * Page.turn(fn) 轮到自己才执行 fn：重新读最新的数据，核对和写入都在 fn 里做，几项一起写进去；写完稍等再读一遍，确认没有被别的窗口盖掉，才把 fn 的结果交出来。
   * fn 要同步，返回 false 或 { no: 原因 } 就是没办成，一项都不写。排不上、存不进、品牌换了，也返回 { no }；品牌换了的多带一个 away。返回 Promise；在另一个 turn 里面调用时直接执行。
   * Page.turn(fn, ready)：ready 可以是异步的，轮到以后、改之前先跑完，结果交给 fn。
   * Page.turn(fn, ready, 1)：自己在后面补记的，不是人点的。一直排到为止，也不管现在是哪个品牌（fn 里自己用 sample.run 指明）；写 2 是刚打开时补的，算处理中。
   * 排队用浏览器的 Web Locks。没有的浏览器退一步：先占位再看是不是自己，占不到就不办（Page.solo 为真，后台提示只用一个窗口）。
   * 这是本地演示的做法。真实系统要靠服务端的事务，不能照搬。 */
  const locks = navigator.locks, KEEP = 50, nap = ms => new Promise(r => setTimeout(r, ms));
  let inside = false, busy = 0;
  async function commit(fn, brand, ready) {
    const got = ready && await ready();
    for (let i = 0; i < 3; i++) {
      store.load(); if (brand !== null && sample.id() !== brand) return { no: '示例品牌刚刚换了，这次没有改动。', away: 1 };
      const [r, id] = store.whole(() => { inside = true; try { return fn(got); } finally { inside = false; } });
      if (!id) return r;
      await nap(KEEP); store.load(); if (store.get('tick') === id) return r;
    }
    return { no: LOST };
  }
  async function claim(work) {
    const K = 'im-ui-demo-turn', me = Math.random().toString(36), st = window.localStorage, read = () => JSON.parse(st.getItem(K) || '{}'), t = read();
    if (Date.now() - (t.at || 0) < 8000) return { no: BUSY };
    st.setItem(K, JSON.stringify({ me, at: Date.now() })); await nap(300); if (read().me !== me) return { no: BUSY };
    try { return await work(); } finally { if (read().me === me) st.removeItem(K); }
  }
  async function turn(fn, ready, calm) {
    const brand = calm ? null : sample.id(), work = () => commit(fn, brand, ready), stop = new AbortController(), t = calm || setTimeout(() => stop.abort(), 5000), mark = n => calm === 1 || root.toggleAttribute('data-busy', (busy += n) > 0); mark(1);
    try { return await (locks ? locks.request('im-ui-demo', { signal: stop.signal }, () => { if (!calm) clearTimeout(t); return work(); }) : claim(work)); }
    catch (e) { if (e.name === 'AbortError') return { no: BUSY }; if (!(e instanceof DOMException)) setTimeout(() => { throw e; }); return { no: LOST }; }
    finally { if (!calm) clearTimeout(t); mark(-1); }
  }

  const q0 = new URLSearchParams(location.search);
  /* 网页版字号：整体放大。放大后能用的地方变小，高度（--zoom）和断点（data-w、data-h）都按能用的尺寸算，输入栏才不会被挤出屏幕 */
  const zoomOf = () => (/\/web\//.test(location.pathname) ? +q0.get('zoom') || store.get('zoom', 1) : 1);
  const size = () => { const z = zoomOf(); return { z, w: innerWidth / z, h: innerHeight / z }; };
  function fit() {
    if (inApp) return;
    const { z, w, h } = size(), under = (l, v) => l.filter(x => v < x + (x === 900 ? 0 : 1)).join(' ');
    root.style.zoom = z === 1 ? '' : z; root.style.setProperty('--zoom', z);
    root.setAttribute('data-w', under([1180, 900, 860, 720, 560], w)); root.setAttribute('data-h', under([700, 520], h));
  }

  /* ---------- 外观：浅色 / 深色 / 主色 / App 字号 ---------- */
  const media = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : null;
  function applyLook() {
    const theme = q0.get('theme') || store.get('theme', 'light'), brand = q0.get('brand') || store.get('brand', '');
    const dark = theme === 'dark' || (theme === 'system' && media && media.matches);
    dark ? root.setAttribute('data-theme', 'dark') : root.removeAttribute('data-theme');
    if (/^#[0-9a-f]{6}$/i.test(brand)) { // 任意色值预览：?brand=%231F6670
      root.style.setProperty('--brand', brand);
      root.style.setProperty('--brand-text', dark ? `color-mix(in srgb, ${brand} 55%, #fff)` : brand);
    } else brand ? root.setAttribute('data-brand', brand) : root.removeAttribute('data-brand');
    fit();
    // 没核定的设计提案默认不显示：带 data-p 的入口要在演示面板或总览里打开「设计提案」才出现
    (q0.get('proposal') === '1' || store.get('feat', {}).proposal) ? root.setAttribute('data-pro', '') : root.removeAttribute('data-pro');
    // 后台关掉的功能：带 data-f 的入口隐藏
    const feat = store.get('feat', {}); root.setAttribute('data-off', Object.keys(feat).filter(k => feat[k] === false).concat(sample.of(store, 1).get('params', {}).wallet === '关闭' ? 'wallet' : []).join(' ')); // 「参数设置」里的零钱总开关也算，甲、乙分开
    const fs = +(q0.get('fs') || store.get('fs', 1));
    if (inApp && fs !== 1) root.style.setProperty('--fs', fs); else root.style.removeProperty('--fs');
  }
  applyLook(); addEventListener('resize', fit);
  if (media && media.addEventListener) media.addEventListener('change', applyLook);

  /* ---------- h()：用 JS 写结构 ---------- */
  function h(sel, attrs, ...kids) {
    if (attrs == null || typeof attrs !== 'object' || Array.isArray(attrs) || attrs.tag) { kids.unshift(attrs); attrs = {}; }
    const [tag, ...cls] = sel.split('.');
    const a = { ...attrs };
    if (cls.length) a.class = cls.concat(a.class || []).join(' ');
    return { tag: tag || 'div', a, k: kids.flat(9).filter(x => x != null && x !== false && x !== true && x !== '') };
  }
  const SVG = 'http://www.w3.org/2000/svg';
  function make(v, svg) {
    if (!v.tag) return document.createTextNode(String(v));
    const el = svg || v.tag === 'svg' ? document.createElementNS(SVG, v.tag) : document.createElement(v.tag);
    el._t = v.tag; el._k = v.a.key; el._a = {}; el._on = {};
    sync(el, v);
    if (v.a.ref) v.a.ref(el);
    return el;
  }
  function sync(el, v) {
    const old = el._a, now = v.a;
    for (const n in old) if (!(n in now) && !n.startsWith('on')) el.removeAttribute(n);
    for (const n in now) {
      const x = now[n];
      if (n === 'key' || n === 'ref' || n === 'html' || n === 'value' || n === 'checked') continue;
      if (n.startsWith('on')) {
        const type = n.slice(2);
        if (!(type in el._on)) el.addEventListener(type, e => { if (stale()) return; const fn = el._on[type]; if (fn) { fn(e); if (type === 'input' || type === 'change') Page.flush(); } });
        el._on[type] = x;
      } else if (old[n] !== x) {
        if (x == null || (x === false && !n.startsWith('aria-'))) el.removeAttribute(n); else el.setAttribute(n, x === true && !n.startsWith('aria-') ? '' : String(x));
      }
    }
    for (const n in old) if (n.startsWith('on') && !(n in now)) el._on[n.slice(2)] = null;
    el._a = now;
    if ('html' in now) { if (el._h !== now.html) el.innerHTML = el._h = now.html; } else patch(el, v.k, el.namespaceURI === SVG);
    if ('value' in now && el.value !== text(now.value)) el.value = text(now.value);
    if ('checked' in now) el.checked = !!now.checked;
  }
  function patch(el, list, svg) {
    list.forEach((v, i) => {
      const cur = el.childNodes[i];
      if (!v.tag) { if (cur && cur.nodeType === 3) { if (cur.data !== String(v)) cur.data = String(v); } else cur ? el.replaceChild(make(v), cur) : el.appendChild(make(v)); return; }
      if (cur && cur._t === v.tag && cur._k === v.a.key) sync(cur, v);
      else cur ? el.replaceChild(make(v, svg), cur) : el.appendChild(make(v, svg));
    });
    while (el.childNodes.length > list.length) el.lastChild.remove();
  }
  const list = v => (v == null || v === false ? [] : Array.isArray(v) ? v.flat(9).filter(x => x != null && x !== false && x !== true && x !== '') : [v]);

  const get = (scope, path) => path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), scope);
  const text = v => (v == null || typeof v === 'boolean' ? '' : String(v));
  const fill = (s, scope) => s.replace(HOLE, (_, p) => text(get(scope, p)));

  /* ---------- 模板渲染：每个模板节点对应一个实例，更新时只改变化的部分 ---------- */

  function mountList(nodes, scope, parent, before) {
    const list = [];
    nodes.forEach(n => { const i = mountNode(n, scope, parent, before); if (i) list.push(i); });
    return { update: s => list.forEach(i => i.update(s)), remove: () => list.forEach(i => i.remove()) };
  }

  function mountNode(node, scope, parent, before) {
    if (node.nodeType === Node.TEXT_NODE) return mountText(node, scope, parent, before);
    if (node.nodeType !== Node.ELEMENT_NODE) return null;
    if (node.hasAttribute('data-if')) return mountIf(node, scope, parent, before);
    if (node.hasAttribute('data-for')) return mountFor(node, scope, parent, before);
    return mountElement(node, scope, parent, before);
  }

  const kids = node => [...(node.content || node).childNodes];

  function mountText(node, scope, parent, before) {
    const src = node.data, live = src.includes('{{');
    let last = live ? fill(src, scope) : src;
    const el = document.createTextNode(last);
    parent.insertBefore(el, before);
    return {
      update(s) { if (!live) return; const v = fill(src, s); if (v !== last) el.data = last = v; },
      remove() { el.remove(); }
    };
  }

  function mountIf(node, scope, parent, before) {
    const path = node.getAttribute('data-if'), children = kids(node);
    const end = document.createComment('');
    parent.insertBefore(end, before);
    let body = null;
    const update = s => {
      const on = !!get(s, path);
      if (on && body) body.update(s);
      else if (on) body = mountList(children, s, end.parentNode, end);
      else if (body) { body.remove(); body = null; }
    };
    update(scope);
    return { update, remove() { if (body) body.remove(); end.remove(); } };
  }

  function mountFor(node, scope, parent, before) {
    const [name, path] = node.getAttribute('data-for').split(' in '), children = kids(node);
    const end = document.createComment('');
    parent.insertBefore(end, before);
    const items = [];
    const update = s => {
      const list = get(s, path) || [];
      while (items.length > list.length) items.pop().remove();
      list.forEach((v, i) => {
        const inner = Object.assign(Object.create(s), { [name]: v, $index: i });
        if (items[i]) items[i].update(inner);
        else items.push(mountList(children, inner, end.parentNode, end));
      });
    };
    update(scope);
    return { update, remove() { items.forEach(i => i.remove()); end.remove(); } };
  }

  function mountElement(node, scope, parent, before) {
    const el = document.createElementNS(node.namespaceURI, node.localName);
    const live = [], handlers = {};
    let slot = null, ref = null, control = null, uncontrolled = null;

    [...node.attributes].forEach(({ name, value }) => {
      if (name.startsWith('data-on-')) return bind(name.slice(8), value);
      if (name === 'data-ref') { ref = value; return; }
      if (name === 'data-slot') { slot = value; return; }
      const form = /^(input|select|textarea)$/.test(node.localName);
      const whole = value.match(WHOLE);
      if (form && (name === 'value' || name === 'checked') && whole) { control = { name, path: whole[1] }; return; }
      if (node.localName === 'textarea' && name === 'value') { uncontrolled = value; return; }
      if (value.includes('{{')) live.push({ name, value, path: whole && whole[1], last: undefined });
      else el.setAttribute(name, value);
    });

    function bind(type, path) {
      // 文本框每输入一个字就触发 change；下拉框、勾选框在选中后触发
      let event = type;
      if (type === 'change') event = node.localName === 'textarea' || (node.localName === 'input' && !/^(checkbox|radio)$/.test(node.type)) ? 'input' : 'change';
      el.addEventListener(event, e => {
        const fn = handlers[type];
        if (typeof fn !== 'function' || stale()) return;
        e.nativeEvent = e;
        fn(e);
        if (type === 'change') Page.flush(), syncControl();
      });
      handlers['$' + type] = path;
    }

    let current = scope;
    function syncControl() {
      if (!control) return;
      const v = get(current, control.path);
      if (control.name === 'checked') { if (el.checked !== !!v) el.checked = !!v; return; }
      const t = text(v);
      if (el.value !== t) el.value = t;
    }

    function apply(s) {
      current = s;
      Object.keys(handlers).forEach(k => { if (k[0] === '$') handlers[k.slice(1)] = get(s, handlers[k]); });
      live.forEach(a => {
        const v = a.path ? get(s, a.path) : fill(a.value, s);
        if (v === a.last) return;
        a.last = v;
        if (v == null || (v === false && !a.name.startsWith('aria-'))) el.removeAttribute(a.name);
        else el.setAttribute(a.name, v === true && !a.name.startsWith('aria-') ? '' : String(v));
      });
    }

    apply(scope);
    const fillSlot = s => patch(el, list(get(s, slot)));
    const body = slot ? { update: fillSlot, remove() {} } : mountList(kids(node), scope, el, null);
    if (slot) fillSlot(scope);
    if (uncontrolled !== null) el.value = uncontrolled;
    syncControl(); // 下拉框要等选项出来以后再选中
    parent.insertBefore(el, before);
    if (ref) { const fn = get(scope, ref); if (typeof fn === 'function') fn(el); else if (fn) fn.current = el; }
    return {
      update(s) { apply(s); body.update(s); syncControl(); },
      remove() {
        if (ref) { const fn = get(current, ref); if (typeof fn === 'function') fn(null); else if (fn) fn.current = null; }
        body.remove(); el.remove();
      }
    };
  }

  /* ---------- 弹窗和键盘 ----------
   * 只要页面上有 role="dialog"（或 alertdialog），最上面那一个就管住键盘：
   *   打开时焦点进弹窗，步骤换了焦点也不会掉出去；Tab、Shift+Tab 在里面转圈；背后的内容设成 inert，点不到也读不到；
   *   Esc 等于点「关闭」，正在提交或查询时（K.sheet 的 lock）不关；全部关掉后，焦点回到原来点的那个按钮。
   * 演示面板和浮出的提示不受影响。 */
  const DLG = '[role=dialog], [role=alertdialog]', CAN = 'a[href], button, input, select, textarea, [tabindex="0"]';
  const shown = e => e.getClientRects().length > 0, topDialog = () => [...document.querySelectorAll(DLG)].filter(shown).pop();
  const stops = d => [...d.querySelectorAll(CAN)].filter(e => !e.disabled && e.tabIndex >= 0 && shown(e));
  const nameOf = e => e.tagName + '|' + (e.getAttribute('aria-label') || e.textContent).trim();
  let last = null, trail = [], quietened = [];
  const note = e => { const t = e.target.closest && e.target.closest(CAN); if (t && !t.closest('.k-demo')) last = { e: t, n: nameOf(t) }; };
  function keepFocus() {
    const top = topDialog(), n = [...document.querySelectorAll(DLG)].filter(shown).length;
    quietened.forEach(e => e.removeAttribute('inert')); quietened = [];
    for (let e = top; e && e !== document.body; e = e.parentElement) for (const x of e.parentElement.children) if (x !== e && !x.matches('.k-demo, .k-toast, [role=status], script, style, template') && !x.hasAttribute('inert')) { x.setAttribute('inert', ''); quietened.push(x); }
    while (trail.length < n) trail.push(last);
    const back = trail.length > n ? trail[n] : null; trail.length = n;
    const at = document.activeElement, lost = !at || at === document.body || !shown(at);
    if (back && (!top || lost || !top.contains(at))) {
      // 原来的按钮可能重新画过，找同名的那个
      const e = back.e.isConnected && shown(back.e) ? back.e : [...document.querySelectorAll(CAN)].find(x => shown(x) && nameOf(x) === back.n);
      if (e && (!top || top.contains(e)) && (lost || at.closest('[inert]') || top)) e.focus({ preventScroll: true });
    }
    const now = document.activeElement;
    if (top && !top.contains(now) && !(now && now.closest('.k-demo'))) { if (!top.hasAttribute('tabindex')) top.setAttribute('tabindex', '-1'); top.style.outline = 'none'; top.focus({ preventScroll: true }); }
  }
  function onKey(e) {
    if (e.isComposing) return;
    const top = topDialog(); if (!top) return; if (e.key === 'Escape' && page && page.run_) return e.preventDefault(); // 正在处理，等结果
    if (e.key === 'Tab') {
      if (document.activeElement && document.activeElement.closest('.k-demo')) return;
      const l = stops(top), at = document.activeElement, i = l.indexOf(at), to = !l.length ? top : e.shiftKey ? (i <= 0 ? l[l.length - 1] : null) : i === l.length - 1 || (i < 0 && at !== top) ? l[0] : null;
      if (to) { e.preventDefault(); to.focus(); }
    } else if (e.key === 'Escape' && page) {
      if (top.hasAttribute('data-lock') || top.getAttribute('role') === 'alertdialog') return;
      e.preventDefault();
      const u = page.state.u; if (u && u.d) return page.setState(s => ({ u: { ...s.u, d: null, err: '' } }));
      const x = top.querySelector('[aria-label="关闭"], [aria-label="关闭红包"], .k-nav-b'); x ? x.click() : page.stack.length && page.close();
    }
  }

  /* ---------- 页面基类 ---------- */

  class Page {
    constructor(props) { this.props = props || {}; this.state = {}; this.queue = []; this.stack = []; }

    /* 弹层 */
    open(name, data) { this.stack = this.stack.concat({ name, data: data || {} }); this.forceUpdate(); }
    close() { this.stack = this.stack.slice(0, -1); this.forceUpdate(); }
    closeAll() { this.stack = []; this.forceUpdate(); }
    drawLayers() {
      if (!this.layerBox) return;
      const off = window.K && K.closed ? K.closed(this) : ''; root.toggleAttribute('data-closed', !!off);
      if (off) { patch(this.layerBox, [K.closedView(off)]); return patch(this.demoBox, list(K.demo(this))); }
      patch(this.layerBox, this.stack.map((l, i) => this.layers[l.name].call(this, l.data, i)).concat(this.view ? K.dialog(this.vals_.u) : []).filter(Boolean));
      if (window.K && K.demo) patch(this.demoBox, list(K.demo(this)));
    }

    setState(change, done) {
      if (fixed !== null && this.at !== undefined && this.at !== fixed) return; // 另一个品牌的延迟结果，不动现在的画面
      this.queue.push([change, done]);
      if (!this.waiting) { this.waiting = true; Promise.resolve().then(() => this.flush()); }
    }
    forceUpdate() { this.setState({}); }
    /* 换了示例品牌：和重新打开这一页一样。聊天这类要留在原处的页面自己改写 */
    moved() { this.renew(); }
    renew() {
      const n = new this.constructor(this.props); clearTimeout(this.tm);
      Object.keys(n).forEach(k => { if (!/^(props|queue|tree|waiting|layers|acts)$/.test(k) && typeof n[k] !== 'function') this[k] = n[k]; });
      this.queue = []; this.forceUpdate(); if (this.again_) this.again_(); // 有计时器的页面在 again_ 里重新开始计时
    }

    flush() {
      this.waiting = false;
      if (!this.tree || !this.queue.length) return;
      const before = this.state, jobs = this.queue;
      this.queue = [];
      let next = before;
      jobs.forEach(([c]) => { const d = typeof c === 'function' ? c(next, this.props) : c; if (d) next = { ...next, ...d }; });
      this.state = next;
      this.tree.update(this.renderVals());
      this.drawLayers(); keepFocus();
      if (this.componentDidUpdate) this.componentDidUpdate(this.props, before);
      jobs.forEach(([, done]) => done && done());
    }

    /* 整页都用 h() 写的页面只要实现 view()，模板里放 data-slot="view" */
    renderVals() { const r = this.ui(this.acts || {}); this.vals_ = r; if (this.view) r.view = this.view(); return r; }

    /* ----- 所有页面共用的提示、确认框、输入框、底部选单 -----
     * say('已保存')            底部浮出一条提示，2.2 秒后消失
     * ask('key', { title, text, ok, danger, input, opts, sel, go, info, fn, toast })
     * 样式在各页 HTML 末尾的 role="dialog" 和 role="status" 两段。
     * power：后台权限名，打开和确认时都查；old()：返回一句话表示内容已经变了，不执行 fn。
     * 带 power 的会记下打开弹窗的人：点确认时、轮到时都要还是同一个人，换了人就停下，请现在的人重新确认。
     * 带 power 或 turn 的，确认后先排队（Page.turn），轮到了再查一遍 power 和 old，才执行 fn 和 log，几项一起生效。fn 返回 { no: 原因 } 就是没办成；办成了才执行 done、出 toast。
     * App 端：带 opts 时从底部弹出；网页和后台（centerDialog = true）：总在中间。 */
    say(t) {
      clearTimeout(this.tm);
      this.setState(s => ({ u: { ...(s.u || {}), toast: t } }));
      this.tm = setTimeout(() => this.setState(s => ({ u: { ...(s.u || {}), toast: '' } })), 2200);
    }
    ask(k, d) { if (d.power) d = Adm.can(d.power) ? { who: this.seenBy || Adm.id(), ...d } : this.no_(Adm.deny); this.setState(s => ({ u: { ...(s.u || {}), k, d, val: d.val ?? '', sel: d.sel ? d.sel[0] : '', err: '' } })); }
    /* 排队办一件事，办完把结果给 done。上一件还没结果时，再点不算 */
    turn(fn, done) { this.job(() => Page.turn(fn), done); }
    /* 同上，go 自己排队，返回 Promise */
    job(go, done) { if (this.run_) return; this.run_ = true; go().then(r => { this.run_ = false; if (done) done(r); this.forceUpdate(); Page.flush(); }); }
    no_(text) { return { title: '没有生效', text, info: true }; }
    componentWillUnmount() { clearTimeout(this.tm); }
    ui(A) {
      const u = this.state.u || {}, V = u.v || {}, d = u.d, r = {}, web = !!this.centerDialog;
      const put = o => this.setState(s => ({ u: { ...(s.u || {}), ...o } }));
      Object.keys(A).forEach(k => {
        const a = A[k];
        r[k] = () => a.title ? this.ask(k, { ...a, val: V[k] ?? a.val ?? '' }) : this.say(a.toast);
        if ('val' in a) r['v_' + k] = V[k] ?? a.val;
      });
      const end = v => {
        const stop = () => (d.power && !Adm.can(d.power) ? Adm.deny : d.who && Adm.other(d.who) || d.old && d.old()), off = no => put({ d: this.no_(no), err: '' }), no = stop(); if (no) return off(no);
        const t = String(v ?? '').trim();
        if (d.input && !d.opt && !t) return put({ err: d.need || '请先填写' });
        if (d.num) { const x = K.money(t), no = K.moneyErr(x); if (no) return put({ err: no }); v = x; }
        const bad = d.bad && d.bad(t); if (bad) return put({ err: bad }); // 自定义检查：返回提示文字就不关弹窗
        const go = () => { put({ d: null, err: '', v: { ...V, [u.k]: v } }); const r = d.fn && d.fn(v, u.sel); if (r && r.no) return r; if (d.log) Adm.log(...(typeof d.log === 'function' ? d.log(v, u.sel) : d.log)); }; // log：后台记一条操作日志
        const end = () => { if (d.done) d.done(v); if (d.toast) this.say(d.toast.replace('%s', v)); };
        if (!d.power && !d.turn) { go(); return end(); }
        this.forceUpdate(); this.turn(() => { const no = stop(); return no ? { no } : go(); }, r => (r && r.no ? off(r.no) : end()));
      };
      if (window.K && K.nav) r.nav = K.nav(this);
      if (window.Adm) { this.seenBy = Adm.id(); r.me = Adm.head(); r.ro = Adm.tip(); r.can = Adm.may; r.cant = !r.can; }
      const o = d && d.opts, sheet = o && !web, wait = !!this.run_;
      r.u = {
        toast: u.toast || '', open: !!d, title: d ? d.title : '', text: d ? d.text || '' : '', al: sheet ? 'flex-end' : 'center', w: sheet ? '100%' : web ? '420px' : '318px', pad: sheet ? '20px 20px 34px' : '22px', rad: sheet ? '22px 22px 0 0' : '18px', ta: web || (d && (d.input || d.sel)) ? 'left' : 'center',
        input: !!(d && d.input), val: u.val ?? '', ph: d ? d.ph || '' : '', onVal: e => put({ val: e.target.value, err: '' }), err: u.err || '',
        hasSel: !!(d && d.sel), sel: u.sel || '', sels: d && d.sel ? d.sel : [], onSel: e => put({ sel: e.target.value }),
        hasOpts: !!o, opts: (o || []).map(t => ({ t, m: t === u.val ? '✓' : '', c: d.red && d.red.includes(t) ? 'var(--danger-text)' : 'var(--ink)', go: () => end(t) })),
        showOk: !!d && !o && !d.go && !d.info, showGo: !!(d && d.go), goHref: d && d.go ? d.go : '#', ok: d ? wait ? '处理中…' : d.ok || '确定' : '', no: d && d.info ? '知道了' : '取消', okBg: d && d.danger ? 'var(--danger)' : 'var(--brand)',
        close: () => this.run_ || put({ d: null, err: '' }), yes: () => this.run_ || end(u.val)
      };
      return r;
    }
  }

  let page = null;
  Page.flush = () => { if (page) page.flush(); };

  /* 在页面脚本最后调用。初始参数来自 <html data-props='{"start":"voice"}'>，
   * 也可以写在网址里预览，例如 Chat.html?start=more 或 Chat.html?brand=%231F6670 */
  Page.mount = function (Component) {
    const props = { ...JSON.parse(document.documentElement.dataset.props || '{}'), ...Object.fromEntries(new URLSearchParams(location.search)) };
    const tpl = document.getElementById('view');
    page = new Component(props); page.at = sample.id();
    Page.now = page;
    page.tree = mountList(kids(tpl), page.renderVals(), document.body, tpl);
    const host = document.querySelector('.phone, .shell') || document.body;
    page.layerBox = document.createElement('div'); page.layerBox.className = 'k-layers';
    host.appendChild(page.layerBox);
    page.demoBox = document.createElement('div'); page.demoBox.className = 'k-demo';
    document.body.appendChild(page.demoBox);
    page.drawLayers(); keepFocus();
    document.addEventListener('focusin', note); document.addEventListener('pointerdown', note, true); document.addEventListener('keydown', onKey);
    // 手机键盘弹出后屏幕变矮，正在填的那一格和它下面的说明要看得见
    addEventListener('resize', () => { const a = document.activeElement; if (inApp && a && /^(INPUT|TEXTAREA)$/.test(a.tagName)) (a.closest('.k-field') || a).scrollIntoView({ block: 'nearest' }); });
    addEventListener('storage', () => { store.load(); applyLook(); if (page.at !== sample.id()) return location.reload(); page.forceUpdate(); });
    if (page.componentDidMount) page.componentDidMount();
    page.flush();
    addEventListener('pagehide', e => { if (!e.persisted && page.componentWillUnmount) page.componentWillUnmount(); });
  };

  Page.store = store;
  Page.turn = (fn, ready, calm) => (inside ? fn() : turn(fn, ready, calm));
  Page.solo = !locks;
  Page.mem = mem;
  Page.sample = sample;
  Page.look = applyLook;
  Page.size = size; // 放大字号后实际能用的宽高
  Page.render = (el, nodes) => patch(el, list(nodes)); // 不建页面，直接把 h() 结构放进某个节点，组件预览用
  Page.reset = () => { store.reset(); mem.reset(); try { Object.keys(localStorage).filter(k => k.startsWith('im-ui-demo-wd/')).forEach(k => localStorage.removeItem(k)); } catch (e) { /* 浏览器不让存，本来就没有 */ } applyLook(); };
  Page.inApp = inApp;
  window.Page = Page;
  window.h = h;
})();
