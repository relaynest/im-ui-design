// 后台登录：工号密码 → 图形验证码（按策略）→ 二次验证或恢复码。策略来自「管理员和登录安全」
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) { super(p); this.state = { s: 'pw', id: '', pw: '', cap: '', code: '', bad: 0, e: '', st: '', p: { cap: '输错 3 次后', max: 5, lock: 15, ...Page.store.get('sec', {}) } }; }
  demo() { return [['登录结果', [['', '正常'], ['ip', '当前 IP 不允许'], ['new', '没设置二次验证'], ['off', '账号已停用']], this.state.st, st => this.setState({ st, s: st === 'ip' ? 'ip' : 'pw', e: '' })]]; }
  get need() { const p = this.state.p; return p.cap === '每次都要' || this.state.bad >= (p.cap === '有风险时' ? 1 : 3); }
  login() {
    const S = this.state; if (!S.id.trim() || !S.pw) return this.setState({ e: '请填写工号和密码' });
    if (this.need && !/^k7mq$/i.test(S.cap.trim())) return this.setState({ e: S.cap ? '图形验证码不对' : '请填写图形验证码', cap: '' });
    if (S.st === 'off') return this.setState({ e: '这个账号已停用，请联系系统管理员' });
    if (S.pw === '00000000') { const bad = S.bad + 1, left = S.p.max - bad; return this.setState({ bad, pw: '', cap: '', ...(left <= 0 ? { s: 'lock', e: '' } : { e: '工号或密码不对，还能试 ' + left + ' 次' }) }); }
    this.setState({ s: '2fa', e: '', code: '' });
  }
  check() {
    const S = this.state, rc = S.s === 'rc', v = S.code.trim(); if (rc ? !/^[A-Z0-9]{4}-?[A-Z0-9]{4}$/i.test(v) : !/^\d{6}$/.test(v)) return this.setState({ e: rc ? '恢复码是 8 位字母和数字' : '请填写 6 位数字' });
    if (v === '000000') return this.setState({ e: '数字不对，请看验证器上最新的', code: '' }); Page.mem.set('gate', ''); location.href = 'AdmHome.html';
  }
  view() {
    const S = this.state, set = k => v => this.setState({ [k]: v, e: '' }), to = (s, x) => this.setState({ s, e: '', code: '', ...x }), back = K.btn('返回', () => to('pw', { bad: 0, pw: '' }), 'plain');
    const box = {
      pw: () => [K.field({ label: '工号', value: S.id, on: set('id'), ph: '输入工号', enter: () => this.login() }), K.field({ label: '密码', type: 'password', value: S.pw, on: set('pw'), ph: '输入密码', enter: () => this.login() }), this.need && K.field({ label: '图形验证码', value: S.cap, on: set('cap'), ph: '看不清可以换一张', enter: () => this.login(), right: h('button.k-link', { type: 'button', 'aria-label': '换一张', onclick: () => this.say('已换一张') }, 'K7MQ') }), K.err(S.e), K.btn('登录', () => this.login()), h('p.k-note', {}, '忘记密码请找系统管理员重置。所有操作都会记录。'), h('p.k-note', {}, '示例：随便填都能登录，密码填 00000000 表示输错。')],
      '2fa': () => S.st === 'new' ? [K.tip('这个账号还没有二次验证，要先设置才能进后台。', 'wait'), h('img', { src: '../assets/samples/qr-web-login.svg', alt: '示例二维码', style: 'width:150px;height:150px;margin:0 auto;padding:8px;border-radius:10px;background:#FFFFFF' }), K.field({ label: '用验证器扫码后，填 6 位数字', value: S.code, on: set('code'), mode: 'numeric', max: 6, enter: () => this.check() }), K.err(S.e), K.btn('开启并进入', () => this.check()), back] : [K.field({ label: '动态码', value: S.code, on: set('code'), mode: 'numeric', max: 6, ph: '手机验证器上的 6 位数字', enter: () => this.check() }), K.err(S.e), K.btn('进入后台', () => this.check()), h('button.k-link', { type: 'button', onclick: () => to('rc') }, '手机不在身边？用恢复码'), back],
      rc: () => [K.field({ label: '恢复码', value: S.code, on: set('code'), max: 9, ph: '例如 7K2M-Q9XA', enter: () => this.check() }), K.err(S.e), h('p.k-note', {}, '每个恢复码只能用一次。'), K.btn('进入后台', () => this.check()), K.btn('改用动态码', () => to('2fa'), 'plain')],
      lock: () => [K.state({ kind: 'bad', icon: 'lock', t: '已锁定 ' + S.p.lock + ' 分钟', s: '密码输错太多次。急用请联系系统管理员解锁。' }), back],
      ip: () => [K.state({ kind: 'bad', icon: 'lock', t: '这个网络不能登录后台', s: '当前 IP 203.0.113.9 不在允许名单里，请换到公司网络，或联系系统管理员。' })]
    }[S.s]();
    return h('div.al', {}, h('main', {}, h('img', { src: '../assets/logo/logo.svg', alt: '应用 Logo', width: 56, height: 56 }), h('h1', {}, '管理后台'), h('div.au', {}, box)));
  }
}
Page.mount(Component);
