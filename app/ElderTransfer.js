// 大字版 · 转账：先看清是谁，再看清多少钱，金额同时用大写显示。?view=1 看收到的那一笔
class Component extends Page {
  constructor(p) { super(p); this.state = { st: p.view ? 'got' : 'amt', a: '', pin: '', e: '' }; }
  demo() { return [['付款结果', Pay.OUT, Pay.cfg().out, out => { Pay.put({ out }); this.forceUpdate(); }]]; }
  ask(c, fen, txt) { return h('div.e-ask.money', {}, h('span', {}, txt), h('div.e-who', {}, h('img', { src: c.i, alt: '' }), h('div', {}, h('strong', {}, c.n), h('small', {}, '实名 ' + (c.real || '—')))), h('span', {}, '金额'), h('b', {}, K.yuan(fen) + ' 元'), h('small', {}, Elder.cn(fen))); }
  view() {
    const S = this.state, c = Elder.get(this.props.c || 'son'), back = 'ElderChat.html?c=' + c.k, fen = Pay.fen(S.a), key = k => this.setState({ e: '', a: k === '删除' ? S.a.slice(0, -1) : (S.a + k).slice(0, 8) }), keys = (go, dot) => h('div.e-keys', {}, [...'123456789', dot ? '.' : '', '0', '删除'].map(k => k ? h('button', { type: 'button', onclick: () => go(k) }, k) : h('span')));
    if (S.st === 'got') return [Elder.nav('转账详情', back), this.ask(c, 20000, '谁转给你的'), h('div.e-foot', {}, h('p.e-tip', {}, '状态：已收款，在零钱里'), Elder.btn('知道了', back))];
    if (S.st === 'amt') return [Elder.nav('转账给' + c.n, back), h('div.e-ask.money', { style: 'flex:1' }, h('div.e-who', {}, h('img', { src: c.i, alt: '' }), h('div', {}, h('strong', {}, c.n), h('small', {}, '实名 ' + c.real))), h('b', { style: S.a ? null : 'color:var(--ink-muted)' }, (S.a || '0') + ' 元'), h('small', {}, S.e || (fen ? Elder.cn(fen) : '输入要转多少钱'))), keys(key, 1), h('div.e-foot', {}, Elder.btn('下一步', () => this.setState(fen ? { st: 'check' } : { e: '请输入正确的金额' })))];
    if (S.st === 'check') return [Elder.nav('看清楚再转', () => this.setState({ st: 'amt' })), this.ask(c, fen, '转给谁'), h('div.e-foot', {}, Elder.btn('对，就是' + c.n, () => this.setState({ st: 'pin', pin: '' })), Elder.btn('不对，不转了', back, 'plain'))];
    if (S.st === 'pin') return [Elder.nav('输入支付密码', () => this.setState({ st: 'check' })), h('div.e-ask.money', { style: 'flex:1' }, h('span', {}, '转给 ' + c.n), h('b', {}, K.yuan(fen) + ' 元'), h('div.e-dots', { role: 'img', 'aria-label': '已输入 ' + S.pin.length + ' 位' }, [0, 1, 2, 3, 4, 5].map(i => h('i', { class: S.pin[i] ? 'on' : null })))), keys(k => { const p = k === '删除' ? S.pin.slice(0, -1) : (S.pin + k).slice(0, 6); this.setState({ pin: p }); if (p.length === 6) { this.setState({ st: 'busy' }); setTimeout(() => this.end(fen, c), 800); } })];
    if (S.st === 'busy') return h('div.e-ask', { style: 'flex:1;justify-content:center' }, h('i.k-spin', { style: 'width:52px;height:52px;border-width:5px' }), h('strong', {}, '正在提交'));
    const V = { ok: ['ok', '转账成功', '已转给' + c.n + ' ' + K.yuan(fen) + ' 元，等对方收款'], fail: ['bad', '没有转成', '钱没有付出去：零钱不够'], wait: ['wait', '还不知道结果', '不要再转一次。先查这一笔有没有转成'] }[S.st];
    return [h('div.e-ask', { style: 'flex:1;justify-content:center' }, K.state({ kind: V[0], icon: { ok: 'check', bad: 'close', wait: 'clock' }[V[0]], t: V[1], s: V[2] })), h('div.e-foot', {}, S.st === 'wait' ? Elder.btn('查这一笔', () => { this.setState({ st: 'busy' }); setTimeout(() => this.end(fen, c, 1), 800); }) : S.st === 'fail' ? Elder.btn('重新转', () => this.setState({ st: 'amt' })) : null, Elder.btn('回到聊天', back, 'plain'))];
  }
  end(fen, c, again) { const o = Pay.cfg().out, st = o === 'ok' || (again && o === 'slowok') ? 'ok' : o === 'fail' || (again && o === 'slowfail') ? 'fail' : 'wait'; if (st === 'ok') Elder.add(c.k, { tr: fen }); this.setState({ st }); }
}
Page.mount(Component);
