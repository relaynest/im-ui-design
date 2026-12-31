// 角色权限：先选岗位，看它现在能做什么，要改再点「修改权限」。完整对照表按需展开。只保存有变化的几项（K.draft、K.review）
// 只在这一页演示怎么改，其他页面仍按 ../shared/kit.js 里默认的岗位划分
const T = Page.sample.of(Page.store), R0 = [['sup', '系统管理员'], ['fin', '财务主管'], ['acc', '财务'], ['cs', '客服'], ['ops', '运营']], MAN = { sup: ['系统管理员'], fin: ['陈立'], acc: ['许静'], cs: ['小何'], ops: ['阿明'] };
/* 每项权限后面五位：系统管理员、财务主管、财务、客服、运营 */
const G = [['用户和群聊', [['查看用户资料', '11111'], ['禁言、封号', '10010'], ['实名审核', '10010'], ['处理举报', '10010'], ['审核动态、处理申诉', '10010']]],
  ['财务', [['查看交易流水', '11100'], ['确认充值到账', '01100'], ['提现审核、打款', '01100'], ['调账、改收付款账户', '01100'], ['冻结、解冻零钱', '01000'], ['修改风控规则', '01000'], ['修改红包、转账额度和频率', '01000'], ['确认资金对账', '01100'], ['补发签到奖励', '01100']]],
  ['运营', [['申请处理签到奖励', '00001'], ['生成和停用邀请码', '10001'], ['管理服务号', '10001'], ['发送系统通知', '10001']]],
  ['系统设置', [['改零钱和充值开关、充值上限', '10000'], ['修改签到规则', '10000'], ['修改参数设置', '10000'], ['管理角色权限', '10000']]]];
