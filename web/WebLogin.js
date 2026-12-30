// 网页版登录：扫码、密码、短信。规则在 ../shared/auth.js
class Component extends Auth {
  constructor(p) { super(p); Object.assign(this.state, { t: p.acc ? 1 : 0, q: 'new', bad: 0 }); this.state.f.acc = p.acc || ''; }
  get tabs() { return ['扫码登录', '密码登录'].concat(Reg.get().sms ? ['短信登录'] : []); }
  demo() {
    const S = this.state;
    return [S.t === 0 && ['二维码', [['new', '等扫码'], ['seen', '已扫码'], ['ok', '手机已确认'], ['no', '手机拒绝'], ['old', '过期'], ['err', '加载失败']], S.q, q => this.setState({ q })],
      ['这台电脑', [[false, '以前登录过'], [true, '新设备']], !!S.newDev, newDev => this.setState({ newDev, wait: '' })], ['图形验证码', [[0, '不需要'], [3, '需要']], S.bad >= 3 ? 3 : 0, bad => this.setState({ bad })],
      ['短信服务', [[true, '已启用'], [false, '未启用']], Reg.get().sms, sms => { Reg.set({ sms }); this.setState({ t: Math.min(S.t, 1) }); }]];
  }
  go() {
    const S = this.state, f = S.f, sms = S.t === 2, e = {};
    if (sms) { e.tel = K.badPhone(f.tel || ''); e.code = /^\d{6}$/.test(f.code || '') ? '' : '请输入 6 位短信验证码'; }
    else { e.acc = (f.acc || '').trim() ? '' : '请输入手机号或账号'; e.pw = f.pw ? '' : '请输入密码'; if (S.bad >= 3) e.cap = this.badCap(); }
    if (Object.values(e).some(Boolean)) return this.setState({ e });
    if (!sms && K.bytes(f.pw) < 8) return this.setState({ bad: S.bad + 1, cap: S.cap + 1, f: { ...f, cap: '' }, e: { pw: '账号或密码不对' } });
    S.newDev ? this.setState({ wait: 'wait', e: {} }) : this.setState({ done: true, e: {} });
  }
  qr() {
    const S = this.state, fresh = t => K.btn(t, () => this.setState({ q: 'new' }));
    const M = { seen: [h('strong', {}, '已扫码'), h('span', {}, '请在手机上点「登录」')], ok: [K.icon('check', 40), h('strong', {}, '登录成功')], no: [h('strong', {}, '手机上点了拒绝'), fresh('重新扫码')], old: [h('strong', {}, '二维码过期了'), fresh('刷新')], err: [h('strong', {}, '二维码没加载出来'), h('span', {}, '请检查网络'), fresh('重试')] }[S.q];
    const T = { new: ['打开手机 App 扫一扫', '在「消息」右上角找到扫一扫'], seen: ['扫到了', '手机确认后，这里会自动进入'], ok: ['登录成功', '欢迎回来，宁远'], no: ['没有登录', '如果不是你拒绝的，请改密码'], old: ['二维码过期了', '每个二维码 2 分钟有效'], err: ['加载失败', '也可以改用密码登录'] }[S.q];
    return [h('div.au-qr', {}, h('img', { src: '../assets/samples/qr-web-login.svg', alt: '登录二维码（示例）' }), M && h('div.mask', {}, M)), h('div', { style: 'text-align:center' }, h('h1', { style: 'margin:0 0 6px;font-size:21px;font-weight:600' }, T[0]), h('span', { style: 'color:var(--ink-label)' }, T[1])), S.q === 'ok' && K.btn('进入聊天', 'WebChat.html')];
  }
  view() {
    const S = this.state, c = Reg.get();
    const foot = h('span', { style: 'text-align:center;color:var(--ink-label)' }, c.mode === 'closed' ? '暂不开放注册，已有账号可以登录' : ['还没有账号？', h('a', { href: 'WebRegister.html' }, '注册')]);
    if (S.wait) return h('div.au.box', {}, S.wait === 'wait' ? K.state({ kind: 'info', busy: true, t: '请在手机上允许登录', s: '第一次在这台电脑登录。已登录的手机会收到确认请求，5 分钟内有效。', btns: [K.btn('手机点了允许', () => this.setState({ wait: '', done: true }), 'tint'), K.btn('手机点了拒绝', () => this.setState({ wait: 'no' }), 'plain')] }) : K.state({ kind: 'bad', icon: 'close', t: '这次登录被拒绝了', s: '如果不是你本人拒绝的，请尽快改密码。', btns: K.btn('重新登录', () => this.setState({ wait: '' })) }));
    if (S.done) return h('div.au.box', {}, K.state({ kind: 'ok', icon: 'check', t: '登录成功', s: '欢迎回来', btns: K.btn('进入聊天', 'WebChat.html') }));
    return h('div.au.box', {}, h('div', { style: 'text-align:center;height:62px' }, K.logo(62)), K.seg(this.tabs, S.t, t => this.setState({ t, e: {} })),
      S.t === 0 ? this.qr() : [S.t === 1 ? [K.field({ label: '手机号或账号', value: S.f.acc, on: this.set('acc'), ph: '手机号或账号', err: S.e.acc, enter: () => this.go() }), K.field({ label: '密码', value: S.f.pw, on: this.set('pw'), ph: '输入密码', type: 'password', err: S.e.pw, enter: () => this.go() }), S.bad >= 3 && this.captcha()] : [this.phone(), this.smsCode()],
        K.btn('登录', () => this.go()), h('label.k-agree', {}, h('input', { type: 'checkbox', checked: !!S.keep, onchange: e => this.setState({ keep: e.target.checked }) }), '这是我自己的电脑，记住登录')], foot);
  }
}
Page.mount(Component);
