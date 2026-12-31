// 封禁记录：用户、群、设备和 IP 分开看，到期自动解封。?id=账号 直接定位到那一条；有人申诉的，点「看申诉」直接过去
const T = [['u', '用户'], ['g', '群'], ['d', '设备'], ['i', 'IP']], LB = { u: '账号', g: '群号', d: '设备编号', i: 'IP 地址' };
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) { super(p); const bad = p.id && Adm.wrong(), x = !bad && p.id && Bans.of(p.id); this.state = { t: x ? x.r[0] : p.t || 'u', q: x ? p.id : '', msg: bad || (p.id && !x ? '没有找到 ' + p.id + ' 的封禁记录，可能已经解封。' : ''), f: { how: '7 天' } }; }
  view() {
    const S = this.state, can = Adm.can('user'), A = Bans.all(), L = A.filter(x => x.r[0] === S.t && (x.r[1] + x.r[3] + x.r[4]).includes(S.q.trim())), nm = T.find(t => t[0] === S.t)[1], here = Adm.here({ id: S.q && L.length === 1 ? L[0].r[3] : '', t: S.t });
    const op = x => { const [t, n, , id] = x.r, ap = t === 'u' && Fb.appeal(id); return K.ops([ap && { t: '看申诉', go: Adm.to('AdmFeedback', { k: ap.k }, here) }, t === 'u' && Dir.user(id) && { t: '看用户', go: Adm.to('AdmUsers', { id }, here) }, t === 'g' && Dir.group(id) && { t: '看群', go: Adm.to('AdmGroups', { id }, here) },
      can && { t: '解封', go: () => this.ask('un', { power: 'user', old: () => (Bans.all().some(y => y.k === x.k) ? '' : '这一条刚刚在别处解封了。'), title: '解封「' + n + '」？', text: ap ? '他有一条申诉在等处理，解封后请去回复。' : '', input: true, ph: '解封原因', need: '请写原因', ok: '解封', toast: '已解封，已记入操作日志', log: v => ['解封', n, (t === 'u' ? '账号 ' : '') + id + '，' + v], fn: () => Bans.drop(x) }) }]); };
    return K.admin({ title: '封禁记录', right: can && K.btn('封禁' + nm, () => { this.setState({ f: { how: '7 天' }, e: '' }); this.open('add'); }), body: [S.msg && K.tip(S.msg, 'wait'), K.toolbar(K.chips(T.map(([k, t]) => [k, t + '（' + A.filter(x => x.r[0] === k).length + '）']), S.t, t => this.setState({ t, q: '', msg: '' })), h('span.k-grow'), K.search(S.q, q => this.setState({ q }), '搜索')),
      K.table([{ t: nm, w: '20%' }, { t: S.t === 'u' ? '账号' : S.t === 'g' ? '群号' : '情况' }, '原因', '还有多久', '谁封的', '时间', { t: '操作', w: '22%' }], L.map(x => { const r = x.r; return { key: x.k, c: [r[2] ? { t: r[1], i: '../assets/avatars/' + r[2] + '.svg' } : r[1], r[3], r[4], { t: r[5], c: r[5] === '永久' ? 'bad' : 'wait' }, r[6], r[7], op(x)] }; }), { label: '封禁记录', min: 960 }), K.note(S.t === 'i' ? '封 IP 会影响用同一网络的其他人，请先看清楚。' : '到期自动解封。封禁和解封都会记入操作日志。')] });
  }
  layers = {
    add() {
      const S = this.state, f = S.f, t = S.t, nm = T.find(x => x[0] === t)[1], set = k => v => this.setState(s => ({ f: { ...s.f, [k]: v }, e: '' })), v = (f.id || '').trim(), u = t === 'u' ? Dir.user(v) : t === 'g' ? Dir.group(v) : null, who = this.seenBy;
      const go = () => { const e = !v ? '请填写要封的' + nm : t === 'i' && !/^(\d{1,3}\.){3}\d{1,3}(\/\d\d?)?$/.test(v) ? 'IP 格式不对，例如 203.0.113.24' : (t === 'u' || t === 'g') && !u ? '没有找到这个' + LB[t] : Bans.all().some(x => x.r[1] === v || x.r[3] === v) ? '已经封过了' : !(f.why || '').trim() ? '请填写原因' : ''; if (e) return this.setState({ e });
        const n = u ? u.n : v, why = f.why.trim(); this.turn(() => { const no = !Adm.can('user') ? Adm.deny : Adm.other(who); if (no) return { no }; Bans.add(t, n, u ? v : '—', why, f.how, u ? u.i.split('/').pop().replace('.svg', '') : ''); Adm.log('封禁' + nm, n, (t === 'u' ? '账号 ' : '') + (u ? v + '，' : '') + f.how + '，' + why, who); return { ok: 1 }; }, r => { this.close(); r.no ? this.ask('no', this.no_(r.no)) : this.say('已封禁'); }); };
      return K.sheet(this, { title: '封禁' + nm, body: [K.field({ label: LB[t], value: f.id, on: set('id'), ph: t === 'i' ? '例如 203.0.113.24' : '' }), u && K.note('要封的是：' + u.n), K.field({ label: '多久', opts: ['1 天', '7 天', '30 天', '永久'], value: f.how, on: set('how') }), K.field({ label: '原因', value: f.why, on: set('why'), ph: '用户能看到' }), K.err(S.e)], foot: [K.btn('取消', () => this.close(), 'plain'), K.btn('封禁', go, 'danger')] });
    }
  };
}
Page.mount(Component);
