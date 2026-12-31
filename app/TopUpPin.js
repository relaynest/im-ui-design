// 充值 · 进度：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {};
class Component extends Page {
  constructor(p) { super(p); this.id = TopUp.here(); this.state = {}; }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const brand = 'var(--brand)', o = TopUp.get(this.id), w = TopUp.why(o, 'done'), H = { new: 'TopUp.html', pay: 'TopUpPay.html?o=', done: 'TopUpPin.html?o=' };
    if (w) return { brand, none: true, why: K.state({ kind: 'wait', t: w.t, s: w.s, btns: K.btn(w.b, H[w.go] + (w.id || '')) }) };
    return { brand, ok: true, yuan: K.yuan(o.fen), fz: o.fen < 1e8 ? 'var(--txt-44)' : 'var(--txt-26)', code: o.code, id: o.id, at: o.at, hours: TopUp.hours(), cancel: () => this.ask('c', { title: '撤回这次充值？', text: '已经转了钱就不要撤回，否则财务找不到这笔钱。', ok: '撤回', danger: true, fn: () => { TopUp.cancel(this.id); location.href = 'Wallet.html'; } }) };
  }
}

Page.mount(Component);
