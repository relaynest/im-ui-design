// 充值 · 转账和上传凭证：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {};
class Component extends Page {
  constructor(p) { super(p); this.id = TopUp.here(); this.state = {}; }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const brand = 'var(--brand)', o = TopUp.get(this.id), w = TopUp.why(o, 'pay');
    if (w) return { brand, none: true, back: w.go === 'done' || w.o ? 'Wallet.html' : 'TopUp.html', why: TopUp.card(w, TopUp.link) };
    const h = !!o.pic, c = () => this.say('已复制');
    /* 提交前再读一次：在别处改过金额、撤回、已经提交，或者充值停用了，就停下来说明 */
    const send = () => { const x = TopUp.get(this.id); if (TopUp.why(x, 'pay')) return this.forceUpdate(); if (!x.pic) return this.say('请先上传转账截图'); this.turn(() => TopUp.submit(this.id), r => { if (r && r.no) return this.say(r.no); if (TopUp.sent(r)) location.replace('TopUpPin.html?o=' + this.id); }); };
    return { brand, ok: true, soon: TopUp.soon() && K.tip(TopUp.soon(), 'wait'), back: 'TopUp.html?o=' + o.id, yuan: K.yuan(o.fen), fz: o.fen < 1e8 ? 'var(--txt-40)' : 'var(--txt-26)', code: o.code, send, c1: c, c2: c, c3: c, c4: c, ib: h ? 'var(--success-tint)' : 'var(--surface-pressed)', it: h ? '转账截图已上传' : '上传转账截图', is: h ? '点一下可以换一张' : '要能看清金额、时间和收款账号', up: () => this.ask('up', { title: '上传转账截图', opts: ['拍一张', '从相册选'], turn: true, toast: '已上传', fn: () => TopUp.pic(this.id) }) };
  }
}

Page.mount(Component);
