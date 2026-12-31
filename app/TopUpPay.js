// 充值 · 转账和上传凭证：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {};
class Component extends Page {
  constructor(p) { super(p); this.id = TopUp.here(); this.state = {}; }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const brand = 'var(--brand)', o = TopUp.get(this.id), w = TopUp.why(o, 'pay'), H = { new: 'TopUp.html', pay: 'TopUpPay.html?o=', done: 'TopUpPin.html?o=' };
    if (w) return { brand, none: true, back: w.go === 'done' ? 'Wallet.html' : 'TopUp.html', why: K.state({ kind: 'wait', t: w.t, s: w.s, btns: K.btn(w.b, H[w.go] + (w.id || '')) }) };
    const h = !!o.pic, c = () => this.say('已复制');
    /* 提交前再读一次：在别处改过金额、撤回或已经提交，就停下来说明 */
    const send = () => { const x = TopUp.get(this.id); if (!x || x.st !== 'new') return this.forceUpdate(); if (!x.pic) return this.say('请先上传转账截图'); TopUp.submit(this.id); location.replace('TopUpPin.html?o=' + this.id); };
    return { brand, ok: true, back: 'TopUp.html?o=' + o.id, yuan: K.yuan(o.fen), fz: o.fen < 1e8 ? 'var(--txt-40)' : 'var(--txt-26)', code: o.code, send, c1: c, c2: c, c3: c, c4: c, ib: h ? 'var(--success-tint)' : 'var(--surface-pressed)', it: h ? '转账截图已上传' : '上传转账截图', is: h ? '点一下可以换一张' : '要能看清金额、时间和收款账号', up: () => this.ask('up', { title: '上传转账截图', opts: ['拍一张', '从相册选'], toast: '已上传', fn: () => { TopUp.pic(this.id); this.forceUpdate(); } }) };
  }
}

Page.mount(Component);
