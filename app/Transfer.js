// 转账：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {};
class Component extends Page {
  constructor(p) { super(p); this.state = { a: (p.start && p.start !== 'none') ? '200' : '', p: '', pin: p.start === 'pin', done: p.start === 'done', k: 0, n: '6' }; }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = 'var(--brand)';
    const add = t => { let a = S.a; if (t === '⌫') a = a.slice(0, -1); else if (t === '.') a = a.includes('.') ? a : (a || '0') + '.'; else if (!/\.\d\d$/.test(a) && a.length < 8) a = a === '0' ? t : a + t; this.setState({ a }); };
    const v = parseFloat(S.a) || 0, fm = x => x.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const pk = t => { if (t === ' ') return; const p = t === '⌫' ? S.p.slice(0, -1) : (S.p + t).slice(0, 6); if (p === '000000') this.setState({ p: '', pe: (S.pe || 0) + 1 }); else if (p.length === 6) this.setState({ p: '', pe: 0, pin: false, done: true }); else this.setState({ p }); };
const keys = [...'123456789.0⌫'].map(t => ({ t: t === '⌫' ? '删除' : t, a: t === ' ' ? '空' : t, bg: t === ' ' ? 'transparent' : t === '⌫' ? 'var(--key-gray)' : 'var(--surface-card)', go: () => (S.pin ? pk : add)(t) }));
return { brand, keys, a: S.a || '0', pay: () => !v ? this.say('请输入金额') : v > 10000 ? this.ask('p', { title: '超过单笔上限', text: '单笔转账最多 10,000 元', info: true }) : v > 1286.5 ? this.ask('p', { title: '零钱不够了', text: '还差 ' + fm(v - 1286.5) + ' 元', ok: '去充值', go: 'TopUp.html' }) : this.setState({ pin: true, pe: 0 }), pinFor: '转给妈妈', pinS: S.pe ? '支付密码不对，还可以试 ' + Math.max(0, 5 - S.pe) + ' 次' : '用零钱支付', pinC: S.pe ? 'var(--danger-text)' : 'var(--ink-muted)', pinAmt: fm(v), pin: S.pin, done: S.done, closePin: () => this.setState({ pin: false, p: '' }), dots: [0, 1, 2, 3, 4, 5].map(i => i < S.p.length ? '●' : '') };
  }
}

Page.mount(Component);
