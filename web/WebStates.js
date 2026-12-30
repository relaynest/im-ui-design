// 异常状态（5 种）：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const D = [{"n": "没有选聊天", "t": "选一个聊天开始", "s": "左边点一个人或群，也可以搜索。", "a": "去聊天", "h": "WebChat.html", "i": "M12 4c-5 0-8.500 3-8.500 7 0 2.200 1.100 4 3 5.300L6 20l3.700-1.700c.7.100 1.500.200 2.300.200 5 0 8.500-3.300 8.500-7.500S17 4 12 4z"}, {"n": "断网了", "t": "网络断开了", "s": "正在重新连接。没发出去的消息会先存着。", "a": "现在重试", "h": "WebChat.html", "i": "M3 9c5.500-4.700 12.500-4.700 18 0M6.500 13c3.300-2.700 7.700-2.700 11 0M12 18h.01M4 4l16 16"}, {"n": "手机上退出了", "t": "已在手机上退出", "s": "为了安全，网页版也退出了。", "a": "重新登录", "h": "WebLogin.html", "i": "M7 2.500h10v19H7zM11 18.500h2"}, {"n": "已锁定", "t": "网页版已锁定", "s": "离开超过 10 分钟。用手机扫码就能解锁。", "a": "扫码解锁", "h": "WebLogin.html", "i": "M6 10.500h12V20H6zM8.500 10.500V8a3.500 3.500 0 0 1 7 0v2.500M12 14v2.500"}, {"n": "页面不存在", "t": "找不到这个页面", "s": "链接可能过期了。", "a": "回到聊天", "h": "WebChat.html", "i": "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM16.500 16.500L21 21"}];
const ACTS = {};
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) { super(p); this.state = { t: 0 }; }
  
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = 'var(--brand)';
    const c = D[S.t];
    return { brand, c, seg: D.map((d, i) => ({ t: d.n, bg: i === S.t ? 'var(--inverse)' : 'var(--surface-card)', c: i === S.t ? 'var(--ink-on-brand)' : 'var(--ink)', go: () => this.setState({ t: i }) })) };
  }
}

Page.mount(Component);
