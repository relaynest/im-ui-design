// 冻结零钱：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {};
class Component extends Page {
  constructor(p) { super(p); this.state = {}; }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = this.props.brand ?? '#27508C';
    return { brand, x: () => {}, bg: S.z ? '#68655E' : '#C23B2A', t: S.z ? '零钱已冻结' : '马上停用付款', tog: () => this.ask('z', S.z ? { title: '解冻零钱？', text: '解冻前要刷脸，确认是你本人', ok: '去刷脸', go: 'FaceCheck.html' } : { title: '现在冻结零钱？', text: '冻结后马上生效', ok: '冻结', danger: true, toast: '已冻结', fn: () => this.setState({ z: true }) }), s: S.z ? '钱还在，只是不能付款、转账和提现。解冻要刷脸。' : '冻结后，转账、红包、提现、付款码都不能用。别人转来的钱还能收到。', b: S.z ? '刷脸解冻' : '冻结零钱' };
  }
}

Page.mount(Component);
