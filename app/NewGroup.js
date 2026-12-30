// 发起群聊：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const L = [['安然', '../assets/avatars/persimmon.svg'], ['陈立', '../assets/avatars/moon.svg'], ['老周', '../assets/avatars/sail.svg'], ['林晓雨', '../assets/avatars/cat.svg'], ['苏念', '../assets/avatars/orchid.svg'], ['小杰', '../assets/avatars/dog.svg'], ['何师傅', '../assets/avatars/tea.svg'], ['张叔叔', '../assets/avatars/bamboo.svg']];
const ACTS = {};
class Component extends Page {
  constructor(p) { super(p); this.state = { s: [2, 3] }; }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = 'var(--brand)';
    const all = L.map(([n, i], k) => { const on = S.s.includes(k); return { n, i, on, bg: on ? brand : 'var(--surface-card)', bd: on ? '0' : '2px solid var(--switch-off)', go: () => this.setState({ s: on ? S.s.filter(x => x !== k) : S.s.concat(k) }) }; });
    return { brand, all, picked: S.s.slice(0, 5).map(k => all[k]), btn: S.s.length ? '建群（' + S.s.length + ' 人）' : '先选人' };
  }
}

Page.mount(Component);
