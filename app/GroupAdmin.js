// 群管理：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {"a0": {"title": "解散「相亲相爱一家人」？", "text": "所有人都会退出，聊天记录还在各自手机上", "ok": "解散", "danger": true, "go": "Main.html"}};
class Component extends Page {
  constructor(p) { super(p); this.state = { j: 1, n: 1, f: 1 }; }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = this.props.brand ?? '#27508C';
    const sw = (k, label) => ({ on: !!S[k], off: !S[k], label, go: () => this.setState({ [k]: !S[k] }), bg: S[k] ? brand : '#C9C5BA', at: S[k] ? 'flex-end' : 'flex-start' });
return { brand, x: () => {}, m: sw('m', '全员禁言'), j: sw('j', '进群要群主同意'), n: sw('n', '只有管理员能改群名和公告'), f: sw('f', '群成员可以互相加好友') };
  }
}

Page.mount(Component);
