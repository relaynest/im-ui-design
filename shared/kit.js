/*
 * 共用组件。每个函数返回一段 h() 结构，样式在 kit.css，颜色全部来自 tokens.css。
 * App 页面和电脑页面（网页版、后台）用同一套写法，尺寸由 kit.css 按 body 所在目录区分。
 */
(function () {
  'use strict';
  const K = {}, h = window.h, ICONS = window.ICONS || {};
  const arr = x => (Array.isArray(x) ? x : [x]);

  /* ---------- 基础 ---------- */
  K.icon = (name, size = 22, cls) => { const [a, html] = ICONS[name] || ICONS.file; return h('svg', { ...a, width: size, height: size, class: cls || null, 'aria-hidden': 'true', html }); };
  K.img = (src, size = 48, alt = '') => h('img.k-avatar', { src: src.includes('/') ? src : '../assets/avatars/' + src + '.svg', alt, style: `width:${size}px;height:${size}px` });
  // kind：primary 主按钮 / tint 浅蓝 / plain 灰 / danger 红 / text 文字按钮
  K.btn = (t, go, kind = 'primary', x = {}) => typeof go === 'string'
    ? h('a.k-btn.' + kind, { href: go, ...x }, t) : h('button.k-btn.' + kind, { type: 'button', onclick: x.disabled ? null : go, ...x }, t);
  K.btns = (...b) => h('div.k-btns', {}, b);
  K.tag = (t, kind = 'none') => h('span.k-tag.' + kind, {}, t); // ok 绿 / wait 黄 / bad 红 / info 蓝 / none 灰
  K.note = (...t) => h('p.k-note', {}, t);
  K.err = t => t && h('span.k-err', { role: 'alert' }, t);
  K.title = (t, right) => h('div.k-title', {}, h('span', {}, t), right);
  K.switch = (on, go, label, off) => h('button.k-switch', { type: 'button', role: 'switch', 'aria-checked': !!on, 'aria-label': label, disabled: !!off, onclick: go });
  K.badge = (n, muted) => n ? h('span.k-badge' + (muted ? '.muted' : ''), {}, String(n)) : null;
  K.bar = p => h('span.k-bar', { role: 'progressbar', 'aria-valuenow': Math.round(p), 'aria-valuemin': 0, 'aria-valuemax': 100 }, h('i', { style: `width:${p}%` }));
  // 提醒条：kind = info / wait / bad / ok
  K.tip = (t, kind = 'info', right) => h('div.k-tip.' + kind, { role: kind === 'bad' ? 'alert' : 'status' }, h('span', {}, t), right);

  /* ---------- 列表行 ----------
   * { t 标题, s 第二行, v 右侧文字, img 头像, icon 图标, go 函数或网址, sw 开关值, red, sel 勾选, right 右侧自定义, off 不可点 } */
  K.cell = c => {
    const inner = [
      'sel' in c ? h('span.k-check', { 'aria-hidden': 'true', class: c.sel ? 'on' : null }, c.sel ? K.icon('check-small', 16) : null) : null,
      c.img ? K.img(c.img, c.size || 42) : c.icon ? h('span.k-cell-ic', {}, K.icon(c.icon, 22)) : null,
      h('span.k-cell-main', {}, h('span.k-cell-t', { class: c.red ? 'red' : null }, c.t, c.tag), c.s && h('span.k-cell-s', { class: c.bad ? 'red' : null }, c.s)),
      c.v != null && c.v !== '' ? h('span.k-cell-v', {}, c.v) : null, c.right || null,
      'sw' in c ? K.switch(c.sw, c.go, c.label || String(c.t)) : null,
      c.go && !('sw' in c) && !('sel' in c) && !c.red && !c.noArrow ? K.icon('chevron-right', 18, 'k-arrow') : null
    ];
    const a = { key: c.key, 'data-p': c.pro ? '' : null, 'data-f': c.f || null, class: [c.s ? 'two' : '', c.off ? 'off' : ''].join(' ').trim() || null };
    if ('sw' in c || !c.go) return h('div.k-cell', a, inner);
    return typeof c.go === 'string' ? h('a.k-cell', { ...a, href: c.go }, inner)
      : h('button.k-cell', { ...a, type: 'button', onclick: c.off ? null : c.go, 'aria-disabled': c.off ? 'true' : null, 'aria-pressed': 'sel' in c ? !!c.sel : null, oncontextmenu: c.menu ? e => { e.preventDefault(); c.menu(e); } : null }, inner);
  };
  K.cells = (rows, title, note) => h('div.k-group', {}, title && h('div.k-group-t', {}, title), h('section.k-cells', {}, rows.filter(Boolean).map(r => (r.tag && r.a ? r : K.cell(r)))), note && K.note(note));
  K.kv = rows => h('section.k-cells.k-kv', {}, rows.filter(Boolean).map(([k, v, bad]) => h('div', {}, h('span', {}, k), h('span', { class: bad ? 'red' : null }, v))));
  // 设置行：左边名称和说明，右边控件
  K.set = (t, s, ctl) => h('div.k-set', {}, h('div', {}, h('span', {}, t), s && h('small', {}, s)), ctl);
  K.card = (...c) => h('section.k-card', {}, c);

  /* ---------- 表单 ----------
   * { label, value, on(v), ph, type, err, hint, right, opts 下拉, area 多行, off 不能改, keep 出错时说明也留着 } */
  K.field = f => {
    const a = { 'aria-label': f.label, value: f.value ?? '', placeholder: f.ph || '', disabled: !!f.off, 'aria-invalid': f.err ? 'true' : null };
    const set = e => f.on && f.on(e.target.value);
    const ctl = f.opts ? h('select', { ...a, placeholder: null, onchange: set }, f.opts.map(o => h('option', { value: arr(o)[0] }, arr(o)[1] ?? o)))
      : f.area ? h('textarea', { ...a, rows: f.area === true ? 3 : f.area, oninput: set })
      : h('input', { ...a, type: f.type || 'text', inputmode: f.mode, maxlength: f.max, autocomplete: 'off', oninput: set, onkeydown: f.enter ? e => { if (e.key === 'Enter' && !e.isComposing) f.enter(); } : null });
    return h('div.k-field', { class: f.err ? 'bad' : null }, h('label', {}, h('span.k-field-l', {}, f.label), h('span.k-field-c', {}, f.pre, ctl, f.right)), K.err(f.err), f.hint && (!f.err || f.keep) && h('span.k-hint', {}, f.hint));
  };
  K.form = (...f) => h('section.k-form', {}, f);
  K.seg = (list, cur, go) => h('div.k-seg', { role: 'tablist' }, list.map((t, i) => h('button', { type: 'button', role: 'tab', 'aria-selected': cur === i, onclick: () => go(i) }, t)));
  // 一排筛选：选中的为主色
  K.chips = (list, cur, go) => h('div.k-chips', { role: 'tablist' }, list.map(t => { const [v, l] = Array.isArray(t) ? t : [t, t]; return h('button', { type: 'button', role: 'tab', 'aria-selected': cur === v, onclick: () => go(v) }, l); }));
  K.search = (v, on, ph = '搜索') => h('label.k-search', {}, K.icon('search', 17), h('input', { 'aria-label': ph, value: v, placeholder: ph, oninput: e => on(e.target.value) }), v ? h('button', { type: 'button', 'aria-label': '清空', onclick: e => { e.preventDefault(); on(''); } }, K.icon('close-small', 16)) : null);
  K.agree = (on, go, ...t) => h('label.k-agree', {}, h('input', { type: 'checkbox', checked: on, onchange: e => go(e.target.checked) }), h('span', {}, t));

  /* 整块状态：空、失败、结果。kind 决定圆底颜色：info 蓝 / wait 黄 / bad 红 / ok 绿 / gray 灰 */
  K.state = s => h('div.k-state', { role: 'status' }, h('span.k-state-ic.' + (s.kind || 'gray'), {}, s.busy ? h('i.k-spin') : K.icon(s.icon || 'exclamation', 34)), h('strong', {}, s.t), s.s && h('span', {}, s.s), s.more, s.btns && h('div.k-state-b', {}, s.btns));
  K.steps = l => h('section.k-card.k-steps', {}, l.map(s => h('div', { class: s.bad ? 'bad' : s.on ? 'on' : null }, h('i'), h('div', {}, h('span', {}, s.t), s.s && h('small', {}, s.s)))));
  K.busy = t => h('div.k-busy', { role: 'status' }, h('i.k-spin'), t);

  /* 六位支付密码：电脑直接打字，手机用下方键盘 */
  K.pin = (v, on, err) => {
    const put = x => { const n = (v + x).replace(/\D/g, '').slice(0, 6); on(n); };
    return h('div.k-pin', {}, h('input', { type: 'password', inputmode: Page.inApp ? 'none' : 'numeric', 'aria-label': '六位支付密码', autocomplete: 'off', maxlength: 6, value: v, oninput: e => on(e.target.value.replace(/\D/g, '').slice(0, 6)) }),
      h('div.k-dots', { 'aria-hidden': 'true' }, [0, 1, 2, 3, 4, 5].map(i => h('span', { class: i === v.length ? 'cur' : null }, v[i] ? '●' : ''))), K.err(err),
      Page.inApp && h('div.k-keys', {}, [...'123456789'].concat(['', '0', '⌫']).map(k => k ? h('button', { type: 'button', 'aria-label': k === '⌫' ? '删除' : k, class: k === '⌫' ? 'del' : null, onclick: () => k === '⌫' ? on(v.slice(0, -1)) : put(k) }, k === '⌫' ? '删除' : k) : h('span'))));
  };

  /* ---------- 弹层 ---------- */
  const X = p => h('button.k-x', { type: 'button', 'aria-label': '关闭', onclick: () => p.close() }, K.icon('close', 22));
  const wrap = (p, o, cls, inner) => h('div.k-mask.' + cls, { onclick: e => { if (e.target === e.currentTarget && !o.lock) p.close(); } }, h('div.k-pop', { role: 'dialog', 'aria-modal': 'true', 'data-lock': o.lock ? '' : null, 'aria-label': o.title, tabindex: '-1', style: o.w ? `width:${o.w}px` : null }, inner));
  // 弹窗：App 从底部弹出，电脑在中间。lock = 点外面不关
  K.sheet = (p, o) => wrap(p, o, Page.inApp && !o.center ? 'bottom' : 'center', [h('header', {}, h('h2', {}, o.title), o.lock && !o.x ? null : X(p)), h('div.k-pop-b', {}, o.body), o.foot && h('footer', {}, o.foot)]);
  // 抽屉：电脑从右侧滑出；App 是整页
  K.drawer = (p, o) => Page.inApp ? K.page(p, o) : wrap(p, o, 'right', [h('header', {}, o.back && h('button.k-x', { type: 'button', 'aria-label': '返回', onclick: () => p.close() }, K.icon('back', 22)), h('h2', {}, o.title), X(p)), h('div.k-pop-b', {}, o.body), o.foot && h('footer', {}, o.foot)]);
  // App 整页弹层
  K.page = (p, o) => h('div.k-page', { role: 'dialog', 'aria-label': o.title, tabindex: '-1' }, K.navbar(o.title, () => p.close(), o.right), o.head, h('div.k-body', {}, o.body), o.foot && h('div.k-foot', {}, o.foot));
  // 长按、右键菜单
  K.menu = (p, title, items) => K.sheet(p, { title, w: 340, body: h('div.k-menu', {}, items.filter(Boolean).map(i => h('button', { type: 'button', class: i.red ? 'red' : null, disabled: !!i.off, onclick: () => { p.close(); i.go(); } }, h('span', {}, i.t), i.s && h('small', {}, i.s)))) });

  /* say() 和 ask() 的提示、确认框：整页用 h() 写的页面由这里画 */
  K.dialog = u => [u.open && h('div.k-mask.' + (u.al === 'flex-end' ? 'bottom' : 'center'), { key: 'u' }, h('div.k-pop.k-ask', { role: 'dialog', 'aria-modal': 'true', 'aria-label': u.title, tabindex: '-1' }, h('h2', {}, u.title), u.text && h('p', {}, u.text),
    u.hasSel && h('select.k-input', { 'aria-label': '原因', value: u.sel, onchange: u.onSel }, u.sels.map(o => h('option', { value: o }, o))), u.input && h('input.k-input', { 'aria-label': u.title, value: u.val, placeholder: u.ph, oninput: u.onVal }), K.err(u.err),
    u.hasOpts && h('div.k-menu', {}, u.opts.map(o => h('button', { type: 'button', style: 'color:' + o.c, onclick: o.go }, h('span', {}, o.t), h('span', {}, o.m)))),
    h('div.k-btns', {}, K.btn(u.no, u.close, 'plain'), u.showOk && K.btn(u.ok, u.yes, u.okBg.includes('danger') ? 'danger' : 'primary'), u.showGo && K.btn(u.ok, u.goHref)))),
    u.toast && h('div.k-toast', { key: 't', role: 'status' }, u.toast)].filter(Boolean);

  /* ---------- App 页面 ---------- */
  K.navbar = (title, back, right) => h('header.k-nav', {}, back ? (typeof back === 'string' ? h('a.k-nav-b', { href: back, 'aria-label': '返回' }, K.icon('back', 24)) : h('button.k-nav-b', { type: 'button', 'aria-label': '返回', onclick: back }, K.icon('back', 24))) : h('span.k-nav-b'), h('h1', {}, title), h('span.k-nav-r', {}, right));
  K.app = o => [K.navbar(o.title, o.back, o.right), o.head, h('div.k-body', { ref: o.ref }, o.body), o.foot && h('div.k-foot', {}, o.foot)];
  K.navLink = (t, go) => typeof go === 'string' ? h('a.k-link', { href: go }, t) : h('button.k-link', { type: 'button', onclick: go }, t);

  /* ---------- 表格（后台、网页版） ----------
   * cols: ['名称', { t:'金额', al:'right', w:'12%' }]，rows: [[单元格…]]，单元格可以是文字、{ t, c 标签颜色, i 头像 } 或 h() */
  K.table = (cols, rows, o = {}) => h('div.k-table', {}, h('table.t', { 'aria-label': o.label || '列表', style: `min-width:${o.min || 760}px` },
    h('thead', {}, h('tr', {}, cols.map(c => h('th', { scope: 'col', style: (c.w ? `width:${c.w};` : '') + (c.al ? `text-align:${c.al}` : '') || null }, c.t ?? c)))),
    h('tbody', {}, rows.map(r => h('tr', { key: r.key, class: r.bad ? 'bad' : r.on ? 'on' : null }, (r.c || r).map((c, i) => h('td', { style: cols[i] && cols[i].al ? `text-align:${cols[i].al}` : null }, c == null || c === '' ? '—' : c.a ? c : c.t != null ? h('span.k-tc', {}, c.i && K.img(c.i, 34), c.c ? K.tag(c.t, c.c) : c.t) : c)))))),
    !rows.length && h('p.k-empty', {}, o.empty || '没有符合条件的内容'));
  K.ops = l => h('span.k-ops', {}, l.filter(Boolean).map(o => typeof o.go === 'string' ? h('a', { href: o.go }, o.t) : h('button', { type: 'button', class: o.red ? 'red' : null, disabled: !!o.off, title: o.off || null, onclick: o.go }, o.t)));
  K.toolbar = (...c) => h('div.k-toolbar', {}, c);
  K.select = (label, v, opts, on, off) => h('select.k-select', { 'aria-label': label, value: v, disabled: !!off, onchange: e => on(e.target.value) }, opts.map(o => h('option', { value: arr(o)[0] }, arr(o)[1] ?? o)));
  K.input = (label, v, on, x = {}) => h('input.k-input', { 'aria-label': label, value: v, placeholder: x.ph || label, oninput: e => on(e.target.value), ...x, ph: null });

  /* ---------- 后台菜单和页面框架 ---------- */
  /* 六类入口。每项 [文件, 名称, 标志, 哪些岗位有]：标志 1 是设计提案，'b' 只有示例品牌乙有；m 表示平时收在「更多」里，用不上不打扰；s 只在系统管理员的菜单里收起 */
  const ALL = ['cs', 'fin', 'acc', 'ops', 'sup'], CS = ['cs', 'sup'], FIN = ['fin', 'acc'], OPS = ['ops', 'sup'], SUP = ['sup'], FS = ['fin', 'acc', 'sup'];
  const MENU = [
    ['', [['AdmHome', '首页', 0, ALL]]],
    ['用户管理', [['AdmUsers', '用户', 0, ALL], ['AdmImport', '新增和导入', 0, CS], ['AdmKyc', '实名审核', 0, CS], ['AdmFeedback', '反馈和申诉', 0, CS], ['AdmReports', '举报处理', 0, CS], ['AdmBans', '封禁记录', 0, CS], ['AdmAudit', '查聊天记录', 0, CS], ['AdmMoments', '动态审核', 1, CS]]],
    ['群聊管理', [['AdmGroups', '群聊', 0, CS], ['AdmFriend', '群内加好友权限', 'b', SUP], ['AdmWords', '敏感词', 0, CS]]],
    ['财务管理', [['AdmRecharge', '人工充值', 0, FIN], ['AdmTopup', '充值审核', 0, FIN], ['AdmWithdraw', '提现打款', 0, FIN], ['AdmTrades', '交易流水', 0, FS], ['AdmAdjust', '资金调整', 0, FIN], ['AdmLimits', '额度设置', 0, FS], ['AdmFunds', '资金对账', 0, FIN, 'm'], ['AdmFreeze', '冻结申请', 0, FIN, 'm'], ['AdmAccounts', '收付款账户', 0, FIN, 'm'], ['AdmPackets', '红包管理', 0, FS, 'm'], ['AdmRisk', '风控规则', 1, ['fin'], 'm']]],
    ['运营管理', [['AdmNotice', '系统通知', 0, OPS], ['AdmInvite', '邀请码', 0, OPS], ['AdmCheckin', '签到', 0, ['ops', 'fin', 'acc', 'sup']], ['AdmApps', '工作台应用', 0, OPS], ['AdmVersion', '版本更新', 0, OPS], ['AdmServices', '服务号', 1, OPS], ['AdmStats', '数据统计', 0, ['ops', 'sup', 'fin'], 'm']]],
    ['系统设置', [['AdmHealth', '第三方服务', 0, SUP], ['AdmLines', '线路配置', 0, SUP], ['AdmSettings', '注册和参数', 0, SUP, 's'], ['AdmFeatures', '功能开关和品牌', 0, SUP, 's'], ['AdmAdmins', '管理员和登录安全', 0, SUP, 's'], ['AdmRoles', '角色权限', 0, SUP, 's'], ['AdmLogs', '操作日志', 0, SUP, 's']]]
  ];
  /* 系统管理员常用的是系统设置，排在首页下面；其他岗位还是上面的顺序 */
  const menu = () => (Adm.sup ? [MENU[0], MENU[5], ...MENU.slice(1, 5)] : MENU);
  const SUB = { AdmUser: 'AdmUsers', AdmGroup: 'AdmGroups', AdmTrade: 'AdmTrades', AdmPacket: 'AdmPackets', AdmPayout: 'AdmWithdraw' }, ITEM = f => MENU.flatMap(g => g[1]).find(x => x[0] === (SUB[f] || f));
  K.MENU = MENU;
  const LOGS = 'AdmLogs.html';
  /* 后台演示身份：只存这一处（Page.store 的 adm），页头、菜单、权限判断、操作记录都从这里取。
   * 默认是客服，换页面不会变，只能在演示面板里换。系统管理员就是超级管理员 */
  const STAFF = { cs: ['小何（客服）', 'lotus', 31], fin: ['陈立（财务主管）', 'moon', 18], acc: ['许静（财务）', 'cat', 19], ops: ['阿明（运营）', 'tea', 22], sup: ['系统管理员', 'koi', 5] };
  window.Adm = {
    id: () => { Page.store.load(); const v = Page.store.get('adm', 'cs'); return STAFF[v] ? v : 'cs'; }, // 每次重新读，别的标签页换了身份马上算数
    set: v => Page.store.set('adm', v),
    get name() { return STAFF[Adm.id()][0]; },
    get who() { return Adm.name.split('（')[0]; },
    get sup() { return Adm.id() === 'sup'; },
    head: () => h('a.adm-me', { href: LOGS }, K.img(STAFF[Adm.id()][1], 32), Adm.name)
  };
  /* 当前身份平时管不管这一页。资金页按 POWER 真的拦住，其他页只在演示面板里说明 */
  const offDuty = f => { const m = ITEM(f), who = m && m[3]; return who && !who.includes(Adm.id()) ? '这一页平时由' + names(who) + '处理。' + (FUND[f] || CONF.includes(f) ? '其他身份只能看，不能操作。' : '原型照常显示，方便看设计。') : ''; };
  /* 资金权限，和「角色权限」页的表一致：系统管理员也不能动钱。红包和转账额度跟风控规则一样，只有财务主管能改
   *   Adm.can('payout')           现在能不能做，每次重新读身份和登录状态
   *   Adm.deny                    不能做时弹窗里写的话
   *   this.ask(k, { power, old }) 确认前再查一次：没有权限、或 old() 说已经变了，就不执行 fn
   * 演示用的划分，业务定了再改：entry 零钱和充值的开关、充值上限，只有系统管理员（超级管理员）能改，能审核充值不等于能改开关；limit 红包和转账额度，recon 确认对账，bonus 补发签到奖励，apply 运营提交处理申请，sign 签到规则。改规则和补发互不包含；user 处理账号、群、实名、申诉和举报；notice 发系统通知；conf 改第三方服务、线路和其他系统设置 */
  const POWER = { trade: ['sup', 'fin', 'acc'], topup: ['fin', 'acc'], payout: ['fin', 'acc'], adjust: ['fin', 'acc'], freeze: ['fin'], rule: ['fin'], limit: ['fin'], recon: ['fin', 'acc'], bonus: ['fin', 'acc'], apply: ['ops'], sign: ['sup'], entry: ['sup'], user: ['cs', 'sup'], notice: ['ops', 'sup'], conf: ['sup'] };
  const CONF = ['AdmHealth', 'AdmLines', 'AdmSettings', 'AdmFeatures', 'AdmAdmins', 'AdmRoles']; // 系统设置：别的岗位直接打开也只能看，改不了
  const FUND = { AdmRecharge: 'adjust', AdmTopup: 'topup', AdmWithdraw: 'payout', AdmPayout: 'payout', AdmAdjust: 'adjust', AdmFunds: 'recon', AdmAccounts: 'adjust', AdmTrades: 'trade', AdmTrade: 'topup', AdmPackets: 'trade', AdmPacket: 'trade', AdmFreeze: 'freeze', AdmRisk: 'rule', AdmLimits: 'limit' };
  const names = l => l.map(k => STAFF[k][0]).join('、'), here = () => FUND[location.pathname.split('/').pop().replace('.html', '')];
  Object.defineProperties(Adm, Object.getOwnPropertyDescriptors({
    can: k => !Page.mem.get('gate', '') && POWER[k].includes(Adm.id()),
    get deny() { return Page.mem.get('gate', '') ? '登录状态已经变了，这次没有改动。请重新登录后再试。' : '现在的身份是' + Adm.name + '，没有这项权限。这次没有改动。'; },
    /* 点确认的人和轮到时的人是不是同一个。不是就返回一句话：两个人都有权限也不能接着办，免得记到后一个人名下 */
    other: who => (who === Adm.id() ? '' : '操作的人换了：点的时候是' + STAFF[who][0] + '，现在是' + Adm.name + '。这次没有改动，请现在的人重新核对、重新确认。'),
    staff: id => STAFF[id][0].split('（')[0],
    /* 这一页在不在现在这个岗位的菜单里 */
    sees: f => { const m = ITEM(f); return !!m && m[3].includes(Adm.id()) && (m[2] !== 'b' || Page.sample.id() === 'b'); },
    title: f => (SUBT[f] || (ITEM(f) || [])[1] || ''),
    /* 去某一条记录：带上编号、现在的示例品牌和回来的地方。here 是回来时的网址，例如 AdmFeedback.html?k=3 */
    to(f, o = {}, here) { const q = Object.entries({ ...o, b: Page.sample.id() || 'a', ...(here ? { back: here } : {}) }).filter(([, v]) => v !== undefined && v !== '').map(([k, v]) => k + '=' + encodeURIComponent(v)); return f + '.html?' + q.join('&'); },
    /* 现在这一页的网址，回来时还原条件、页码和选中的那一条 */
    here(o = {}) { const q = new URLSearchParams(location.search); q.delete('back'); Object.entries({ ...o, keep: 1 }).forEach(([k, v]) => (v === '' || v == null ? q.delete(k) : q.set(k, v))); const b = Adm.backTo(); if (b && b.length < 300) q.set('back', b); return location.pathname.split('/').pop() + '?' + q; },
    backTo: () => { const b = new URLSearchParams(location.search).get('back') || ''; return /^Adm[A-Za-z]+\.html(\?[^<>"'\s]*)?$/.test(b) ? b : ''; },
    /* 网址里的编号是不是这个示例品牌的。不是就返回一句话，不拿同名的顶替 */
    wrong: () => { const b = new URLSearchParams(location.search).get('b'); return b && (b === 'b') !== (Page.sample.id() === 'b') ? '这条记录属于示例品牌' + (b === 'b' ? '乙' : '甲') + '，现在看的是示例品牌' + (Page.sample.id() ? '乙' : '甲') + '，两边不通用。' : ''; },
    /* 列表的条件、页码和滚动位置：从详情回来、刷新时还原；从菜单点进来是新的。返回 { init, save(要记的) } */
    keep(name) {
      const M = Page.sample.of(Page.mem), k = 'ls-' + name, nav = (performance.getEntriesByType('navigation')[0] || {}).type, on = nav === 'reload' || nav === 'back_forward' || new URLSearchParams(location.search).has('keep'), o = (on && M.get(k, null)) || {};
      if (!Adm.kept) { Adm.kept = 1; const box = () => document.querySelector('.adm-in'); addEventListener('pagehide', () => M.set(k + '-y', [scrollY, (box() || {}).scrollTop || 0])); if (on) addEventListener('load', () => { const [y, z] = M.get(k + '-y', [0, 0]); scrollTo(0, y); if (box()) box().scrollTop = z; }); }
      return { init: o, save: x => M.set(k, x) };
    },
    /* 这一页的按钮出不出现；不是资金页的都出现 */
    get may() { const k = here(); return !k || Adm.can(k); },
    /* 资金页顶上的一句说明，有权限时不出现 */
    tip: () => { const k = here(); return k && !Adm.can(k) && K.tip('你现在是' + Adm.name + '，' + (k === 'trade' ? '没有查看交易流水的权限，这里只展示示例，不能导出。' : '这一页只能看。') + '有权限的是' + names(POWER[k]) + '。', 'info'); },
    /* 系统设置页：不是系统管理员就只能看 */
    conf: () => !Adm.can('conf') && K.tip('你现在是' + Adm.name + '，这一页只能看。能改的是系统管理员。', 'info'),
    /* 操作日志：写一条，「操作日志」页马上能按日期、操作人查到。甲、乙各记各的，只增不改。示例里今天固定是 12-28，时间依次往后排，after 是不能早于的时间（例如用户提交的时间）。返回这一条的时间 */
    log(what, obj = '', text = '', as = Adm.id(), after = '') {
      const S = Page.sample.of(Page.store); S.load(); const l = S.get('adm-log', []), sec = t => (t ? (+t.slice(6, 8) - 10) * 3600 + +t.slice(9, 11) * 60 + (+t.slice(12, 14) || 0) : -1), s = Math.max(1920 + l.length * 7, l.length ? sec(l[0].c[0]) + 7 : 0, after ? sec(after) + 60 : 0), p = n => String(n).padStart(2, '0'), at = '12-28 ' + p(10 + Math.floor(s / 3600)) + ':' + p(Math.floor(s / 60) % 60) + ':' + p(s % 60);
      S.set('adm-log', [{ k: 'x' + l.length, c: [at, STAFF[as][0].split('（')[0], what, obj, text, '10.2.0.' + STAFF[as][2]] }, ...l]); return at.slice(0, 11);
    },
    /* 充值待办有几笔：5 笔固定示例里没处理的，加上用户提交、等核对的（../shared/topup-todo.js 里是同一个算法） */
    topups: () => 5 - Object.keys(Page.sample.of(Page.store).get('adm-topup', { done: {} }).done).length + Page.sample.of(Page.store, 1).get('topups', []).filter(o => o.st === 'wait').length,
    logs: () => Page.sample.of(Page.store).get('adm-log', []),
    /* 示例里其他人的提现单，一开始是什么状态。单子的内容在 payout.js */
    PAYS: { TX20261227223814052: 'a', TX20261228091006318: 'a', TX20261228092641770: 'a', TX20261228094127905: 'a', TX20261228100233146: 'a', TX20261228084711903: 'p', TX20261228085920477: 'p', TX20261227162008631: 'done' },
    /* 提现单各有几笔：a 待审核、p 待打款、z 已结束、n 等财务处理（a + p）。菜单、数据概览、提现页的标签都从这里取，按品牌分开 */
    payouts() {
      const S = Page.sample.of(Page.store, 1); S.load(); const q = S.get('wdq', {}), r = { a: 0, p: 0, z: 0 };
      Object.entries(Adm.PAYS).map(([id, st]) => (q[id] || {}).st || st).concat([S.get('wd', { st: 'a' })].concat(S.get('wds', [])).map(o => o.st)).forEach(st => r[st === 'a' || st === 'p' ? st : 'z']++);
      return { ...r, n: r.a + r.p };
    },
    /* 资金页的列表：处理结果存一份，各标签页一致，甲、乙分开。one 取这一行现在的样子 */
    book(key, rows) {
      const S = Page.sample.of(Page.store), all = () => S.get('adm-' + key, rows), save = l => S.set('adm-' + key, l), one = k => all().find(r => r.k === k);
      return { all, one, set: (k, i, v) => save(all().map(x => (x.k === k ? { ...x, c: x.c.map((c, j) => (j === i ? v : c)) } : x))), put: (r, i, v) => save(all().map(x => (x.k === r.k ? { ...x, c: x.c.map((c, j) => (j === i ? v : c)) } : x))), add: (c, x) => save([{ k: 'n' + Date.now() + all().length, c, ...x }, ...all()]), old: r => (JSON.stringify(one(r.k)) !== JSON.stringify(r) ? '这一条刚刚在别处改过，这次没有改动。请重新核对。' : '') };
    }
  }));
  const LOGO = '<rect width="96" height="96" rx="22" fill="#FBFAF6"></rect><path d="M16 47a32 32 0 0 1 64 0H66a18 18 0 0 0-36 0z" fill="var(--brand)"></path><path d="M16 52h14a18 18 0 0 0 36 0h14a32 32 0 0 1-32 32c-5.500 0-10.700-1.400-15.200-3.800L18.500 85.500l4.200-14C18.500 66.100 16 59.300 16 52z" fill="#8FAEDA"></path><path d="M37.500 47a10.500 10.500 0 0 1 21 0z" fill="#C23B2A"></path>';
  const TABS = [['Main', '消息', 'tab-message'], ['Contacts', '通讯录', 'tab-contacts'], ['Discover', '发现', 'tab-discover'], ['Me', '我', 'tab-me']];
  const RAIL = [['WebChat', '消息', 'chat-bubble'], ['WebContacts', '通讯录', 'contacts-book'], ['WebMoments', '动态', 'image', 1], ['WebWallet', '钱包', 'wallet'], ['WebSettings', '设置', 'settings']];
  const WSUB = { WebPay: 'WebChat', WebBills: 'WebWallet', WebStates: 'WebSettings', WebBroadcast: 'WebContacts' };
  let menuOpen = false; const moreOpen = {}; // 每一类的「更多」各记各的
  /* 菜单右边的数字：只在自己能办的项上出现 */
  const pend = (k, n) => () => { if (!Adm.can('user')) return 0; const S = Page.sample.of(Page.store); S.load(); return n - Object.values(S.get(k, {})).filter(x => x.res).length; };
  const COUNT = { AdmTopup: () => (Adm.can('topup') ? Adm.topups() : 0), AdmWithdraw: () => (Adm.can('payout') ? Adm.payouts().n : 0), AdmKyc: pend('adm-ky', 6), AdmFeedback: pend('adm-fb', 5), AdmReports: pend('adm-rp', 5) };
  const SUBT = { AdmUser: '用户详情', AdmGroup: '群详情', AdmTrade: '交易详情', AdmPacket: '领取明细', AdmPayout: '提现打款' };
  /* 后台整页状态：登录过期、没有权限。任何一页都能在演示面板里切换 */
  const GATE = { out: ['登录已过期', '太久没有操作，请重新登录。没保存的修改不会生效。'], no: ['没有权限看这一页', '请联系系统管理员开通。'] };
  K.nav = p => {
    const file = location.pathname.split('/').pop().replace('.html', ''), cur = SUB[file] || file;
    const n = window.Chats ? Chats.unread() : 0;
    if (Page.inApp) return TABS.map(([k, t, i]) => h('a', { href: k + '.html', 'aria-current': k === cur ? 'page' : null }, K.icon(k === cur ? i + '-active' : i, 24), t, k === 'Main' && n > 0 && h('span', {}, n > 99 ? '99+' : n)));
    if (/\/web\//.test(location.pathname)) return [h('a.rail-me', { href: 'WebSettings.html' }, h('img', { alt: '我的头像', src: '../assets/avatars/koi.svg' })), RAIL.map(([k, t, i, pro]) => h('a', { href: k + '.html', 'data-p': pro === 1 && k !== cur ? '' : null, 'data-f': k === 'WebWallet' ? 'wallet' : null, 'aria-current': k === (WSUB[cur] || cur) ? 'page' : null }, K.icon(i, 24), t, k === 'WebChat' && n > 0 && h('span', {}, n > 99 ? '99+' : n))), h('span.k-grow'), h('a', { href: 'WebLogin.html' }, '退出')];
    if (!/\/admin\//.test(location.pathname)) return null;
    const gate = Page.mem.get('gate', '');
    return [gate && h('div.adm-gate', { role: 'alertdialog', 'aria-label': GATE[gate][0] }, h('div', {}, K.state({ kind: gate === 'out' ? 'wait' : 'gray', icon: 'lock', t: GATE[gate][0], s: GATE[gate][1], btns: gate === 'out' ? K.btn('重新登录', () => { Page.mem.set('gate', ''); location.href = 'AdmLogin.html'; }) : K.btn('回到首页', () => { Page.mem.set('gate', ''); location.href = 'AdmHome.html'; }, 'plain') }))), h('div.adm-logo', {}, h('svg', { role: 'img', 'aria-label': '应用 Logo', width: 36, height: 36, viewBox: '0 0 96 96', html: LOGO }), h('strong', {}, '管理后台'), h('button.adm-more', { type: 'button', 'aria-expanded': menuOpen, onclick: () => { menuOpen = !menuOpen; p.forceUpdate(); } }, menuOpen ? '收起菜单' : '全部菜单')),
      h('div.adm-links', { class: menuOpen ? 'open' : null }, menu().map(([g, l]) => {
        const see = l.filter(x => (x[3].includes(Adm.id()) && (x[2] !== 'b' || Page.sample.id() === 'b')) || x[0] === cur), link = ([k, t, pro]) => { const n = COUNT[k] ? COUNT[k]() : 0; return h('a', { key: k, href: k + '.html', 'data-p': pro === 1 && k !== cur ? '' : null, 'aria-current': k === cur ? 'page' : null }, h('span', {}, t), n ? h('b', {}, n) : null); };
        const fold = x => x[4] === 'm' || (x[4] === 's' && Adm.sup), main = see.filter(x => !fold(x)), rest = see.filter(fold), open = moreOpen[g] ?? rest.some(x => x[0] === cur);
        return see.length > 0 && [g && h('div.adm-group', {}, g), main.map(link), rest.length > 0 && h('button.adm-rest', { type: 'button', 'aria-expanded': open, onclick: () => { moreOpen[g] = !open; p.forceUpdate(); } }, '更多', K.icon(open ? 'chevron-down' : 'chevron-right', 16)), (open ? rest : rest.filter(x => x[0] === cur)).map(link)]; // 收起来时，正在看的这一页还留着
      }))];
  };
  /* 后台页面：放在 <main class="adm-main" data-slot="view"> 里 */
  K.back = () => { const b = Adm.backTo(); return b && h('a.adm-back', { href: b }, K.icon('back', 18), '回到' + Adm.title(b.split('.')[0])); };
  K.admin = o => [h('header.adm-head', {}, h('h1', {}, o.title), K.tag('示例数据', 'wait'), h('span.k-grow'), o.right, Adm.head()), h('div.adm-body', {}, K.back(), Adm.tip(), o.body)];
  /* 找不到这条记录：说清楚，不拿别的顶替 */
  K.lost = (t, s, to, name) => h('section.k-card', {}, K.state({ icon: 'search', t, s, btns: K.btn(name, to, 'plain') }));
  /* 分页：total 条，每页 n 条 */
  K.pages = (total, pg, go, n = 8) => { const m = Math.max(1, Math.ceil(total / n)), b = (t, x, a) => h('button', { type: 'button', 'aria-label': a || t, 'aria-current': t === String(pg) ? 'page' : null, disabled: x < 1 || x > m, onclick: () => go(x) }, t); return h('div.adm-pages', {}, b('上一页', pg - 1), Array.from({ length: m }, (_, i) => b(String(i + 1), i + 1, '第 ' + (i + 1) + ' 页')), b('下一页', pg + 1)); };
  /* 可以收起的一段：平时只看一行说明，点开才展开 */
  K.fold = (t, s, open, go, body) => h('section.k-card.adm-set.adm-fold', {}, h('button', { type: 'button', 'aria-expanded': !!open, onclick: go }, h('span', {}, h('b', {}, t), s && h('small', {}, s)), K.icon(open ? 'chevron-down' : 'chevron-right', 18)), !!open && body);

  /* ---------- 演示面板 ----------
   * 不属于设计稿，只给看稿的人切换状态。页面里写 demo() 返回 [[名称, 选项, 当前值, 函数]…]。
   * 网址加 ?clean=1 可隐藏；总览里的缩略图不显示。 */
  let open = innerWidth >= 1000 && Page.inApp;
  const quiet = /[?&]clean=1/.test(location.search) || window.top !== window;
  const pick = (label, opts, cur, go) => h('div.k-demo-r', {}, h('span', {}, label), h('div', {}, opts.map(o => { const [v, t] = Array.isArray(o) ? o : [o, o]; return h('button', { type: 'button', 'aria-pressed': v === cur, onclick: () => go(v) }, t); })));
  K.demo = p => {
    if (quiet) return null;
    const S = Page.store, look = (k, v) => { S.set(k, v); Page.look(); p.forceUpdate(); }, own = p.demo ? p.demo() : [];
    return [h('button.k-demo-b', { type: 'button', 'aria-expanded': open, onclick: () => { open = !open; p.forceUpdate(); } }, open ? '收起' : '演示'),
      open && h('div.k-demo-p', { role: 'region', 'aria-label': '演示状态' }, h('strong', {}, '演示状态'), h('small', {}, '只用来看不同情况，不是界面的一部分'), own.filter(Boolean).map(r => pick(...r)),
        /\/admin\/(?!AdmLogin)/.test(location.pathname) && [pick('我的身份', Object.keys(STAFF).map(k => [k, STAFF[k][0]]), Adm.id(), v => { Adm.set(v); p.forceUpdate(); }), offDuty(location.pathname.split('/').pop().replace('.html', '')) && h('small', {}, offDuty(location.pathname.split('/').pop().replace('.html', '')))],
        /\/admin\/(?!AdmLogin)/.test(location.pathname) && pick('登录状态', [['', '正常'], ['out', '登录过期'], ['no', '不能看这一页']], Page.mem.get('gate', ''), v => { Page.mem.set('gate', v); p.forceUpdate(); }),
        pick('外观', [['light', '浅色'], ['dark', '深色']], S.get('theme', 'light'), v => look('theme', v)),
        pick('主色', [['', '青花蓝'], ['teal', '孔雀绿'], ['violet', '藤紫']], S.get('brand', ''), v => look('brand', v)),
        (window.Friend || window.Acct || /\/admin\//.test(location.pathname)) && pick('示例品牌', [['', '甲（默认）'], ['b', '乙']], Page.sample.id(), v => { Page.sample.set(v); p.forceUpdate(); }),
        pick('设计提案', [[false, '隐藏'], [true, '显示']], !!Feat.get('proposal'), v => { Feat.set('proposal', v); p.forceUpdate(); }),
        Page.inApp && pick('字号', [[0.9, '小'], [1, '标准'], [1.15, '大'], [1.3, '特大']], S.get('fs', 1), v => look('fs', v)))];
  };

  /* ---------- 功能开关 ----------
   * 后台「功能开关和品牌」里改，App 和网页版读同一份 */
  // 零钱另有一个按品牌分开的总开关，在「参数设置」里（params.wallet）。两处都开着才算开，Feat.get 已经合在一起；Feat.all 只是这一页存的值
  // 界面上：带 data-f="wallet" 的入口关掉后自动隐藏（kit.css），直接打开关掉的页面显示「暂未开放」
  const FEAT = { proposal: false, videoResume: false, videoMax: 500, voiceSave: false, seen: true, checkin: true, workbench: true, broadcast: true, wallet: true, packet: true, transfer: true };
  const PAGES = { wallet: ['零钱', 'Wallet Balance TopUp TopUpPay TopUpPin Withdraw WithdrawDone PayoutAccounts Cards AddCard ReceiveCode PayCode WebWallet'], packet: ['红包', 'SendPacket'], transfer: ['转账', 'Transfer TransferPin ElderTransfer'] };
  /* 页面里写 keep()：返回真时照常显示，例如上一笔还没查清、看收到的转账 */
  K.closed = p => { const f = location.pathname.split('/').pop().replace('.html', ''), k = Object.keys(PAGES).find(k => PAGES[k][1].split(' ').includes(f)); return k && !Feat.get(k) && !(p.keep && p.keep()) ? PAGES[k][0] : ''; };
  K.closedView = t => { const web = !Page.inApp, big = /Elder/.test(location.pathname), home = web ? 'WebChat.html' : big ? 'Elder.html' : 'Main.html', left = t === '零钱' && window.TopUp && TopUp.left(); return h('div.k-closed', { key: 'closed' }, !web && K.navbar(t, home), h('div.k-body', {}, !left && h('span.k-grow'), K.state({ icon: 'lock', t: t + '暂未开放', s: '平台现在没有开启这个功能。', btns: K.btn('回到消息', home, 'tint') }), left ? h('div.k-left', {}, left) : h('span.k-grow', { style: 'flex:2' }))); };
  window.Feat = { pro: () => document.documentElement.hasAttribute('data-pro'), get: k => (k === 'wallet' && Page.sample.of(Page.store, 1).get('params', {}).wallet === '关闭' ? false : Feat.all()[k]), all: () => ({ ...FEAT, ...Page.store.get('feat', {}) }), set: (k, v) => { Page.store.set('feat', { ...Page.store.get('feat', {}), [k]: v }); Page.look(); } };

  /* 草稿：只记自己改过的项，其他一律现读，保存时才不会把别人刚改的写回去。L 是现在的值 { 项: 值 }，seen 是改的那一刻屏幕上的值
   *   put(项, 屏幕上的文字, 读出来的值, seen)   改了一项。改回当时看到的值就等于没改
   *   text(项, L)    输入框里显示什么；没有草稿返回 undefined，显示 L 的
   *   on(项, L)      这一项真的要改吗；keys(L) 全部要改的项
   *   was(项)        我开始改这一项时，整份内容是什么样
   *   settle(L)      和最新的已经一样的项到此结束。页面每次画之前调一次
   *   clash(项, L)   这一项别处也改过；moved(L) 我开始改之后，别处改了哪几项（不含我也在改的），[项, 原来, 现在]
   * 数组、对象按内容比较。none 是「没有这一项」时当成什么，名单这类一条一项的用 false */
  const same = (a, b) => a === b || (!!a && !!b && typeof a === 'object' && typeof b === 'object' && Array.isArray(a) === Array.isArray(b) && Object.keys(a).length === Object.keys(b).length && Object.keys(a).every(k => k in b && same(a[k], b[k])));
  K.draft = none => {
    let f = {}, n = 0;
    const at = (o, k) => (k in o ? o[k] : none), own = {
      put(k, x, v, seen) { const o = f[k], old = o && !same(o.v, o.saw); f[k] = { was: old ? o.was : seen, n: old ? o.n : ++n, x, v, saw: at(seen, k) }; },
      on: (k, L) => !!f[k] && !same(f[k].v, f[k].saw) && !same(f[k].v, at(L, k)),
      text: (k, L) => (f[k] && (!same(f[k].v, f[k].saw) || same(f[k].saw, at(L, k))) ? f[k].x : undefined),
      val: (k, L) => (own.on(k, L) ? f[k].v : at(L, k)),
      was: k => (f[k] ? f[k].was : null), keys: L => Object.keys(f).filter(k => own.on(k, L)), clash: (k, L) => own.on(k, L) && !same(at(f[k].was, k), at(L, k)),
      moved(L) { const mine = own.keys(L), a = mine.map(k => f[k]).sort((x, y) => x.n - y.n)[0]; return a ? Object.keys({ ...a.was, ...L }).filter(k => !mine.includes(k) && !same(at(a.was, k), at(L, k))).map(k => [k, at(a.was, k), at(L, k)]) : []; },
      /* 我改的和最新的已经一样：这一项到此结束，以后别人再改也不会带回来。其他没存的不动。只在按最新内容画完页面、或明确说「没有修改」时调用，读值的函数不调 */
      settle(L) { Object.keys(f).forEach(k => { const o = f[k]; if (!same(o.v, o.saw) && same(o.v, at(L, k))) f[k] = { ...o, was: L, saw: o.v }; }); return L; },
      merge: L => ({ ...L, ...Object.fromEntries(own.keys(L).map(k => [k, f[k].v])) }),
      drop: k => { delete f[k]; }, clear: () => { f = {}; },
      /* 只看其中几项：一页分成几组、各组自己保存时用。草稿还是同一份，存一组不动另一组 */
      part: ks => ({ ...own, keys: L => own.keys(L).filter(k => ks.includes(k)), merge: L => ({ ...L, ...Object.fromEntries(own.keys(L).filter(k => ks.includes(k)).map(k => [k, f[k].v])) }), moved: L => (own.keys(L).some(k => ks.includes(k)) ? own.moved(L).filter(m => ks.includes(m[0])) : []), clear: () => ks.forEach(own.drop) })
    };
    return own;
  };
  K.draft.same = same;
  /* 设置页保存前的确认和核对，配合 K.draft。画面上的和最新的不一样、或同一项两边都改了，先停下来，再点一次才保存
   * o：d 草稿，live() 现读，name(项)，word(项, 值)，row(项, 原来, 现在) 可不写，wrong(合并后的, 页面) 哪里不对，set(要写的几项)，log(说明)，title、ok、done 文字，note(合并后的)，no(要写的几项) 返回一句话就不保存，denied(要写的几项) 没保存之后做什么
   *   layers 里写 sv: () => K.review(this, o)，打开前 this.setState({ rv: null })
   *   演示：state.out 是 fail 先失败一次，old 先替别人改一项（从 sample 里挑），再走同一套核对 */
  const rowOf = o => (k, a, b) => [o.name(k), o.row && o.row(k, a, b) || o.word(k, a) + ' → ' + o.word(k, b)];
  K.review = (page, o) => {
    const { d } = o, S = page.state, R = S.rv || {}, N = o.live(), ch = d.keys(N), V = d.merge(N), both = ch.filter(k => d.clash(k, N)), moved = d.moved(N), row = rowOf(o), now = JSON.stringify(N), note = o.note(V), hit = o.hit ? o.hit() : [];
    const end = x => { page.setState({ rv: null, ...x }); page.close(); }, line = (l, from) => l.map(([k, v]) => row(k, from[k], v).join('：')).join('；');
    if (!ch.length) return K.sheet(page, { title: '没有要保存的修改', w: 480, body: K.note('你改的内容，和现在的设置一样。'), foot: K.btn('知道了', () => { d.clear(); end(); }) });
    const diff = (R.from || []).map(([t, n], i) => n !== hit[i][1] && [t, n + ' 笔 → ' + hit[i][1] + ' 笔']).filter(Boolean), e = o.wrong(V, page), put = (l, as) => { o.set(Object.fromEntries(l)); if (o.log) o.log(line(l, N), as, l.map(x => x[0])); };
    /* 排队，轮到了再核对最新的设置、身份和影响（o.note 重新算一遍，和刚才看到的不一样就先不存），改动和日志一起存 */
    const ok = () => page.turn(() => {
      const no = o.no && o.no(ch); if (no) return { no, deny: 1 };
      if (S.out === 'old') { const C = o.sample, k = [...ch, ...Object.keys(C)].find(k => (C[k] || []).some(x => x !== N[k] && x !== V[k])); put([[k, C[k].find(x => x !== N[k] && x !== V[k])]], 'sup'); }
      const L = JSON.stringify(o.live()); if (L !== now || (R.step ? L !== R.ack : both.length)) return { rv: { ...R, step: (R.step || 0) + 1, ack: L, bad: 0, from: hit, why: '' } };
      if (o.note(V) !== note) return { rv: { ...R, step: (R.step || 0) + 1, ack: L, bad: 0, from: hit, why: 'hit' } };
      if (S.out === 'fail' && !R.tried) return { rv: { ...R, tried: 1, bad: 1 } };
      put(ch.map(k => [k, V[k]]));
    }, r => {
      if (S.out === 'old') page.setState({ out: '' }); if (r && r.rv) return page.setState({ rv: r.rv });
      if (r && r.deny) { end(); page.ask('no', page.no_(r.no)); return o.denied && o.denied(ch); }
      if (r && r.no) return page.setState({ rv: { ...R, bad: 1, no: r.no } });
      d.clear(); end(); page.say(o.done);
    });
    return K.sheet(page, { title: R.step ? '请再核对一遍' : o.title, w: 480, body: [
      R.step > 0 && K.tip((R.why ? '你打开这个窗口以后，受影响的单子有变化，下面已经换成最新的。' : R.step > 1 ? '刚刚又有人改过，已经换成最新的。' : '有几项刚刚在别处改过。') + '这次还没有保存，你的修改还在。', 'wait'),
      diff.length > 0 && K.kv(diff),
      K.note('你要改的'), K.kv(ch.map(k => row(k, N[k], V[k]))),
      both.map(k => { const w = d.was(k)[k]; return [K.tip('「' + o.name(k) + '」两边都改了，保存后以你的为准。', 'wait'), K.kv([['你开始改时', o.word(k, w)], ['现在', o.word(k, N[k])], ['保存后', o.word(k, V[k])]])]; }),
      moved.length > 0 && [K.note('别处改过的，会保留'), K.kv(moved.map(m => row(...m)))],
      e ? K.tip((both.length + moved.length ? '和最新的设置合在一起不对：' : '') + e, 'bad') : K.note(note), R.bad > 0 && !e && K.tip(R.no || '没有保存成功，你的修改还在，可以重试。', 'bad')],
    foot: [K.btn(e ? '回去修改' : '再看看', () => end(e ? { e } : {}), 'plain'), !e && K.btn(R.bad ? '重试' : (R.step ? '核对过了，' : '') + o.ok, ok)] });
  };
  /* 页面上方的说明：我还没保存，别处已经改过 */
  K.moved = (page, o) => {
    const N = o.live(), ch = o.d.keys(N), l = ch.filter(k => o.d.clash(k, N)).concat(o.d.moved(N).map(m => m[0])).map(o.name);
    return l.length > 0 && K.tip('你开始改之后，「' + [...new Set(l)].join('、') + '」在别处改过，页面上已经是最新的。你改的 ' + ch.length + ' 处还没有保存。', 'wait', h('button', { type: 'button', onclick: () => { o.d.clear(); page.setState({ e: '' }); } }, '放弃我的修改'));
  };

  /* 把搜索词标出来 */
  K.mark = (s, q) => { const i = q ? s.indexOf(q) : -1; return i < 0 ? s : h('span', {}, s.slice(0, i), h('mark', {}, q), s.slice(i + q.length)); };

  /* 金额：分 → 1,234.56 */
  K.yuan = fen => (fen / 100).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  /* ---------- 金额和整数输入 ----------
   * 所有金额框共用。输入什么就留着什么，读不懂就报错，绝不悄悄删掉几个字再当成别的金额。
   * 唯一的转换：全角数字、全角点、中文句号，整串读得通时才换（１２。５０ → 12.50）。 */
  const half = s => String(s ?? '').replace(/[０-９]/g, c => String.fromCharCode(c.charCodeAt(0) - 65248)).replace(/[。．｡]/g, '.').trim();
  K.money = s => { const x = half(s); return /^\d{1,9}(\.\d{0,2})?$/.test(x) ? x : String(s ?? ''); };
  K.fen = s => { const x = half(s); return /^\d{1,9}(\.\d{1,2})?$/.test(x) ? Math.round(+x * 100) : 0; };
  // live = 还在输入，空的、只打到小数点、只打了 0 先不报
  K.moneyErr = (s, live) => {
    const x = half(s);
    if (!x) return live ? '' : '请输入金额';
    if (/^[-−—–－﹣]/.test(x)) return '金额不能是负数';
    if (/[^\d.]/.test(x)) return '金额只能填数字和小数点，例如 12.50';
    if (x.split('.').length > 2) return '小数点只能有一个';
    if (/\.\d{3,}$/.test(x)) return '最多两位小数';
    if (x.split('.')[0].length > 9) return '金额太大了';
    if (live) return '';
    return /^\.|\.$/.test(x) ? '金额没有写完整，例如 12.50' : +x ? '' : '金额要大于 0';
  };
  K.moneyField = f => K.field({ label: '金额（元）', mode: 'decimal', ph: '0.00', ...f, on: v => f.on(K.money(v)), err: f.err || K.moneyErr(f.value, true) });
  K.whole = s => (/^\d+$/.test(half(s)) ? half(s) : String(s ?? ''));
  K.int = s => (/^\d{1,9}$/.test(half(s)) ? +half(s) : NaN);
  K.bytes = s => new TextEncoder().encode(s).length;
  /* 账号和密码规则，注册、改密码、后台新增用户共用 */
  K.badAccount = a => (!a ? '请输入账号' : !/^[A-Za-z0-9_.-]{4,40}$/.test(a) ? '账号为 4 到 40 位，可用字母、数字、下划线、短横线和点' : '');
  K.badPassword = p => { const n = K.bytes(p); return !p ? '请输入密码' : n < 8 ? '密码太短，至少 8 个字符' : n > 64 ? '密码太长，最多 64 个英文字符，一个汉字算 3 个' : ''; };
  K.badPhone = t => (/^\d{7,11}$/.test(t) ? '' : '请输入正确的手机号');
  window.K = K;
  // 后台菜单很长，打开页面时把当前这一项滚到能看见
  addEventListener('load', () => { const e = document.querySelector('.adm-rail [aria-current]'), b = e && e.closest('.adm-rail'); if (b && e.offsetTop + e.offsetHeight > b.clientHeight - 60) b.scrollTop = e.offsetTop - b.clientHeight / 2; });
})();
