// 收藏：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {};
class Component extends Page {
  constructor(p) { super(p); this.state = { t: 0 }; }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = 'var(--brand)';
    const n = ['全部', '文字', '图片', '文件'], s = i => !S.t || S.t === i;
    return { brand, s1: s(1), s2: s(2), s3: s(3), tabs: n.map((t, i) => ({ t, bg: i === S.t ? brand : 'var(--surface-card)', c: i === S.t ? 'var(--ink-on-brand)' : 'var(--ink)', go: () => this.setState({ t: i }) })) };
  }
}

Page.mount(Component);
