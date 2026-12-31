// 资金调整：扣钱、冲正和赔付。先认准是哪个账号，再填金额和说明，确认一次马上生效。平时给用户充值请用「人工充值」
// 处理结果各标签页一致，甲、乙分开；确认前再查权限、操作人、余额和有没有同样金额的充值申请在等核对
const av = n => '../assets/avatars/' + n + '.svg', G = { t: '加钱', c: 'ok' }, R = { t: '减钱', c: 'bad' }, OK = { t: '已生效', c: 'ok' };
const B = Adm.book('adjust', [{ k: '0', u: 'xiaoyu_lin', c: ['12-28 09:40', '', G, '20.00', '红包故障赔付', '许静', OK] }, { k: '1', u: 'he-shifu', c: ['12-28 09:12', '', R, '260.00', '同一笔充值存了两次', '许静', OK] }, { k: '2', u: 'liwenbo_88', c: ['12-26 16:20', '', G, '50.00', '活动奖励', '许静', OK] }, { k: '3', u: 'sunian', c: ['12-22 11:03', '', G, '500.00', '活动奖励', '许静', OK] }]);
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) { super(p); const bad = p.u && Adm.wrong(); this.state = { who: !bad && p.u ? p.u : '', dir: '减钱', amt: '', why: '重复入账', memo: '', e: bad || '', q: '', f0: '' }; }
  check(u, dir, fen) {
    const n = Dir.user(u.id); if (dir === '减钱') return fen > n.bal ? n.n + '的零钱只有 ' + K.yuan(n.bal) + ' 元，不够扣。' : '';
    return Rech.todo(u.id).some(r => r.fen === fen) ? n.n + '有一笔同样金额的充值申请在等核对，请到「充值审核」核对原单，不要另外加钱。' : '';
  }
  sub() {
    const S = this.state, P = Dir.pick(S.who), u = P.length === 1 && P[0], fen = K.fen(S.amt), e = !S.who.trim() ? '请填写用户账号' : P.length > 1 ? '有几个同名的用户，请选要调整的账号' : !u ? '没有找到这个用户，请核对账号' : !fen ? K.moneyErr(S.amt) : S.memo.trim().length < 5 ? '请写清楚说明，至少 5 个字' : this.check(u, S.dir, fen); if (e) return this.setState({ e });
    const rid = Date.now().toString(36) + Math.random().toString(36).slice(2, 7), m = K.yuan(fen), brand = Page.sample.id();
    this.ask('sub', { power: 'adjust', old: () => (Page.sample.id() !== brand ? '示例品牌换了，这次没有改动。' : B.all().some(r => r.rid === rid) ? '这次调整已经生效，不会再做一次。' : this.check(u, S.dir, fen)), title: '给「' + u.n + '」' + S.dir + ' ' + m + ' 元？', text: '账号 ' + u.id + '，现在零钱 ' + K.yuan(Dir.user(u.id).bal) + ' 元。原因：' + S.why, ok: '确认调账', danger: S.dir === '减钱', toast: '已生效，并通知用户', log: ['人工调账', u.n, '账号 ' + u.id + '，' + S.dir + ' ' + m + ' 元，' + S.why + '：' + S.memo],
      fn: () => { const d = S.dir === '加钱' ? fen : -fen; B.add(['刚刚', '', S.dir === '加钱' ? G : R, m, S.why + '：' + S.memo, Adm.who, OK], { u: u.id, rid }); if (u.id === 'ningyuan_88') Acct.got({ id: 'TZ' + rid, k: '调账', n: '客服调整零钱', i: '', fen: d, st: '已生效', memo: S.why }); else Dir.gain(u.id, d); }, done: () => this.setState({ who: '', amt: '', memo: '', e: '' }) });
  }
  view() {
    const S = this.state, can = Adm.can('adjust'), P = Dir.pick(S.who), u = P.length === 1 && P[0], set = k => v => this.setState({ [k]: v, e: '' }), here = Adm.here({ u: u ? u.id : '' }), q = S.q.trim(), L = B.all().filter(r => (!S.f0 || r.c[2].t === S.f0) && (!q || (Dir.name(r.u) + r.u + r.c[4]).includes(q)));
    return K.admin({ title: '资金调整', body: [can && h('section.k-card.adm-set', {}, h('div.adm-foot2', {}, h('b', {}, '调整零钱'), h('a.k-link', { href: Adm.to('AdmRecharge', { u: u ? u.id : '' }, here) }, '只是充值？去人工充值')),
      h('div.adm-2', {}, K.field({ label: '用户账号', value: S.who, on: set('who'), ph: '账号或昵称' }), K.field({ label: '加钱还是减钱', opts: ['减钱', '加钱'], value: S.dir, on: set('dir') }), K.field({ label: '金额（元）', value: S.amt, on: set('amt'), mode: 'decimal' }), K.field({ label: '原因', opts: ['重复入账', '充值补入账', '故障赔付', '活动奖励', '其他'], value: S.why, on: set('why') })),
      P.length > 1 && h('div.adm-rows', {}, P.map(x => K.cell({ key: x.id, img: x.i, size: 34, t: x.n, s: x.id, go: () => this.setState({ who: x.id, e: '' }) }))), u && h('div.adm-who', {}, K.img(u.i, 40), h('span', {}, h('b', {}, u.n), h('small', {}, '账号 ' + u.id + '　现在零钱 ¥ ' + K.yuan(u.bal)))),
      K.field({ label: '详细说明', area: 2, value: S.memo, on: set('memo') }), K.err(S.e), K.note('加钱要从公司自己的账户转出同样金额，不能凭空增加。确认后马上生效，每一笔都会记入操作日志。'), h('div.k-btns.end', {}, K.btn('确认调账', () => this.sub()))),
      K.toolbar(K.search(S.q, q => this.setState({ q }), '用户或原因'), K.select('方向', S.f0, [['', '全部方向'], '加钱', '减钱'], f0 => this.setState({ f0 }))),
      K.table(['时间', { t: '用户', w: '20%' }, '方向', { t: '金额（元）', al: 'right' }, { t: '原因', w: '24%' }, '谁做的', '状态', '操作'], L.map(r => ({ key: r.k, c: [r.c[0], UI.who(r.u), ...r.c.slice(2), K.ops([{ t: '看他的流水', go: Adm.to('AdmTrades', { u: r.u }, here) }])] })), { label: '资金调整记录', min: 960 }), K.note('共 ' + L.length + ' 条示例。调整生效后不能删改。改错了，要再做一笔反方向的。')] });
  }
}
Page.mount(Component);
