// 空白、断网等（6 种）：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const D = [{"n": "没有消息", "t": "还没有聊天", "s": "加个朋友，说声你好。", "a": "添加朋友", "h": "AddFriend.html", "a2": "扫一扫", "h2": "Scan.html", "bg": "var(--brand)", "i": "M12 4c-5 0-8.500 3-8.500 7 0 2.200 1.100 4 3 5.300L6 20l3.700-1.700c.7.100 1.500.200 2.300.200 5 0 8.500-3.300 8.500-7.500S17 4 12 4z"}, {"n": "断网了", "t": "网络断开了", "s": "消息先存着，连上网会自动发出去。", "a": "重新连接", "h": "Main.html", "a2": "检查网络设置", "h2": "Settings.html", "bg": "#68655E", "i": "M3 9c5.500-4.700 12.500-4.700 18 0M6.500 13c3.300-2.700 7.700-2.700 11 0M12 18h.01M4 4l16 16"}, {"n": "登录过期", "t": "请重新登录", "s": "你的账号刚在另一台手机上登录。如果不是你，请马上改密码。", "a": "重新登录", "h": "LoginPwd.html", "a2": "改密码", "h2": "Recover.html", "bg": "var(--danger)", "i": "M12 6v8M12 18h.01"}, {"n": "没有账单", "t": "这个月还没有账单", "s": "收红包、转账、充值都会记在这里。", "a": "发个红包", "h": "SendPacket.html", "a2": "回到钱包", "h2": "Wallet.html", "bg": "var(--brand)", "i": "M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6"}, {"n": "账号被封", "t": "账号暂时不能用", "s": "原因：多人举报诈骗。零钱已冻结，可以申诉。", "a": "我要申诉", "h": "Help.html", "a2": "退出登录", "h2": "LoginPwd.html", "bg": "var(--danger)", "i": "M6 6l12 12M18 6L6 18"}, {"n": "需要更新", "t": "有重要更新", "s": "这个版本不能再用了，更新后聊天记录还在。", "a": "现在更新", "h": "About.html", "a2": "退出", "h2": "LoginPwd.html", "bg": "var(--brand)", "i": "M12 4v11M7.500 11L12 15.500 16.500 11M5 20h14"}];
const ACTS = {};
class Component extends Page {
  constructor(p) { super(p); this.state = { t: 0 }; }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = 'var(--brand)';
    const c = D[S.t];
    return { brand, c, seg: D.map((d, i) => ({ t: d.n, bg2: i === S.t ? 'var(--inverse)' : 'var(--surface-card)', c: i === S.t ? 'var(--ink-on-brand)' : 'var(--ink)', go: () => this.setState({ t: i }) })) };
  }
}

Page.mount(Component);
