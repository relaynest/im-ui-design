// 找回账号。短信没启用时只显示客服核对
class Component extends Auth {
  demo() { return [['短信服务', [[true, '已启用'], [false, '未启用']], Reg.get().sms, sms => { Reg.set({ sms }); this.forceUpdate(); }]]; }
  go() {
    const f = this.state.f, e = { tel: K.badPhone(f.tel || ''), code: /^\d{6}$/.test(f.code || '') ? '' : '请输入 6 位短信验证码', pw: K.badPassword(f.pw || '') };
    this.setState(Object.values(e).some(Boolean) ? { e } : { done: true });
  }
  view() {
    const S = this.state, sms = Reg.get().sms, t = sms ? S.t || 0 : 1;
    if (S.done) return h('div.k-body', { style: 'justify-content:center' }, K.state({ kind: 'ok', icon: 'check', t: '新密码已设好', s: '其他设备需要重新登录', btns: K.btn('去登录', 'LoginPwd.html') }));
    return K.app({ title: '找回账号', back: 'LoginPwd.html', body: [
      sms ? K.seg(['短信找回', '客服核对'], t, t => this.setState({ t, e: {} })) : K.tip('短信服务暂时不能用，可以请客服核对身份后重置密码。', 'wait'),
      t === 0 ? [this.wrap(this.phone(), this.smsCode(), this.pwd('pw', '新密码', '至少 8 位')), K.btn('改密码', () => this.go())]
        : [K.card(K.title('手机号不用了，或用账号注册'), h('span', { style: 'line-height:1.7' }, '联系客服，说明账号和大概的注册时间。客服核对后会重置密码，你用临时密码登录，再改成自己的。')), K.btn('联系客服', 'Help.html')]] });
  }
}
Page.mount(Component);
