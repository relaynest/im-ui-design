// 设置资料：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const A = ['../assets/avatars/koi.svg', '../assets/avatars/lotus.svg', '../assets/avatars/mountain.svg', '../assets/avatars/cat.svg', '../assets/avatars/persimmon.svg', '../assets/avatars/tea.svg', '../assets/avatars/moon.svg', '../assets/avatars/sail.svg', '../assets/avatars/bamboo.svg', '../assets/avatars/orchid.svg'];
const ACTS = {"a0": {"toast": "请允许访问相册"}};
class Component extends Page {
  constructor(p) { super(p); this.state = { i: 0, nk: '宁远' }; }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = this.props.brand ?? '#27508C';
    return { brand, nk: S.nk, onNk: e => this.setState({ nk: e.target.value }), noop: () => {}, cur: A[S.i], pics: A.map((s, i) => ({ s, o: i === S.i ? '3px solid ' + brand : 'none', go: () => this.setState({ i }) })) };
  }
}

Page.mount(Component);
