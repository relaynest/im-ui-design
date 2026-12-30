// 参数设置（含注册方式）：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {"a0": {"title": "保存参数修改？", "text": "保存后马上生效，并记入操作日志", "ok": "保存", "toast": "已保存", "danger": false}, "a1": {"toast": "请选一张 1024×1024 的图片"}};
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) { super(p); this.state = { i: 0, r: 0 }; }
  
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = 'var(--brand)';
    const O = ['#27508C', '#1F6670', '#6A4A7C', '#24231F'], c = i => ({ on: S.i === i, o: S.i === i ? '3px solid ' + O[i] : 'none', go: () => this.setState({ i }) });
    return { brand, regs: [['版本 1：不用短信验证码', '手机号或账号，加密码注册'], ['版本 2：要短信验证码', '手机号加短信验证码注册']].map(([t, s], i) => ({ t, s, on: S.r === i, m: S.r === i ? '使用中' : '', bd: S.r === i ? 'var(--brand)' : 'var(--divider)', bg: S.r === i ? 'var(--brand-wash)' : 'var(--surface-card)', go: () => this.setState({ r: i }) })), pick: O[S.i], x: () => {}, c0: c(0), c1: c(1), c2: c(2), c3: c(3) };
  }
}

Page.mount(Component);
