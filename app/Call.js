// 视频通话：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {};
class Component extends Page {
  constructor(p) { super(p); this.state = { mic: true, spk: true, cam: true, flip: true }; }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = 'var(--brand)';
    const c = (k, a, b) => ({ go: () => this.setState({ [k]: !S[k] }), label: S[k] ? a : b, bg: S[k] ? '#57544D' : 'var(--surface-bar)', fg: S[k] ? 'var(--ink-on-brand)' : 'var(--ink)' });
    return { brand, mic: c('mic', '麦克风', '已静音'), spk: c('spk', '扬声器', '听筒'), cam: c('cam', '摄像头', '已关闭'), flip: { ...c('flip', '翻转', '翻转'), bg: '#57544D', fg: 'var(--ink-on-brand)' }, camOn: S.cam };
  }
}

Page.mount(Component);
