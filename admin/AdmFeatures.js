// 功能开关和品牌。开关、名称、主色各算一项，只保存自己改过的（K.draft）。开关存在 Page.store 的 feat，App 和网页版会跟着变；主色只换品牌色，红包、警告、错误的颜色不变
const L = [
  ['聊天', [['videoResume', '大视频暂停和续传', '断网或切走后，接着上次的进度传。关闭后仍能发，断了要重传'], ['voiceSave', '网页版下载语音', '在语音消息的右键菜单里出现'], ['seen', '群消息已读未读', '发消息的人能看到谁读过。关闭后只有单聊显示已读']]],
  ['运营', [['checkin', '签到', '「发现」里显示签到'], ['workbench', '工作台', '「发现」里显示工作台'], ['broadcast', '网页版群发助手', '有权限的人才能用']]],
  ['钱包', [['wallet', '零钱', '甲、乙一起关。关闭后，用户看不到零钱、充值和提现；只关一个品牌请到「注册和参数」'], ['packet', '红包', '单聊和群聊都能发。关闭后，已经发出的仍可领取'], ['transfer', '个人转账', '只在单聊里出现。关闭后，已经转出的仍可收款']]]];
const NEED = { checkin: 'sign', wallet: 'entry' };
const COL = [['', '青花蓝', '#27508C'], ['teal', '孔雀绿', '#1F6670'], ['violet', '藤紫', '#6A4A7C']];
const NM = { ...Object.fromEntries(L.flatMap(([, l]) => l)), videoMax: '单个视频最大', appName: '应用名称', brand: '主色' };
const word = (k, v) => (k === 'brand' ? COL.find(c => c[0] === v)[1] : k === 'appName' ? v || '（没填）' : k === 'videoMax' ? v + ' MB' : v ? '开启' : '关闭');
/* 现在的设置，每次现读：各开关，加上应用名称和主色 */
const live = () => { Page.store.load(); return { ...Feat.all(), appName: Page.store.get('appName', ''), brand: Page.store.get('brand', '') }; };
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) { super(p); this.d = K.draft(); this.seen = live(); this.state = { lag: [] }; }
  demo() { return [['客户端', [['', '已拿到新设置'], ['old', '有旧版本']], this.state.ver || '', ver => this.setState({ ver })], ['保存结果', [['', '成功'], ['bad', '校验失败']], this.state.out || '', out => this.setState({ out })]]; }
  /* 签到和零钱的开关只有系统管理员能改 */
  can(ch) { return Adm.can('conf') && ch.every(k => !NEED[k] || Adm.can(NEED[k])); }
  view() {
    const S = this.state, d = this.d, N = this.seen = d.settle(live()), ch = d.keys(N), cur = k => d.val(k, N), set = (k, v, x = '') => { d.put(k, x, v, N); this.setState({ e: '' }); }, moved = ch.filter(k => d.clash(k, N));
    const st = k => ch.includes(k) ? K.tag('没保存', 'wait') : S.lag.includes(k) ? K.tag('已保存', 'info') : N[k] ? K.tag('已生效', 'ok') : K.tag('未开启', 'none');
    const save = () => {
      const N = live(), ch = d.keys(N), max = K.int(d.val('videoMax', N)); if (S.out === 'bad' || !(max >= 10 && max <= 2048)) return this.setState({ e: (S.out === 'bad' ? '没有保存：' : '') + '大视频上限要在 10 到 2048 MB 之间' });
      if (!ch.length) return this.say('没有修改'); if (!this.can(ch)) return this.ask('no', this.no_(Adm.deny)); this.setState({ step: 0 }); this.open('sv');
    };
    const v = COL.find(c => c[0] === cur('brand'))[2], max = d.text('videoMax', N) ?? N.videoMax, name = cur('appName');
    return K.admin({ title: '功能开关和品牌', right: Adm.can('conf') && K.btn('保存修改', save, 'primary', { 'aria-disabled': !ch.length }), body: [Adm.conf(), K.err(S.e), moved.length > 0 && K.tip('「' + moved.map(k => NM[k]).join('、') + '」刚刚在别处改过，你的修改还没有保存。', 'wait', h('button', { type: 'button', onclick: () => { d.clear(); this.setState({ e: '' }); } }, '放弃我的修改')), S.ver === 'old' && K.tip('还有 12% 的手机是旧版本，新开的功能要升级后才看得到（示例数字）。', 'wait', h('a', { href: 'AdmVersion.html' }, '看版本')), h('div.k-grid', {},
      h('div.adm-col', {}, L.map(([t, l]) => h('section.k-card.adm-set', {}, h('h2', {}, t), l.map(([k, n, s]) => K.set(n, s, [st(k), K.switch(!!cur(k), () => set(k, !cur(k)), n, !this.can([k]))])), t === '聊天' && K.set('单个视频最大', '10 到 2048 MB', [h('input.k-input', { 'aria-label': '单个视频最大', disabled: !Adm.can('conf'), value: max, oninput: e => { const x = K.whole(e.target.value); set('videoMax', K.int(x) || 0, x); } }), h('span', {}, 'MB')])))),
      h('div.adm-col', {}, h('section.k-card.adm-set', {}, h('h2', {}, '品牌外观'), K.set('应用名称', '', h('input.k-input', { 'aria-label': '应用名称', disabled: !Adm.can('conf'), placeholder: '应用名称', maxlength: 12, value: name, oninput: e => set('appName', e.target.value), style: 'width:200px' })), K.set('Logo', '1024×1024 的图片', Adm.can('conf') && K.btn('更换', () => this.say('请选一张 1024×1024 的图片'), 'plain')),
        K.set('主色', '只换品牌色，红包、警告和错误的颜色不变', h('span.adm-cols', {}, COL.map(([k, t, c]) => h('button', { type: 'button', 'aria-label': '主色：' + t, 'aria-pressed': cur('brand') === k, disabled: !Adm.can('conf'), style: 'background:' + c, onclick: () => set('brand', k) }))))),
        h('section.k-card.adm-set', {}, h('h2', {}, '预览'), h('div.adm-pre', { style: '--brand:' + v }, h('header', {}, h('i'), h('strong', {}, name || '应用名称')), h('div', {}, h('p', {}, '周六一起去徒步吗？'), h('p.me', {}, '去，几点？'), h('div.pk', {}, '元旦快乐'), h('footer', {}, h('b', {}, '发送'), h('b.del', {}, '删除'), h('em', {}, '网络断开了'))))))) ] });
  }
  layers = {
    /* 确认框：只写自己改过的几项。同一项别处也改了，先停下来核对；别处改的其他项原样保留 */
    sv() {
      const S = this.state, d = this.d, N = live(), ch = d.keys(N), both = ch.filter(k => d.clash(k, N)), sign = N => JSON.stringify(d.keys(N).filter(k => d.clash(k, N)).map(k => [k, N[k]])), end = o => { this.setState({ step: 0, ...o }); this.close(); };
      const ok = () => {
        if (!this.can(ch)) { end(); return this.ask('no', this.no_(Adm.deny)); }
        const now = live(), x = sign(now); if (x !== '[]' && x !== S.ack) return this.setState({ ack: x, step: 1 }); if (JSON.stringify(now) !== JSON.stringify(N)) return this.forceUpdate();
        const f = {}, on = ch.filter(k => k !== 'brand' && k !== 'appName'); on.forEach(k => { f[k] = d.val(k, N); }); if (on.length) Page.store.set('feat', { ...Feat.all(), ...f });
        ['brand', 'appName'].filter(k => ch.includes(k)).forEach(k => Page.store.set(k, d.val(k, N)));
        Adm.log('修改功能开关和品牌', ch.map(k => NM[k]).join('、'), ch.map(k => NM[k] + '：' + word(k, N[k]) + ' → ' + word(k, d.val(k, N))).join('；'));
        d.clear(); Page.look(); end({ lag: on, ack: '' }); this.say('已保存，正在下发'); setTimeout(() => this.setState({ lag: [] }), 2500);
      };
      if (!ch.length) return K.sheet(this, { title: '没有要保存的修改', w: 480, body: K.note('你改的内容，和现在的设置一样。'), foot: [K.btn('知道了', () => { d.clear(); end(); })] });
      return K.sheet(this, { title: S.step ? '请再核对一遍' : '保存这些修改？', w: 480, body: [
        S.step > 0 && K.tip('有几项刚刚在别处改过，这次还没有保存。你的修改还在。', 'wait'), K.kv(ch.map(k => [NM[k], word(k, N[k]) + ' → ' + word(k, d.val(k, N))])),
        both.map(k => [K.tip('「' + NM[k] + '」两边都改了，保存后以你的为准。', 'wait'), K.kv([['你开始改时', word(k, d.was(k)[k])], ['现在', word(k, N[k])], ['保存后', word(k, d.val(k, N))]])]),
        K.note('App 和网页版下次连接时会拿到新设置。旧版本不认识的功能不会显示。')], foot: [K.btn('再看看', () => end(), 'plain'), K.btn(S.step ? '核对过了，保存' : '保存', ok)] });
    }
  };
}
Page.mount(Component);
