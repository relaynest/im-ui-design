// 忘记支付密码：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {};
class Component extends Page {
  constructor(p) { super(p); this.state = {}; }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = this.props.brand ?? '#27508C';
    return { brand, a: S.ok ? '已通过' : '去验证', b: '去刷脸', sms: () => this.ask('sms', { title: '输入短信验证码', text: '已发到 138＊＊＊＊6021', input: true, num: true, ph: '6 位数字', ok: '确定', toast: '验证通过', fn: () => this.setState({ ok: true }) }) };
  }
}

Page.mount(Component);
