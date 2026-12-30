// 功能开关和品牌。开关存在 Page.store 的 feat，App 和网页版会跟着变；主色只换品牌色，红包、警告、错误的颜色不变
const L = [
  ['聊天', [['videoResume', '大视频暂停和续传', '断网或切走后，接着上次的进度传。关闭后仍能发，断了要重传'], ['voiceSave', '网页版下载语音', '在语音消息的右键菜单里出现'], ['seen', '群消息已读未读', '发消息的人能看到谁读过。关闭后只有单聊显示已读']]],
  ['运营', [['checkin', '签到', '「发现」里显示签到'], ['workbench', '工作台', '「发现」里显示工作台'], ['broadcast', '网页版群发助手', '有权限的人才能用']]],
  ['钱包', [['wallet', '零钱', '关闭后，用户看不到零钱、充值和提现'], ['packet', '红包', '单聊和群聊都能发。关闭后，已经发出的仍可领取'], ['transfer', '个人转账', '只在单聊里出现。关闭后，已经转出的仍可收款']]]];
const COL = [['', '青花蓝', '#27508C'], ['teal', '孔雀绿', '#1F6670'], ['violet', '藤紫', '#6A4A7C']];
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) { super(p); this.state = { f: Feat.all(), b: Page.store.get('brand', ''), n: Page.store.get('appName', ''), lag: [] }; this.old = { ...this.state.f }; this.bold = this.state.b + this.state.n; }
  demo() { return [['客户端', [['', '已拿到新设置'], ['old', '有旧版本']], this.state.ver || '', ver => this.setState({ ver })], ['保存结果', [['', '成功'], ['bad', '校验失败']], this.state.out || '', out => this.setState({ out })]]; }
  view() {
    const S = this.state, ch = Object.keys(S.f).filter(k => S.f[k] !== this.old[k]), set = (k, v) => this.setState(s => ({ f: { ...s.f, [k]: v }, e: '' })), dirty = ch.length || S.b + S.n !== this.bold;
    const st = k => ch.includes(k) ? K.tag('没保存', 'wait') : S.lag.includes(k) ? K.tag('已保存', 'info') : S.f[k] ? K.tag('已生效', 'ok') : K.tag('未开启', 'none');
    const save = () => {
      if (S.out === 'bad') return this.setState({ e: '没有保存：大视频上限要在 10 到 2048 MB 之间' });
      if (!(K.int(S.f.videoMax) >= 10 && K.int(S.f.videoMax) <= 2048)) return this.setState({ e: '大视频上限要在 10 到 2048 MB 之间' });
      this.ask('sv', { power: ch.includes('checkin') ? 'sign' : '', title: '保存这些修改？', text: 'App 和网页版下次连接时会拿到新设置。旧版本不认识的功能不会显示。', ok: '保存', toast: '已保存，正在下发', fn: () => { const f = { ...Feat.all(), ...Object.fromEntries(ch.map(k => [k, k === 'videoMax' ? +S.f[k] : S.f[k]])) }; Page.store.set('feat', f); // 只写改过的几项，别处刚改的不动
        Page.store.set('brand', S.b); Page.store.set('appName', S.n); Page.look(); this.old = { ...f }; this.bold = S.b + S.n; this.setState({ f, lag: ch }); setTimeout(() => this.setState({ lag: [] }), 2500); } });
    };
    const v = COL.find(c => c[0] === S.b)[2];
    return K.admin({ title: '功能开关和品牌', right: K.btn('保存修改', save, 'primary', { 'aria-disabled': !dirty }), body: [K.err(S.e), S.ver === 'old' && K.tip('还有 12% 的手机是旧版本，新开的功能要升级后才看得到（示例数字）。', 'wait', h('a', { href: 'AdmVersion.html' }, '看版本')), h('div.k-grid', {},
      h('div.adm-col', {}, L.map(([t, l]) => h('section.k-card.adm-set', {}, h('h2', {}, t), l.map(([k, n, s]) => K.set(n, k === 'checkin' && !Adm.can('sign') ? s + '。只有系统管理员能改' : s, [st(k), K.switch(!!S.f[k], () => set(k, !S.f[k]), n, k === 'checkin' && !Adm.can('sign'))])), t === '聊天' && K.set('单个视频最大', '10 到 2048 MB', [h('input.k-input', { 'aria-label': '单个视频最大', value: S.f.videoMax, oninput: e => set('videoMax', K.whole(e.target.value)) }), h('span', {}, 'MB')])))),
      h('div.adm-col', {}, h('section.k-card.adm-set', {}, h('h2', {}, '品牌外观'), K.set('应用名称', '', h('input.k-input', { 'aria-label': '应用名称', placeholder: '应用名称', maxlength: 12, value: S.n, oninput: e => this.setState({ n: e.target.value }), style: 'width:200px' })), K.set('Logo', '1024×1024 的图片', K.btn('更换', () => this.say('请选一张 1024×1024 的图片'), 'plain')),
        K.set('主色', '只换品牌色，红包、警告和错误的颜色不变', h('span.adm-cols', {}, COL.map(([k, t, c]) => h('button', { type: 'button', 'aria-label': '主色：' + t, 'aria-pressed': S.b === k, style: 'background:' + c, onclick: () => this.setState({ b: k }) }))))),
        h('section.k-card.adm-set', {}, h('h2', {}, '预览'), h('div.adm-pre', { style: '--brand:' + v }, h('header', {}, h('i'), h('strong', {}, S.n || '应用名称')), h('div', {}, h('p', {}, '周六一起去徒步吗？'), h('p.me', {}, '去，几点？'), h('div.pk', {}, '元旦快乐'), h('footer', {}, h('b', {}, '发送'), h('b.del', {}, '删除'), h('em', {}, '网络断开了'))))))) ] });
  }
}
Page.mount(Component);
