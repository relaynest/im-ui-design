/*
 * 登录和注册，App 与网页版共用规则和表单，只是外框不同。
 *
 * 注册配置来自后台「参数设置 → 注册方式」（Page.store 里的 reg）：
 *   mode 注册开关：open 开放（邀请码可不填）/ invite 必须有邀请码 / closed 关闭
 *   app  App 注册方式：account 账号 / sms 手机号加短信验证码
 *   web  网页版：follow 跟随 App / account / sms
 *   sms  短信服务是否可用
 */
(function () {
  const REG = { mode: 'invite', app: 'account', web: 'follow', sms: true };
  const Reg = {
    get: () => ({ ...REG, ...Page.store.get('reg', {}) }),
    set: o => { Page.store.load(); Page.store.set('reg', { ...Reg.get(), ...o }); }, // 先读最新的，只改传进来的几项
    /* 某一端实际生效的注册方式 */
    way(end, c = Reg.get()) { return end === 'app' || c.web === 'follow' ? c.app : c.web; },
    modeText: { open: '开放注册', invite: '邀请注册', closed: '关闭注册' },
    wayText: { account: '账号注册', sms: '短信注册' }
  };
  const TAKEN = ['ningyuan_88', 'xiaoyu_lin'], USED_PHONE = '13800000000', LOGIN_FAIL = 'retry_login';
  const CODES = ['8K3P', 'T5WM', '2HRX', 'J7QD'];

  /* App 短信登录分两页：号码和发送时间从 Login 交给 Code，只存在当前标签页，不写进网址 */
  const Sms = { get: () => Page.mem.get('sms', null), set: o => Page.mem.set('sms', o), mask: o => o.zone + ' ' + (o.tel.length > 7 ? o.tel.slice(0, 3) + ' ＊＊＊＊ ' + o.tel.slice(-4) : '＊＊＊＊ ' + o.tel.slice(-3)) };

  class Auth extends Page {
    get desk() { return !Page.inApp; }
    get centerDialog() { return this.desk; }
    constructor(p) { super(p); this.state = { f: { zone: '+86' }, e: {}, sec: 0, cap: 0, ok: false }; }
    componentWillUnmount() { clearInterval(this.iv); }
    set(k) {
      return v => {
        // 换了手机号，发到旧号码的验证码作废
        if ((k === 'tel' || k === 'zone') && this.state.sent && v !== this.state.f[k]) { clearInterval(this.iv); return this.setState(s => ({ sent: 0, sec: 0, f: { ...s.f, [k]: v, code: '' }, e: { ...s.e, [k]: '', code: '手机号改了，请重新获取验证码' } })); }
        this.setState(s => ({ f: { ...s.f, [k]: v }, e: { ...s.e, [k]: '', top: '' } }));
      };
    }

    /* 图形验证码：连续输错或后台要求时才出现 */
    captcha() {
      const c = CODES[this.state.cap % 4], S = this.state;
      const img = '<svg width="104" height="40" viewBox="0 0 104 40">' + [...c].map((x, i) => `<text x="${14 + i * 22}" y="${27 + (i % 2) * 4}" font-size="23" font-weight="600" fill="currentColor" transform="rotate(${[-9, 7, -5, 10][i]} ${14 + i * 22} 24)">${x}</text>`).join('') + '<path d="M0 25c22-14 40 12 62-3s30-2 42-8" fill="none" stroke="currentColor" opacity=".5"/></svg>';
      return K.field({ label: '图形验证码', value: S.f.cap, on: this.set('cap'), ph: '不分大小写', max: 4, err: S.e.cap, right: h('button.au-cap', { type: 'button', 'aria-label': '换一张', title: '换一张', onclick: () => this.setState(s => ({ cap: s.cap + 1, f: { ...s.f, cap: '' } })), html: img }) });
    }
    badCap() { return (this.state.f.cap || '').toUpperCase() === CODES[this.state.cap % 4] ? '' : '图形验证码不对'; }

    phone(label = '手机号') {
      const S = this.state;
      return K.field({ label, value: S.f.tel, on: this.set('tel'), ph: '输入号码', type: 'tel', err: S.e.tel, pre: h('select', { 'aria-label': '国家和地区', value: S.f.zone, onchange: e => this.set('zone')(e.target.value) }, ['+86', '+60', '+65', '+852'].map(o => h('option', { value: o }, o))) });
    }
    /* 发验证码：检查号码、作废旧码、开始倒计时。返回有没有发出去 */
    sendCode() {
      const S = this.state, tel = K.badPhone(S.f.tel || ''); if (S.sec > 0) return false;
      if (tel) { this.setState({ e: { ...S.e, tel } }); return false; }
      const sent = Date.now(); this.setState({ sent, codeOld: false, f: { ...S.f, code: '' }, e: { ...S.e, tel: '', code: '' } }); this.count(sent); this.say(Auth.HINT); return true;
    }
    /* 倒计时按发出的时间算，切到后台或刷新页面都不会错 */
    count(sent) {
      const left = () => Math.max(0, Math.ceil(60 - (Date.now() - sent) / 1000)), tick = () => { const sec = left(); if (!sec) clearInterval(this.iv); this.setState({ sec }); };
      clearInterval(this.iv); this.setState({ sec: left() }); this.iv = setInterval(tick, 1000);
    }
    smsCode() {
      const S = this.state, get = () => this.sendCode();
      return K.field({ label: this.desk ? '短信验证码' : '验证码', value: S.f.code, on: v => { v = K.whole(v); this.set('code')(v); if (/\D/.test(v)) this.setState(s => ({ e: { ...s.e, code: '验证码只能填数字' } })); }, ph: this.desk ? '6 位数字' : '6 位', type: 'tel', mode: 'numeric', max: 6, err: S.e.code, hint: '短信里的 6 位数字，5 分钟内有效', right: h('button.au-get', { type: 'button', onclick: get }, S.sec > 0 ? S.sec + ' 秒' : S.sent ? '重新获取' : '获取验证码') });
    }
    /* 短信验证码能不能用。注册、登录、找回、换手机号都用这一条 */
    badCode(v = this.state.f.code || '') {
      const S = this.state;
      return !S.sent ? '请先获取验证码' : !v ? '请输入 6 位短信验证码' : /\D/.test(v) ? '验证码只能填数字' : v.length !== 6 ? '验证码是 6 位数字' : S.codeOld || Date.now() - S.sent > 300e3 ? '验证码过期了，请重新获取' : v === '000000' ? '验证码不对，请重新输入' : '';
    }
    smsDemo() { return ['短信验证码', [[false, '有效'], [true, '已过期']], !!this.state.codeOld, codeOld => this.setState({ codeOld })]; }
    pwd(k, label, ph) {
      const S = this.state;
      return K.field({ label, value: S.f[k], on: this.set(k), ph, type: S['see_' + k] ? 'text' : 'password', err: S.e[k], right: h('button.au-get', { type: 'button', onclick: () => this.setState({ ['see_' + k]: !S['see_' + k] }) }, S['see_' + k] ? '隐藏' : '显示') });
    }
    wrap(...f) { f = f.flat().filter(Boolean); return this.desk ? f : K.form(f); }
    agree() {
      const go = t => e => { e.preventDefault(); this.open('doc', { t }); }, a = t => h('a', { href: '#', onclick: go(t) }, t);
      return [K.agree(this.state.ok, ok => this.setState(s => ({ ok, e: { ...s.e, ok: '' } })), '我已阅读并同意 ', a('用户协议'), ' 和 ', a('隐私政策')), K.err(this.state.e.ok)];
    }
    get layers() {
      return { doc(d) { const body = [h('p', { style: 'margin:0;line-height:1.7' }, '[' + d.t + '正文由法务提供，后台可更新]'), K.note('看完返回后，刚才填的内容都还在。')]; return this.desk ? K.sheet(this, { title: d.t, body, foot: K.btn('知道了', () => this.close()) }) : K.page(this, { title: d.t, body }); } };
    }
  }

  /* ---------- 注册 ---------- */
  class Register extends Auth {
    get end() { return this.desk ? 'web' : 'app'; }
    get way() { const S = this.state; return this.props.start || ((S.busy || S.done) && S.by && S.by.way) || Reg.way(this.end); } // 已经受理的，按受理时的方式显示
    sendCode() { Page.store.load(); if (Reg.get().sms) return super.sendCode(); this.forceUpdate(); return false; }
    /* 按现在的规则查这次填的内容，没问题返回 null。way 是提交时表单的方式，late 表示返回结果前的那一次
     * no 注册关了；e 各项的错误，top 写在表单上方 */
    check(f, way, late) {
      Page.store.load(); const c = Reg.get(), S = this.state, sms = way === 'sms', e = {}, v = k => (f[k] || '').trim(), no = late ? '这次没有注册，' : '';
      if (c.mode === 'closed') return { no: 1 };
      if (way !== (this.props.start || Reg.way(this.end))) return { e: { top: '注册方式刚刚改了，' + no + '请按现在的方式填写。' } };
      if (sms && !c.sms) return { e: late ? { top: '短信服务刚刚停了，这次没有注册。填好的内容都还在。' } : {} };
      if (sms) { e.tel = K.badPhone(v('tel')) || (v('tel') === USED_PHONE ? '这个手机号已经注册过，请直接登录' : ''); e.code = this.badCode(); }
      else e.acc = K.badAccount(v('acc')) || (TAKEN.includes(v('acc').toLowerCase()) ? '这个账号已经有人用了，换一个' : '');
      if (this.desk) e.nick = v('nick') ? '' : '请填写昵称';
      e.pw = K.badPassword(f.pw || '');
      if (!sms || this.desk) e.pw2 = f.pw2 === f.pw && f.pw2 ? '' : f.pw2 ? '两次输入的密码不一样' : '请再输入一次密码';
      if (c.mode === 'invite' && !v('inv')) e.inv = '请填写邀请码';
      else if (v('inv') && (!/^[A-Za-z0-9]{6}$/.test(v('inv')) || v('inv') === '000000')) e.inv = '邀请码无效，请向邀请你的人确认';
      if (S.needCap) e.cap = this.badCap();
      if (!S.ok) e.ok = '请先勾选同意用户协议和隐私政策';
      if (!Object.values(e).some(Boolean)) return null;
      if (late) e.top = '注册要求刚刚变了，这次没有注册。请补上下面标出的，其他内容都还在。';
      return { e };
    }
    /* 默认：点「注册」并通过检查就算受理，之后再改规则不影响这一次。演示里选「返回结果时」，就在返回前用同样的内容按最新规则再查一遍。
     * 受理时记下这次的账号（by），等待时表单不能改，结果页和去登录都只看它。真实系统由服务端决定 */
    submit() {
      if (this.sending || this.state.done) return; // 连点只算一次
      const S = this.state, f = { ...S.f }, way = this.shown, stop = r => { this.sending = 0; if (r.no) this.no = 1; this.setState({ busy: false, by: null, e: r.e || {} }); }, bad = this.check(f, way); if (bad) return stop(bad);
      const id = (way === 'sms' ? f.tel : f.acc).trim(), by = { way, id, who: way === 'sms' ? f.zone + ' ' + id : id }, late = S.late, fail = S.failLogin || (way !== 'sms' && id === LOGIN_FAIL);
      this.sending = 1; this.setState({ busy: true, by, e: {} });
      setTimeout(() => { const r = late && this.check(f, way, 1); if (r) return stop(r); this.sending = 0; this.setState({ busy: false, done: fail ? 'nologin' : 'ok' }); }, 500);
    }
    demo() {
      const c = Reg.get(), S = this.state, put = o => { Reg.set(o); this.setState({ e: {}, done: '' }); };
      return [['注册开关', [['open', '开放'], ['invite', '要邀请码'], ['closed', '关闭']], c.mode, mode => put({ mode })],
        !this.props.start && [this.desk ? '网页版注册方式' : 'App 注册方式', this.desk ? [['follow', '跟随 App'], ['account', '账号'], ['sms', '短信']] : [['account', '账号'], ['sms', '短信']], c[this.end], v => put({ [this.end]: v })],
        this.way === 'sms' && this.smsDemo(),
        ['什么时候受理', [[false, '点注册时'], [true, '返回结果时']], !!S.late, late => this.setState({ late })],
        ['图形验证码', [[false, '不需要'], [true, '需要']], !!S.needCap, needCap => this.setState({ needCap })],
        ['注册后自动登录', [[false, '成功'], [true, '失败']], !!S.failLogin, failLogin => this.setState({ failLogin })]];
    }
    form() {
      const S = this.state, f = S.f, c = Reg.get(), sms = this.way === 'sms', login = this.desk ? 'WebLogin.html' : 'LoginPwd.html', by = S.by || {};
      if (S.done === 'ok') return K.state({ kind: 'ok', icon: 'check', t: '注册成功', s: '已登录：' + by.who, btns: K.btn(this.desk ? '进入聊天' : '设置头像和昵称', this.desk ? 'WebChat.html' : 'SetProfile.html') });
      if (S.done) return K.state({ kind: 'wait', t: '账号已注册，请登录', s: ['账号 ', h('strong', {}, by.who), ' 已经建好，只是没能自动登录。不用重新注册，用刚才的密码登录就行。'], btns: K.btn('去登录', login + '?acc=' + encodeURIComponent(by.id)) });
      if (c.mode === 'closed' && !S.busy) return K.state({ icon: 'lock', t: '暂不开放注册', s: (this.no ? '注册刚刚关闭了，这次没有注册。' : '') + '已有账号可以照常登录。', btns: K.btn('去登录', login) });
      if (!S.busy) this.no = 0; this.shown = this.way;
      return [
        K.err(S.e.top), sms && !c.sms && K.tip('短信服务现在不能用，收不到验证码，暂时不能注册。已有账号可以照常登录。', 'wait'),
        h('fieldset.au-lock', { disabled: !!S.busy }, this.wrap(
          sms ? [this.phone(), this.smsCode()] : K.field({ label: '账号', value: f.acc, on: this.set('acc'), ph: '输入账号', max: 60, err: S.e.acc, keep: 1, hint: '4 到 40 位，可以只用数字' + (this.desk ? '，也可以用字母、下划线、短横线和点。' : '，') + '以后用它登录' }),
          this.desk && K.field({ label: '昵称', value: f.nick, on: this.set('nick'), ph: '朋友看到的名字', max: 20, err: S.e.nick }),
          this.pwd('pw', '密码', '至少 8 位'), (!sms || this.desk) && this.pwd('pw2', '确认密码', '再输入一次'),
          K.field({ label: '邀请码', value: f.inv, on: this.set('inv'), ph: c.mode === 'open' ? '选填' : '必填，6 位', max: 6, err: S.e.inv }),
          S.needCap && this.captcha()),
        this.agree()),
        K.btn(S.busy ? '正在注册…' : '注册', () => this.submit(), 'primary', { disabled: !!S.busy }),
        c.mode === 'invite' && K.note('没有邀请码？请向已经在用的朋友要，或联系客服。'),
        this.desk && h('span', { style: 'color:var(--ink-label)' }, '已有账号？', h('a', { href: 'WebLogin.html' }, '去登录'))
      ];
    }
  }

  Auth.HINT = '验证码已发送（示例：000000 当作输错，其他 6 位数字都能通过）';
  window.Reg = Reg; window.Auth = Auth; window.Sms = Sms; window.RegisterPage = Register;
  /* 应用 Logo，跟着主色变 */
  K.logo = (size = 64) => h('svg', { role: 'img', 'aria-label': '应用 Logo', width: size, height: size, viewBox: '0 0 96 96', style: 'flex-shrink:0', html: '<rect width="96" height="96" rx="22" fill="var(--brand)"/><path d="M16 47a32 32 0 0 1 64 0H66a18 18 0 0 0-36 0z" fill="#FBFAF6"/><path d="M16 52h14a18 18 0 0 0 36 0h14a32 32 0 0 1-32 32c-5.500 0-10.700-1.400-15.200-3.800L18.500 85.500l4.200-14C18.500 66.100 16 59.300 16 52z" fill="#A9C1E2"/><path d="M37.500 47a10.500 10.500 0 0 1 21 0z" fill="#E0533F"/>' });
})();
