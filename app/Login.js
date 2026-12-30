// 短信登录。短信服务没启用时，引导用密码登录
class Component extends Auth {
  demo() { return [['短信服务', [[true, '已启用'], [false, '未启用']], Reg.get().sms, sms => { Reg.set({ sms }); this.forceUpdate(); }], ['首次打开', [['x', '看隐私弹窗']], '', () => { location.href = 'FirstLaunch.html'; }]]; }
  go() {
    const S = this.state, e = { tel: K.badPhone(S.f.tel || ''), ok: S.ok ? '' : '请先勾选同意用户协议和隐私政策' };
    if (e.tel || e.ok) return this.setState({ e });
    location.href = 'Code.html?tel=' + encodeURIComponent(S.f.zone + ' ' + S.f.tel);
  }
  view() {
    const c = Reg.get(), reg = c.mode === 'closed' ? K.note('暂不开放注册') : K.navLink('注册新账号', Reg.way('app') === 'sms' ? 'RegisterSms.html' : 'Register.html');
    return h('div.k-body', { style: 'padding:120px 28px 44px;gap:14px;background:var(--surface-bar)' }, K.logo(64), h('h1', { style: 'margin:10px 0 14px;font-size:var(--txt-28);font-weight:600' }, '短信登录'),
      c.sms ? [this.wrap(this.phone()), K.btn('获取验证码', () => this.go()), h('div.au-row', {}, K.navLink('用密码登录', 'LoginPwd.html'), reg), h('div.k-grow'), this.agree()]
        : [K.tip('短信服务暂时不能用。账号、密码和扫码登录不受影响。', 'wait'), K.btn('用密码登录', 'LoginPwd.html'), h('div.au-row', {}, K.navLink('找回账号', 'Recover.html'), reg)]);
  }
}
Page.mount(Component);
