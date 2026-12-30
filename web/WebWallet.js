// 钱包：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {"a0": {"title": "充值到零钱", "text": "收款账户和附言会显示在手机上。转账后，在手机上传截图。", "input": true, "num": true, "ph": "金额（元）", "ok": "去手机继续", "toast": "已发到手机，请在手机上继续"}, "a1": {"title": "提现到工商银行（6021）", "text": "财务审核后转到这张卡。手续费 0.1%，零钱余额 1,286.50 元", "input": true, "num": true, "ph": "金额（元）", "ok": "去手机确认", "toast": "已发到手机，请在手机上确认"}, "a2": {"title": "添加银行卡", "text": "为了安全，请在手机 App 的「钱包」里添加银行卡。", "info": true}};
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) { super(p); this.state = { h: false }; }
  
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = this.props.brand ?? '#27508C';
    return { brand, money: S.h ? '＊＊＊＊' : '1,286.50', eyeT: S.h ? '显示' : '隐藏', eye: () => this.setState({ h: !S.h }) };
  }
}

Page.mount(Component);
