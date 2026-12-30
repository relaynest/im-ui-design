// 换手机号：手机号、验证码和倒计时用 ../shared/auth.js 里共用的那一套，换好后「账号与安全」跟着变
const MASK = t => t.slice(0, 3) + '＊＊＊＊' + t.slice(-4);
class Component extends Auth {
  demo() { return [this.smsDemo()]; }
  go() {
    const f = this.state.f, tel = K.badPhone(f.tel || ''), e = { tel, code: this.badCode() };
    if (e.tel || e.code) return this.setState({ e });
    clearInterval(this.iv); Page.store.set('tel', MASK(f.tel));
    this.setState({ done: true, sent: 0, sec: 0, f: { zone: f.zone }, e: {} }); // 用过的验证码不留
  }
  view() {
    const now = Page.store.get('tel', '138＊＊＊＊6021');
    if (this.state.done) return K.app({ title: '换手机号', back: 'Security.html', body: K.state({ kind: 'ok', icon: 'check', t: '手机号已换好', s: '以后用 ' + now + ' 登录和收验证码', btns: K.btn('完成', 'Security.html') }) });
    return K.app({ title: '换手机号', back: 'Security.html', body: [h('span', { style: 'padding:0 4px;font-size:var(--txt-16);line-height:1.5' }, '现在的手机号：' + now), this.wrap(this.phone('新手机号'), this.smsCode()), K.btn('换成新手机号', () => this.go())] });
  }
}
Page.mount(Component);
