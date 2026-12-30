// 我的动态：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {};
class Component extends Page {
  constructor(p) { super(p); this.state = { l: [{ x: '冬天的河边也很好看。', p: '../assets/illustrations/bridge-willow.svg', t: '今天 11:02' }, { x: '周末爬山，腿酸了三天。', p: '../assets/avatars/mountain.svg', t: '12月21日' }, { x: '柿子熟了。', p: '../assets/avatars/persimmon.svg', t: '11月9日' }] }; }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = this.props.brand ?? '#27508C';
    return { brand, none: !S.l.length, l: S.l.map(m => ({ ...m, del: () => this.ask('del', { title: '删除这条动态？', text: '删除后找不回来', ok: '删除', danger: true, toast: '已删除', fn: () => this.setState(s => ({ l: s.l.filter(x => x.t !== m.t) })) }) })) };
  }
}

Page.mount(Component);
