// 语音通话：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {};
class Component extends Page {
  constructor(p) { super(p); this.state = { mic: true, spk: true }; }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = 'var(--brand)';
    const c = (k, a, b) => ({ go: () => this.setState({ [k]: !S[k] }), label: S[k] ? a : b, bg: S[k] ? '#57544D' : 'var(--surface-bar)', fg: S[k] ? 'var(--ink-on-brand)' : 'var(--ink)' });
    return { brand, mic: c('mic', '麦克风', '已静音'), spk: c('spk', '扬声器', '听筒') };
  }
}

Page.mount(Component);
