// 签到规则和记录，数据在 ../shared/checkin.js。改规则只有系统管理员能做，补发只有财务能做，互不包含
// 规则只影响之后的签到。补发认原记录：人、日期、金额都不变；没有返回结果的先查账。发错了走人工调账
const ST = { ok: ['已到账', 'ok'], wait: ['待确认', 'wait'], fail: ['发放失败', 'bad'] }, yuan = x => (x / 100).toFixed(2), str = JSON.stringify, pickRule = r => ({ on: r.on, base: r.base, bonus: r.bonus });
const say = r => '每天 ' + yuan(r.base) + ' 元' + r.bonus.map(([d, m]) => '，连续 ' + d + ' 天 ' + yuan(m) + ' 元').join('') + (r.on ? '' : '，已关闭');
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) { super(p); this.old = pickRule(Sign.rule()); this.state = { t: +p.t || 0, v: this.old, q: '', f: '', re: 'ok', chk: 'ok' }; }
  demo() { const S = this.state; return [['补发结果（演示提案）', [['ok', '已到账'], ['wait', '没有返回结果'], ['fail', '还是失败']], S.re, re => this.setState({ re })], ['查账结果', [['ok', '查到已到账'], ['', '还没有结果'], ['no', '确认没有到账']], S.chk, chk => this.setState({ chk })]]; }
  /* 规则在别处改过：我改的几项留着，其他换成最新的，先核对再保存 */
  fresh() { const n = pickRule(Sign.rule()); if (str(n) === str(this.old)) return ''; const S = this.state, mine = Object.keys(n).filter(k => str(S.v[k]) !== str(this.old[k])); this.old = n; this.setState({ v: { ...n, ...Object.fromEntries(mine.map(k => [k, S.v[k]])) }, b: mine.includes('base') ? S.b : undefined }); return '签到规则刚刚在别处改过，现在是：' + say(n) + '。这次没有保存，你的修改还在，请核对后再保存。'; }
  save(v) {
    const was = this.old; Page.store.set('checkin', { base: v.base, bonus: v.bonus }); Feat.set('checkin', v.on); this.old = pickRule(v); this.forceUpdate();
    Adm.log('修改签到规则', '签到', say(was) + ' → ' + say(v));
  }
  rows() {
    const S = this.state, fin = Adm.can('bonus'), ops = Adm.can('apply'), moved = (id, st) => () => { const c = Sign.get(id); return c.st === st ? '' : '这一笔刚刚已经处理过，现在是「' + ST[c.st][0] + '」。这次没有改动。'; }, who = r => r.n + '，' + r.day + ' 签到，' + yuan(r.fen) + ' 元', bad = t => this.ask('no', this.no_(t));
    const pay = r => this.ask('re' + r.id, { power: 'bonus', old: moved(r.id, 'fail'), title: '重新发放 ' + yuan(r.fen) + ' 元？', text: '补给' + r.n + '，' + r.day + ' 连续第 ' + r.run + ' 天的奖励，单号 ' + r.id + '。金额按签到当时的规则，同一单号只会入账一次。', ok: '发放', fn: () => { const n = Sign.pay(r.id, S.re); if (!n) return bad(moved(r.id, 'fail')()); Adm.log('补发签到奖励', r.id, who(r) + '，' + ST[n.st][0]); this.forceUpdate(); this.say({ ok: '已到账', wait: '没有返回结果，请先查账，不要再发', fail: '还是没有发出，可以稍后再试' }[n.st]); } });
    const check = r => this.ask('ck' + r.id, { power: 'bonus', old: moved(r.id, 'wait'), title: '查一下这笔到账没有？', text: r.n + '，' + yuan(r.fen) + ' 元，单号 ' + r.id + '。按原单号查，不会再发一次。', ok: '查账', fn: () => { if (!S.chk) { Adm.log('查签到奖励', r.id, who(r) + '，还没有结果'); return this.say('还没有结果，请稍后再查'); } const n = Sign.settle(r.id, S.chk === 'ok'); if (!n) return bad(moved(r.id, 'wait')()); Adm.log('查签到奖励', r.id, who(r) + '，' + (n.st === 'ok' ? '已到账' : '没有到账')); this.forceUpdate(); this.say(n.st === 'ok' ? '查到已到账，不用补发' : '确认没有到账，可以重新发放'); } });
    const apply = r => this.ask('ap' + r.id, { power: 'apply', old: () => moved(r.id, 'fail')() || (Sign.get(r.id).req ? '这一笔已经提交过申请，等财务处理。' : ''), title: '申请处理这笔奖励？', text: who(r) + '。提交后由财务核对和发放。', input: true, ph: '情况说明', need: '请写情况说明', ok: '提交申请', toast: '已提交，等财务处理', fn: v => { Sign.apply(r.id, String(v).trim()); this.forceUpdate(); }, log: v => ['申请处理签到奖励', r.id, r.n + '，' + String(v).trim()] });
    const L = Sign.all().filter(r => (r.n + r.id + r.day).includes(S.q.trim()) && (!S.f || r.st === S.f));
    return [K.tip(fin ? '只能补发失败的奖励，按原来的人和金额发。待确认的要先查账。' : ops ? '发放失败的可以提交处理申请，由财务核对后发放。' : '你现在是' + Adm.name + '，记录只能看。补发由财务处理。', 'info'),
      K.toolbar(K.search(S.q, q => this.setState({ q }), '昵称、单号或日期'), K.select('状态', S.f, [['', '全部状态'], ['ok', '已到账'], ['wait', '待确认'], ['fail', '发放失败']], f => this.setState({ f }))),
      K.table([{ t: '用户', w: '15%' }, { t: '单号', w: '20%' }, '签到时间', { t: '连续天数', al: 'right' }, { t: '奖励（元）', al: 'right' }, '状态', { t: '操作', w: '18%' }], L.map(r => ({ key: r.id, c: [{ t: r.n, i: '../assets/avatars/' + r.i + '.svg' }, r.id, r.at, r.run, yuan(r.fen), { t: ST[r.st][0], c: ST[r.st][1] },
        r.st === 'fail' && fin ? K.ops([{ t: '重新发放', go: () => pay(r) }, r.req && { t: '看申请', go: () => this.ask('rq', { title: r.req.by + '的申请', text: r.req.memo, info: true }) }]) : r.st === 'wait' && fin ? K.ops([{ t: '查账', go: () => check(r) }]) : r.st === 'fail' && ops && !r.req ? K.ops([{ t: '申请处理', go: () => apply(r) }]) : r.st === 'fail' && r.req ? '已申请，等财务处理' : ''] })), { label: '签到记录', min: 900 }), K.note('奖励发错了，请用「人工调账」处理，不能直接改记录。')];
  }
  view() {
    const S = this.state, v = S.v, set = o => this.setState(s => ({ v: { ...s.v, ...o }, e: '' })), may = Adm.can('sign'), dirty = str(v) !== str(this.old), num = (val, on, l) => h('input.k-input', { 'aria-label': l, inputmode: 'decimal', disabled: !may, value: val, oninput: e => on(e.target.value), style: 'width:110px' });
    const fen = K.fen, all = Sign.all(), count = st => all.filter(r => r.st === st).length; // 填得不对算 0，保存时会拦住
    const save = () => { const D = v.bonus.map(b => b[0]), e = v.bonus.some(b => !(b[0] > 1)) ? '连续天数要大于 1' : new Set(D).size < D.length ? '连续天数不能重复' : [v.base, ...v.bonus.map(b => b[1])].some(x => !(x > 0 && x <= 10000)) ? '奖励要在 0.01 到 100 元之间' : ''; e ? this.setState({ e }) : !dirty ? this.say('没有修改') : this.ask('sv', { power: 'sign', old: () => this.fresh(), title: '保存签到规则？', text: '只影响之后的签到，已经发的奖励不变。没到账的奖励，仍按签到当时的金额补发。', ok: '保存', toast: '已保存，已生效', fn: () => this.save(v) }); };
    return K.admin({ title: '签到', right: !S.t && may && K.btn('保存修改', save, 'primary', { 'aria-disabled': !dirty }), body: [K.toolbar(K.chips([[0, '规则'], [1, '记录']], S.t, t => this.setState({ t }))), K.err(S.e),
      S.t ? this.rows() : [!may && K.tip('你现在是' + Adm.name + '，规则只能看。能改规则的是系统管理员。', 'info'),
        h('div.k-grid', {}, h('section.k-card.adm-set', {}, h('h2', {}, '规则'), K.set('签到功能', '关闭后，App「发现」里不显示签到', K.switch(v.on, () => set({ on: !v.on }), '签到功能', !may)), K.set('每天奖励', '', [num(S.b ?? yuan(v.base), x => { this.setState({ b: x }); set({ base: fen(x) }); }, '每天奖励'), '元']),
          v.bonus.map(([d, m], i) => K.set(h('span', {}, '连续 ', num(d, x => set({ bonus: v.bonus.map((b, j) => j === i ? [K.int(x) || 0, b[1]] : b) }), '连续天数'), ' 天'), '', [num(S['m' + i] ?? yuan(m), x => { this.setState({ ['m' + i]: x }); set({ bonus: v.bonus.map((b, j) => j === i ? [b[0], fen(x)] : b) }); }, '连续奖励'), '元', may && K.ops([{ t: '去掉', red: 1, go: () => { set({ bonus: v.bonus.filter((_, j) => j !== i) }); this.setState({ ['m' + i]: undefined }); } }])])), may && K.btns(K.btn('加一档连续奖励', () => set({ bonus: v.bonus.concat([[(v.bonus[v.bonus.length - 1] || [1])[0] + 7, 100]]) }), 'plain'))),
        h('section.k-card.adm-set', {}, h('h2', {}, '最近 7 天'), K.kv([['签到人数', '12,408 人'], ['发出奖励', '1,962.40 元'], ['发放失败', count('fail') + ' 笔'], ['待确认', count('wait') + ' 笔'], ['日期按', '北京时间 0 点']]), K.note('示例数字。')))]] });
  }
}
Page.mount(Component);
