// 多人视频通话：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {};
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) { super(p); this.state = { mic: true, cam: true, scr: true }; }
  
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = 'var(--brand)';
    const c = (k, a, b) => ({ l: S[k] ? a : b, bg: S[k] ? '#3B3A35' : 'var(--surface-bar)', fg: S[k] ? 'var(--ink-on-brand)' : 'var(--ink)', go: () => this.setState({ [k]: !S[k] }) });
    return { brand, mic: c('mic', '麦克风', '已静音'), cam: c('cam', '摄像头', '已关闭'), scr: c('scr', '共享屏幕', '共享中') };
  }
}

Page.mount(Component);
