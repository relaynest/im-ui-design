// 手机联系人：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {};
class Component extends Page {
  constructor(p) { super(p); this.state = {}; }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = 'var(--brand)';
    const r = k => ({ t: S[k] ? '已申请' : '添加', bg: S[k] ? 'var(--surface-pressed)' : brand, fg: S[k] ? 'var(--ink-label)' : 'var(--ink-on-brand)', go: () => this.setState({ [k]: 1 }) });
    return { brand, ask: !S.ok, list: S.ok, allow: () => this.setState({ ok: true }), a: r('a'), b: r('b'), c: r('c') };
  }
}

Page.mount(Component);
