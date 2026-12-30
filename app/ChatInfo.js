// 聊天设置：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {"a0": {"title": "聊天背景", "val": "默认", "opts": ["默认", "山水", "素色", "从相册选"], "toast": "已换成：%s"}, "a1": {"title": "清空和妈妈的聊天记录？", "text": "清空后找不回来，对方的不受影响", "ok": "清空", "toast": "已清空", "danger": true}};
class Component extends Page {
  constructor(p) { super(p); this.state = { pin: true, txt: true }; }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = this.props.brand ?? '#27508C';
    const sw = (k, label) => ({ on: !!S[k], off: !S[k], label, go: () => this.setState({ [k]: !S[k] }), bg: S[k] ? brand : '#C9C5BA', at: S[k] ? 'flex-end' : 'flex-start' });
return { brand, mute: sw('mute', '消息免打扰'), pin: sw('pin', '置顶聊天'), txt: sw('txt', '收到语音自动转文字') };
  }
}

Page.mount(Component);
