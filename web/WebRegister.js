// 注册 · 版本 1（不用短信）：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {"a0": {"title": "用户协议", "text": "[协议正文由法务提供，后台可更新]", "info": true}, "a1": {"title": "隐私政策", "text": "[协议正文由法务提供，后台可更新]", "info": true}};
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) { super(p); this.state = { t: 0, ...(p.demo || {}) }; }
  
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = this.props.brand ?? '#27508C';
    const F = {}; ['tel', 'acc', 'code', 'pw', 'pw2', 'inv'].forEach(k => { F[k] = S[k] || ''; F['on_' + k] = e => this.setState({ [k]: e.target.value, e: '' }); });
    const sms = (this.props.start ?? 'free') === 'sms', acc = !sms && S.t === 1;
    const submit = () => {
      const e = acc ? (!/^[A-Za-z][A-Za-z0-9_]{5,19}$/.test(F.acc) ? '账号要字母开头，6 到 20 位字母、数字或下划线' : F.acc.toLowerCase() === 'admin123' ? '这个账号已经有人用了，换一个' : '') : (!/^\d{7,11}$/.test(F.tel) ? '请输入正确的手机号' : F.tel === '13800000000' ? '这个手机号已经注册过，请直接登录' : '');
      const e2 = e || (sms && !/^\d{6}$/.test(F.code) ? '请输入 6 位短信验证码' : '') || (!/^(?=.*[A-Za-z])(?=.*\d).{8,20}$/.test(F.pw) ? '密码要 8 到 20 位，同时有字母和数字' : '') || (!sms && F.pw !== F.pw2 ? '两次输入的密码不一样' : '') || (!F.inv.trim() ? '请填写邀请码' : !/^[A-Za-z0-9]{6}$/.test(F.inv.trim()) || F.inv === '000000' ? '邀请码不对，请问问邀请你的人' : '') || (!S.ok ? '请先勾选同意用户协议和隐私政策' : '');
      this.setState(e2 ? { e: e2 } : { e: '', done: true });
    };
    const get = () => { if (S.sec > 0) return; if (!/^\d{7,11}$/.test(F.tel)) return this.setState({ e: '请输入正确的手机号' }); this.setState({ sec: 60, e: '' }); clearInterval(this.iv); this.iv = setInterval(() => this.setState(s => { if (s.sec <= 1) clearInterval(this.iv); return { sec: s.sec - 1 }; }), 1000); };
    return { brand, x: () => {}, ...F, form: !S.done, lh: sms ? '../app/Login.html' : '../app/LoginPwd.html', sms, free: !sms, isTel: !acc, isAcc: acc, get, getT: S.sec > 0 ? S.sec + ' 秒' : S.sec === 0 ? '重新获取' : '获取验证码', err: S.e, ok: !!S.ok, onOk: e => this.setState({ ok: e.target.checked, e: '' }), submit, done: S.done, who: acc ? F.acc : F.tel, seg: ["手机号", "账号"].map((t, i) => ({ t, on: i === S.t, bg: i === S.t ? '#FFFFFF' : 'transparent', go: () => this.setState({ t: i, e: '' }) })) };
  }
}

Page.mount(Component);
