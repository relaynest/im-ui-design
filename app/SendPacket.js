// 发红包：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {};
class Component extends Page {
  constructor(p) { super(p); this.state = { a: (p.start && p.start !== 'none') ? '200' : '188', p: '', pin: p.start === 'pin', done: p.start === 'done', k: 0, n: '6' }; }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = 'var(--brand)';
    const fm = x => x.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const each = parseFloat(S.a) || 0, n = S.k === 2 ? 1 : parseInt(S.n) || 0, v = S.k === 1 ? each * n : each, per = n ? v / n : 0, over = per > 200, low = v > 0 && per < 0.01;
    const num = k => e => this.setState({ [k]: e.target.value.replace(/[^\d.]/g, '') });
const pk = t => { if (t === ' ') return; const p = t === '⌫' ? S.p.slice(0, -1) : (S.p + t).slice(0, 6); if (p === '000000') this.setState({ p: '', pe: (S.pe || 0) + 1 }); else if (p.length === 6) this.setState({ p: '', pe: 0, pin: false, done: true }); else this.setState({ p }); };
const keys = [...'123456789 0⌫'].map(t => ({ t: t === '⌫' ? '删除' : t, a: t === ' ' ? '空' : t, bg: t === ' ' ? 'transparent' : t === '⌫' ? 'var(--key-gray)' : 'var(--surface-card)', go: () => pk(t) }));
const kn = ['拼手气', '普通', '专属'];
    return { brand, keys, a: S.a || '0', n: S.n, setA: num('a'), setN: num('n'), many: S.k !== 2, one: S.k === 2, al: S.k === 0 ? '总金额' : '每个金额', kinds: kn.map((t, i) => ({ t, bg: i === S.k ? 'var(--surface-card)' : 'transparent', c: i === S.k ? 'var(--ink)' : 'var(--ink-label)', go: () => this.setState({ k: i }) })), tip: over ? '单个红包最多 200 元，请改小一点' : low ? '每个红包至少 0.01 元' : ['每人抢到的金额随机，群里共 12 人', '每人收到的金额一样，群里共 12 人', '只有指定的人能领'][S.k], tipc: over || low ? 'var(--danger-text)' : 'var(--ink-muted)', pay: () => !v ? this.say('请填写个数和金额') : over || low ? this.say('请先改好金额') : v > 1286.5 ? this.ask('p', { title: '零钱不够了', text: '还差 ' + fm(v - 1286.5) + ' 元', ok: '去充值', go: 'TopUp.html' }) : this.setState({ pin: true, pe: 0 }), pinFor: '发红包', pinS: S.pe ? '支付密码不对，还可以试 ' + Math.max(0, 5 - S.pe) + ' 次' : '用零钱支付', pinC: S.pe ? 'var(--danger-text)' : 'var(--ink-muted)', pinAmt: fm(v), pin: S.pin, done: S.done, closePin: () => this.setState({ pin: false, p: '' }), dots: [0, 1, 2, 3, 4, 5].map(i => i < S.p.length ? '●' : '') };
  }
}

Page.mount(Component);
