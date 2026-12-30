// 短信登录。短信服务没启用时，引导用密码登录
class Component extends Auth {
  constructor(p) { super(p); const o = Sms.get(); if (o) Object.assign(this.state.f, { zone: o.zone, tel: o.tel }); } // 从验证码页返回时，号码还在
  /* 改了号码，发到旧号码的验证码马上作废 */
  set(k) { const put = super.set(k); return v => { if (/^(tel|zone)$/.test(k) && Sms.get() && v !== this.state.f[k]) Sms.set(undefined); put(v); }; }
  demo() { return [['短信服务', [[true, '已启用'], [false, '未启用']], Reg.get().sms, sms => { Reg.set({ sms }); this.forceUpdate(); }], ['首次打开', [['x', '看隐私弹窗']], '', () => { location.href = 'FirstLaunch.html'; }]]; }
  go() {
    const S = this.state, e = { tel: K.badPhone(S.f.tel || ''), ok: S.ok ? '' : '请先勾选同意用户协议和隐私政策' };
    if (e.tel || e.ok) return this.setState({ e });
    const o = Sms.get(); // 同一个号码一分钟内不重复发，接着用刚才那条
    if (!o || Date.now() - o.sent >= 60e3) Sms.set({ zone: S.f.zone, tel: S.f.tel, sent: Date.now(), fresh: 1 });
    location.href = 'Code.html';
  }
  view() {
    const c = Reg.get(), reg = c.mode === 'closed' ? K.note('暂不开放注册') : K.navLink('注册新账号', Reg.way('app') === 'sms' ? 'RegisterSms.html' : 'Register.html');
    return h('div.k-body', { style: 'padding:120px 28px 44px;gap:14px;background:var(--surface-bar)' }, K.logo(64), h('h1', { style: 'margin:10px 0 14px;font-size:var(--txt-28);font-weight:600' }, '短信登录'),
      c.sms ? [this.wrap(this.phone()), K.btn('获取验证码', () => this.go()), h('div.au-row', {}, K.navLink('用密码登录', 'LoginPwd.html'), reg), h('div.k-grow'), this.agree()]
        : [K.tip('短信服务暂时不能用。账号、密码和扫码登录不受影响。', 'wait'), K.btn('用密码登录', 'LoginPwd.html'), h('div.au-row', {}, K.navLink('找回账号', 'Recover.html'), reg)]);
  }
}
Page.mount(Component);
