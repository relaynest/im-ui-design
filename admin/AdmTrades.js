// 交易流水：充值、提现、红包、转账、调账、人工充值都在一起，点「查看」在旁边展开。?u=账号 只看这个人的
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) { super(p); this.ls = Adm.keep('trades'); this.state = { q: '', k: '', s: '', u: '', pg: 1, id: '', ...this.ls.init, ...(p.q !== undefined ? { q: p.q } : {}), ...(p.u ? { u: p.u } : {}) }; this.bad = (p.u || p.id) && Adm.wrong(); if (this.bad) this.state.u = '-'; }
  set(o) { this.setState(o, () => { const { q, k, s, u, pg, id } = this.state; this.ls.save({ q, k, s, u, pg, id }); }); }
  view() {
    const S = this.state, on = S.id, q = S.q.trim().toLowerCase(), page = body => K.admin({ title: '交易流水', body }), C = { green: 'ok', red: 'bad', gray: 'none', amber: 'wait' }; if (!Adm.can('trade')) return page(K.state({ icon: 'lock', t: '没有权限看交易流水', s: '请找财务或系统管理员查。', btns: K.btn('回到首页', 'AdmHome.html', 'plain') }));
    const hit = Ord.all().filter(o => (!q || [o.id, o.u, o.u && Dir.name(o.u), o.to, Ord.who(o.to)].join('|').toLowerCase().includes(q)) && (!S.k || o.k === S.k) && (!S.s || (S.s === '待' ? o.c === 'amber' : o.st === S.s)) && (!S.u || o.u === S.u || o.to === S.u)), pn = Math.max(1, Math.ceil(hit.length / 8)), pg = Math.min(S.pg, pn);
    const see = o => K.ops([{ t: '查看', go: () => this.set({ id: o.id }) }]), pay = o => (o.u ? UI.who(o.u) : '公司账户');
    return page([this.bad && K.tip(this.bad, 'bad'), S.u && !this.bad && K.tip('只看 ' + Dir.name(S.u) + '（' + S.u + '）的交易', 'info', h('button.k-link', { type: 'button', onclick: () => this.set({ u: '', pg: 1 }) }, '看全部')),
      K.toolbar(K.search(S.q, q => this.set({ q, pg: 1 }), '单号、用户'), K.select('类型', S.k, [['', '全部类型'], '充值', '人工充值', '提现', '红包', '转账', '调账'], k => this.set({ k, pg: 1 })), K.select('状态', S.s, [['', '状态不限'], ['待', '等处理'], '成功', '异常', '已驳回', '已退回'], s => this.set({ s, pg: 1 })), h('span.k-grow'), K.btn('导出', () => this.ask('a0', { power: 'trade', title: '导出表格？', text: '最多导出 10,000 行，手机号只显示部分数字。导出会记入操作日志。', ok: '导出', toast: '正在导出，好了会在右上角提醒', log: ['导出表格', '交易流水'] }), 'plain')),
      h('div.adm-side', { class: on ? 'on' : null }, h('div', {}, K.table(on ? ['单号', { t: '金额（元）', al: 'right' }, '状态', { t: '操作', w: '80px' }] : [{ t: '单号', w: '19%' }, '类型', '付款方', '收款方', { t: '金额（元）', al: 'right' }, '状态', '时间', '操作'], hit.slice((pg - 1) * 8, pg * 8).map(o => ({ key: o.id, on: o.id === on, c: on ? [h('span.adm-n', {}, o.k + '　' + (o.u ? Dir.name(o.u) : '公司账户'), h('small', {}, o.id)), K.yuan(o.fen), { t: o.st, c: C[o.c] }, see(o)] : [o.id, o.k, pay(o), Ord.who(o.to), K.yuan(o.fen), { t: o.st, c: C[o.c] }, o.at, see(o)] })), { label: '交易流水', min: on ? 420 : 1040 }), h('div.adm-foot', {}, h('span', {}, '共 ' + hit.length + ' 条示例。'), K.pages(hit.length, pg, pg => this.set({ pg })))),
        on && h('div.adm-in', { key: on, role: 'region', 'aria-label': '交易详情' }, UI.trade(this, on, { shut: () => this.set({ id: '' }), here: Adm.here({ u: S.u }) })))]);
  }
}
Page.mount(Component);
