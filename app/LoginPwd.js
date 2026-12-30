// 密码登录：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {};
class Component extends Page {
  constructor(p) { super(p); this.state = {}; }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = this.props.brand ?? '#27508C';
    const F = {}; ['tel', 'acc', 'code', 'pw', 'pw2', 'inv'].forEach(k => { F[k] = S[k] || ''; F['on_' + k] = e => this.setState({ [k]: e.target.value, e: '' }); });
    const go = () => this.setState(!F.acc ? { e: '请输入手机号或账号' } : F.pw.length < 8 ? { e: '账号或密码不对，还可以试 4 次' } : !S.ok ? { e: '请先勾选同意用户协议和隐私政策' } : { done: true, e: '' });
    return { brand, ...F, go, err: S.e, done: S.done, ok: !!S.ok, onOk: e => this.setState({ ok: e.target.checked, e: '' }), pt: S.s ? 'text' : 'password', eyeT: S.s ? '隐藏' : '显示', eye: () => this.setState({ s: !S.s }) };
  }
}

Page.mount(Component);
