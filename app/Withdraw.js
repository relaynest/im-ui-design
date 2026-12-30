// 提现：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {};
class Component extends Page {
  constructor(p) { super(p); this.state = { a: '500' }; }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = 'var(--brand)';
    const add = t => { let a = S.a; if (t === '⌫') a = a.slice(0, -1); else if (t === '.') a = a.includes('.') ? a : (a || '0') + '.'; else if (!/\.\d\d$/.test(a) && a.length < 8) a = a === '0' ? t : a + t; this.setState({ a }); };
    const v = parseFloat(S.a) || 0, fm = x => x.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const keys = [...'123456789.0⌫'].map(t => ({ t: t === '⌫' ? '删除' : t, a: t === ' ' ? '空' : t, bg: t === ' ' ? 'transparent' : t === '⌫' ? 'var(--key-gray)' : 'var(--surface-card)', go: () => add(t) }));
const fee = Math.ceil(v * 0.1) / 100, over = v + fee > 1286.5;
    return { brand, keys, a: S.a || '0', all: () => this.setState({ a: '1285.21' }), tip: over ? '零钱不够，可提 1,285.21 元' : v ? '手续费 ' + fm(fee) + ' 元（费率 0.1%）' : '零钱余额 1,286.50 元', tipc: over ? 'var(--danger-text)' : 'var(--ink-muted)', okv: !over && v > 0, nov: over || !v, bad: () => this.say(v ? '零钱不够，可提 1,285.21 元' : '请输入金额'), btn: v ? '提现 ' + fm(v) + ' 元' : '提现' };
  }
}

Page.mount(Component);
