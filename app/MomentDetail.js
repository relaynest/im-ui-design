// 动态详情：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {};
class Component extends Page {
  constructor(p) { super(p); this.state = { v: '', to: '', l: [{ n: '姑姑', i: '../assets/avatars/orchid.svg', x: '桥修好了？' }, { n: '妈妈', i: '../assets/avatars/lotus.svg', x: '回复 姑姑：修好了，明天一起来' }] }; }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = this.props.brand ?? '#27508C';
    return { brand, v: S.v, ph: S.to ? '回复 ' + S.to : '说点什么', on: e => this.setState({ v: e.target.value }), cs: S.l.map(c => ({ ...c, go: () => this.setState({ to: c.n === '我' ? '' : c.n }) })), send: () => !S.v.trim() ? this.say('先写点内容') : this.setState({ l: S.l.concat({ n: '我', i: '../assets/avatars/koi.svg', x: (S.to ? '回复 ' + S.to + '：' : '') + S.v.trim() }), v: '', to: '' }) };
  }
}

Page.mount(Component);
