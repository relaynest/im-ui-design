// 冻结申请：财务主管同意后才冻结或解冻。?u=账号 只看这个人的，?st=wait 只看等处理的。同意后用户状态和他的提现单一起跟着变
const ST = { wait: '待处理' };
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) { super(p); this.ls = Adm.keep('freeze'); this.bad = p.u && Adm.wrong(); this.state = { q: '', k: '', s: '', ...this.ls.init, ...(ST[p.st] ? { s: ST[p.st] } : {}), u: this.bad ? '-' : p.u || '' }; }
  set(o) { this.setState(o, () => { const { q, k, s } = this.state; this.ls.save({ q, k, s }); }); }
  view() {
    const S = this.state, q = S.q.trim(), here = Adm.here({ u: S.u === '-' ? '' : S.u }), L = Fz.all().filter(r => (!S.u || r.u === S.u) && (!S.k || r.c[1].t === S.k) && (!S.s || r.c[6].t === S.s) && (!q || (r.c[0].t + (r.u || '') + r.c[4]).includes(q)));
    const op = (r, t, d) => ({ t, red: t === '驳回', go: () => this.ask('op' + t, { ...d, power: 'freeze', old: () => Fz.old(r) }) }), w = r => r.c[1].t, n = r => r.c[0].t;
    const ops = r => K.ops([r.c[6].t === '待处理' && Adm.can('freeze') && op(r, '同意', { title: '同意' + w(r) + '「' + n(r) + '」的零钱？', text: '账号 ' + r.u + '，零钱 ' + r.c[2] + ' 元。申请原因：' + r.c[4], ok: '同意' + w(r), danger: w(r) === '冻结', toast: '已' + w(r) + '，已通知用户', log: ['同意' + w(r) + '零钱', n(r), '账号 ' + r.u + '，' + r.c[4]], fn: () => { Fz.put(r, 6, { t: '已同意', c: 'green' }); Dir.set(r.u, { frz: w(r) === '冻结' ? 1 : 0 }); } }),
      r.c[6].t === '待处理' && Adm.can('freeze') && op(r, '驳回', { title: '驳回这个申请？', input: true, ph: '写给申请人看的原因', need: '请写原因', ok: '驳回', toast: '已驳回', log: v => ['驳回' + w(r) + '申请', n(r), '账号 ' + r.u + '，' + v], fn: () => Fz.put(r, 6, { t: '已驳回', c: 'gray' }) }), { t: '看用户', go: Adm.to('AdmUsers', { id: r.u }, here) }]), C = { green: 'ok', red: 'bad', amber: 'wait', gray: 'none', blue: 'info' };
    return K.admin({ title: '冻结申请', body: [this.bad && K.tip(this.bad, 'bad'), S.u && !this.bad && K.tip('只看 ' + Dir.name(S.u) + '（' + S.u + '）的申请', 'info', h('button.k-link', { type: 'button', onclick: () => this.set({ u: '' }) }, '看全部')),
      K.toolbar(K.search(S.q, q => this.set({ q }), '用户或原因'), K.select('申请', S.k, [['', '全部申请'], '冻结', '解冻'], k => this.set({ k })), K.select('状态', S.s, [['', '状态不限'], '待处理', '已同意', '已驳回'], s => this.set({ s }))),
      K.table([{ t: '用户', w: '18%' }, '申请', { t: '零钱（元）', al: 'right' }, '谁申请的', { t: '原因', w: '20%' }, '时间', '状态', '操作'], L.map(r => ({ key: r.k, c: [UI.who(r.u), ...r.c.slice(1, 7).map(c => (c.t ? { t: c.t, c: C[c.c] } : c)), ops(r)] })), { label: '冻结申请', min: 1000, empty: S.u ? '这个用户没有冻结或解冻的申请' : '' }), K.note('共 ' + L.length + ' 条示例。冻结和解冻都会通知用户，并记入操作日志。')] });
  }
}
Page.mount(Component);
