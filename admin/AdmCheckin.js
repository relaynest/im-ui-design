// 签到规则和记录，数据在 ../shared/checkin.js。改规则只有系统管理员能做，补发只有财务能做，互不包含
// 改规则时只记自己改过的项，按档位编号对应；保存时读最新的规则合并。规则只影响之后的签到。补发认原记录：人、日期、金额都不变；没有返回结果的先查账。发错了走资金调整
const ST = { ok: ['已到账', 'ok'], wait: ['待确认', 'wait'], fail: ['发放失败', 'bad'] }, yuan = x => (x / 100).toFixed(2), str = JSON.stringify;
const say = r => '每天 ' + yuan(r.base) + ' 元' + r.bonus.map(b => '，' + tier(b)).join('') + (r.on ? '' : '，已关闭'), tier = ([d, m]) => '连续 ' + d + ' 天 ' + yuan(m) + ' 元', onOff = v => (v ? '开启' : '关闭');
/* 规则摊平成一项一项：on、base，每一档三项：编号（在不在）、编号.d（天数）、编号.m（金额，分）。草稿、比较、合并都按项来 */
const live = () => { const R = Sign.rule(), L = { on: R.on, base: R.base }; R.ids.forEach((id, i) => { L[id] = 1; L[id + '.d'] = R.bonus[i][0]; L[id + '.m'] = R.bonus[i][1]; }); return L; };
const tiers = L => Object.keys(L).filter(k => L[k + '.d'] !== undefined), pair = (L, id) => (L && L[id] ? [L[id + '.d'], L[id + '.m']] : null);
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) { super(p); this.d = K.draft(); this.seen = live(); this.adds = []; this.from = this.seen; this.ls = Adm.keep('checkin'); this.state = { t: p.t === '0' ? 0 : 1, q: '', f: ['ok', 'wait', 'fail', 'bad'].includes(p.f) ? p.f : '', ...(p.t || p.f ? {} : this.ls.init), re: 'ok', chk: 'ok', ack: '' }; }
  demo() { const S = this.state; return [['补发结果（演示提案）', [['ok', '已到账'], ['wait', '没有返回结果'], ['fail', '还是失败']], S.re, re => this.setState({ re })], ['查账结果', [['ok', '查到已到账'], ['', '还没有结果'], ['no', '确认没有到账']], S.chk, chk => this.setState({ chk })]]; }
  /* 和最新的已经一样的项到此结束；我去掉的那一档别处也去掉了，同样算完 */
  settle(L) { const d = this.d; d.settle(L); d.keys(L).filter(k => !k.includes('.') && !L[k] && !this.adds.includes(k) && !d.val(k, L)).forEach(d.drop); return L; }
  /* 改一项。这一页还没有别的改动时，从现在看到的规则重新算起 */
  put(k, x, v) { if (!this.changes(this.seen).length) { this.from = this.seen; this.adds = this.adds.filter(id => this.d.on(id, this.seen)); } this.d.put(k, x, v, this.seen); this.setState({ e: '', ack: this.from === this.seen ? '' : this.state.ack }); }
  add() { const L = this.seen, l = this.list(L), id = 'n' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), n = ((l[l.length - 1] || { v: [1] }).v[0] || 1) + 7; this.put(id, '', 1); this.adds = this.adds.concat(id); this.put(id + '.d', String(n), n); this.put(id + '.m', '1.00', 100); }
  del(id) { ['.d', '.m'].forEach(x => this.d.drop(id + x)); if (this.adds.includes(id)) { this.adds = this.adds.filter(x => x !== id); this.d.drop(id); this.setState({ e: '' }); } else if (this.seen[id]) this.put(id, '', 0); else this.setState({ e: '' }); }
  /* 画面上的每一档：最新的规则，加上我改的。text 是输入框里的字，v 是读出来的数；gone 表示别处去掉了、我这边还在改 */
  list(L) {
    const d = this.d, lost = d.keys(L).filter(k => /\.[dm]$/.test(k)).map(k => k.slice(0, -2)).filter((id, i, a) => a.indexOf(id) === i && !L[id] && !this.adds.includes(id)), row = id => { const o = L[id] ? L : lost.includes(id) ? d.was(id + '.m') || d.was(id + '.d') : {}, one = (x, show) => { const k = id + x, t = d.text(k, L); return [t ?? show(o[k]), d.on(k, L) || o[k] === undefined ? d.val(k, L) : o[k]]; }, [dt, dv] = one('.d', String), [mt, mv] = one('.m', yuan); return { id, text: [dt, mt], v: [dv, mv], gone: lost.includes(id) }; };
    return tiers(L).filter(id => d.val(id, L)).concat(lost, this.adds).map(row);
  }
  /* 我要改的几处：[名称, 改了什么, 开始改时、现在、保存后（两边都改了才有）] */
  changes(L) {
    const d = this.d, l = this.list(L), out = [], both = (k, f) => d.clash(k, L) && [f(d.was(k)[k]), f(L[k]), f(d.val(k, L))], f = p => (p ? tier(p) : '已去掉');
    if (d.on('on', L)) out.push(['签到功能', onOff(L.on) + ' → ' + onOff(d.val('on', L)), both('on', onOff)]);
    if (d.on('base', L)) out.push(['每天奖励', yuan(L.base) + ' → ' + yuan(d.val('base', L)) + ' 元', both('base', x => yuan(x) + ' 元')]);
    tiers(L).filter(id => d.on(id, L)).forEach(id => { const o = pair(d.was(id), id), n = pair(L, id); out.push(['连续 ' + n[0] + ' 天', '去掉（' + yuan(n[1]) + ' 元）', str(o) !== str(n) && [f(o), f(n), '去掉这一档']]); });
    l.forEach(({ id, v, gone }) => {
      const n = pair(L, id); if (this.adds.includes(id)) return out.push(['加一档', tier(v)]); if (!gone && str(n) === str(v)) return;
      const o = pair(d.was(d.on(id + '.d', L) ? id + '.d' : id + '.m'), id); out.push([gone ? '重新加上' : '连续 ' + n[0] + ' 天', gone ? tier(v) : [n[0] !== v[0] && '天数改为 ' + v[0] + ' 天', n[1] !== v[1] && yuan(n[1]) + ' → ' + yuan(v[1]) + ' 元'].filter(Boolean).join('，'), str(o) !== str(n) && [f(o), f(n), tier(v)]]);
    });
    return out;
  }
  /* 合并后的整份规则，检查和保存都用它 */
  next(L) { const l = this.list(L); return { on: this.d.val('on', L), base: this.d.val('base', L), bonus: l.map(r => r.v), ids: l.map(r => r.id) }; }
  wrong(v) { const D = v.bonus.map(b => b[0]); return v.bonus.some(b => !(b[0] > 1)) ? '连续天数要大于 1' : new Set(D).size < D.length ? '连续天数不能重复' : [v.base, ...v.bonus.map(b => b[1])].some(x => !(x > 0 && x <= 10000)) ? '奖励要在 0.01 到 100 元之间' : ''; }
  reset(o) { this.d.clear(); this.adds = []; this.from = this.seen = live(); this.setState({ e: '', ack: '', step: 0, ...o }); }
  layers = {
    /* 确认框：数字现读。别处改过规则就先停下来，列清楚再点一次才保存 */
    rule() {
      const S = this.state, L = live(), C = this.changes(L), v = this.next(L), e = this.wrong(v), both = C.filter(c => c[2]), end = o => { this.setState({ step: 0, ...o }); this.close(); }, now = pr => ({ on: pr.on, base: pr.base, bonus: tiers(pr).map(id => pair(pr, id)) });
      const ok = () => {
        if (!Adm.can('sign')) { end(); return this.ask('no', this.no_(Adm.deny)); }
        const n = str(live()); if (n !== str(this.from) && n !== S.ack) return this.setState({ ack: n, step: 1 }); if (n !== str(L)) return this.forceUpdate();
        const { on, ...r } = v; Page.store.set('checkin', r); if (on !== L.on) Feat.set('checkin', on);
        Adm.log('修改签到规则', '签到', C.map(c => c[0] + '：' + c[1]).join('；')); this.reset(); this.close(); this.say('已保存，已生效');
      };
      if (!C.length) return K.sheet(this, { title: '没有要保存的修改', w: 480, body: K.note('你填的内容，和现在生效的规则一样。'), foot: [K.btn('知道了', () => { this.reset(); this.close(); })] });
      return K.sheet(this, { title: S.step ? '请再核对一遍' : '保存签到规则？', w: 480, body: [
        S.step > 0 && [K.tip('签到规则刚刚在别处改过，这次还没有保存。你的修改还在，别处改的也会保留。', 'wait'), K.kv([['现在生效的', say(now(L))]])],
        K.note('你要改的'), K.kv(C.map(c => [c[0], c[1]])), both.map(c => [K.tip('「' + c[0] + '」两边都改了，保存后以你的为准。', 'wait'), K.kv([['你开始改时', c[2][0]], ['现在', c[2][1]], ['保存后', c[2][2]]])]),
        e ? K.tip('和最新的规则合在一起不对：' + e + '。请回去改好再保存。', 'bad') : [K.note('保存后的规则'), K.kv([[onOff(v.on), say({ ...v, on: true })]]), K.note('只影响之后的签到，已经发的奖励不变。没到账的奖励，仍按签到当时的金额补发。')]],
      foot: [K.btn(e ? '回去修改' : '再看看', () => end(e ? { e } : {}), 'plain'), !e && K.btn(S.step ? '核对过了，保存' : '保存', ok)] });
    }
  };
  rows() {
    const S = this.state, fin = Adm.can('bonus'), ops = Adm.can('apply'), moved = (id, st) => () => { const c = Sign.get(id); return c.st === st ? '' : '这一笔刚刚已经处理过，现在是「' + ST[c.st][0] + '」。这次没有改动。'; }, who = r => r.n + '，' + r.day + ' 签到，' + yuan(r.fen) + ' 元', bad = t => this.ask('no', this.no_(t));
    const pay = r => this.ask('re' + r.id, { power: 'bonus', old: moved(r.id, 'fail'), title: '重新发放 ' + yuan(r.fen) + ' 元？', text: '补给' + r.n + '，' + r.day + ' 连续第 ' + r.run + ' 天的奖励，单号 ' + r.id + '。金额按签到当时的规则，同一单号只会入账一次。', ok: '发放', fn: () => { const n = Sign.pay(r.id, S.re); if (!n) return bad(moved(r.id, 'fail')()); Adm.log('补发签到奖励', r.id, who(r) + '，' + ST[n.st][0]); this.forceUpdate(); this.say({ ok: '已到账', wait: '没有返回结果，请先查账，不要再发', fail: '还是没有发出，可以稍后再试' }[n.st]); } });
    const check = r => this.ask('ck' + r.id, { power: 'bonus', old: moved(r.id, 'wait'), title: '查一下这笔到账没有？', text: r.n + '，' + yuan(r.fen) + ' 元，单号 ' + r.id + '。按原单号查，不会再发一次。', ok: '查账', fn: () => { if (!S.chk) { Adm.log('查签到奖励', r.id, who(r) + '，还没有结果'); return this.say('还没有结果，请稍后再查'); } const n = Sign.settle(r.id, S.chk === 'ok'); if (!n) return bad(moved(r.id, 'wait')()); Adm.log('查签到奖励', r.id, who(r) + '，' + (n.st === 'ok' ? '已到账' : '没有到账')); this.forceUpdate(); this.say(n.st === 'ok' ? '查到已到账，不用补发' : '确认没有到账，可以重新发放'); } });
    const apply = r => this.ask('ap' + r.id, { power: 'apply', old: () => moved(r.id, 'fail')() || (Sign.get(r.id).req ? '这一笔已经提交过申请，等财务处理。' : ''), title: '申请处理这笔奖励？', text: who(r) + '。提交后由财务核对和发放。', input: true, ph: '情况说明', need: '请写情况说明', ok: '提交申请', toast: '已提交，等财务处理', fn: v => { Sign.apply(r.id, String(v).trim()); this.forceUpdate(); }, log: v => ['申请处理签到奖励', r.id, r.n + '，' + String(v).trim()] });
    const L = Sign.all().filter(r => (r.n + r.id + r.day).includes(S.q.trim()) && (!S.f || r.st === S.f || (S.f === 'bad' && r.st !== 'ok'))), n = st => Sign.all().filter(r => st === 'bad' ? r.st !== 'ok' : r.st === st).length, go = f => this.setState({ f, q: '' }, () => this.ls.save({ t: 1, f }));
    return [h('div.adm-nums', {}, [['发放失败', 'fail'], ['待确认', 'wait'], ['已到账', 'ok']].map(([t, st]) => h('button', { type: 'button', key: st, 'aria-pressed': S.f === st, onclick: () => go(S.f === st ? '' : st) }, h('span', {}, t), h('strong', { class: st !== 'ok' && n(st) ? 'bad' : null }, n(st) + ' 笔')))), K.tip(fin ? '只能补发失败的奖励，按原来的人和金额发。待确认的要先查账。' : ops ? '发放失败的可以提交处理申请，由财务核对后发放。' : '你现在是' + Adm.name + '，记录只能看。补发由财务处理。', 'info'),
      K.toolbar(K.search(S.q, q => this.setState({ q }), '昵称、单号或日期'), K.select('状态', S.f, [['', '全部状态'], ['bad', '没到账的'], ['fail', '发放失败'], ['wait', '待确认'], ['ok', '已到账']], go)),
      K.table([{ t: '用户', w: '17%' }, { t: '单号', w: '20%' }, { t: '签到时间', w: '14%' }, { t: '连续天数', al: 'right' }, { t: '奖励（元）', al: 'right' }, '状态', { t: '操作', w: '15%' }], L.map(r => ({ key: r.id, c: [{ t: r.n, i: '../assets/avatars/' + r.i + '.svg' }, r.id, r.at, r.run, yuan(r.fen), { t: ST[r.st][0], c: ST[r.st][1] },
        r.st === 'fail' && fin ? K.ops([{ t: '重新发放', go: () => pay(r) }, r.req && { t: '看申请', go: () => this.ask('rq', { title: r.req.by + '的申请', text: r.req.memo, info: true }) }]) : r.st === 'wait' && fin ? K.ops([{ t: '查账', go: () => check(r) }]) : r.st === 'fail' && ops && !r.req ? K.ops([{ t: '申请处理', go: () => apply(r) }]) : r.st === 'fail' && r.req ? '已申请，等财务处理' : ''] })), { label: '签到记录', min: 740 }), K.note('奖励发错了，请到「资金调整」处理，不能直接改记录。')];
  }
  view() {
    const S = this.state, L = this.seen = this.settle(live()), d = this.d, may = Adm.can('sign'), l = this.list(L), C = this.changes(L), num = (val, on, l) => h('input.k-input', { 'aria-label': l, inputmode: 'decimal', disabled: !may, value: val, oninput: e => on(e.target.value), style: 'width:110px' });
    const all = Sign.all(), count = st => all.filter(r => r.st === st).length; // 金额填得不对读成 0，保存时会拦住
    const save = () => { const L = live(), e = this.wrong(this.next(L)); e ? this.setState({ e }) : !this.changes(L).length ? this.say('没有修改') : (this.setState({ step: 0 }), this.open('rule')); };
    return K.admin({ title: '签到', right: !S.t && may && K.btn('保存修改', save, 'primary', { 'aria-disabled': !C.length }), body: [K.toolbar(K.chips([[1, '记录'], [0, '规则']], S.t, t => this.setState({ t }))), K.err(S.e),
      S.t ? this.rows() : [!may && K.tip('你现在是' + Adm.name + '，规则只能看。能改规则的是系统管理员。', 'info'),
        may && C.length > 0 && str(L) !== str(this.from) && K.tip('你开始改之后，有人保存过规则。页面上已经是最新的，你改的 ' + C.length + ' 处还没有保存。', 'wait', h('button', { type: 'button', onclick: () => this.reset() }, '放弃我的修改')),
        h('div.k-grid', {}, h('section.k-card.adm-set', {}, h('h2', {}, '规则'), K.set('签到功能', '关闭后，App「发现」里不显示签到', K.switch(d.val('on', L), () => this.put('on', '', !d.val('on', L)), '签到功能', !may)), K.set('每天奖励', '', [num(d.text('base', L) ?? yuan(L.base), x => this.put('base', x, K.fen(x)), '每天奖励'), '元']),
          l.map(({ id, text, gone }) => K.set(h('span', {}, '连续 ', num(text[0], x => this.put(id + '.d', x, K.int(x) || 0), '连续天数'), ' 天'), gone ? '别处已经去掉这一档，保存后会重新加上' : '', [num(text[1], x => this.put(id + '.m', x, K.fen(x)), '连续奖励'), '元', may && K.ops([{ t: '去掉', red: 1, go: () => this.del(id) }])])), may && K.btns(K.btn('加一档连续奖励', () => this.add(), 'plain'))),
        h('section.k-card.adm-set', {}, h('h2', {}, '最近 7 天'), K.kv([['签到人数', '12,408 人'], ['发出奖励', '1,962.40 元'], ['发放失败', count('fail') + ' 笔'], ['待确认', count('wait') + ' 笔'], ['日期按', '北京时间 0 点']]), K.note('示例数字。')))]] });
  }
}
Page.mount(Component);
