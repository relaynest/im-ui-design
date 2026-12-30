// 登录：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {};
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) { super(p); this.state = { t: 0, q: 0 }; }
  
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = this.props.brand ?? '#27508C';
    const F = {}; ['tel', 'acc', 'code', 'pw', 'pw2', 'inv'].forEach(k => { F[k] = S[k] || ''; F['on_' + k] = e => this.setState({ [k]: e.target.value, e: '' }); });
    const okT = /^\d{7,11}$/.test(F.tel);
    return { brand, ...F, t0: S.t === 0, t1: S.t === 1, t2: S.t === 2, form: S.t > 0, old: S.q === 3, qt: ['打开手机 App 扫一扫', '扫到了', '登录成功', '二维码过期了'][S.q], qs: ['在「消息」右上角找到扫一扫', '请在手机上点「登录」', '欢迎回来，宁远', '二维码 2 分钟有效'][S.q], qb: ['下一步：已扫码', '下一步：手机已确认', '重新演示', '刷新'][S.q], in2: S.q === 2, scan: () => this.setState({ q: [1, 2, 3, 0][S.q] }), fresh: () => this.setState({ q: 0 }), err: S.e, done: S.done, getT: S.s ? '60 秒' : '获取验证码', get: () => this.setState(okT ? { s: 1, e: '' } : { e: '请输入正确的手机号' }), go: () => this.setState(S.t === 1 ? (!F.acc ? { e: '请输入手机号或账号' } : F.pw.length < 8 ? { e: '账号或密码不对，还可以试 4 次' } : { done: true, e: '' }) : !okT ? { e: '请输入正确的手机号' } : F.code.length !== 6 ? { e: '请输入 6 位短信验证码' } : { done: true, e: '' }), seg: ["扫码登录", "密码登录", "短信登录"].map((t, i) => ({ t, on: i === S.t, bg: i === S.t ? '#FFFFFF' : 'transparent', go: () => this.setState({ t: i, e: '' }) })) };
  }
}

Page.mount(Component);
