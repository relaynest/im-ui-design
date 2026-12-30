// 忘记支付密码：客服核对身份后重置，用户再用登录密码设新的。刷脸重置是提案，不在这里
class Component extends Page {
  constructor(p) { super(p); this.state = { st: '' }; }
  demo() { return [['进度', [['', '没申请'], ['done', '客服已重置']], this.state.st, st => this.setState({ st })]]; }
  view() {
    const done = this.state.st === 'done';
    return K.app({ title: '忘记支付密码', back: 'PaySettings.html', body: [done ? K.tip('客服已帮你重置，现在可以设新的支付密码。', 'ok') : K.card(K.title('请客服帮你重置'), h('span', { style: 'line-height:1.7' }, '客服不会问你的登录密码、支付密码或短信验证码。')),
      K.card(K.steps([{ t: '联系客服，核对身份', s: '说明账号和实名姓名', on: 1 }, { t: '客服重置支付密码', s: '重置后，旧密码马上失效', on: done }, { t: '用登录密码设新的支付密码', on: done }])), K.note('重置期间不能付款和提现，别人转来的钱还能收到。')],
      foot: done ? K.btn('设置新的支付密码', 'SetPin.html?start=new') : K.btn('联系客服', 'Help.html') });
  }
}
Page.mount(Component);
