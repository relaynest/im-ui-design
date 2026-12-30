// 登录密码：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {};
class Component extends Page {
  constructor(p) { super(p); this.state = {}; }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = this.props.brand ?? '#27508C';
    const F = {}; ['tel', 'acc', 'code', 'pw', 'pw2', 'inv'].forEach(k => { F[k] = S[k] || ''; F['on_' + k] = e => this.setState({ [k]: e.target.value, e: '' }); });
    return { brand, ...F, err: S.e, done: S.d, go: () => this.setState(!F.code ? { e: '请输入旧密码' } : !/^(?=.*[A-Za-z])(?=.*\d).{8,20}$/.test(F.pw) ? { e: '新密码要 8 到 20 位，同时有字母和数字' } : F.pw !== F.pw2 ? { e: '两次输入的密码不一样' } : { d: true }) };
  }
}

Page.mount(Component);
