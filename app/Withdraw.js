// 提现：选收款方式 → 填金额 → 核对 → 支付密码 → 提交，之后在 WithdrawDone 看进度
const P = Payout;
class Component extends Page {
  constructor(p) { super(p); const r = P.req(); this.state = { a: r.st === 'rej' ? String(r.fen / 100) : '500', k: P.pick.get('wdto', '') || (r.st === 'rej' ? r.k : 'card'), pin: '' }; }
  demo() { return [['上一笔提现', [['done', '没有在处理的'], ['a', '正在审核'], ['rej', '被驳回']], P.req().st, st => { P.set({ st, why: st === 'rej' ? P.WHY[0] : '' }); this.forceUpdate(); }], ['收款方式', [['ok', '可用'], ['wait', '等待生效'], ['stale', '实名变更']], P.acc(this.state.k).st, st => { P.setAcc(this.state.k, { st }); this.forceUpdate(); }], ['支付密码', [['ok', '已设置'], ['locked', '已锁定']], PayPin.now().pin, pin => { PayPin.put(pin); this.forceUpdate(); }]]; }
  view() {
    const S = this.state, a = P.acc(S.k), r = P.req(), fen = K.fen(S.a), over = fen > P.BAL, bad = { none: '还没有添加，请先添加', wait: '新收款码在安全等待期，请稍后提现', stale: '实名资料变更过，请重新绑定' }[a.st];
    const add = t => { let v = S.a; if (t === '⌫') v = v.slice(0, -1); else if (t === '.') v = v.includes('.') ? v : (v || '0') + '.'; else if (!/\.\d\d$/.test(v) && v.length < 8) v = v === '0' ? t : v + t; this.setState({ a: v }); };
    const go = () => P.live() ? this.ask('live', { title: '还有一笔在处理', text: '上一笔提现处理完，才能再提交新的。', ok: '看进度', go: 'WithdrawDone.html' }) : bad ? this.say(bad) : !fen ? this.say(K.moneyErr(S.a)) : over ? this.say('零钱不够，最多可提 ' + K.yuan(P.BAL) + ' 元') : this.open('ok', { fen });
    return [K.navbar('提现', 'Wallet.html', K.navLink('记录', 'Bills.html')), h('div.k-body', {}, r.st === 'rej' && K.tip(['上次没有通过：', r.why, '。请修改后重新提交。'], 'bad', h('a', { href: 'WithdrawDone.html' }, '详情')),
      K.cells([{ t: a.st === 'none' ? '选择收款方式' : P.label(S.k), s: bad || '财务审核后，转到这里', bad: !!bad, icon: P.KIND[S.k][1], go: 'PayoutAccounts.html?pick=1' }]),
      h('section.k-card.po-amt', {}, h('b', {}, '提现金额'), h('div', {}, h('span', {}, '¥'), h('strong', {}, S.a || '0'), h('i')), h('p', {}, h('span', { class: over ? 'red' : null }, over ? '零钱不够，最多可提 ' + K.yuan(P.BAL) + ' 元' : '零钱余额 ' + K.yuan(P.BAL) + ' 元，不收手续费'), h('button.k-link', { type: 'button', onclick: () => this.setState({ a: String(P.BAL / 100) }) }, '全部提现'))),
      K.btn(fen ? '提现 ' + K.yuan(fen) + ' 元' : '提现', go, 'primary', { 'aria-disabled': !fen || over || !!bad })),
    h('div.k-keys', { style: 'margin:0;flex-shrink:0' }, [...'123456789.0⌫'].map(t => h('button', { type: 'button', class: t === '⌫' ? 'del' : null, onclick: () => add(t) }, t === '⌫' ? '删除' : t)))];
  }
  layers = {
    ok({ fen }) { const S = this.state; return K.sheet(this, { title: '核对提现', body: [h('div.pay-amt', {}, '¥ ', K.yuan(fen)), K.kv([['转到', P.label(S.k)], ['收款人', '宁*（本人）'], ['手续费', '不收'], ['提交后', '这笔钱会先冻结']])], foot: [K.btn('返回修改', () => this.close(), 'plain'), K.btn('确认提现', () => { this.close(); this.setState({ pin: '', e: '' }); this.open('pin', { fen }); })] }); },
    pin({ fen }) {
      const S = this.state, on = pin => { this.setState({ pin, e: '' }); if (pin.length < 6) return; this.turn(() => P.submit(pin, fen, S.k), r => { if (r.ok) { P.pick.set('wdto', undefined); return location.href = 'WithdrawDone.html'; } this.setState({ pin: '', e: r.e || '' }); if (r.stop || r.no) { this.close(); this.say(r.stop || r.no); } }); };
      if (PayPin.now().pin === 'locked') return K.sheet(this, { title: '支付密码已锁定', body: P.lockView(), foot: [K.btn('忘记密码', 'ForgotPin.html', 'plain'), K.btn('知道了', () => this.closeAll())] });
      return K.sheet(this, { title: '输入支付密码', body: [h('div.pay-amt', {}, '¥ ', K.yuan(fen)), h('a.k-link', { href: 'ForgotPin.html' }, '忘记密码'), K.pin(S.pin, on, S.e)] });
    }
  };
}
Page.mount(Component);
