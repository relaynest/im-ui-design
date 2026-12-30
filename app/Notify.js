// 消息通知：手机没给通知权限时，先引导去打开
class Component extends Page {
  constructor(p) { super(p); this.state = { ok: Page.mem.get('push', true) }; }
  demo() { return [['手机的通知权限', [[true, '已打开'], [false, '没打开']], this.state.ok, ok => { Page.mem.set('push', ok); this.setState({ ok }); }]]; }
  view() {
    const S = this.state, V = { a: 1, b: 1, d: 1, e: 1, f: 1, i: 1, ...Page.store.get('notify', {}) }, sw = (k, t, s) => ({ t, s, sw: !!V[k], go: () => { Page.store.set('notify', { ...V, [k]: V[k] ? 0 : 1 }); this.forceUpdate(); } });
    return K.app({ title: '消息通知', back: 'Settings.html', body: [!S.ok && K.tip('手机没有允许通知，锁屏后收不到新消息和来电提醒。', 'wait', h('button', { type: 'button', onclick: () => this.open('perm') }, '去打开')),
      K.cells([sw('a', '接收新消息通知'), sw('b', '语音、视频来电提醒'), sw('c', '通知里显示消息内容', '关掉后只显示「你有一条新消息」')]), K.cells([sw('d', '声音'), sw('e', '振动')], '', '关掉声音后，消息列表里的未读数字照常显示。'),
      K.cells([sw('f', '夜间勿扰', '22:00 到次日 7:00，电话照常响'), V.f && { t: '只有这些人能响', v: '家人 ' + (Tags.get()['家人'] || []).length + ' 人', go: 'Tags.html?t=家人' }].filter(Boolean)), K.cells([{ ...sw('h', '动态更新提醒'), pro: 1 }, sw('i', '红包到账语音播报')]), K.cells([{ t: '收不到通知？', s: '不同手机的设置方法', go: () => this.open('perm') }])] });
  }
  layers = { perm() { return K.sheet(this, { title: '打开通知权限', body: [K.steps([{ t: '允许通知', s: '设置 → 应用 → 通知 → 打开', on: 1 }, { t: '允许后台运行', s: '电池设置里选「不限制」', on: 1 }, { t: '允许自动启动', s: '应用管理里打开「自启动」', on: 1 }]), K.note('不同品牌的手机，名称可能不一样。')], foot: [K.btn('以后再说', () => this.close(), 'plain'), K.btn('去系统设置', () => { this.close(); Page.mem.set('push', true); this.setState({ ok: true }); this.say('示例：已在系统里打开'); })] }); } };
}
Page.mount(Component);
