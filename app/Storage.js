// 存储空间：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {};
class Component extends Page {
  constructor(p) { super(p); this.state = {}; }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = this.props.brand ?? '#27508C';
    return { brand, sum: S.c ? '0.9 GB' : '1.2 GB', a: S.a ? '0 MB' : '742 MB', clr: () => this.ask('c', { title: '清理缓存？', text: '不会删聊天记录', ok: '清理', toast: '已清理 301 MB', fn: () => this.setState({ c: true }) }), clrA: () => this.ask('a', { title: '删除聊天图片和视频？', text: '只删这台手机上的，之后可以重新下载', ok: '删除', danger: true, toast: '已删除', fn: () => this.setState({ a: true }) }), c: S.c ? '0 MB' : '301 MB' };
  }
}

Page.mount(Component);
