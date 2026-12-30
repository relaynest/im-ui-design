// 群详情：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {"a0": {"title": "转让给谁", "input": true, "val": "", "ph": "输入群成员昵称", "toast": "已转让，并通知双方", "ok": "保存", "need": "请输入群成员昵称"}, "a1": {"title": "给群主发通知", "input": true, "val": "", "ph": "写通知内容", "toast": "已发送", "ok": "保存", "need": "请写通知内容"}, "a2": {"title": "封掉「花友会」？", "text": "群里的人都不能再发消息", "ok": "封群", "toast": "已封群", "danger": true, "sel": ["违反使用规则", "多人举报", "本人申请", "其他"]}};
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) { super(p); this.state = { m: true }; }
  
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = this.props.brand ?? '#27508C';
    return { brand, x: () => {}, st: S.m ? '全员禁言' : '正常', mt: S.m ? '解除禁言' : '全员禁言', mute: () => this.ask('m', { title: S.m ? '解除全员禁言？' : '全员禁言？', sel: ['发广告', '多人举报', '误操作，恢复', '其他'], ok: '确定', toast: '已更新', fn: () => this.setState({ m: !S.m }) }) };
  }
}

Page.mount(Component);
