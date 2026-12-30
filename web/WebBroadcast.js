// 群发助手：选人 → 写内容 → 确认 → 发送进度 → 结果。结果不明时先查这次任务，不重复发
const Q = { one: 200, day: 500, used: 320 };
const J = [{ id: 'QF0312', t: '12-27 17:20', x: '明天系统维护，请提前下班', n: 86, ok: 84, bad: [['老周', '对方已把你加入黑名单'], ['苏念', '已不是好友']] }, { id: 'QF0308', t: '12-24 09:00', x: '圣诞快乐', n: 120, ok: 120, bad: [] }];
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) { super(p); this.state = { t: 0, sel: Page.mem.get('bc', []), x: '', q: '', g: '', st: '', jobs: Page.mem.get('jobs', J), used: Q.used, job: null }; }
  componentWillUnmount() { clearInterval(this.iv); }
  demo() { const S = this.state; return [['发送结果', [['', '部分失败'], ['ok', '全部成功'], ['late', '结果没回来'], ['quota', '今天次数用完']], S.st, st => this.setState({ st, used: st === 'quota' ? Q.day : Q.used })], ['功能', [[true, '开启'], [false, '没有权限']], Feat.get('broadcast'), v => { Feat.set('broadcast', v); this.forceUpdate(); }]]; }
  run() {
    const S = this.state, n = S.sel.length, names = S.sel.map(k => Chats.who(k).n), bad = S.st === 'ok' || S.st === 'late' ? [] : names.slice(-1).map(x => [x, '对方设置了不接收群发']), job = { id: 'QF0' + (320 + S.jobs.length), t: '今天 10:32', x: S.x.trim(), n, ok: n - bad.length, bad };
    this.setState({ job: { ...job, p: 0 } }); this.close(); clearInterval(this.iv);
    this.iv = setInterval(() => this.setState(s => {
      const p = Math.min(100, s.job.p + 25); if (s.st === 'late' && p >= 75) { clearInterval(this.iv); return { job: { ...s.job, p: 75, late: 1 } }; }
      if (p < 100) return { job: { ...s.job, p } }; clearInterval(this.iv); return this.end(s, job);
    }), 350);
  }
  end(s, job) { const jobs = [job, ...s.jobs]; Page.mem.set('jobs', jobs); Page.mem.set('bc', undefined); return { job: { ...job, p: 100, done: 1 }, jobs, used: s.used + job.ok, sel: [], x: '' }; }
  view() {
    const S = this.state, left = Q.day - S.used, P = Chats.P.filter(p => (!S.g || Tags.of(p.k).includes(S.g)) && (p.n + p.note).includes(S.q.trim())), n = S.sel.length, put = sel => { Page.mem.set('bc', sel); this.setState({ sel, e: '' }); }, all = P.length && P.every(p => S.sel.includes(p.k)), j = S.job;
    const send = () => { const e = !n ? '请先选人' : !S.x.trim() ? '请填写内容' : n > left ? '今天还能发 ' + left + ' 人，请减少人数' : ''; e ? this.setState({ e }) : this.open('ok'); };
    if (!Feat.get('broadcast')) return h('div.ww', {}, K.state({ icon: 'lock', t: '没有权限用群发助手', s: '请联系管理员开通。', btns: K.btn('回到通讯录', 'WebContacts.html', 'plain') }));
    return h('div.ww', {}, h('div.k-toolbar', {}, h('h1', {}, '群发助手'), h('span.k-grow'), h('a.k-link', { href: 'WebContacts.html' }, '返回通讯录')), K.seg(['新建群发', '发送记录'], S.t, t => this.setState({ t })),
      S.t ? K.table([{ t: '时间', w: '14%' }, '内容', { t: '人数', al: 'right', w: '9%' }, { t: '成功', al: 'right', w: '9%' }, { t: '失败', al: 'right', w: '9%' }, { t: '操作', w: '16%' }], S.jobs.map(x => [x.t, x.x, x.n, x.ok, x.n - x.ok, K.ops([{ t: '看详情', go: () => this.open('job', { x }) }])]), { label: '发送记录', min: 640 })
      : j ? h('section.k-card', {}, K.state(j.done ? { kind: j.bad.length ? 'wait' : 'ok', icon: j.bad.length ? 'exclamation' : 'check', t: j.bad.length ? '发完了，' + j.bad.length + ' 人没收到' : '全部发送成功', s: '成功 ' + j.ok + ' 人，共 ' + j.n + ' 人' } : j.late ? { kind: 'wait', icon: 'clock', t: '还没收到最后的结果', s: '不要重新发送。先查这次任务，避免有人收到两遍。' } : { kind: 'info', busy: true, t: '正在发送', s: '可以离开这一页，稍后在「发送记录」里看结果' }), !j.done && K.bar(j.p), j.done && j.bad.length > 0 && K.cells(j.bad.map(([a, b]) => ({ t: a, s: b, bad: 1 })), '没收到的人'),
          h('div.k-btns.end', {}, j.late && !j.done && K.btn('查询这次任务', () => { this.setState({ st: 'ok' }); this.setState(s => this.end(s, { id: j.id, t: j.t, x: j.x, n: j.n, ok: j.n, bad: [] })); }), j.done && K.btn('看记录', () => this.setState({ job: null, t: 1 }), 'plain'), j.done && K.btn('再发一条', () => this.setState({ job: null }))))
      : h('div.bc', {}, h('section.k-card', {}, K.title('发给谁', h('span', { style: 'font-weight:400;color:var(--ink-label)' }, '已选 ' + n + ' 人')), h('div.k-toolbar', {}, K.search(S.q, q => this.setState({ q }), '搜好友'), K.select('分组', S.g, [['', '全部分组'], ...Tags.all()], g => this.setState({ g }))), h('button.k-link', { type: 'button', onclick: () => put(all ? S.sel.filter(k => !P.some(p => p.k === k)) : [...new Set(S.sel.concat(P.map(p => p.k)))]) }, all ? '取消全选' : '全选这些人'),
          h('div.bc-l', {}, P.length ? K.cells(P.map(p => ({ key: p.k, t: p.n, s: p.note, img: p.i, sel: S.sel.includes(p.k), go: () => put(S.sel.includes(p.k) ? S.sel.filter(x => x !== p.k) : S.sel.concat(p.k)) }))) : K.state({ icon: 'search', t: '没有找到' }))),
        h('section.k-card', {}, K.title('内容'), K.field({ label: '内容', area: 7, value: S.x, max: 500, on: x => this.setState({ x, e: '' }), ph: '每个人会单独收到，看不到其他人' }), h('div', { style: 'text-align:right;color:var(--ink-label)' }, S.x.length + '/500'), K.kv([['一次最多', Q.one + ' 人'], ['今天还能发', left + ' 人']]), left <= 0 && K.tip('今天的次数用完了，明天再发。', 'wait'), K.err(S.e), K.btn(n ? '发送给 ' + n + ' 人' : '发送', send, 'primary', { 'aria-disabled': !n || left <= 0 }))));
  }
  layers = {
    ok() { const S = this.state; return K.sheet(this, { title: '发给 ' + S.sel.length + ' 人？', body: [h('div.po-side', { style: 'display:block;white-space:pre-wrap' }, S.x), K.note(S.sel.slice(0, 5).map(k => Chats.who(k).n).join('、') + (S.sel.length > 5 ? ' 等' : '') + '。发出后不能一次全部撤回。')], foot: [K.btn('再改改', () => this.close(), 'plain'), K.btn('发送', () => this.run())] }); },
    job({ x }) { return K.sheet(this, { title: '发送详情', body: [K.kv([['任务号', x.id], ['时间', x.t], ['结果', '成功 ' + x.ok + ' 人，失败 ' + (x.n - x.ok) + ' 人']]), h('p', { style: 'margin:0' }, x.x), x.bad.length ? K.cells(x.bad.map(([a, b]) => ({ t: a, s: b, bad: 1 })), '没收到的人') : null], foot: K.btn('知道了', () => this.close()) }); }
  };
}
Page.mount(Component);
