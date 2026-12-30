// 消息通知：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {};
class Component extends Page {
  constructor(p) { super(p); this.state = { a: 1, b: 1, d: 1, e: 1, f: 1, i: 1 }; }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = this.props.brand ?? '#27508C';
    const sw = (k, label) => ({ on: !!S[k], off: !S[k], label, go: () => this.setState({ [k]: !S[k] }), bg: S[k] ? brand : '#C9C5BA', at: S[k] ? 'flex-end' : 'flex-start' });
return { brand, a: sw('a', '接收新消息通知'), b: sw('b', '来电提醒'), c: sw('c', '显示消息内容'), d: sw('d', '声音'), e: sw('e', '振动'), f: sw('f', '夜间勿扰'), h: sw('h', '动态更新提醒'), i: sw('i', '红包到账语音播报') };
  }
}

Page.mount(Component);
