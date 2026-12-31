// 充值：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {};
class Component extends Page {
  /* 网址里有单号就是在改那一笔。它已经不能改时停下来说明，不当成新的一笔 */
  constructor(p) { super(p); this.id = TopUp.here(); const o = TopUp.get(this.id); this.state = { a: o && o.st === 'new' ? TopUp.text(o.fen) : '500' }; }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = 'var(--brand)', w = this.id ? TopUp.why(TopUp.get(this.id), 'edit') : TopUp.closed();
    /* 另开一笔要用户自己点，点了以后这一页才和原单没有关系 */
    const fresh = () => { this.id = ''; TopUp.at(''); this.setState({ a: '500' }); };
    if (w) return { brand, none: true, why: TopUp.card(w, w => (w.go === 'new' ? fresh : TopUp.link(w))) };
    const add = t => { let a = S.a; if (t === '⌫') a = a.slice(0, -1); else if (t === '.') a = a.includes('.') ? a : (a || '0') + '.'; else if (a.includes('.') ? !/\.\d\d$/.test(a) : a.length < 9) a = a === '0' ? t : a + t; this.setState({ a }); };
    /* 点的时候才重读原单、开关和上限。开出来以后记住单号：返回修改、连点两下都还是这一笔 */
    const next = () => { const fen = K.fen(S.a); if (!fen) return this.say(K.moneyErr(S.a)); this.turn(() => TopUp.make(fen, this.id), r => { if (r.stop) return; if (r.e || r.no) return this.say(r.e || r.no); this.id = r.o.id; TopUp.at(this.id); location.href = 'TopUpPay.html?o=' + this.id; }); };
    const keys = [...'123456789.0⌫'].map(t => ({ t: t === '⌫' ? '删除' : t, a: t === '⌫' ? '删除' : t, bg: t === ' ' ? 'transparent' : t === '⌫' ? 'var(--key-gray)' : 'var(--surface-card)', go: () => add(t) }));
    return { brand, ok: true, soon: TopUp.soon() && K.tip(TopUp.soon(), 'wait'), keys, next, fz: S.a.length > 8 ? 'var(--txt-30)' : 'var(--txt-46)', a: S.a || '0', quick: ['100', '300', '500', '1000'].map(t => ({ t, go: () => this.setState({ a: t }) })) };
  }
}

Page.mount(Component);
