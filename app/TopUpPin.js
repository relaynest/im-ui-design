// 充值 · 进度：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {};
class Component extends Page {
  constructor(p) { super(p); this.id = TopUp.here(); this.state = {}; }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const brand = 'var(--brand)', o = TopUp.get(this.id), w = TopUp.why(o, 'done'), E = o && TopUp.END[o.st];
    if (w) return { brand, none: true, why: TopUp.card(w, TopUp.link) };
    if (E) return { brand, none: true, why: h('div', { style: 'display:flex;flex-direction:column;gap:14px' }, K.state({ kind: o.st === 'ok' ? 'ok' : 'bad', icon: o.st === 'ok' ? 'check' : 'close', t: E[0], s: E[1] }), K.kv(TopUp.result(o)), K.btns(o.st === 'ok' ? K.btn('看这笔账单', 'BillDetail.html?id=' + o.id) : [K.btn('找客服', 'Help.html'), K.btn('重新充值', 'TopUp.html', 'plain')])) };
    return { brand, ok: true, yuan: K.yuan(o.fen), fz: o.fen < 1e8 ? 'var(--txt-44)' : 'var(--txt-26)', code: o.code, id: o.id, at: o.at, hours: TopUp.hours(), cancel: () => this.ask('c', { title: '撤回这次充值？', text: '已经转了钱就不要撤回，否则财务找不到这笔钱。', ok: '撤回', danger: true, turn: true, old: () => (TopUp.get(this.id) || {}).st === 'wait' ? '' : '财务刚刚已经处理了这笔充值，不能再撤回。', fn: () => TopUp.cancel(this.id) || { no: '这笔充值刚刚已经变了，没有撤回。请看最新的状态。' }, done: () => { location.href = 'Wallet.html'; } }) };
  }
}

Page.mount(Component);
