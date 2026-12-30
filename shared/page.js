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
 *
 * 状态写法：this.state、this.setState(对象或函数)，状态变了页面自动更新。
 */
(function () {
  'use strict';
  const HOLE = /\{\{\s*([^}]+?)\s*\}\}/g;
  const WHOLE = /^\{\{\s*([^}]+?)\s*\}\}$/;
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
    let ref = null, control = null, uncontrolled = null;

    [...node.attributes].forEach(({ name, value }) => {
      if (name.startsWith('data-on-')) return bind(name.slice(8), value);
      if (name === 'data-ref') { ref = value; return; }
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
        if (typeof fn !== 'function') return;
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
    const body = mountList(kids(node), scope, el, null);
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

  /* ---------- 页面基类 ---------- */

  class Page {
    constructor(props) { this.props = props || {}; this.state = {}; this.queue = []; }

    setState(change, done) {
      this.queue.push([change, done]);
      if (!this.waiting) { this.waiting = true; Promise.resolve().then(() => this.flush()); }
    }
    forceUpdate() { this.setState({}); }

    flush() {
      this.waiting = false;
      if (!this.view || !this.queue.length) return;
      const before = this.state, jobs = this.queue;
      this.queue = [];
      let next = before;
      jobs.forEach(([c]) => { const d = typeof c === 'function' ? c(next, this.props) : c; if (d) next = { ...next, ...d }; });
      this.state = next;
      this.view.update(this.renderVals());
      if (this.componentDidUpdate) this.componentDidUpdate(this.props, before);
      jobs.forEach(([, done]) => done && done());
    }

    renderVals() { return {}; }

    /* ----- 所有页面共用的提示、确认框、输入框、底部选单 -----
     * say('已保存')            底部浮出一条提示，2.2 秒后消失
     * ask('key', { title, text, ok, danger, input, opts, sel, go, info, fn, toast })
     * 样式在各页 HTML 末尾的 role="dialog" 和 role="status" 两段。
     * App 端：带 opts 时从底部弹出；网页和后台（centerDialog = true）：总在中间。 */
    say(t) {
      clearTimeout(this.tm);
      this.setState(s => ({ u: { ...(s.u || {}), toast: t } }));
      this.tm = setTimeout(() => this.setState(s => ({ u: { ...(s.u || {}), toast: '' } })), 2200);
    }
    ask(k, d) { this.setState(s => ({ u: { ...(s.u || {}), k, d, val: d.val ?? '', sel: d.sel ? d.sel[0] : '', err: '' } })); }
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
        const t = String(v ?? '').trim();
        if (d.input && !d.opt && !t) return put({ err: d.need || '请先填写' });
        if (d.num && !(parseFloat(t) > 0)) return put({ err: '请输入大于 0 的数字' });
        put({ d: null, err: '', v: { ...V, [u.k]: v } });
        if (d.fn) d.fn(v, u.sel);
        if (d.toast) this.say(d.toast.replace('%s', v));
      };
      const o = d && d.opts, sheet = o && !web;
      r.u = {
        toast: u.toast || '', open: !!d, title: d ? d.title : '', text: d ? d.text || '' : '', al: sheet ? 'flex-end' : 'center', w: sheet ? '100%' : web ? '420px' : '318px', pad: sheet ? '20px 20px 34px' : '22px', rad: sheet ? '22px 22px 0 0' : '18px', ta: web || (d && (d.input || d.sel)) ? 'left' : 'center',
        input: !!(d && d.input), val: u.val ?? '', ph: d ? d.ph || '' : '', onVal: e => put({ val: e.target.value, err: '' }), err: u.err || '',
        hasSel: !!(d && d.sel), sel: u.sel || '', sels: d && d.sel ? d.sel : [], onSel: e => put({ sel: e.target.value }),
        hasOpts: !!o, opts: (o || []).map(t => ({ t, m: t === u.val ? '✓' : '', c: d.red && d.red.includes(t) ? '#B93527' : '#24231F', go: () => end(t) })),
        showOk: !!d && !o && !d.go && !d.info, showGo: !!(d && d.go), goHref: d && d.go ? d.go : '#', ok: d ? d.ok || '确定' : '', no: d && d.info ? '知道了' : '取消', okBg: d && d.danger ? '#C23B2A' : (this.props.brand ?? '#27508C'),
        close: () => put({ d: null, err: '' }), yes: () => end(u.val)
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
    page = new Component(props);
    page.view = mountList(kids(tpl), page.renderVals(), document.body, tpl);
    if (page.componentDidMount) page.componentDidMount();
    page.flush();
    addEventListener('pagehide', e => { if (!e.persisted && page.componentWillUnmount) page.componentWillUnmount(); });
  };

  window.Page = Page;
})();
