// 充值：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {};
class Component extends Page {
  constructor(p) { super(p); this.state = { a: '500' }; const o = TopUp.get(TopUp.here()); this.id = o && o.st === 'new' ? o.id : ''; if (this.id) this.state.a = TopUp.text(o.fen); else TopUp.at(''); }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = 'var(--brand)';
    const add = t => { let a = S.a; if (t === '⌫') a = a.slice(0, -1); else if (t === '.') a = a.includes('.') ? a : (a || '0') + '.'; else if (a.includes('.') ? !/\.\d\d$/.test(a) : a.length < 9) a = a === '0' ? t : a + t; this.setState({ a }); };
    /* 点的时候才读上限。开出来以后记住单号：返回修改、连点两下都还是这一笔 */
    const next = () => { const fen = K.fen(S.a), r = fen ? TopUp.make(fen, this.id) : { e: K.moneyErr(S.a) }; if (r.sent) TopUp.at(this.id = ''); if (r.e) return this.say(r.e); this.id = r.o.id; TopUp.at(this.id); location.href = 'TopUpPay.html?o=' + this.id; };
    const keys = [...'123456789.0⌫'].map(t => ({ t: t === '⌫' ? '删除' : t, a: t === '⌫' ? '删除' : t, bg: t === ' ' ? 'transparent' : t === '⌫' ? 'var(--key-gray)' : 'var(--surface-card)', go: () => add(t) }));
return { brand, keys, next, fz: S.a.length > 8 ? 'var(--txt-30)' : 'var(--txt-46)', a: S.a || '0', quick: ['100', '300', '500', '1000'].map(t => ({ t, go: () => this.setState({ a: t }) })) };
  }
}

Page.mount(Component);
