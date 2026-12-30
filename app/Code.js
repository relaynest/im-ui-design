// 输入验证码：号码和发送时间来自上一步，规则、倒计时、重发和 ../shared/auth.js 共用。每个验证码只能用在收到它的号码上
class Component extends Auth {
  constructor(p) { super(p); this.o = Sms.get(); if (this.o) Object.assign(this.state, { f: { zone: this.o.zone, tel: this.o.tel, code: '' }, sent: this.o.sent }); }
  componentDidMount() {
    if (!this.o) return;
    this.count(this.o.sent); if (this.o.fresh) { this.say(Auth.HINT); this.o = { ...this.o, fresh: 0 }; Sms.set(this.o); }
  }
  demo() { return this.o && [this.smsDemo(), ['倒计时', [['', '照常'], ['0', '马上结束']], '', v => { if (v) { clearInterval(this.iv); this.setState({ sec: 0 }); } }]] || []; }
  again() { if (this.sendCode()) { this.o = { ...this.o, sent: Date.now() }; Sms.set(this.o); this.setState({ pass: false }); } }
  /* 填满 6 位就检查；不对就清空重填 */
  key(t) {
    const S = this.state, code = t === '⌫' ? (S.f.code || '').slice(0, -1) : ((S.f.code || '') + t).slice(0, 6);
    if (S.pass && t !== '⌫') return;
    this.setState(code.length === 6 ? this.look(code) : { f: { ...S.f, code }, e: {}, pass: false });
  }
  look(v) { const f = this.state.f, code = this.badCode(v); return code ? { pass: false, f: { ...f, code: '' }, e: { code } } : { pass: true, f: { ...f, code: v }, e: {} }; }
  enter() { const r = this.look(this.state.f.code); this.setState(r); if (r.pass) { Sms.set(undefined); location.href = 'Main.html'; } } // 用过的验证码不留
  view() {
    const S = this.state, c = S.f.code || '', top = K.navbar('', 'Login.html');
    if (!this.o) return [top, h('div.k-body', {}, K.state({ icon: 'phone-device', t: '还没有手机号', s: '请回到上一步填手机号，再获取验证码。', btns: K.btn('去填手机号', 'Login.html', 'tint') }))];
    return [top, h('div.cd', {}, h('h1', {}, '输入验证码'), h('p', {}, '短信已发到 ', h('b', {}, Sms.mask(this.o))),
      h('div.cd-box', { role: 'img', 'aria-label': '验证码，已填 ' + c.length + ' 位，共 6 位', class: S.e.code ? 'bad' : null }, [0, 1, 2, 3, 4, 5].map(i => h('span', { class: i === c.length ? 'on' : null }, c[i] || ''))), K.err(S.e.code),
      S.pass ? K.btn('验证通过，进入消息', () => this.enter()) : S.sec > 0 ? h('span.cd-wait', {}, '没收到？' + S.sec + ' 秒后可以重新发送') : h('button.k-link', { type: 'button', onclick: () => this.again() }, '重新发送验证码')),
      h('div.cd-keys', {}, [...'123456789 0⌫'].map(t => t === ' ' ? h('span') : h('button', { type: 'button', class: t === '⌫' ? 'del' : null, onclick: () => this.key(t) }, t === '⌫' ? '删除' : t)))];
  }
}
Page.mount(Component);
