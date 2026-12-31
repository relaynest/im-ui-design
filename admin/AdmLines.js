// 线路配置：主线路和备用线路在一页里改，接口地址和消息地址分开检查。改的是草稿，发布以后用户才换过去；以前的版本能退回去。规则在 ../shared/svc.js 的 Lines
const OUT = [['', '都正常'], ['b-im', '备用线路 1 消息连不上'], ['b-api', '备用线路 1 接口打不开'], ['m-api', '主线路接口打不开'], ['b-cert', '备用线路 1 证书快到期']], PH = ['https://', 'wss://'], TT = ['接口地址', '消息地址'];
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) { super(p); this.state = { out: '', pub: '', busy: {}, err: '' }; }
  demo() { return [['检查结果', OUT, this.state.out, out => this.setState({ out })], ['发布结果', [['', '成功'], ['fail', '失败']], this.state.pub, pub => this.setState({ pub })]]; }
  /* 接口和消息各查各的，一条不通不影响另一条的结果。只在本机演示，不会真的去连 */
  test(L) {
    const g = Lines.get(); L = L.filter(i => g.draft[i][0] || g.draft[i][1]); this.setState({ busy: Object.fromEntries(L.map(i => [i, 1])), err: '' });
    setTimeout(() => { L.forEach(i => { const at = g.draft[i], [a, m] = Lines.err(at), o = this.state.out, me = 'mb'[i] ? 'mb'[i] + '-' : '-'; Lines.check(i, at, { a: { e: a || (o === me + 'api' ? '打不开' : ''), ms: 48 + i * 28, w: o === me + 'cert' ? '证书还有 9 天到期' : '' }, m: { e: m || (o === me + 'im' ? '连不上' : ''), ms: 52 + i * 26 } }); }); this.setState({ busy: {} }); }, 500);
  }
  /* 确认框：先看清楚从什么改成什么 */
  sure(back) {
    if (!Adm.can('conf')) return this.ask('no', this.no_(Adm.deny)); const g = Lines.get(), h0 = back && g.hist.find(x => x.ver === back), to = h0 ? h0.l : g.draft, no = back ? '' : Lines.stop(g); if (no) return this.setState({ err: no });
    this.open('pub', { back, seen: JSON.stringify([g.ver, to]), ver: g.ver, d: Lines.word(g.live, to), n: to.filter(x => x[0]).length, who: this.seenBy });
  }
  view() {
    const S = this.state, g = Lines.get(), can = Adm.can('conf'), ch = Lines.chg(g.live, g.draft), any = Object.keys(S.busy).length, res = (r, j) => { const x = r && (j ? r.m : r.a); return x && h('small', { class: 'adm-res ' + (x.e ? 'bad' : x.w ? 'wait' : 'ok'), role: 'status' }, x.e ? (/填|开头/.test(x.e) ? x.e : (j ? '消息：' : '接口：') + x.e) : (j ? '消息' : '接口') + '正常，' + x.ms + ' 毫秒' + (x.w ? '。' + x.w : '')); };
    return K.admin({ title: '线路配置', right: can && [K.btn(any ? '检查中…' : '检查全部', () => any || this.test([0, 1, 2]), 'plain'), K.btn('发布', () => this.sure(), 'primary', { 'aria-disabled': !ch.length })], body: [Adm.conf(), S.err && K.tip(S.err, 'bad'),
      K.tip('用户现在用的是第 ' + g.ver + ' 版。' + (ch.length ? '你改了 ' + ch.map(i => Lines.NM[i]).join('、') + '，还没有发布。' : ''), ch.length ? 'wait' : 'info', can && ch.length > 0 && h('button', { type: 'button', onclick: () => { Lines.drop(); this.setState({ err: '' }); } }, '放弃草稿')), g.live.filter(x => x[0]).length < 2 && K.tip('用户只有一条线路能用。出故障时没法自动切换。', 'wait'),
      Lines.NM.map((n, i) => { const d = g.draft[i], r = g.res[i], on = ch.includes(i), set = d[0] || d[1], st = on ? (set ? ['改过，没发布', 'wait'] : ['发布后停用', 'wait']) : set ? ['已生效', 'ok'] : ['没有配置', 'none'];
        return h('section.k-card.adm-set.adm-line', { key: n }, h('div.adm-foot2', {}, h('span', {}, h('b', {}, n), ' ', K.tag(...st)), can && h('span.adm-line-b', {}, set && K.btn(S.busy[i] ? '检查中…' : '检查', () => any || this.test([i]), 'plain', { 'aria-label': '检查' + n }), i > 0 && set && K.btn('停用', () => Lines.clear(i) || this.setState({ err: '' }), 'plain', { 'aria-label': '停用' + n }))),
          h('div.adm-2', {}, TT.map((t, j) => h('label', { key: t }, t, K.input(n + t, d[j], v => { Lines.edit(i, j, v.trim()); this.setState({ err: '' }); }, { ph: PH[j], disabled: !can }), res(r, j))))); }),
      h('section.k-card', {}, K.title('发布记录'), K.table([{ t: '版本', w: '14%' }, { t: '改了什么', w: '40%' }, '谁发布的', '时间', { t: '操作', w: '16%' }], g.hist.map(x => ({ key: x.ver, c: ['第 ' + x.ver + ' 版', x.what, x.by, x.at, x.ver === g.ver ? { t: '正在用', c: 'ok' } : can ? K.ops([{ t: '退回这一版', go: () => this.sure(x.ver) }]) : ''] })), { label: '发布记录', min: 640 })), K.note('地址都是示例，检查和发布只在本机演示，不会连接填写的地址。')] });
  }
  layers = {
    pub({ back, seen, d, n, ver, who }) {
      const S = this.state, go = () => this.turn(() => Lines.publish(seen, who, S.pub, back), r => { this.close(); if (r.no) return this.ask('no', this.no_(r.no)); if (r.fail) return this.setState({ err: (back ? '没有退回去' : '发布没有成功') + '，用户用的仍是第 ' + r.fail + ' 版。' + (back ? '' : '草稿还在，') + '可以重试。' }); this.setState({ err: '' }); this.say((back ? '已退回到第 ' + back + ' 版的内容，' : '已发布，') + '现在是第 ' + r.ok + ' 版'); });
      return K.sheet(this, { title: back ? '退回到第 ' + back + ' 版？' : '发布第 ' + (ver + 1) + ' 版？', w: 540, body: [d.length ? K.kv(d) : K.note('地址和现在用的一样。'), n < 2 && K.tip('发布后用户只有一条线路能用，出故障时没法自动切换。', 'wait'), K.note('在线的用户下次连接时换过去。' + (back ? '你没发布的草稿不受影响。' : '有问题可以退回第 ' + ver + ' 版。'))], foot: [K.btn('取消', () => this.close(), 'plain'), K.btn(back ? '退回' : '发布', go)] });
    }
  };
}
Page.mount(Component);
