// 首页：搜用户、群、订单；在线人数和今日新增；自己这个岗位能办的事。点进去直接是那一条。统计图在「数据统计」
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) { super(p); this.ls = Adm.keep('home'); this.state = { q: '', ...this.ls.init, ...(p.q ? { q: p.q } : {}) }; }
  set(o) { this.setState(o); this.ls.save({ q: o.q }); }
  hits(q) {
    const R = Dir.find(q), here = Adm.here({ q }), max = 5, box = (t, l, row, f) => l && h('section.k-card', { key: t }, K.title(t + '（' + l.length + '）', l.length > max && h('a.k-link', { href: Adm.to(f, { q }, here) }, '看全部')), l.length ? h('div.adm-rows', {}, l.slice(0, max).map(x => K.cell(row(x)))) : K.note('没有找到'));
    return h('div.adm-hits', {}, box('用户', R.users, u => ({ key: u.id, img: u.i, size: 38, t: u.n, tag: u.st !== '正常' && UI.st(u), s: u.id, go: Adm.to('AdmUsers', { id: u.id, q }, here) }), 'AdmUsers'),
      box('群聊', R.groups, g => ({ key: g.id, img: g.i, size: 38, t: g.n, tag: g.st !== '正常' && K.tag(g.st, g.stc), s: '群号 ' + g.id + '，' + g.cnt + ' 人', go: Adm.to('AdmGroups', { id: g.id, q }, here) }), 'AdmGroups'),
      box('订单', R.orders, o => ({ key: o.id, t: o.k + '　' + (o.u ? Dir.name(o.u) : '公司账户'), s: o.id + '　' + o.st, v: K.yuan(o.fen), go: Adm.to('AdmTrade', { id: o.id }, here) }), 'AdmTrades'));
  }
  view() {
    const S = this.state, L = Work.list(), g = Adm.sees('AdmGroups'), o = Adm.can('trade'), what = ['用户', g && '群', o && '订单'].filter(Boolean), q = S.q.trim();
    return K.admin({ title: '首页', body: [h('div.adm-find', {}, K.search(S.q, q => this.set({ q }), '搜' + what.join('、') + '：昵称、账号' + (Adm.can('user') ? '、手机号' : '') + (g ? '、群名、群号' : '') + (o ? '、单号' : '')), q && this.hits(q), q && !o && K.note('订单由财务和系统管理员查。')),
      !q && h('div.adm-nums', {}, [['在线人数', '1,286'], ['今日新增', '47'], ['等你处理', String(L.reduce((a, x) => a + x.n, 0))]].map(([t, n]) => h('div', { key: t }, h('span', {}, t), h('strong', {}, n)))),
      !q && h('h2.adm-h2', {}, '等你处理'), !q && (L.length ? h('div.adm-work', {}, L.map(x => { const [f, s] = x.to.split('.html?'); return h('a', { key: x.t, href: Adm.to(f, Object.fromEntries(new URLSearchParams(s || ''))) }, h('b', { class: x.bad ? 'bad' : null }, String(x.n)), h('span', {}, h('span', { class: x.bad ? 'bad' : null }, x.t), h('small', {}, x.s)), K.icon('chevron-right', 18)); })) : h('section.k-card', {}, K.state({ kind: 'ok', icon: 'check', t: '都处理完了', s: '有新的事会出现在这里。' })))] });
  }
}
Page.mount(Component);
