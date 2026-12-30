// 投诉：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {};
class Component extends Page {
  constructor(p) { super(p); this.state = {}; }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = this.props.brand ?? '#27508C';
    return { brand, err: S.e, done: S.d, ev: S.ev || '未选', pickEv: () => this.ask('ev', { title: '选哪些聊天记录', opts: ['最近 5 条', '最近 20 条', '不附聊天记录'], fn: v => this.setState({ ev: v }) }), go: () => this.setState(S.k == null ? { e: '请先选一个原因' } : { d: true }), r: ['骗钱', '骚扰我', '发广告', '色情低俗', '冒充他人', '其他'].map((t, i) => ({ t, on: S.k === i, m: S.k === i ? '✓' : '', go: () => this.setState({ k: i, e: '' }) })) };
  }
}

Page.mount(Component);
