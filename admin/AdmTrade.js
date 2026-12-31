// 交易详情：按网址里的单号取。没写附言的那笔异常充值，补入账和原路退回只能做一样，而且只做一次：结果存一份，各标签页一致，甲、乙分开。确认前再查权限和这笔有没有处理过
const T = Page.sample.of(Page.store), ODD = 'CZ20261226141503318', DONE = { in: ['已补入账', '补入账，已存入用户零钱'], back: ['已退回', '记录：已原路退回银行卡 2205'] };
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) { super(p); this.state = {}; }
  view() {
    const id = this.props.id || '', no = Adm.wrong(), page = body => K.admin({ title: '交易详情', body }), here = Adm.here();
    if (!Adm.can('trade')) return page(K.state({ icon: 'lock', t: '没有权限看交易', s: '请找财务或系统管理员查。', btns: K.btn('回到首页', 'AdmHome.html', 'plain') }));
    if (no || !id) return page(K.lost(no ? '不是这个品牌的单子' : '没有指明是哪一笔', no || '请从交易流水点进来。', 'AdmTrades.html', '回到交易流水'));
    if (id !== ODD) return page(UI.trade(this, id, { full: 1, here }));
    const now = () => { T.load(); return T.get('adm-trade', null); }, d = now(), was = () => now() && '这笔已经处理过：' + DONE[now().k][0] + '。不能再做一次。', end = k => () => { T.set('adm-trade', { k, by: Adm.who }); if (k === 'in') Dir.gain('liwenbo_88', 200000); this.forceUpdate(); }, f = Fb.asked()[0];
    const run = (k, o) => () => (was() ? this.say(was()) : this.ask(k, { ...o, power: 'topup', old: was, fn: end(k) }));
    const ev = [['14:15:03', '用户提交充值，上传了转账截图'], ['14:21:40', '财务找不到对应附言，标为待查'], ['次日 02:00', '对账时记为「还没查清的来款」']].concat(f ? [['刚刚', '客服转来：用户说充值没到账']] : [], d ? [['刚刚', d.by + DONE[d.k][1]]] : []);
    return page(h('div.adm-two', { style: 'grid-template-columns:minmax(0,1fr) minmax(0,1fr)' }, h('div', {}, UI.trade(this, id, { full: 1, here }), h('section.k-card', {}, K.title('核对入账'), K.kv([['付款卡', '银行卡 2205，户名和实名一致'], ['银行流水号', 'B771204418820'], ['收款账户', '收款账户 A']]), d ? K.tip('已经处理：' + DONE[d.k][0], 'ok') : Adm.can('topup') ? h('div.k-btns', {}, K.btn('原路退回', run('back', { title: '退回用户的银行卡？', text: '财务手动转回银行卡 2205，共 2,000.00 元。请先在网银里转好', ok: '已经转好', toast: '已记录，并通知用户', log: ['原路退回充值', id, '2,000.00 元，银行卡尾号 2205'] }), 'plain'), K.btn('补入账', run('in', { title: '给李文博补入账 2,000.00 元？', text: '先核对银行流水号 B771204418820。确认后马上存入用户零钱。', input: true, ph: '核对说明', need: '请写核对说明', ok: '补入账', toast: '已存入，并通知用户', log: v => ['充值补入账', id, '2,000.00 元，' + v] }))) : K.note('由财务核对和处理。'))),
      h('div', {}, h('section.k-card', {}, K.title('经过'), K.kv(ev)))));
  }
}
Page.mount(Component);