/* 动钱的几项只能给财务岗位；管理角色权限不能从系统管理员去掉，去掉就没人能改回来了 */
const CASH = ['确认充值到账', '提现审核、打款', '调账、改收付款账户', '冻结、解冻零钱', '修改风控规则', '修改红包、转账额度和频率', '确认资金对账', '补发签到奖励'], KEEP = '管理角色权限';
const own = () => { T.load(); return T.get('roles', []); }, roles = () => R0.concat(own().map(r => [r.k, r.n])), nm = r => (roles().find(x => x[0] === r) || [])[1], base = r => (own().find(x => x.k === r) || {}).from || r;
const lock = (r, p) => (CASH.includes(p) && !['fin', 'acc'].includes(base(r)) ? '资金权限只给财务' : p === KEEP && base(r) !== 'sup' ? '只有系统管理员' : p === KEEP && r === 'sup' ? '不能去掉' : '');
const live = () => { const o = T.get('role-set', {}), L = {}; roles().forEach(([r]) => { const i = R0.findIndex(x => x[0] === base(r)); G.forEach(g => g[1].forEach(([p, b]) => { const k = r + '|' + p; L[k] = k in o ? o[k] : r !== base(r) && p === KEEP ? false : b[i] === '1'; })); }); return L; };
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) {
    super(p); this.state = { r: 'cs', ed: 0, all: 0, f: {} }; const cut = k => k.split('|');
    this.o = { d: K.draft(false), live: () => (own(), live()), name: k => nm(cut(k)[0]) + '：' + cut(k)[1], word: (k, x) => (x ? '可以' : '不可以'), wrong: v => { const k = Object.keys(v).find(k => { const [r, p] = cut(k), w = lock(r, p); return w && (w === '不能去掉' ? !v[k] : v[k]); }); return k ? this.o.name(k) + '，' + lock(...cut(k)) : ''; }, no: () => (Adm.can('conf') ? '' : Adm.deny),
      set: o => T.set('role-set', { ...T.get('role-set', {}), ...o }), log: (t, as) => Adm.log('修改角色权限', '示例品牌' + (Page.sample.id() ? '乙' : '甲'), t, as), title: '保存权限修改？', ok: '保存', done: '已保存',
      note: v => { const L = live(), rs = [...new Set(Object.keys(v).filter(k => v[k] !== L[k]).map(k => cut(k)[0]))], m = rs.flatMap(r => MAN[r] || []); return '影响 ' + rs.map(nm).join('、') + '，' + (m.length ? '共 ' + m.length + ' 人：' + m.join('、') + '。要重新登录才生效。' : '现在还没有人用这个岗位。'); }, sample: { 'ops|处理举报': [true, false], 'cs|管理服务号': [true, false] } };
  }
  demo() { return [['保存结果', [['', '成功'], ['fail', '保存失败'], ['old', '别人刚改过']], this.state.out || '', out => this.setState({ out })]]; }
  save() { const o = this.o; if (!Adm.can('conf')) return this.ask('no', this.no_(Adm.deny)); if (!o.d.keys(o.live()).length) return this.say('没有修改'); this.setState({ rv: null }); this.open('sv'); }
  view() {
    const S = this.state, o = this.o, d = o.d, L = d.settle(o.live()), can = Adm.can('conf'), r = nm(S.r) ? S.r : 'cs', ch = d.keys(L), val = (r, p) => !!d.val(r + '|' + p, L), put = (r, p, x) => { d.put(r + '|' + p, x, x, L); this.setState({ e: '' }); }, cnt = r => G.reduce((n, g) => n + g[1].filter(([p]) => val(r, p)).length, 0), mine = ch.filter(k => k.startsWith(r + '|')).length;
    return K.admin({ title: '角色权限', right: can && [K.btn('添加角色', () => { this.setState({ f: { from: r }, e: '' }); this.open('add'); }, 'plain'), K.btn(ch.length ? '保存 ' + ch.length + ' 项修改' : '保存修改', () => this.save(), 'primary', { 'aria-disabled': !ch.length })], body: [Adm.conf(), K.moved(this, o),
      h('div.adm-split.adm-svc', {}, h('section.adm-q', {}, roles().map(([k, n]) => { const c = ch.filter(x => x.startsWith(k + '|')).length; return h('button', { type: 'button', key: k, 'aria-current': k === r, onclick: () => this.setState({ r: k }) }, h('span', {}, n, h('small', {}, (MAN[k] || []).join('、') || '还没有人')), h('span.r', {}, h('small', {}, '能做 ' + cnt(k) + ' 项'), c > 0 && h('small', { class: 'red' }, '改了 ' + c + ' 项'))); })),
        h('div.adm-d', { key: r }, h('section.k-card.adm-set', {}, h('div.adm-foot2', {}, h('b', {}, nm(r) + (S.ed ? '可以做什么' : '现在能做的')), can && h('span.adm-line-b', {}, mine > 0 && K.btn('放弃修改', () => { ch.filter(x => x.startsWith(r + '|')).forEach(d.drop); this.setState({ e: '' }); }, 'plain'), K.btn(S.ed ? '改好了，只看结果' : '修改权限', () => this.setState({ ed: !S.ed }), 'plain'))),
          G.map(([t, l]) => { const on = S.ed ? l : l.filter(([p]) => val(r, p)); return on.length > 0 && h('div.adm-pw', { key: t }, h('h3', {}, t), S.ed ? on.map(([p]) => { const w = lock(r, p); return K.set(p, w, K.switch(val(r, p), () => put(r, p, !val(r, p)), p, !can || !!w)); }) : h('ul', {}, on.map(([p]) => h('li', { key: p, class: ch.includes(r + '|' + p) ? 'new' : null }, p)))); }),
          K.note('系统管理员也不能动钱，资金权限只给财务。')), h('section.k-card', {}, h('div.adm-foot2', {}, h('span', {}, '这个岗位的人：' + ((MAN[r] || []).join('、') || '还没有')), h('a.k-link', { href: 'AdmAdmins.html' }, '添加或修改管理员'))))),
      K.fold('完整对照表', '每个岗位能做什么，放在一张表里看', S.all, () => this.setState({ all: !S.all }), [h('div.k-table', {}, h('table.t.adm-mx', { 'aria-label': '完整对照表' }, h('thead', {}, h('tr', {}, h('th', {}, '可以做什么'), roles().map(([k, n]) => h('th', { key: k }, n)))), h('tbody', {}, G.flatMap(([t, l]) => l.map(([p]) => h('tr', { key: p }, h('td', {}, p), roles().map(([k, n]) => h('td', { key: k }, h('input', { type: 'checkbox', 'aria-label': n + '：' + p, checked: val(k, p), disabled: !can || !!lock(k, p), title: lock(k, p) || null, onchange: e => put(k, p, e.target.checked) }))))))))) ]),
      K.note('示例：改了只在这一页看到变化，其他页面仍按默认的岗位演示。')] });
  }
  layers = {
    sv: () => K.review(this, this.o),
    add() {
      const f = this.state.f, set = x => v => this.setState(s => ({ f: { ...s.f, [x]: v }, e: '' })), n = (f.n || '').trim();
      return K.sheet(this, { title: '添加角色', body: [K.field({ label: '角色名称', value: f.n || '', on: set('n'), ph: '例如：客服组长', err: this.state.e }), K.field({ label: '先照哪个岗位来', opts: roles(), value: f.from, on: set('from'), hint: '添加后再改有差别的几项' })], foot: [K.btn('取消', () => this.close(), 'plain'), K.btn('添加', () => {
        if (!Adm.can('conf')) { this.close(); return this.ask('no', this.no_(Adm.deny)); } if (!n) return this.setState({ e: '请填写角色名称' }); if (roles().some(x => x[1] === n)) return this.setState({ e: '已经有这个角色' });
        this.turn(() => { const k = 'r' + (own().length + 1), L = live(), s = {}; G.forEach(g => g[1].forEach(([p]) => { s[k + '|' + p] = p !== KEEP && L[f.from + '|' + p]; })); T.set('roles', own().concat({ k, n, from: base(f.from) })); T.set('role-set', { ...T.get('role-set', {}), ...s }); Adm.log('添加角色', n, '照' + nm(f.from) + '的权限'); return { k }; }, x => { this.close(); this.setState({ r: x.k, ed: 1 }); this.say('已添加，请核对权限'); });
      })] });
    }
  };
}
Page.mount(Component);
