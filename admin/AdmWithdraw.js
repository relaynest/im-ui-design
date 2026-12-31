// 提现打款：审核 → 打款 → 结束。单子都在 ../shared/payout.js，「宁远」的和 App、网页版是同一张
// 通过、驳回、打款、退回都按单号走 P.act：先排队，轮到了重新取这张单，状态和刚才看到的不一样就不改，让人重新核对。存好并再读一遍以后才说办成了
// 点下去就先记在 ASK 里，有结果了才划掉。结果没传回来（演示面板「点确认之后」）不算失败也不算成功，只能先按单号查，查清楚之前这张单不能再办
// 只有财务能处理（Adm.can('payout')），打开和确认时都查；其他身份只能看列表，看不到收款资料
// 每张单自己的流水号、回单、打款账户分开存（bill），换单、切标签、自动跳到下一单都不会串。
// 看没看到收款码、勾没勾选只对当前这一次打开有效（see、ck），离开这张单就清掉，回来要重新看
const P = Payout, av = n => '../assets/avatars/' + n + '.svg';
const IMG = [['ok', '正常'], ['load', '加载中'], ['exp', '已过期'], ['fail', '加载失败'], ['deny', '没有权限']];
const NET = [['ok', '正常'], ['late', '已经记上，结果没传回来'], ['lost', '没有记上，结果没传回来']];
/* 结果没传回来的单：{ 单号: { from 原来的状态, to 要改成的, o 填的内容 } }。只在当前标签页，刷新还在 */
const ASK = Page.sample.of(Page.mem), asks = () => ASK.get('wdask', {}), ask = (id, v) => { const { [id]: _, ...l } = asks(); ASK.set('wdask', v ? { ...l, [id]: v } : l); };
/* 单子现在是不是就是当时要改成的样子。打款还要对上流水号和打款账户 */
const did = (c, q) => c.st === q.to && (q.to !== 'done' || (P.plain(c.slip) === P.plain(q.o.slip) && c.from === q.o.from));
const END = { a: '', p: '审核已经做完，在等打款。', done: '钱已经转给用户，零钱没有退。', rej: '钱已经退回用户的零钱，只退了一次。', back: '钱已经退回用户的零钱，只退了一次。' };
let turn = 0; // 每次打开收款码换一个编号
const CAN = () => Adm.can('payout'), BLANK = { no: '', slip: false, from: '打款账户 B' }, FRESH = { see: null, ck: {}, card: false, e: '' };
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) { super(p); this.state = { st: p.start === 'pay' ? 'p' : 'a', k: '', img: 'ok', net: 'ok', bill: {}, ...FRESH }; this.back(); }
  demo() { return [['收款码图片', IMG, this.state.img, img => this.setState({ img, ...FRESH })], ['点确认之后', NET, this.state.net, net => this.setState({ net })]]; }
  /* 当前这张单：所有按钮都从这里取。on 是现在画面上的单号：它在别处处理掉以后不会悄悄换成下一单（lost），免得点到别人的单 */
  cur() { const S = this.state, G = { a: ['a'], p: ['p'], z: ['done', 'rej', 'back'] }, all = P.all(), L = all.filter(r => G[S.st].includes(r.st)), id = S.k || this.on, c = id ? L.find(r => r.id === id) : L[0]; if (c) this.on = c.id; return { all, L, G, c, lost: id && !c && all.find(r => r.id === id) }; }
  bill(c) { return { ...BLANK, ...this.state.bill[c.id] }; }
  setBill(c, o) { this.setState(s => ({ bill: { ...s.bill, [c.id]: { ...BLANK, ...s.bill[c.id], ...o } }, e: '' })); }
  go(o) { if (this.busy_) return; this.on = ''; this.setState({ msg: '', mk: 'ok', ...FRESH, ...o }); }
  close() { if (!this.busy_) super.close(); }
  /* 改一张单。from 是刚才看到的状态，对不上就什么都不改。处理中画面停住、按钮不能再点，有结果了才关弹窗、出提示 */
  put(id, from, to, o, memo, msg, say) {
    if (this.run_) return; if (!CAN()) { this.closeAll(); return this.no(Adm.deny); }
    this.send(id, { from, to, o, memo, msg, say, who: Adm.id(), sent: Date.now() }, this.state.net);
  }
  send(id, q, net = 'ok') {
    this.busy_ = true; ask(id, q);
    this.turn(() => (net === 'lost' ? { lost: 1 } : P.act(id, q.from, q.to, q.o, q.memo)), r => {
      this.busy_ = this.redo = false; this.closeAll(); ask(id);
      if (r.no) return this.no(r.no);
      if (r.dup) return this.open('dup', { id: r.dup.id });
      if (r.stop) { this.go({}); return this.open('old', { id }); }
      if (net !== 'ok') { ask(id, { ...q, sent: 0 }); this.setState({ net: 'ok' }); return this.open('unk', { id }); }
      this.on = ''; this.setState(s => ({ k: '', ...FRESH, msg: q.msg, mk: 'ok', bill: { ...s.bill, [id]: undefined } })); if (q.say) this.say(q.say);
    });
    this.still = this.draw(); this.forceUpdate();
  }
  /* 点了确认，没等到结果就刷新了：确认已经发出去，不能因为刷新就丢掉。重开时按单号核对，已经记上的划掉；刚刚发出、还是同一个人的，接着办完这一次（P.act 会把状态、流水号重新查一遍，不会办两次）；隔久了或换了人就不自动办，留着提醒去查 */
  back() {
    for (const [id, q] of Object.entries(asks())) {
      const c = P.find(id); if (!c || did(c, q)) { ask(id); if (c) this.state.msg = c.n + ' 的「' + P.DO[q.to] + '」已经记上，不用再办一次。'; continue; }
      if (q.sent && !this.redo && q.who === Adm.id() && CAN() && Date.now() - q.sent < 10000) this.redo = [id, q]; else if (q.sent) ask(id, { ...q, sent: 0 });
    }
  }
  componentDidMount() { if (this.redo) this.send(...this.redo); }
  /* 按原单号查：只读，不改。查到就按现在的状态说；没记上就把填的内容放回去，可以再办 */
  find(id) {
    const q = asks()[id], c = P.find(id); this.closeAll(); if (!q) return; ask(id);
    const at = { a: 'a', p: 'p' }[c.st] || 'z';
    if (did(c, q)) return this.go({ st: at, k: id, msg: '查到了：「' + P.DO[q.to] + '」已经记上，现在是「' + P.WD[c.st][0] + '」。不用再办一次。' });
    if (c.st !== q.from) { this.go({}); return this.open('old', { id }); }
    if (q.to === 'done') this.setBill(c, { no: q.o.slip, slip: true, from: q.o.from });
    this.go({ st: at, k: id, mk: 'wait', msg: '查过了：系统里还没有记上「' + P.DO[q.to] + '」，单子还是「' + P.WD[c.st][0] + '」。' + (q.to === 'done' ? '先看银行流水：钱已经转出，就用原来的流水号再确认，不要再转一次；没有转出，再去转账。' : q.to === 'p' ? '核对后可以再办一次。' : '零钱没有退。先确认没有付过款，再办一次。') });
  }
  /* 打开收款码。每次打开一个新编号：图片回来时编号或单号对不上，说明已经换单或重试过，结果作废 */
  look(c, sim = this.state.img) {
    if (this.run_) return; const see = { id: c.id, n: ++turn, st: 'load' }; clearTimeout(this.tl); this.setState({ see, ck: {}, e: '' });
    if (sim !== 'deny') this.turn(() => P.seen(c.id, '查看收款码'), r => this.told(c.id, r, () => { const w = this.state.see; if (w && w.n === see.n) { this.setState({ see: { ...w, log: 1 } }); this.wait(see, sim); } }));
  }
  /* 日志记上了才往下走。没记上就不显示 */
  told(id, r, next) { const c = this.cur().c; if (r.ok) return c && c.id === id && next(); this.setState({ see: null, card: false }); if (r.stop) { this.go({}); return this.open('old', { id }); } this.no(r.no); }
  card(c) { if (this.state.card) return this.setState({ card: false }); this.turn(() => P.seen(c.id, '查看完整卡号'), r => this.told(c.id, r, () => { this.setState({ card: true }); this.say('已显示，已记入操作日志'); })); }
  wait(see, sim) {
    if (sim === 'exp' || sim === 'fail') Page.sample.later(() => this.seen(see, sim), 500);
    else if (sim !== 'load') this.tl = Page.sample.later(() => this.seen(see, 'fail'), 10000);
  }
  seen(see, st) { this.setState(s => { const w = s.see; const c = this.cur().c; return w && c && w.n === see.n && w.id === c.id && (w.st === 'load' || st === 'fail') ? { see: { ...w, st }, ck: {} } : {}; }); }
  /* 能不能核对：银行卡直接能看；收款码要这张单的图片真的显示出来 */
  ready(c) { const w = this.state.see; return c.m === 'card' || !!(w && w.id === c.id && w.st === 'ok' && this.state.img !== 'deny'); }
  stop(c) {
    if (this.ready(c)) return '';
    const w = this.state.see;
    return this.state.img === 'deny' ? '没有权限看收款码，不能通过' : !w ? '请先查看并核对收款码' : w.st === 'load' ? '收款码还没显示出来，请等一下' : w.st === 'exp' ? '收款码已过期，请重新获取后再核对' : '收款码没有显示出来，请重试后再核对';
  }
  /* 看收款资料：收款码要先按权限打开。看不到图片就不能通过，也不能打款 */
  pay(c) {
    const S = this.state, w = S.see;
    if (!CAN()) return K.state({ kind: 'gray', icon: 'lock', t: '没有权限看收款资料', s: '收款资料只给处理提现的财务看。' });
    if (c.m === 'card') return h('div.po-side', {}, K.kv([['银行', '[用户绑定的银行和开户行]'], ['卡号', h('span', {}, S.card ? '0000 0000 0000 ' + c.to.replace(/\D/g, '') : '**** **** **** ' + c.to.replace(/\D/g, ''), ' ', h('button.k-link', { type: 'button', onclick: () => this.card(c) }, S.card ? '隐藏' : '显示完整卡号'), h('small', { style: 'display:block;color:var(--ink-label)' }, S.card ? '已记入操作日志' : '这次查看会记入操作日志'))], ['户名', c.name + '，和实名一致']]));
    if (S.img === 'deny') return K.state({ kind: 'gray', icon: 'lock', t: '没有权限看收款码', s: '请联系管理员开通「查看提现收款资料」。看不到收款码时，不能通过或打款。' });
    if (!w) return h('div.po-blur', {}, K.icon('qr-code', 40), h('span', {}, P.KIND[c.m][0] + '，查看会记入操作日志'), K.btn('查看收款码', () => this.look(c), 'tint'));
    if (w.st === 'exp' || w.st === 'fail') return K.state({ kind: 'wait', icon: w.st === 'exp' ? 'clock' : 'wifi-off', t: w.st === 'exp' ? '图片链接过期了' : '图片没加载出来', s: w.st === 'exp' ? '为了安全，图片只能看一小会儿。重新获取前，不能通过或打款。' : '看不到收款码时，不能通过或打款。请检查网络后重试。', btns: [K.btn(w.st === 'exp' ? '重新获取' : '重试', () => { this.setState({ img: 'ok' }); this.look(c, 'ok'); })] });
    const ok = w.st === 'ok', no = !!c.codeName, sim = S.img !== 'ok';
    const pic = w.log && P.code(c.m, (c.codeName || c.name).replace(/＊/g, '*'), 200, { key: w.n, onload: e => sim ? 0 : this.seen(w, e.target.naturalWidth > 0 ? 'ok' : 'fail'), onerror: () => this.seen(w, 'fail') });
    return h('div.po-side', {}, h('div.po-box', { class: ok ? null : 'wait' }, pic, !ok && K.busy('正在加载收款码')), ok && h('div', { style: 'flex:1;min-width:240px;display:flex;flex-direction:column;gap:10px' }, K.kv([['实名认证姓名', c.name], ['收款码姓名', c.codeName || c.name, no], ['应付渠道', P.KIND[c.m][0]]]), no && K.tip('姓名不一致，不能通过。请驳回，让用户换成本人的收款码。', 'bad'),
      c.st === 'a' && !no && [K.agree(!!S.ck.n, n => this.setState({ ck: { ...S.ck, n }, e: '' }), '收款码姓名和实名一致'), K.agree(!!S.ck.c, v => this.setState({ ck: { ...S.ck, c: v }, e: '' }), '渠道正确，图片清楚完整')]));
  }
  view() { if (this.redo) return K.admin({ title: '提现打款', body: K.busy('正在核对刚才确认的那一笔') }); return this.busy_ && this.still || (this.still = this.draw()); }
  /* 这张单的结果还没查到：先查，不给别的按钮 */
  unk(c, L) { const q = asks()[c.id]; return h('section.k-card', {}, K.state({ kind: 'wait', icon: 'clock', t: '还不知道「' + P.DO[q.to] + '」有没有办成', s: c.n + '，' + K.yuan(c.fen) + ' 元，单号 ' + c.id + '。没收到结果，可能已经记上，也可能没有。先按单号查，不要再转账，也不要退回。', btns: [K.btn('按单号查结果', () => this.find(c.id)), L.some(r => r.id !== c.id) && K.btn('先看别的单', () => this.go({ k: L.find(r => r.id !== c.id).id }), 'plain')].filter(Boolean) })); }
  draw() {
    const S = this.state, A = asks(), busy = this.busy_, { L, c: at, lost: gone } = this.cur(), can = CAN(), N = Adm.payouts(), wait = [at, gone].find(r => r && A[r.id]), c = wait ? null : at, lost = !wait && gone, more = Object.keys(A).filter(id => !wait || id !== wait.id), code = c && c.m !== 'card', seen = c && this.ready(c), b = c && this.bill(c);
    const pass = () => {
      if (!CAN()) return this.no(Adm.deny);
      if (c.frz) return this.ask('fz', { title: '零钱已经冻结', text: '要先解冻，才能提现。', ok: '去看看', go: 'AdmFreeze.html' });
      const e = this.stop(c) || (c.codeName ? '姓名不一致，不能通过' : code && !(S.ck.n && S.ck.c) ? '请先核对姓名和渠道，并勾选' : '');
      e ? this.setState({ e }) : this.put(c.id, 'a', 'p', {}, '', '已通过：' + c.n + '，转到「待打款」');
    };
    const paid = () => { if (!CAN()) return this.no(Adm.deny); const e = this.stop(c).replace('不能通过', '不能打款') || (!b.no.trim() ? '请填写付款流水号' : !b.slip ? '请上传付款回单' : ''); if (e) return this.setState({ e }); const dup = P.used(b.no, b.from, c.id); this.open(dup ? 'dup' : 'paid', { id: dup ? dup.id : c.id }); };
    return K.admin({ title: '提现打款', body: [
      Page.solo && K.tip('这个浏览器不能让几个窗口排队，请只在一个窗口里处理提现。', 'wait'),
      more.length > 0 && K.tip('有 ' + more.length + ' 笔还不知道办成没有，查清楚之前不要再转账。', 'wait', h('button.k-link', { type: 'button', onclick: () => { const r = P.find(more[0]); this.go({ st: { a: 'a', p: 'p' }[r.st] || 'z', k: r.id }); } }, '去查')),
      h('div.k-toolbar', {}, h('div.po-tabs', { role: 'tablist' }, [['a', '待审核'], ['p', '待打款'], ['z', '已结束']].map(([k, t]) => h('button', { type: 'button', role: 'tab', 'aria-selected': S.st === k, onclick: () => this.go({ st: k, k: '' }) }, t + '（' + N[k] + '）'))), h('span.k-grow'), h('span', { style: 'color:var(--ink-label)' }, '这一栏合计 ' + K.yuan(L.reduce((a, r) => a + r.fen, 0)) + ' 元')),
      h('div.adm-split', {}, h('section.adm-q', {}, L.map(r => h('button', { type: 'button', key: r.id, 'aria-current': r === at, onclick: () => r !== at && this.go({ k: r.id }) }, K.img(av(r.i), 40), h('span', {}, r.n, h('small', {}, r.at)), h('span.r', {}, K.yuan(r.fen), h('small', { class: r.tip && r.st === 'a' ? 'red' : null }, A[r.id] ? '结果待查' : r.frz ? '零钱已冻结' : r.st === 'a' ? (r.codeName ? '姓名不一致' : P.KIND[r.m][0]) : P.WD[r.st][0])))), !L.length && h('p.k-empty', {}, '都处理完了')),
        h('div.adm-d', { key: c ? c.id : 'none' }, S.msg && K.tip(S.msg, S.mk || 'ok'), wait && this.unk(wait, L), lost && h('section.k-card', {}, K.state({ kind: 'wait', icon: 'clock', t: '这张单刚刚在别处处理过', s: lost.n + '，' + K.yuan(lost.fen) + ' 元，单号 ' + lost.id + '。现在是「' + P.WD[lost.st][0] + '」。', btns: [K.btn('看这张单', () => this.go({ st: { a: 'a', p: 'p' }[lost.st] || 'z', k: lost.id }), 'plain'), L.length > 0 && K.btn('看下一单', () => this.go({ k: '' }))] })), c && [
          K.card(h('div', { style: 'display:flex;align-items:center;gap:16px' }, h('div', { style: 'flex:1' }, h('span', { style: 'color:var(--ink-label)' }, '提现金额'), h('div.adm-big', {}, '¥ ' + K.yuan(c.fen)), h('span', { style: 'color:var(--ink-label)' }, c.n + '，单号 ' + c.id + '。' + (S.st === 'z' ? '单子已经结束' : '不收手续费，这笔钱已经冻结'))), h('a.k-link', { href: 'AdmUser.html' }, '查看用户'))),
          S.st === 'z' ? h('section.k-card', {}, h('b', {}, '处理结果'), K.kv([['状态', K.tag(...P.WD[c.st])], ['收款方式', c.to], ['收款人', c.name], c.slip && ['付款流水号', c.slip], c.from && ['打款账户', c.from], c.why && ['给用户的原因', c.why], c.note && ['内部备注', c.note], c.by && ['处理人', c.by], c.when && ['处理时间', c.when]]), code && K.note('已结束的提现只保留文字记录，不能再看收款码。'))
            : h('section.k-card', {}, h('b', {}, S.st === 'a' ? '第一步：审核' : '第二步：打款'), S.st === 'a' && K.kv([['钱从哪来', c.src], ['以前提现', c.old], ['系统提示', c.tip || '没有异常', !!c.tip && !c.tip.includes('重新提交')]]), h('b', {}, '收款资料'), this.pay(c),
              S.st === 'p' && can && h('div.adm-2', {}, h('label', {}, '从哪个账户打款', K.select('从哪个账户打款', b.from, ['打款账户 B', '收款账户 A'], from => this.setBill(c, { from }))), h('label', {}, '付款流水号', K.input('付款流水号', b.no, no => this.setBill(c, { no }), { ph: '转账成功后，抄过来' }))), S.st === 'p' && can && h('div', {}, K.btn(b.slip ? '付款回单已上传' : '上传付款回单', () => { this.setBill(c, { slip: true }); this.say('已上传到 ' + c.n + ' 这一笔'); }, 'plain')), S.st === 'p' && can && K.note('同一个打款账户，一个流水号只能记在一张单上。现有系统确认打款时还没有流水号和回单这两项，要不要加待确认。'),
              K.err(S.e), !can ? K.note('审核、打款、驳回和退回由财务处理。') : h('div.k-btns.end', {}, S.st === 'a' ? [K.btn('驳回', () => this.rej(c), 'plain', { disabled: busy }), K.btn(busy ? '处理中…' : c.frz ? '先处理冻结' : '通过，转去打款', pass, 'primary', { 'aria-disabled': !c.frz && (!seen || !!c.codeName), disabled: busy })] : [K.btn('没转成功', () => this.rej(c, 1), 'plain'), K.btn('已经转好，确认打款', paid, 'primary', { 'aria-disabled': !seen })]))]))] });
  }
  rej(c, back) { if (!CAN()) return this.no(Adm.deny); this.setState({ why: '', more: '', note: '', re: '' }); this.open('rej', { id: c.id, from: c.st, back }); }
  no(text) { this.ask('no', this.no_(text)); }
  /* 弹窗开着的时候单子变了、或者没有权限了：换成说明，原来的按钮不再出现 */
  gone(id, from) {
    if (this.busy_) return null;
    const c = P.find(id), quit = () => this.close();
    if (!CAN()) return K.sheet(this, { title: '没有生效', w: 460, body: K.state({ kind: 'wait', icon: 'lock', t: '现在不能操作', s: Adm.deny }), foot: K.btn('知道了', quit) });
    if (c && c.st === from) return null;
    const at = c && { a: 'a', p: 'p' }[c.st] || 'z';
    return K.sheet(this, { title: '这张单已经变了', w: 460, body: [K.tip('刚刚在别处处理过，这次没有改动。' + (c ? END[c.st] : '') + '请重新核对。', 'wait'), c && K.kv([['提现单号', c.id], ['用户', c.n], ['金额', '¥ ' + K.yuan(c.fen)], ['现在的状态', K.tag(...P.WD[c.st])], c.slip && ['付款流水号', c.slip], c.by && ['处理人', c.by], c.when && ['处理时间', c.when]])], foot: [K.btn('关闭', quit, 'plain'), c && K.btn('重新核对', () => { quit(); this.go({ st: at, k: c.id }); })] });
  }
  layers = {
    old({ id }) { return this.gone(id, ''); },
    /* 流水号已经记在另一张单上（id 是那张）。这一笔不动 */
    dup({ id }) {
      const c = P.find(id);
      return K.sheet(this, { title: '这个流水号用过了', w: 460, body: [K.tip('同一个打款账户里，这个流水号已经记在下面这张单上。这一笔没有改动，也没有记成打款。请财务先核对原单和银行流水，不要再转一次。', 'bad'), K.kv([['原来的单号', c.id], ['用户', c.n], ['金额', '¥ ' + K.yuan(c.fen)], ['打款账户', c.from], ['付款流水号', c.slip], ['状态', K.tag(...P.WD[c.st])], c.by && ['处理人', c.by]])], foot: [K.btn('看原单', () => { this.close(); this.go({ st: 'z', k: id }); }, 'plain'), K.btn('知道了', () => this.close())] });
    },
    unk({ id }) {
      const q = asks()[id], c = P.find(id); if (!q) return null;
      return K.sheet(this, { title: '还不知道有没有办成', w: 460, body: [K.tip('没收到「' + P.DO[q.to] + '」的结果。可能已经记上，也可能没有，不能当成失败。先按单号查，查清楚之前不要再转账，也不要退回。', 'wait'), K.kv([['提现单号', id], ['用户', c.n], ['金额', '¥ ' + K.yuan(c.fen)]])], foot: [K.btn('稍后再查', () => this.close(), 'plain'), K.btn('按单号查结果', () => this.find(id))] });
    },
    /* 最后再对一遍：打开时和确认时都重新取这张单，状态变了就不能确认 */
    paid({ id }) {
      const no = this.gone(id, 'p'); if (no) return no;
      const c = P.find(id), b = this.bill(c), ok = () => {
        if (this.run_) return; const now = this.cur().c;
        if (CAN() && P.find(id).st === 'p' && (!now || now.id !== id || !this.ready(now) || !b.no.trim() || !b.slip)) { this.close(); return this.say('这张单变了，请重新核对'); }
        this.put(id, 'p', 'done', { slip: b.no.trim(), from: b.from }, '', '已打款：' + c.n, '已完成，并通知用户');
      };
      return K.sheet(this, { title: '确认已经转出 ' + K.yuan(c.fen) + ' 元？', w: 460, body: [K.kv([['提现单号', c.id], ['转给', c.n + '（' + c.name + '）'], ['渠道', P.KIND[c.m][0] + (c.m === 'card' ? '，' + c.to : '')], ['金额', '¥ ' + K.yuan(c.fen)], ['打款账户', b.from], ['付款流水号', b.no.trim()], ['付款回单', '已上传']]), K.note('确认后不能撤回，会通知用户。')], foot: [K.btn('取消', () => this.close(), 'plain', { disabled: this.busy_ }), K.btn(this.busy_ ? '处理中…' : '确认打款', ok, 'primary', { disabled: this.busy_ })] });
    },
    rej({ id, from, back }) {
      const no = this.gone(id, from); if (no) return no;
      const S = this.state, c = P.find(id), W = back ? ['卡号错误', '户名不符', '收款方无法收款', '其他'] : P.WHY.concat('其他'), why = W.includes(S.why) ? S.why : W[0];
      const ok = () => {
        if (why === '其他' && !(S.more || '').trim()) return this.setState({ re: '请写清楚原因' });
        this.put(id, from, back ? 'back' : 'rej', { why: [why !== '其他' && why, S.more].filter(Boolean).join('。'), note: S.note }, why === '其他' ? '其他，见单子' : why, (back ? '已退回：' : '已驳回：') + c.n, '已通知用户');
      };
      return K.sheet(this, { title: back ? '没转成功，退回零钱' : '驳回这笔提现', w: 460, body: [K.kv([['提现单号', c.id]]), K.note(c.n + '，' + K.yuan(c.fen) + ' 元。钱会退回用户的零钱，请先确认没有付过款。'), K.field({ label: '给用户看的原因', opts: W, value: why, on: v => this.setState({ why: v }) }), K.field({ label: '补充说明（用户能看到）', area: 2, value: S.more, ph: '选填', on: more => this.setState({ more, re: '' }), err: S.re }), K.field({ label: '内部备注（只留在后台）', area: 2, value: S.note, ph: '选填，用户看不到', on: note => this.setState({ note }) })],
        foot: [K.btn('取消', () => this.close(), 'plain', { disabled: this.busy_ }), K.btn(this.busy_ ? '处理中…' : back ? '退回零钱' : '确认驳回', ok, 'danger', { disabled: this.busy_ })] });
    }
  };
}
Page.mount(Component);
