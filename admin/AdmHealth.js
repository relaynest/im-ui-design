// 第三方服务：左边选服务，右边填它自己的那几项，点一次「检查并启用」。没通过会指到具体哪一项，原来的配置继续用。规则在 ../shared/svc.js
// 另外两个标签是客户端诊断报告和网页版性能
const ST = { none: ['没有配置', 'none'], bad: ['校验失败', 'bad'], saved: ['已保存，等待生效', 'wait'], live: ['已生效', 'ok'] };
const RP = [['SAMPLE-0312', '林晓雨', '安卓 1.0.0', '12-28 09:41', '备用线路不通', '待处理'], ['SAMPLE-0309', '老周', '安卓 0.9.8', '12-27 21:15', '消息长连接断开', '待处理'], ['SAMPLE-0301', '安然', '网页版', '12-26 14:02', '全部正常', '已处理']];
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) { super(p); const b = Svc.bad()[0]; this.D = {}; this.br = Page.sample.id(); this.state = { t: p.t ? +p.t : 0, k: Svc.of(p.s) ? p.s : (b || Svc.LIST[0]).k, R: RP, d: '7 天', out: '', msg: '' }; }
  demo() { const s = Svc.of(this.state.k); return this.state.t ? null : [['检查结果', [['', '都正常']].concat(s.out.map(o => [o[0], o[1]]), [['late', '没有等到结果']]), this.state.out, out => this.setState({ out })], ['这项服务', [['', '现在的配置'], ['x', '还没有配置过']], '', x => { if (x) { Svc.blank(s.k); delete this.D[s.k]; this.setState({ msg: '', r: null }); } }]]; }
  /* 这一项服务的草稿。切到别的服务再回来还在；密钥只在这一页里，关掉就没了 */
  draft(k) { if (this.br !== Page.sample.id()) { this.br = Page.sample.id(); this.D = {}; } const n = Svc.get(k), s = Svc.of(k), was = this.D[k]; if (was && (was.dirty || was.ver === n.ver)) return was; return (this.D[k] = { p: n.p, v: { ...s.def, ...n.v }, sec: {}, ver: n.ver, e: n.st === 'bad' && n.f ? { [n.f]: n.why } : {}, brand: Page.sample.id() }); }
  put(k, o) { Object.assign(this.D[k], o, { dirty: 1 }); this.setState({ msg: '', r: null }); }
  bad(e) { this.setState({ busy: 0 }, () => { const i = document.querySelector('[data-f="' + Object.keys(e)[0] + '"] input, [data-f="' + Object.keys(e)[0] + '"] select'); if (i) i.focus(); }); }
  run(k) {
    const d = this.D[k], who = this.seenBy; if (this.state.busy) return; if (!Adm.can('conf')) return this.ask('no', this.no_(Adm.deny)); const e = Svc.wrong(k, d); d.e = e; if (Object.keys(e).length) return this.bad(e);
    this.setState({ busy: k, msg: '', r: null }); const x = JSON.parse(JSON.stringify(d));
    setTimeout(() => this.turn(() => Svc.save(k, x, who, this.state.out), r => {
      if (r.no) { this.setState({ busy: 0 }); return this.ask('no', this.no_(r.no)); }
      if (r.ok) { delete this.D[k]; return this.setState({ busy: 0, r: { k, ok: 1 }, msg: '' }); }
      d.e = r.f ? { [r.f]: r.why } : {}; this.setState({ r: { k, ...r }, msg: r.why }); this.bad(d.e);
    }), 500);
  }
  form(s) {
    const S = this.state, k = s.k, n = Svc.get(k), can = Adm.can('conf'), d = this.draft(k), none = n.st === 'none', F = Svc.fields(k, d.p, d.v), same = n.p === d.p, diff = Svc.diff(k, d), R = S.r && S.r.k === k ? S.r : null, moved = d.dirty && d.ver !== n.ver;
    const one = ([f, t, o = {}]) => h('div', { 'data-f': f, key: d.p + f }, K.field({ label: t, type: o.sec ? 'password' : 'text', opts: o.opts, value: (o.sec ? d.sec : d.v)[f] || '', on: x => { const e = { ...d.e }; delete e[f]; this.put(k, o.sec ? { sec: { ...d.sec, [f]: x }, e } : { v: { ...d.v, [f]: x }, e }); }, ph: o.sec && same && n.sec.includes(f) ? '已填，不显示。留空就是不改' : o.ph, err: d.e[f], hint: o.hint }));
    if (!can) return h('section.k-card', {}, K.title(s.n, K.tag(...ST[n.st])), K.note(s.use + '。由系统管理员配置。'));
    return h('section.k-card.adm-set', {}, h('div.adm-foot2', {}, h('b', {}, s.n + '　', K.tag(...ST[n.st])), n.at && h('small', { style: 'color:var(--ink-label)' }, n.by + '　' + n.at)), K.note('用在：' + s.use + '。' + (s.opt ? '不用可以不配。' : '')),
      R && R.ok && K.tip('检查都通过了，已生效。', 'ok'), S.msg && K.tip(S.msg + (none ? '' : n.st === 'live' ? '现在用的还是原来的配置。' : ''), 'bad'), !R && !S.msg && n.why && K.tip(n.why, n.st === 'bad' ? 'bad' : 'wait'), moved && K.tip('你开始填以后，这项服务在别处改过。', 'wait', h('button', { type: 'button', onclick: () => { delete this.D[k]; this.setState({ msg: '', r: null }); } }, '看最新的')),
      s.ps.length > 1 && K.field({ label: '服务商', opts: s.ps, value: d.p, on: p => this.put(k, { p, v: p === n.p ? { ...s.def, ...n.v } : { ...s.def, ...(k === 'oss' && p === 'qiniu' ? { region: 'z0' } : {}) }, sec: {}, e: {} }) }), h('div.adm-2', {}, F.map(one)),
      s.auto && K.kv(s.auto(d.p, d.v)), !none && diff.length > 0 && [K.note('要改的'), K.kv(diff)],
      (S.busy === k || R) && h('ol.adm-steps', {}, s.steps.map(([t, what], i) => { const st = S.busy === k ? 'wait' : R.ok || i < R.at ? 'ok' : i === R.at ? 'bad' : ''; return h('li', { key: t, class: st }, h('b', {}, t), h('span', {}, what), h('em', {}, { ok: '正常', bad: R && !R.f ? '没有结果' : '没通过', wait: '检查中…', '': '没检查' }[st])); })),
      h('div.k-btns.end', {}, d.dirty && !S.busy && K.btn('放弃修改', () => { delete this.D[k]; this.setState({ msg: '', r: null }); }, 'plain'), K.btn(S.busy === k ? '正在检查…' : diff.length || none || n.st !== 'live' ? '检查并启用' : '重新检查', () => this.run(k), 'primary', { disabled: !!S.busy })));
  }
  view() {
    const S = this.state, M = [['打开首页', 1.4, 2.5, '秒'], ['切换聊天', 0.18, 0.3, '秒'], ['发送一条消息', 0.26, 0.5, '秒'], ['页面卡顿次数', 3.2, 2, '次 / 千次']], s = Svc.of(S.k);
    return K.admin({ title: '第三方服务', body: [Adm.conf(), K.toolbar(K.chips([[0, '服务'], [1, '诊断报告'], [2, '网页版性能']], S.t, t => this.setState({ t }))),
      S.t === 0 ? h('div.adm-split.adm-svc', {}, h('section.adm-q', {}, Svc.LIST.map(x => { const n = Svc.get(x.k), bad = n.st === 'bad' || n.st === 'saved'; return h('button', { type: 'button', key: x.k, 'aria-current': x.k === S.k, onclick: () => S.busy || this.setState({ k: x.k, msg: '', r: null, out: '' }) }, h('span', {}, x.n, h('small', {}, n.st === 'none' ? (x.opt ? '选用' : '还不能用') : x.ps.find(p => p[0] === n.p)[1])), h('span.r', {}, n.st === 'none' ? h('b', { style: 'color:var(--brand-text, var(--brand));font-weight:600' }, '去配置') : null, h('small', { class: bad ? 'red' : null }, ST[n.st][0]), this.D[x.k] && this.D[x.k].dirty && h('small', {}, '改过，没启用'))); })), h('div.adm-d', { key: S.k }, this.form(s)))
      : S.t === 1 ? [K.table(['编号', '用户', '客户端', '时间', { t: '结果', w: '22%' }, '状态', { t: '操作', w: '14%' }], S.R.map(r => [r[0], r[1], r[2], r[3], r[4], { t: r[5], c: r[5] === '待处理' ? 'wait' : 'none' }, K.ops([{ t: '看报告', go: () => this.open('rp', { r }) }])]), { label: '诊断报告' }), K.note('用户主动上传才会有。只包含网络和版本信息，不包含聊天内容。')]
      : [K.toolbar(K.select('时间', S.d, ['今天', '7 天', '30 天'], d => this.setState({ d }))), K.table([{ t: '项目', w: '26%' }, { t: '现在', al: 'right' }, { t: '目标', al: 'right' }, '结果', { t: '主要出现在', w: '28%' }], M.map(([t, v, g, u], i) => [t, v + ' ' + u, '不超过 ' + g, { t: v <= g ? '达标' : '超过目标', c: v <= g ? 'ok' : 'bad' }, i === 3 ? '群聊，消息很多时' : '—']), { label: '网页版性能' }), K.note('示例数字。75% 的用户不超过「现在」这个数。')]] });
  }
  layers = {
    rp({ r }) { return K.sheet(this, { title: '诊断报告 ' + r[0], w: 480, body: [K.kv([['用户', r[1]], ['客户端', r[2]], ['手机网络', '正常'], ['域名解析', '正常'], ['主线路', '正常，52 毫秒'], ['备用线路', r[4].includes('备用') ? '不通' : '正常', r[4].includes('备用')], ['消息长连接', r[4].includes('长连接') ? '断开过 4 次' : '正常', r[4].includes('长连接')]])], foot: [K.btn('关闭', () => this.close(), 'plain'), r[5] === '待处理' && K.btn('标为已处理', () => { this.setState({ R: this.state.R.map(x => x === r ? [...r.slice(0, 5), '已处理'] : x) }); this.close(); this.say('已处理'); })] }); }
  };
}
Page.mount(Component);
