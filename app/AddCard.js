// 添加银行卡：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {};
class Component extends Page {
  constructor(p) { super(p); this.state = { b: '', n: '', m: '', e: '' }; }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = this.props.brand ?? '#27508C';
    const f = k => e => this.setState({ [k]: e.target.value, e: '' }), d = x => x.replace(/\s/g, '');
    return { brand, b: S.b, n: S.n, m: S.m, e: S.e, onB: f('b'), onN: f('n'), onM: f('m'), save: () => { const e = !S.b.trim() ? '请填写银行' : !/^\d{12,19}$/.test(d(S.n)) ? '卡号应该是 12 到 19 位数字' : d(S.n) !== d(S.m) ? '两次输入的卡号不一样' : ''; if (e) return this.setState({ e }); this.ask('ok', { title: '保存这张卡？', text: S.b + '，尾号 ' + d(S.n).slice(-4) + '。填错会转到别人那里，请再看一遍。', ok: '保存', go: 'Cards.html' }); } };
  }
}

Page.mount(Component);
