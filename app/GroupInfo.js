// 群设置：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {"a0": {"title": "群名称", "input": true, "val": "相亲相爱一家人", "ph": "1 到 20 个字", "toast": "群名已改", "ok": "保存", "need": "请填写群名称"}, "a1": {"title": "我在本群的昵称", "input": true, "val": "小宁", "ph": "只在这个群显示", "toast": "已保存", "ok": "保存"}, "a2": {"title": "退出「相亲相爱一家人」？", "text": "只会通知群主，聊天记录会删除", "ok": "退出", "go": "Main.html", "danger": true}};
class Component extends Page {
  constructor(p) { super(p); this.state = { pin: true }; }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = this.props.brand ?? '#27508C';
    const sw = (k, label) => ({ on: !!S[k], off: !S[k], label, go: () => this.setState({ [k]: !S[k] }), bg: S[k] ? brand : '#C9C5BA', at: S[k] ? 'flex-end' : 'flex-start' });
return { brand, noop: () => {}, mute: sw('mute', '消息免打扰'), pin: sw('pin', '置顶聊天') };
  }
}

Page.mount(Component);
