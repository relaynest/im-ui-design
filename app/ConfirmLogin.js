// 在已登录的手机上确认：电脑扫码登录、新设备登录
class Component extends Page {
  constructor(p) { super(p); this.state = { kind: p.start || 'web', st: 'ask' }; }
  demo() { const S = this.state; return [['谁要登录', [['web', '电脑扫码'], ['new', '新手机']], S.kind, kind => this.setState({ kind, st: 'ask' })], ['状态', [['ask', '等确认'], ['old', '已过期']], S.st, st => this.setState({ st })]]; }
  view() {
    const S = this.state, web = S.kind === 'web', go = st => () => { Page.store.set('scan', st); this.setState({ st }); };
    const V = { ok: { kind: 'ok', icon: 'check', t: web ? '电脑已登录' : '已允许登录', s: '不用时，可以在「登录过的设备」里让它退出。', btns: [K.btn('完成', 'Main.html'), K.btn('看看登录过的设备', 'Devices.html', 'white')] },
      no: { kind: 'bad', icon: 'close', t: '已拒绝', s: '对方没有登录成功。如果不是你本人操作，请尽快改密码。', btns: [K.btn('去改密码', 'ChangePwd.html'), K.btn('回到消息', 'Main.html', 'white')] },
      old: { icon: 'clock', t: '请求已过期', s: web ? '请在电脑上刷新二维码，再扫一次。' : '请让对方重新登录。', btns: web ? K.btn('重新扫码', 'Scan.html') : K.btn('回到消息', 'Main.html') } }[S.st];
    return K.app({ title: web ? '登录电脑版' : '新设备登录', back: 'Main.html', body: V ? K.state(V) : [K.state({ kind: 'info', icon: 'phone-device', t: web ? '在电脑上登录？' : '有新设备要登录', s: '请确认是你本人在操作' }),
      K.kv([['设备', web ? '电脑浏览器' : '安卓手机'], ['时间', '12月28日 10:32'], ['大概位置', '[按登录网络估算]']]), h('div.k-state-b', { style: 'margin-top:8px' }, K.btn(web ? '登录' : '允许登录', go('ok')), K.btn('不是我，拒绝', go('no'), 'white'))] });
  }
}
Page.mount(Component);
