// 转发：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const L = [['相亲相爱一家人', '../assets/avatars/mountain.svg'], ['妈妈', '../assets/avatars/lotus.svg'], ['林晓雨', '../assets/avatars/cat.svg'], ['周末徒步群', '../assets/avatars/sail.svg'], ['苏念', '../assets/avatars/orchid.svg'], ['陈立', '../assets/avatars/moon.svg'], ['何师傅', '../assets/avatars/tea.svg']];
const ACTS = {};
class Component extends Page {
  constructor(p) { super(p); this.state = { q: '', a: [] }; }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = this.props.brand ?? '#27508C';
    return { brand, q: S.q, onQ: e => this.setState({ q: e.target.value }), none: !L.some(p => p[0].includes(S.q)), l: L.filter(p => p[0].includes(S.q)).map(([n, i]) => { const on = S.a.includes(n); return { n, i, on, m: on ? '✓' : '', go: () => this.setState({ a: on ? S.a.filter(x => x !== n) : S.a.concat(n) }) }; }), b: S.a.length ? '发送（' + S.a.length + '）' : '先选人或群', send: () => S.a.length ? this.setState({ d: true }) : this.say('先选人或群'), done: S.d };
  }
}

Page.mount(Component);
