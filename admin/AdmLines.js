// 网络线路：先检查，再保存，最后发布。客户端只认签过名的线路清单
const L0 = [['主线路', 'https://api.example', 'wss://im.example', 'live', 48], ['备用线路 1', 'https://api-b.example', 'wss://im-b.example', 'live', 76], ['备用线路 2', '', '', 'none', 0]].map(([n, api, im, st, ms], k) => ({ k, n, api, im, st, ms, on: st === 'live' }));
const ST = { none: ['没有配置', 'none'], bad: ['检查没通过', 'bad'], ok: ['检查通过，没保存', 'info'], saved: ['已保存，没发布', 'wait'], live: ['已生效', 'ok'], edit: ['改过，没检查', 'wait'] };
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) { super(p); this.state = { L: Page.store.get('lines', L0), ver: 12, log: [['12-20 15:30', '第 12 版', '系统管理员', '已生效'], ['11-02 10:04', '第 11 版', '系统管理员', '已替换']] }; }
  demo() { return [['检查结果', [['', '通过'], ['bad', '连不上'], ['cert', '证书快到期']], this.state.out || '', out => this.setState({ out })], ['发布结果', [['', '成功'], ['fail', '失败']], this.state.pub || '', pub => this.setState({ pub })]]; }
  ed(k, o) { this.setState(s => ({ L: s.L.map(l => (l.k === k ? { ...l, ...o } : l)) })); }
  test(l) {
    if (!/^https:\/\/.+\..+/.test(l.api) || !/^wss:\/\/.+\..+/.test(l.im)) return this.ed(l.k, { st: 'bad', why: '接口地址要以 https:// 开头，消息地址要以 wss:// 开头' });
    this.ed(l.k, { busy: 1 }); setTimeout(() => this.ed(l.k, this.state.out === 'bad' ? { busy: 0, st: 'bad', why: '接口能打开，消息地址连不上' } : { busy: 0, st: 'ok', why: this.state.out === 'cert' ? '可以用，但证书还有 9 天到期' : '', ms: 60 + l.k * 14 }), 700);
  }
  view() {
    const S = this.state, L = S.L, ok = L.filter(l => l.st === 'ok'), sv = L.filter(l => l.st === 'saved');
    const pub = () => this.ask('p', { title: '发布第 ' + (S.ver + 1) + ' 版线路？', text: '已经在线的用户，下次连接时会换到新线路。', ok: '发布', fn: () => { if (S.pub) { this.setState({ err: '发布没有成功，用户用的仍是第 ' + S.ver + ' 版。可以重试。' }); return; } const n = L.map(l => l.st === 'saved' ? { ...l, st: 'live' } : l); Page.store.set('lines', n); this.setState({ L: n, ver: S.ver + 1, err: '', log: [['刚刚', '第 ' + (S.ver + 1) + ' 版', Adm.name, '已生效'], ...S.log.map(x => [...x.slice(0, 3), '已替换'])] }); this.say('已发布，已生效'); } });
    return K.admin({ title: '网络线路', right: [K.btn('保存', () => { this.setState({ L: L.map(l => l.st === 'ok' ? { ...l, st: 'saved' } : l) }); this.say('已保存，发布后生效'); }, 'plain', { disabled: !ok.length }), K.btn('发布', pub, 'primary', { disabled: !sv.length })], body: [S.err && K.tip(S.err, 'bad'), L.filter(l => l.on && l.st === 'live').length < 2 && K.tip('只有一条线路能用。出故障时用户没法自动切换。', 'wait'),
      L.map(l => h('section.k-card.adm-set', { key: l.k }, h('div', { style: 'display:flex;align-items:center;gap:10px;flex-wrap:wrap' }, h('h2', {}, l.n), K.tag(...ST[l.st]), l.st === 'live' && h('span', { style: 'color:var(--ink-label)' }, l.ms + ' 毫秒'), h('span.k-grow'), l.why && h('span', { style: 'color:var(--' + (l.st === 'bad' ? 'danger-text' : 'ink-label') + ')' }, l.why), K.btn(l.busy ? '正在检查' : '检查', () => !l.busy && this.test(l), 'plain'), l.k > 0 && l.st !== 'none' && K.btn('清空', () => this.ask('c', { title: '清空「' + l.n + '」？', text: '发布后，用户不再使用这条线路。', ok: '清空', danger: true, fn: () => this.ed(l.k, { api: '', im: '', st: 'none', why: '' }) }), 'plain')), h('div.adm-2', {}, [['api', '接口地址', 'https://'], ['im', '消息地址', 'wss://']].map(([k, t, ph]) => h('label', {}, t, K.input(l.n + t, l[k], v => this.ed(l.k, { [k]: v, st: 'edit', why: '' }), { ph })))))),
      h('section.k-card.adm-set', {}, h('h2', {}, '发布记录'), K.table([{ t: '时间', w: '20%' }, '版本', '谁发布的', '状态'], S.log.map(l => [l[0], l[1], l[2], { t: l[3], c: l[3] === '已生效' ? 'ok' : 'none' }]), { label: '发布记录', min: 520 })), K.note('现在生效的是第 ' + S.ver + ' 版。地址都是示例。')] });
  }
}
Page.mount(Component);
