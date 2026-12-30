// 密码登录。连续输错 3 次后要图形验证码；新设备登录要在旧设备上确认
class Component extends Auth {
  constructor(p) { super(p); this.state.f.acc = p.acc || ''; this.state.bad = 0; }
  go() {
    const S = this.state, f = S.f, e = {};
    e.acc = (f.acc || '').trim() ? '' : '请输入手机号或账号'; e.pw = f.pw ? '' : '请输入密码';
    if (S.bad >= 3) e.cap = this.badCap();
    if (!S.ok) e.ok = '请先勾选同意用户协议和隐私政策';
    if (Object.values(e).some(Boolean)) return this.setState({ e });
    if (K.bytes(f.pw) < 8) return this.setState({ bad: S.bad + 1, cap: S.cap + 1, f: { ...f, cap: '' }, e: { pw: '账号或密码不对' } });
    S.newDev ? this.setState({ wait: 'wait', e: {} }) : this.setState({ done: true, e: {} });
  }
  demo() {
    const S = this.state;
    return [['这台手机', [[false, '以前登录过'], [true, '新设备']], !!S.newDev, newDev => this.setState({ newDev, wait: '' })], ['图形验证码', [[0, '不需要'], [3, '需要']], S.bad >= 3 ? 3 : 0, bad => this.setState({ bad })],
      ['短信服务', [[true, '已启用'], [false, '未启用']], Reg.get().sms, sms => { Reg.set({ sms }); this.forceUpdate(); }], ['首次打开', [['x', '看隐私弹窗']], '', () => { location.href = 'FirstLaunch.html'; }]];
  }
  view() {
    const S = this.state, c = Reg.get();
    if (S.done) return h('div.k-body', { style: 'justify-content:center' }, K.state({ kind: 'ok', icon: 'check', t: '登录成功', s: '欢迎回来', btns: K.btn('进入消息', 'Main.html') }));
    if (S.wait) return [K.navbar('确认新设备', () => this.setState({ wait: '' })), h('div.k-body', {}, S.wait === 'wait' ? K.state({ kind: 'info', busy: true, t: '请在旧设备上点「允许登录」', s: '第一次在这台手机登录。已登录的手机会收到确认请求，5 分钟内有效。', btns: [K.btn('旧设备点了允许', () => this.setState({ wait: '', done: true }), 'tint'), K.btn('旧设备点了拒绝', () => this.setState({ wait: 'no' }), 'plain'), K.btn('旧设备不在身边', c.sms ? 'Recover.html' : 'Help.html', 'text')] })
      : K.state({ kind: 'bad', icon: 'close', t: '这次登录被拒绝了', s: '如果不是你本人拒绝的，请尽快改密码。', btns: [K.btn('重新登录', () => this.setState({ wait: '' })), K.btn('找回账号', 'Recover.html', 'white')] }))];
    return h('div.k-body', { style: 'padding:92px 24px 40px;gap:14px' }, K.logo(64), h('h1', { style: 'margin:10px 0 8px;font-size:var(--txt-28);font-weight:600' }, '登录'),
      this.wrap(K.field({ label: '账号', value: S.f.acc, on: this.set('acc'), ph: '手机号或账号', err: S.e.acc }), this.pwd('pw', '密码', '输入密码'), S.bad >= 3 && this.captcha()),
      K.btn('登录', () => this.go()), h('div.au-row', {}, c.mode === 'closed' ? K.note('暂不开放注册') : K.navLink('注册新账号', Reg.way('app') === 'sms' ? 'RegisterSms.html' : 'Register.html'), K.navLink('忘记密码', 'Recover.html')),
      h('div.k-grow'), c.sms && K.btn('用短信验证码登录', 'Login.html', 'plain'), this.agree());
  }
}
Page.mount(Component);
