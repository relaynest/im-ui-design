// 找回账号：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {};
class Component extends Page {
  constructor(p) { super(p); this.state = { t: 0 }; }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = this.props.brand ?? '#27508C';
    const F = {}; ['tel', 'acc', 'code', 'pw', 'pw2', 'inv'].forEach(k => { F[k] = S[k] || ''; F['on_' + k] = e => this.setState({ [k]: e.target.value, e: '' }); });
    const okTel = /^\d{7,11}$/.test(F.tel);
    return { brand, ...F, t0: S.t === 0, t1: S.t === 1, getT: S.sent ? '60 秒' : '获取验证码', get: () => this.setState(okTel ? { sent: true, e: '' } : { e: '请输入正确的手机号' }), err: S.e, done: S.done, go: () => this.setState(!okTel ? { e: '请输入正确的手机号' } : F.code.length !== 6 ? { e: '请输入 6 位短信验证码' } : F.pw.length < 8 ? { e: '密码要 8 到 20 位，同时有字母和数字' } : { done: true, e: '' }), seg: ["短信找回", "其他办法"].map((t, i) => ({ t, on: i === S.t, bg: i === S.t ? '#FFFFFF' : 'transparent', go: () => this.setState({ t: i, e: '' }) })) };
  }
}

Page.mount(Component);
