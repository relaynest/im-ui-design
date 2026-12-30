// 线路与网络：自动或手动选线路、网络诊断、上传报告。线路和耗时都是示例数据
const L = [['a', '主线路', 48], ['b', '备用线路 1', 76], ['c', '备用线路 2', 0]];
const STEP = ['手机网络', '域名解析', '主线路', '备用线路', '消息长连接'];
class Component extends Page {
  constructor(p) { super(p); this.state = { m: Page.mem.get('line', 'auto'), n: 3, dead: 'c', d: null, ms: {} }; }
  componentWillUnmount() { clearInterval(this.iv); }
  demo() { return [['后台配置', [[3, '三条线路'], [1, '只有一条']], this.state.n, n => this.setState({ n, m: 'auto' })], ['故障', [['c', '备用 2 不通'], ['a', '主线路不通'], ['all', '全部不通'], ['', '都正常']], this.state.dead, dead => this.setState({ dead, d: null })]]; }
  use(m) { Page.mem.set('line', m); this.setState({ m }); this.say(m === 'auto' ? '已改为自动选择' : '已切换线路'); }
  test() { this.setState({ busy: 1 }); setTimeout(() => this.setState({ busy: 0, ms: Object.fromEntries(L.map(l => [l[0], l[2] + 5 + Math.floor(Math.random() * 20)])) }), 900); }
  diag() { clearInterval(this.iv); this.setState({ d: { i: 0 }, up: '' }); this.iv = setInterval(() => this.setState(s => { const i = s.d.i + 1; if (i >= STEP.length) clearInterval(this.iv); return { d: { i } }; }), 450); }
  view() {
    const S = this.state, X = L.slice(0, S.n), down = k => S.dead === 'all' || S.dead === k, live = X.find(l => !down(l[0])), cur = S.m !== 'auto' && !down(S.m) ? X.find(l => l[0] === S.m) : live, moved = S.m !== 'auto' && down(S.m) && live;
    const bad = i => (i === 2 && down('a')) || (i === 3 && (S.dead === 'all' || S.n === 1)) || (i === 4 && !live);
    return K.app({ title: '线路与网络', back: 'Settings.html', right: K.navLink(S.busy ? '测速中' : '重新测速', () => !S.busy && this.test()), body: [
      !live ? K.tip('所有线路都连不上。请检查手机网络，或稍后重试。', 'bad') : moved ? K.tip('你选的线路连不上，已切到「' + live[1] + '」。', 'wait') : null,
      K.cells([{ t: '自动选择（推荐）', s: cur ? '正在使用：' + cur[1] : '没有可用线路', sel: S.m === 'auto', go: () => this.use('auto') }]),
      K.cells(X.map(([k, n, ms]) => ({ t: n, s: down(k) ? '连不上' : (S.ms[k] || ms || 90) + ' 毫秒', sel: S.m === k, go: () => down(k) ? this.say('这条线路现在连不上') : this.use(k) })), '手动选择', S.n === 1 ? '当前只配置了一条线路；配置备用线路后，故障时会自动切换。' : '手选线路故障时会切到可用线路，并继续使用该线路。'),
      S.d ? K.card(K.title('网络诊断'), h('div.nl', {}, STEP.map((t, i) => h('div', { class: i > S.d.i ? 'off' : null }, i === S.d.i ? h('i.k-spin') : i > S.d.i ? h('i.dot') : K.icon(bad(i) ? 'close-small' : 'check', 18), h('span', {}, t), i < S.d.i && K.tag(bad(i) ? (i === 3 && S.n === 1 ? '没有配置' : '不通') : '正常', bad(i) ? (i === 3 ? 'wait' : 'bad') : 'ok')))),
        S.d.i >= STEP.length && [K.note(live ? '网络可以用。如果还是收不到消息，可以上传报告给客服。' : '线路都不通，请换个网络后重试。'), K.btns(K.btn('重新诊断', () => this.diag(), 'plain'), K.btn(S.up === 'ok' ? '报告已上传' : S.up === 'bad' ? '没传上去，重试' : '上传诊断报告', () => S.up === 'ok' ? this.say('已经上传过了') : this.ask('up', { title: '上传诊断报告？', text: '只包含网络和版本信息，不包含聊天内容。', ok: '上传', fn: () => { this.setState({ up: live ? 'ok' : 'bad' }); this.say(live ? '已上传，编号 SAMPLE-0312' : '网络不通，没有传上去'); } })))])
        : K.cells([{ t: '网络诊断', s: '检测各线路连通情况，约 15 秒', go: () => this.diag() }]), Page.mem.get('net', 'ok') !== 'ok' && K.btn('重新连接', () => { Page.mem.set('net', live ? 'ok' : 'off'); this.say(live ? '已经连上了' : '还是连不上'); this.forceUpdate(); })] });
  }
}
Page.mount(Component);
