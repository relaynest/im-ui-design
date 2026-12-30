// 隐私：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {"a0": {"title": "朋友能看多久的动态", "val": "半年", "opts": ["三天", "一个月", "半年", "全部"], "toast": "已保存"}, "a1": {"title": "应用权限", "text": "相机：拍照和扫码。麦克风：语音和通话。可以在手机系统设置里关掉。", "info": true}, "a2": {"title": "下载个人数据？", "text": "整理需要一天左右，好了发到「系统通知」", "ok": "申请", "toast": "已申请", "danger": false}};
class Component extends Page {
  constructor(p) { super(p); this.state = { a: 1, c: 1 }; }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = this.props.brand ?? '#27508C';
    const sw = (k, label) => ({ on: !!S[k], off: !S[k], label, go: () => this.setState({ [k]: !S[k] }), bg: S[k] ? brand : '#C9C5BA', at: S[k] ? 'flex-end' : 'flex-start' });
return { brand, a: sw('a', '加我时需要验证'), b: sw('b', '可以用手机号找到我'), c: sw('c', '可以从群聊加我'), d: sw('d', '让对方看到已读') };
  }
}

Page.mount(Component);
