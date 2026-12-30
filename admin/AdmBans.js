// 封禁列表：用户、群、设备和 IP 分开看，到期自动解封
const R = [['u', '日结小助手', 'moon', 'rijie_zs', '刷单诈骗', '永久', '小何（客服）', '12-28 10:12'], ['u', '代理招商', 'sail', 'zhaoshang8', '发广告', '还剩 5 天', '小何（客服）', '12-26 16:40'], ['u', '福利官小美', 'persimmon', 'fuli_mei', '冒充官方', '永久', '小何（客服）', '12-25 11:20'], ['g', '内部消息群', 'mountain', '80231920', '传播诈骗内容', '永久', '小何（客服）', '12-27 09:03'], ['d', '安卓手机 A-0312', '', '3 个账号用过', '批量注册', '永久', '系统自动', '12-27 02:14'], ['i', '203.0.113.24', '', '1 小时注册 26 个账号', '批量注册', '还剩 22 小时', '系统自动', '12-28 03:30']].map((r, k) => ({ k, r }));
const T = [['u', '用户'], ['g', '群'], ['d', '设备'], ['i', 'IP']];
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) { super(p); this.state = { t: p.t || 'u', q: '', L: Page.mem.get('bans', R), f: { how: '7 天' } }; }
  put(L) { Page.mem.set('bans', L); this.setState({ L }); }
  view() {
    const S = this.state, L = S.L.filter(x => x.r[0] === S.t && (x.r[1] + x.r[3] + x.r[4]).includes(S.q.trim())), nm = T.find(t => t[0] === S.t)[1];
    return K.admin({ title: '封禁列表', right: K.btn('封禁' + nm, () => { this.setState({ f: { how: '7 天' }, e: '' }); this.open('add'); }), body: [K.toolbar(K.chips(T.map(([k, t]) => [k, t + '（' + S.L.filter(x => x.r[0] === k).length + '）']), S.t, t => this.setState({ t, q: '' })), h('span.k-grow'), K.search(S.q, q => this.setState({ q }), '搜索')),
      K.table([nm, { t: S.t === 'u' ? '账号' : S.t === 'g' ? '群号' : '情况' }, '原因', '还有多久', '谁封的', '时间', { t: '操作', w: '10%' }], L.map(({ k, r }) => ({ key: k, c: [r[2] ? { t: r[1], i: Page.inApp ? '' : '../assets/avatars/' + r[2] + '.svg' } : r[1], r[3], r[4], { t: r[5], c: r[5] === '永久' ? 'bad' : 'wait' }, r[6], r[7], K.ops([{ t: '解封', go: () => this.ask('un', { title: '解封「' + r[1] + '」？', input: true, ph: '解封原因', need: '请写原因', ok: '解封', toast: '已解封，已记入操作日志', log: v => ['解封', r[1], v], fn: () => this.put(S.L.filter(x => x.k !== k)) }) }])] })), { label: '封禁列表' }), K.note(S.t === 'i' ? '封 IP 会影响用同一网络的其他人，请先看清楚。' : '到期自动解封。封禁和解封都会记入操作日志。')] });
  }
  layers = {
    add() {
      const S = this.state, f = S.f, t = S.t, nm = T.find(x => x[0] === t)[1], set = k => v => this.setState(s => ({ f: { ...s.f, [k]: v }, e: '' }));
      const go = () => { const v = (f.id || '').trim(), e = !v ? '请填写要封的' + nm : t === 'i' && !/^(\d{1,3}\.){3}\d{1,3}(\/\d\d?)?$/.test(v) ? 'IP 格式不对，例如 203.0.113.24' : S.L.some(x => x.r[1] === v || x.r[3] === v) ? '已经封过了' : !(f.why || '').trim() ? '请填写原因' : ''; if (e) return this.setState({ e }); this.put([{ k: Date.now(), r: [t, v, '', '—', f.why.trim(), f.how, Adm.name, '刚刚'] }, ...S.L]); Adm.log('封禁' + nm, v, f.how + '，' + f.why.trim()); this.close(); this.say('已封禁'); };
      return K.sheet(this, { title: '封禁' + nm, body: [K.field({ label: { u: '账号', g: '群号', d: '设备编号', i: 'IP 地址' }[t], value: f.id, on: set('id'), ph: t === 'i' ? '例如 203.0.113.24' : '' }), K.field({ label: '多久', opts: ['1 天', '7 天', '30 天', '永久'], value: f.how, on: set('how') }), K.field({ label: '原因', value: f.why, on: set('why'), ph: '用户能看到' }), K.err(S.e)], foot: [K.btn('取消', () => this.close(), 'plain'), K.btn('封禁', go, 'danger')] });
    }
  };
}
Page.mount(Component);
