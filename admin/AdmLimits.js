// 红包和转账额度：设置值和实际生效值分开看。改完后 App 和网页版的付款页会跟着变。甲、乙各有一份，只有财务主管能改
// 页面里只记「我改了哪几项」，数字一律现读：保存时再查权限、再读最新版本，版本变了先停下来核对，确认后只写自己改的那几项
const LS = Acct.S, FIRST = [['12-20 15:12', '陈立（财务主管）', '转账 · 每人每天笔数：30 → 50 笔', '已生效']];
const F = { rpMax: ['单个红包最多', '元'], rpTotal: ['一次发的合计最多', '元'], rpCount: ['一次最多发几个', '个'], rpDay: ['每人每天总额', '元'], rpDayN: ['每人每天笔数', '笔'], trMax: ['单笔转账最多', '元'], trDay: ['每人每天总额', '元'], trDayN: ['每人每天笔数', '笔'], winMin: ['时间窗口', '分钟'], winN: ['窗口内最多', '笔'], hours: ['没领取多久退回', '小时'] };
const G = k => (k.startsWith('rp') ? '红包' : k.startsWith('tr') ? '转账' : '短时间'), NM = k => G(k) + ' · ' + F[k][0], KS = l => Object.keys(F).filter(l);
/* 现在的额度：v 设置值，eff 生效值，ver 改过几次，log 修改记录 */
const live = () => { LS.load(); const s = LS.get('limits', {}); return { v: { ...Acct.LIM, ...s.v }, eff: { ...Acct.LIM, ...s.eff }, ver: s.ver || 0, log: s.log || FIRST }; };
const same = (a, b) => (isNaN(K.int(a)) ? a : String(K.int(a))) === String(b);
const done = l => l.map(r => [r[0], r[1], r[2], '已生效']);
/* 把 d 里这几项写进最新的一份，别人改的其他项原样留着。slow：先记下设置，还没生效 */
const write = (d, slow) => {
  const L = live(), v = { ...L.v, ...d }, text = Object.keys(d).map(k => NM(k) + '：' + L.v[k] + ' → ' + d[k] + ' ' + F[k][1]).join('；'), at = Adm.log('修改红包和转账额度', '第 ' + (L.ver + 1) + ' 次修改', text);
  LS.set('limits', { v, eff: slow ? L.eff : v, ver: L.ver + 1, log: [[at, Adm.name, text, slow ? '等待生效' : '已生效'], ...(slow ? L.log : done(L.log))] });
};
/* 几条上限放在一起对不对。v 是合并后的整份，不只看自己改的 */
const wrong = (v, D) => { const bad = D.filter(k => !(K.int(v[k]) > 0)); return bad.length ? bad.map(NM).join('、') + '：要填大于 0 的整数' : +v.rpMax > +v.rpTotal ? '单个红包上限不能超过一次发的合计' : +v.rpTotal > +v.rpDay || +v.trMax > +v.trDay ? '单笔上限不能超过每天总额' : ''; };
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) { super(p); this.state = { op: p.open === 'all' ? { rp: 1, tr: 1, win: 1, back: 1 } : { rp: 1 }, d: {}, at: 0, was: {}, role: 'edit' }; }
  demo() { const S = this.state; return [['我的权限', [['edit', '可以修改'], ['view', '只能查看'], ['none', '无权查看']], S.role, role => this.setState({ role })], ['保存结果', [['', '成功'], ['slow', '保存了，还没生效'], ['fail', '保存失败'], ['old', '别人刚改过']], S.out || '', out => this.setState({ out, bad: '' })]]; }
  can() { return this.state.role === 'edit' && Adm.can('limit'); }
  /* 我改了、而且和现在的数字不一样的项。at 和 was 是开始改时的版本和数字 */
  mine(L) { const d = this.state.d; return KS(k => k in d && !same(d[k], L.v[k])); }
  /* 我填的和最新的已经一样：这一项到此结束，以后别人再改也不会带回来。每次画页面前调一次 */
  settle(L) { const d = this.state.d, l = Object.keys(d).filter(k => !same(d[k], L.v[k])); if (l.length < Object.keys(d).length) this.state = { ...this.state, d: Object.fromEntries(l.map(k => [k, d[k]])) }; return L; }
  type(k, x) { this.setState(s => { const L = live(), fresh = !this.mine(L).length, d = { ...(fresh ? {} : s.d), [k]: K.whole(x) }; if (same(d[k], L.v[k])) delete d[k]; return { d, ...(fresh ? { at: L.ver, was: L.v } : {}), e: '' }; }); }
  view() {
    const L = this.settle(live()), S = this.state, ro = !this.can(), D = this.mine(L), v = { ...L.v, ...S.d }, lagged = KS(k => L.v[k] !== L.eff[k]);
    if (S.role === 'none') return K.admin({ title: '额度设置', body: K.state({ icon: 'lock', t: '没有权限查看', s: '需要「查看红包和转账额度」权限，请联系系统管理员。', btns: K.btn('回到首页', 'AdmHome.html', 'plain') }) });
    const row = k => { const lag = L.v[k] !== L.eff[k]; return K.set(F[k][0], lag ? '设置值 ' + L.v[k] + '，现在生效的还是 ' + L.eff[k] : '现在生效：' + (+L.eff[k]).toLocaleString('zh-CN') + ' ' + F[k][1], [lag && K.tag('等待生效', 'wait'), h('input.k-input', { 'aria-label': G(k) + ' ' + F[k][0], inputmode: 'numeric', disabled: ro, value: v[k], oninput: e => this.type(k, e.target.value) }), h('span', { style: 'min-width:30px' }, F[k][1])]); };
    const save = () => { const L = live(), D = this.mine(L), e = wrong({ ...L.v, ...S.d }, D); e ? this.setState({ e }) : !D.length ? this.say('没有修改') : this.open('diff'); };
    const again = () => { if (!this.can()) return this.ask('no', this.no_(Adm.deny)); const L = live(); LS.set('limits', { ...L, eff: L.v, log: done(L.log) }); this.say('已生效'); };
    const now = (k, u = F[k][1]) => (+L.eff[k]).toLocaleString('zh-CN') + ' ' + u, all = Object.keys(S.op).length === 4;
    /* 一组一组展开，收起时也看得到现在的数字和这一组改了几项 */
    const box = (id, t, sum, s, ks) => { const n = ks.filter(k => D.includes(k)).length; return K.fold(t, [sum, n > 0 && '　改了 ' + n + ' 项'], S.op[id], () => this.setState(x => { const op = { ...x.op }; op[id] ? delete op[id] : (op[id] = 1); return { op }; }), [s && K.note(s), ks.map(row)]); };
    return K.admin({ title: '额度设置', right: !ro && K.btn(D.length ? '保存 ' + D.length + ' 项修改' : '保存修改', save, 'primary', { 'aria-disabled': !D.length }), body: [S.role === 'view' && Adm.can('limit') && K.tip('你只有查看权限，不能修改。', 'info'), K.err(S.e),
      D.length > 0 && L.ver !== S.at && !ro && K.tip('你开始改之后，有人保存过额度。页面上已经是最新的数字，你改的 ' + D.length + ' 项还没有保存。', 'wait', h('button', { type: 'button', onclick: () => this.setState({ d: {}, e: '' }) }, '放弃我的修改')),
      lagged.length > 0 && K.tip('有设置还没生效，用户看到的仍是旧额度。', 'wait', !ro && h('button', { type: 'button', onclick: again }, '重新检查')),
      h('div.adm-foot2', {}, h('span', { style: 'color:var(--ink-label)' }, '点开一组来改，只保存改过的数字。'), h('button.k-link', { type: 'button', onclick: () => this.setState({ op: all ? {} : { rp: 1, tr: 1, win: 1, back: 1 } }) }, all ? '全部收起' : '全部展开')),
      box('rp', '红包', '单个最多 ' + now('rpMax') + '，每天最多 ' + now('rpDay') + '、' + now('rpDayN'), '几条规则要同时满足。', ['rpMax', 'rpTotal', 'rpCount', 'rpDay', 'rpDayN']), box('tr', '转账', '单笔最多 ' + now('trMax') + '，每天最多 ' + now('trDay') + '、' + now('trDayN'), '', ['trMax', 'trDay', 'trDayN']),
      box('win', '短时间窗口（红包和转账共用）', now('winMin') + '内最多 ' + now('winN'), '改这一组，红包和转账会一起变。笔数各算各的，超过就要等窗口过去。', ['winMin', 'winN']), box('back', '退回', now('hours') + '没领取就退回', '红包没领完、转账没收，都用这个时间。', ['hours']),
      h('section.k-card.adm-set', {}, h('h2', {}, '修改记录'), K.table([{ t: '时间', w: '16%' }, '谁改的', '改了什么', { t: '状态', w: '14%' }], L.log.map(l => [l[0], l[1], l[2], { t: l[3], c: l[3] === '已生效' ? 'ok' : 'wait' }]), { label: '修改记录', min: 640 }))] });
  }
  layers = {
    /* 确认框里的数字也是现读的。版本和我开始改时不一样：先列出别人改了什么，再点一次才保存 */
    diff() {
      const S = this.state, L = live(), D = this.mine(L), moved = L.ver !== S.at, e = wrong({ ...L.v, ...S.d }, D), hit = D.filter(k => L.v[k] !== S.was[k]), they = KS(k => L.v[k] !== S.was[k]), end = o => { this.setState({ bad: '', ...o }); this.close(); };
      const ok = () => {
        if (!this.can()) { end(); return this.ask('no', this.no_(Adm.deny)); }
        if (S.out === 'fail' && !S.bad) return this.setState({ bad: '没有保存成功，现在生效的还是原来的额度。你的修改还在，可以重试。' });
        if (S.out === 'old') { write({ trDayN: String(+live().v.trDayN + 10) }); return this.setState({ out: '' }); } // 演示：就在这一刻，别处先保存了一项。后面走的和真的两个标签页一样
        const N = live(); if (N.ver !== L.ver) return this.forceUpdate(); // 看到的这一份已经不是最新的：重画，提示核对，这次不保存
        const slow = S.out === 'slow'; write(Object.fromEntries(D.map(k => [k, String(K.int(S.d[k]))])), slow); end({ d: {}, e: '' }); this.say(slow ? '已保存，还没生效' : '已保存，已生效');
      };
      if (!D.length) return K.sheet(this, { title: '没有要保存的修改', w: 480, body: K.note('你填的数字，和刚刚别处保存的一样。'), foot: [K.btn('知道了', () => end({ d: {} }))] });
      return K.sheet(this, { title: '保存这 ' + D.length + ' 项修改？', w: 480, body: [
        moved && K.tip(L.log[0][1] + '刚刚保存过额度，这次还没有保存你的修改。请按最新的数字再核对一遍。', 'wait'), moved && they.length > 0 && [K.note('别处改的'), K.kv(they.map(k => [NM(k), S.was[k] + ' → ' + L.v[k] + ' ' + F[k][1]])), K.note('你要改的')],
        K.kv(D.map(k => [NM(k), L.v[k] + ' → ' + S.d[k] + ' ' + F[k][1]])), hit.length > 0 && K.tip('「' + hit.map(NM).join('、') + '」两边都改了，保存后以你填的为准。', 'wait'),
        e ? K.tip('和最新的额度合在一起不对：' + e + '。请回去改好再保存。', 'bad') : S.bad ? K.tip(S.bad, 'bad') : K.note('只影响之后的付款，已经付出的不变。')], foot: [K.btn(e ? '回去修改' : '再看看', () => end(e ? { e } : {}), 'plain'), !e && K.btn(S.bad ? '重试' : moved ? '核对过了，保存' : '保存', ok)] });
    }
  };
}
Page.mount(Component);
