// 换手机号：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {};
class Component extends Page {
  constructor(p) { super(p); this.state = {}; }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = this.props.brand ?? '#27508C';
    const F = {}; ['tel', 'acc', 'code', 'pw', 'pw2', 'inv'].forEach(k => { F[k] = S[k] || ''; F['on_' + k] = e => this.setState({ [k]: e.target.value, e: '' }); });
    const ok = /^\d{7,11}$/.test(F.tel);
    return { brand, ...F, err: S.e, done: S.d, getT: S.s ? '60 秒' : '获取验证码', get: () => this.setState(ok ? { s: 1, e: '' } : { e: '请输入正确的手机号' }), go: () => this.setState(!ok ? { e: '请输入正确的手机号' } : F.code.length !== 6 ? { e: '请输入 6 位短信验证码' } : { d: true }) };
  }
}

Page.mount(Component);
