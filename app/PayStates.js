// 付款异常：逐个看不同结果。次数、时长、上限都来自配置（../shared/pay.js 的示例值）
const C = Pay.cfg(), LOCK = Math.ceil(C.lockSec / 60) + ' 分钟';
const D = [
  ['余额不足', 'wait', 'exclamation', '零钱不够了', '还差 113.50 元。充值到账后，请重新付款。', '去充值', 'TopUp.html', '改少一点', 'Transfer.html'],
  ['密码错误', 'bad', 'close', '支付密码不对', '还可以试 2 次。次数用完，会暂时锁定。', '再试一次', 'TransferPin.html', '忘记密码', 'ForgotPin.html'],
  ['已锁定', 'wait', 'lock', '支付密码已锁定', '大约 ' + LOCK + '后可以再试，也可以现在找回。', '忘记密码', 'ForgotPin.html', '知道了', 'Wallet.html'],
  ['没设密码', 'info', 'lock', '还没有支付密码', '设好后，要重新确认这笔付款。', '去设置', 'SetPin.html?start=new', '以后再说', 'Wallet.html'],
  ['结果未确认', 'wait', 'clock', '结果暂未确认', '请求已经提交，但还没收到结果。不要重新付款，先查这一笔。', '查询这笔（查到成功）', 'Transfer.html?start=wait&out=slowok', '查询这笔（查到没付）', 'Transfer.html?start=wait&out=slowfail'],
  ['明确失败', 'bad', 'close', '没有付款', '已查到：这笔没有付款，零钱没有扣款。', '重新付款', 'Transfer.html', '回到聊天', 'Chat.html'],
  ['超过上限', 'wait', 'exclamation', '超过今天的上限', '每天最多转 ' + (C.day.tr / 100).toLocaleString('zh-CN') + ' 元，今天已转 ' + Acct.used('tr').fen / 100 + ' 元。这一笔加上去就超了。', '改少一点', 'Transfer.html', '看看上限', 'PaySettings.html'],
  ['疑似被骗', 'bad', 'exclamation', '先停一停', '对方被多人举报过。请先打电话确认是本人，再决定要不要付。', '先不转了', 'Chat.html', '我确认过，继续', 'TransferPin.html'],
  ['没有实名', 'info', 'id-card', '要先实名认证', '认证后才能收红包、转账和提现。', '去认证', 'RealName.html', '以后再说', 'Wallet.html']];
class Component extends Page {
  constructor(p) { super(p); this.state = { t: +p.t || 0 }; }
  view() { const [, kind, icon, t, s, a, ah, b, bh] = D[this.state.t]; return K.app({ title: '付款异常', back: 'Transfer.html', head: h('div.pa-seg', {}, D.map((d, i) => h('button', { type: 'button', 'aria-pressed': i === this.state.t, onclick: () => this.setState({ t: i }) }, d[0]))), body: [h('span.k-grow'), K.state({ kind, icon, t, s }), h('span.k-grow', { style: 'flex:2' }), h('div.pa-btns', {}, K.btn(a, ah), K.btn(b, bh, 'white'))] }); }
}
Page.mount(Component);
