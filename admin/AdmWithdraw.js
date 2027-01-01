// 提现打款：审核 → 打款 → 结束。单子都在 ../shared/payout.js，「宁远」的和 App、网页版是同一张
// 通过、驳回、打款、退回都按单号走 P.act：先排队，轮到了重新取这张单，状态和刚才看到的不一样就不改，让人重新核对。存好并再读一遍以后才说办成了
// 点确认的人跟着这次操作走（q.who）：轮到时换了人，哪怕也有权限，也停下来请现在的人重新确认
// 画面是给谁看的（this.me）也算在内：别处换了人、这个窗口还没更新，点下去同样停住
// 两种「没等到结果」分开处理：刚点完就刷新，记在 ASK 里（只在当前标签页），重开时接着办完这一次；已经知道没收到结果的，记成待查（P.holds，所有窗口共用），只能按单号查，不会当成新的打款再发一次
// 只有财务能处理（Adm.can('payout')），打开和确认时都查；其他身份只能看列表，看不到收款资料
// 每张单自己的流水号、打款账户分开存（bill），换单、切标签、自动跳到下一单都不会串。回单跟着「打款账户加流水号」走（pics）：换了哪一个都要重新上传，原来那张留在原来那一笔，改回去还在
// 弹窗打开时记下是哪一次打款（att）、谁打开的（who）；别处又提交过一次、换了人，弹窗里的确认和勾选都作废
// 看没看到收款码、勾没勾选只对当前这一次打开、当前这个人有效（see、ck、card），离开这张单就清掉，回来要重新看
const P = Payout, av = n => '../assets/avatars/' + n + '.svg';
const IMG = [['ok', '正常'], ['load', '加载中'], ['exp', '已过期'], ['fail', '加载失败'], ['deny', '没有权限']];
const NET = [['ok', '正常'], ['late', '已经记上，结果没传回来'], ['lost', '没有记上，结果没传回来']];
const PIC = [['ok', '马上好'], ['slow', '慢两秒'], ['fail', '上传失败']];
const CHK = [['real', '按系统里的记录'], ['unsure', '仍不明确']];
/* 已经点了确认、还没等到结果的：{ 单号: 这次操作 }。有结果就划掉 */
const ASK = Page.sample.of(Page.mem), asks = () => ASK.get('wdask', {}), ask = (id, v) => { const { [id]: _, ...l } = asks(); ASK.set('wdask', v ? { ...l, [id]: v } : l); };
/* 收款码已申请、还没有结果的那一次 { id, who }。没等到就刷新、换品牌的，回来时补记一条「没等到显示就离开了」 */
const VIEW = { get: () => ASK.get('wdview'), set: v => ASK.set('wdview', v) };
const NOS = l => l.map(s => s.o.slip + '（' + s.o.from + '）').join('、'); // 几条流水写在一起
const END = { a: '', p: '审核已经做完，在等打款。', done: '钱已经转给用户，零钱没有退。', rej: '钱已经退回用户的零钱，只退了一次。', back: '钱已经退回用户的零钱，只退了一次。' };
const SURE_T = '已核对银行流水，上次那笔没有转出', SURE = '请先核对银行流水，再勾选';
let turn = 0; // 每次打开收款码换一个编号
const CAN = () => Adm.can('payout'), BLANK = { no: '', from: '打款账户 B', pics: {} }, FRESH = { see: null, ck: {}, card: '', e: '', ok: '' }; // ok：刚审核通过的那张单，留在画面上，等人选下一步
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) { super(p); this.state = { st: p.start === 'pay' ? 'p' : 'a', k: '', img: 'ok', net: 'ok', up: 'ok', chk: 'real', bill: {}, ...FRESH }; this.vw = null; this.from(p); this.back(); }
  /* 从别的页面点过来：?o=单号 直接打开那张单，属于哪一栏就到哪一栏。回来时（keep）填了一半的流水号和账户还在，只给同一个人 */
  from(p) {
    const bad = p.o && Adm.wrong(), r = p.o && !bad && P.find(p.o); if (r) Object.assign(this.state, { st: { a: 'a', p: 'p' }[r.st] || 'z', k: r.id }); else if (p.o) Object.assign(this.state, { mk: 'wait', msg: bad || '没有找到单号 ' + p.o + '，下面是最新的待办。' });
    const w = p.keep && ASK.get('wdbill', null); ASK.set('wdbill', null); if (w && w.who === Adm.id()) this.state.bill = w.b;
  }
  /* 去看相关的记录。填的流水号和账户先记下，回来接着办 */
  away(f, o, id) { return { href: Adm.to(f, o, Adm.here({ o: id })), onclick: () => ASK.set('wdbill', { who: Adm.id(), b: JSON.parse(JSON.stringify(this.state.bill)) }) }; }
  /* 换了示例品牌：没显示出来的收款码作废，别记到另一个品牌里 */
  moved() { if (this.vw) this.vw.over = 1; super.moved(); }
  again_() { if (!this.busy_) this.componentDidMount(); }
  /* 排队时品牌已经换了、这个窗口还不知道：画面停住，有了结果再画，免得拿另一个品牌的单子来画 */
  flush() { if (!this.busy_ || this.at === Page.sample.id()) super.flush(); else this.waiting = false; }
  demo() { return [['收款码图片', IMG, this.state.img, img => { this.quit(); this.setState({ img, ...FRESH }); }], ['点确认之后', NET, this.state.net, net => this.setState({ net })], ['按单号查结果时', CHK, this.state.chk, chk => this.setState({ chk })], ['上传付款回单', PIC, this.state.up, up => this.setState({ up })]]; }
  /* 当前这张单：所有按钮都从这里取。on 是现在画面上的单号：它在别处处理掉以后不会悄悄换成下一单（lost），免得点到别人的单 */
  cur() { const S = this.state, G = { a: ['a'], p: ['p'], z: ['done', 'rej', 'back'] }, all = P.all(), L = all.filter(r => G[S.st].includes(r.st)), id = S.k || this.on, c = id ? L.find(r => r.id === id) : L[0]; if (c) this.on = c.id; return { all, L, G, c, lost: id && !c && all.find(r => r.id === id) }; }
  /* 这个窗口填的打款信息。没填过、上次打款又查过没有记上的，先放回原来的流水号 */
  bill(c) {
    const w = P.holds()[c.id], d = this.state.bill[c.id], was = w && w.ok ? { no: w.o.slip, from: w.o.from } : {}, b = { ...BLANK, ...was, ...d }, key = P.rec({ slip: b.no, from: b.from });
    const pics = { ...(w && w.ok ? { [P.rec(w.o)]: 'ok' } : {}), ...b.pics }; return { ...b, pics, key, pic: P.plain(b.no) ? pics[key] : '', other: Object.keys(pics).filter(k => k !== key && pics[k] === 'ok').pop() };
  }
  setBill(id, o) { this.setState(s => { const c = P.find(id), b = this.bill(c), was = s.bill[id] || { no: b.no, from: b.from }; return { bill: { ...s.bill, [id]: { ...was, ...o, pics: { ...was.pics, ...o.pics } } }, e: '' }; }); }
  /* 上传回单：记在点的时候那张单、那一笔上。传到一半换了流水号、账户或单子，回来的结果还是记在原来那一笔 */
  upload(c, b) {
    if (!P.plain(b.no)) return this.setState({ e: '先填付款流水号，再上传这一笔的回单' });
    const how = this.state.up, id = c.id, key = b.key, done = st => { this.setBill(id, { pics: { [key]: st } }); const n = this.cur().c; if (st === 'ok') this.say('已上传到 ' + c.n + ' 流水号 ' + b.no.trim() + ' 这一笔'); else if (n && n.id === id) this.setState({ e: '回单没有传上去，请再传一次' }); };
    if (how === 'ok') return done('ok'); this.setBill(id, { pics: { [key]: 'up' } }); this.setState({ up: 'ok' }); Page.sample.later(() => this.at !== Page.sample.id() || done(how === 'slow' ? 'ok' : 'fail'), how === 'slow' ? 2000 : 400);
  }
  go(o) { if (this.busy_ || this.lock_) return; this.quit(); this.on = ''; this.at_ = {}; this.setState({ msg: '', mk: 'ok', ...FRESH, ...o }); }
  close() { if (!this.busy_) super.close(); }
  /* 改一张单。from 是刚才看到的状态，对不上就什么都不改。处理中画面停住、按钮不能再点，有结果了才关弹窗、出提示 */
  put(id, from, to, o, memo, msg, say, who = this.me, att) {
    if (this.run_) return; if (!CAN()) { this.closeAll(); return this.no(Adm.deny); }
    this.send(id, { from, to, o, memo, msg, say, who, sent: Date.now(), net: this.state.net, att, n: P.newId() });
  }
  send(id, q) {
    const brand = Page.sample.id(); this.busy_ = true; ask(id, q);
    this.job(() => P.act(id, q.from, q.to, q.o, q.memo, { who: q.who, net: q.net, att: q.att, n: q.n }), r => {
      this.busy_ = this.redo = false; this.closeAll();
      /* 排到的时候示例品牌已经换了：财务点过确认，不能当成没点过。记回原来的品牌，换回去先查 */
      if (r.away) { this.park(id, q, brand); return this.ask('no', { ...this.no_('示例品牌刚刚换了，没收到这一笔的结果。换回去以后先按单号查，不要再办一次。'), title: '还不知道有没有办成' }); }
      Page.sample.run(brand, () => ask(id));
      if (r.no) return this.no(r.no);
      if (r.wait) return this.open('unk', { id, stop: 1 });
      if (r.moved) return this.open('moved', { id });
      if (r.dup) return this.open('dup', { id: r.dup.id, q: r.dup.held });
      if (r.stop) { this.go({}); return this.open('old', { id }); }
      if (r.lost) { this.setState({ net: 'ok' }); return this.open('unk', { id }); }
      this.on = ''; this.quit(); this.setState(s => ({ k: '', ...FRESH, ok: q.to === 'p' ? id : '', msg: q.to === 'p' ? '' : q.msg, mk: 'ok', bill: { ...s.bill, [id]: undefined } })); if (q.say) this.say(q.say);
    });
    this.still = this.draw(); this.forceUpdate();
  }
  /* 在 brand 里点过确认、没等到结果，现在已经换到别的品牌：马上按原单号记成待查，原来那个品牌的所有窗口都看得到。
   * 先把 sent 去掉，换回来不会自动接着办；待查记上了才划掉，没记上就留着，回来时 back 再记 */
  park(id, q, brand) {
    const at = fn => Page.sample.run(brand, fn); at(() => ask(id, { ...q, sent: 0 }));
    return P.hold(id, q, brand).then(r => at(() => ((r && r.gone) || P.waiting(id)) && ask(id)));
  }
  /* 点了确认，没等到结果就刷新了：确认已经发出去，不能因为刷新就丢掉。重开时按单号核对，已经记上的划掉；刚刚发出、还是同一个人的，接着办完这一次（P.act 会把状态、流水号重新查一遍，不会办两次）；隔久了或换了人就不自动办，记成待查 */
  back() {
    this.keep = []; this.left = VIEW.get();
    /* 换过示例品牌的，不算「刚点完就刷新」，换回来也不接着办，只记成待查 */
    const other = Page.sample.id() ? '' : 'b'; this.far = Page.sample.run(other, () => Object.entries(asks()).map(([id, q]) => (q.sent && ask(id, { ...q, sent: 0 }), [id, q, other])));
    for (const [id, q] of Object.entries(asks())) {
      const c = P.find(id), w = P.waiting(id), again = w && w.left && w.n === q.n; if (!c || (w && !again)) { ask(id); continue; }
      if (P.did(c, q)) { ask(id); this.state.msg = c.n + ' 的「' + P.DO[q.to] + '」已经记上，不用再办一次。'; continue; }
      if (q.sent && !this.redo && q.who === Adm.id() && CAN() && Date.now() - q.sent < 10000 && (again || !q.n || P.open(id, q.n))) this.redo = [id, q]; else if (again) ask(id); else this.keep.push([id, q]);
    }
  }
  componentDidMount() {
    if (this.redo) this.send(...this.redo);
    if (this.left) this.tell(this.left, 'off');
    this.far.forEach(l => this.park(...l));
    this.keep.forEach(([id, q]) => P.hold(id, q).then(r => { if (r && r.no) return; ask(id); if (!r) this.open('old', { id }); this.forceUpdate(); }));
  }
  /* 收款码还没回来就换了人：马上停下，不等图片 */
  componentDidUpdate() { const w = this.vw; if (w && w.open && !w.over && w.who !== Adm.id()) this.seen(w, 'who'); }
  /* 按原单号查。查清了才放开；仍不明确就继续待查。打款没有记上的，流水号留着，银行那边要另外核对 */
  find(id) {
    const how = this.state.chk, who = this.me;
    this.job(() => P.check(id, how, who), r => {
      this.closeAll(); if (r.no) return this.no(r.no); this.setState({ chk: 'real' }); const c = P.find(id), st = { a: 'a', p: 'p' }[c.st] || 'z', q = r.w;
      if (r.gone) return this.go({ st, k: id, msg: '别的窗口已经查清了，现在是「' + P.WD[c.st][0] + '」。请重新核对。', mk: 'wait' });
      if (r.unsure) return this.go({ st, k: id, mk: 'wait', msg: '查过了，还是不能确定「' + P.DO[q.to] + '」有没有记上。先不要动这张单，过一会儿再查，或者先核对银行流水。' });
      if (r.did) { this.setState(s => ({ bill: { ...s.bill, [id]: undefined } })); return this.go({ st, k: id, msg: '查到了：「' + P.DO[q.to] + '」已经记上，现在是「' + P.WD[c.st][0] + '」。不用再办一次。' }); }
      if (r.stop) { this.go({}); return this.open('old', { id }); }
      this.go({ st, k: id, mk: 'wait', msg: '查过了：系统里还没有记上「' + P.DO[q.to] + '」，单子还是「' + P.WD[c.st][0] + '」。' + (q.to === 'done' ? '这不等于银行没有转出，先看银行流水：钱已经转出，就用原来的流水号再确认，不要再转一次；确认没有转出，再去转账。' : q.to === 'p' ? '核对后可以再办一次。' : '零钱没有退。先确认没有付过款，再办一次。') });
    });
  }
  /* 打开收款码：每次一个新的 vw。先记「已申请」，图片真的回来、「已查看」也记上了，才显示。过期、失败、没等到就离开各记各的，一次查看只有一个结果；离开以后才回来的图片不算 */
  look(c, sim = this.state.img) {
    if (this.run_ || sim === 'deny') return; this.quit(); const w = this.vw = { id: c.id, n: ++turn, who: this.me }; this.setState({ see: { id: w.id, n: w.n, who: w.who, st: 'load' }, ck: {}, e: '' });
    this.turn(() => P.view(w.id, '查看收款码', { who: w.who, end: 'open', live: () => !w.over }), r => {
      if (!r.ok) { w.over = 1; return this.lose(w, r); } if (w.over) return this.tell(w, 'off');
      w.open = 1; VIEW.set({ id: w.id, who: w.who }); this.setState({ see: { ...this.state.see, log: 1 } });
      if (sim === 'exp' || sim === 'fail') Page.sample.later(() => this.seen(w, sim), 500); else if (sim !== 'load') this.tl = Page.sample.later(() => this.seen(w, 'fail'), 10000);
    });
  }
  tell(w, end, live) { return P.view(w.id, '查看收款码', { who: w.who, end, live }).then(r => { if (r.ok || r.log) VIEW.set(); return r; }); }
  seen(w, st) {
    if (w.over) return; w.over = 1; clearTimeout(this.tl);
    this.tell(w, st, st === 'ok' ? () => this.vw === w && (this.lock_ = true) : undefined).then(r => {
      this.lock_ = false; if (r.off) return this.tell(w, 'off'); if (this.vw !== w) return;
      if (r.ok && !r.deny) this.setState({ see: { ...this.state.see, st }, ck: {} }); else this.lose(w, r);
    });
  }
  /* 离开这张单、换图片状态、再点一次：上一次还没显示出来的，到此为止 */
  quit() { const w = this.vw; this.vw = null; if (!w || w.over) return; w.over = 1; clearTimeout(this.tl); if (w.open) this.tell(w, 'off'); }
  /* 没记上日志、换了人、单子办完了：不显示 */
  lose(w, r) { if (r.off || (w && this.vw !== w)) return; this.vw = null; this.setState({ see: null, card: '' }); if (r.stop) { this.go({}); return this.open('old', { id: r.now ? r.now.id : w.id }); } this.no(r.no || r.deny); }
  card(c) {
    if (this.state.card === Adm.id()) return this.setState({ card: '' }); const who = this.me, at = this.at_;
    this.turn(() => P.view(c.id, '查看完整卡号', { who, live: () => { const n = this.cur().c; return this.at_ === at && !!n && n.id === c.id && (this.lock_ = true); } }), r => { this.lock_ = false; if (!r.ok) return this.lose(null, r); this.setState({ card: who }); this.say('已显示，已记入操作日志'); });
  }
  /* 现在这个人看到哪一步了 */
  sees(c) { const w = this.state.see; return w && w.id === c.id && w.who === Adm.id() ? w : null; }
  /* 能不能核对：银行卡直接能看；收款码要这张单的图片真的显示出来 */
  ready(c) { const w = this.sees(c); return c.m === 'card' || !!(w && w.st === 'ok' && this.state.img !== 'deny'); }
  stop(c) {
    if (this.ready(c)) return '';
    const w = this.sees(c);
    return this.state.img === 'deny' ? '没有权限看收款码，不能通过' : !w ? '请先查看并核对收款码' : w.st === 'load' ? '收款码还没显示出来，请等一下' : w.st === 'exp' ? '收款码已过期，请重新获取后再核对' : '收款码没有显示出来，请重试后再核对';
  }
  /* 看收款资料：收款码要先按权限打开。看不到图片就不能通过，也不能打款 */
  pay(c) {
    const S = this.state, w = this.sees(c), card = S.card === Adm.id();
    if (!CAN()) return K.state({ kind: 'gray', icon: 'lock', t: '没有权限看收款资料', s: '收款资料只给处理提现的财务看。' });
    if (c.m === 'card') return h('div.po-side', {}, K.kv([['银行', '[用户绑定的银行和开户行]'], ['卡号', h('span', {}, card ? '0000 0000 0000 ' + c.to.replace(/\D/g, '') : '**** **** **** ' + c.to.replace(/\D/g, ''), ' ', h('button.k-link', { type: 'button', onclick: () => this.card(c) }, card ? '隐藏' : '显示完整卡号'), h('small', { style: 'display:block;color:var(--ink-label)' }, card ? '已记入操作日志' : '这次查看会记入操作日志'))], ['户名', c.name + '，和实名一致']]));
    if (S.img === 'deny') return K.state({ kind: 'gray', icon: 'lock', t: '没有权限看收款码', s: '请联系管理员开通「查看提现收款资料」。看不到收款码时，不能通过或打款。' });
    if (!w) return h('div.po-blur', {}, K.icon('qr-code', 40), h('span', {}, P.KIND[c.m][0] + '，查看会记入操作日志'), K.btn('查看收款码', () => this.look(c), 'tint'));
    if (w.st === 'exp' || w.st === 'fail') return K.state({ kind: 'wait', icon: w.st === 'exp' ? 'clock' : 'wifi-off', t: w.st === 'exp' ? '图片链接过期了' : '图片没加载出来', s: w.st === 'exp' ? '为了安全，图片只能看一小会儿。重新获取前，不能通过或打款。' : '看不到收款码时，不能通过或打款。请检查网络后重试。', btns: [K.btn(w.st === 'exp' ? '重新获取' : '重试', () => { this.setState({ img: 'ok' }); this.look(c, 'ok'); })] });
    const ok = w.st === 'ok', no = !!c.codeName, v = this.vw;
    const pic = w.log && v && S.img === 'ok' && P.code(c.m, (c.codeName || c.name).replace(/＊/g, '*'), 200, { key: w.n, onload: e => this.seen(v, e.target.naturalWidth > 0 ? 'ok' : 'fail'), onerror: () => this.seen(v, 'fail') });
    return h('div.po-side', {}, h('div.po-box', { class: ok ? null : 'wait' }, pic, !ok && K.busy('正在加载收款码')), ok && h('div', { style: 'flex:1;min-width:240px;display:flex;flex-direction:column;gap:10px' }, K.kv([['实名认证姓名', c.name], ['收款码姓名', c.codeName || c.name, no], ['应付渠道', P.KIND[c.m][0]]]), no && K.tip('姓名不一致，不能通过。请驳回，让用户换成本人的收款码。', 'bad'),
      c.st === 'a' && !no && [K.agree(!!S.ck.n, n => this.setState({ ck: { ...S.ck, n }, e: '' }), '收款码姓名和实名一致'), K.agree(!!S.ck.c, v => this.setState({ ck: { ...S.ck, c: v }, e: '' }), '渠道正确，图片清楚完整')]));
  }
  view() { if (this.redo) return K.admin({ title: '提现打款', body: K.busy('正在核对刚才确认的那一笔') }); return this.busy_ && this.still || (this.still = this.draw()); }
  /* 这张单的结果还没查到：先查，不给别的按钮 */
  unk(c, L) { const q = P.waiting(c.id), can = CAN(); return h('section.k-card', {}, K.state({ kind: 'wait', icon: 'clock', t: '还不知道「' + P.DO[q.to] + '」有没有办成', s: c.n + '，' + K.yuan(c.fen) + ' 元，单号 ' + c.id + '。没收到结果，可能已经记上，也可能没有。先按单号查，不要再转账，也不要退回。', more: [K.kv(this.whose(q)), can && this.rest(c.id, q.n)], btns: [can && K.btn('按单号查结果', () => this.find(c.id)), L.some(r => r.id !== c.id) && K.btn('先看别的单', () => this.go({ k: L.find(r => r.id !== c.id).id }), 'plain')].filter(Boolean) }), !can && K.note('由财务核对。')); }
  /* 审核通过以后：留着这张单的结果。办理打款只是打开同一张单，不会自动付款 */
  done(r, L) {
    const p = r.st === 'p' && !P.waiting(r.id) && CAN();
    return h('section.k-card', {}, K.state({ kind: 'ok', icon: 'check', t: r.st === 'p' ? '已通过：' + r.n + '，转到「待打款」' : r.n + ' 这张单现在是「' + P.WD[r.st][0] + '」', s: r.st === 'p' ? '钱还没有转，要在网银里转好，再回来确认打款。' : '', more: K.kv([['单号', r.id], ['金额', '¥ ' + K.yuan(r.fen)], ['收款', r.to + '，' + r.name], r.by && ['谁审核的', r.by + '　' + (r.when || '')]]), btns: [L.length > 0 && K.btn('审核下一笔', () => this.go({ st: 'a', k: '' }), p ? 'plain' : 'primary'), p && K.btn('办理这笔打款', () => this.go({ st: 'p', k: r.id }))].filter(Boolean) }));
  }
  /* 这张单还有别的流水号没核清（只在不止一条时说）。skip 是已经写在旁边的那一条 */
  rest(id, skip) { const l = P.slips(id).filter(s => s.n !== skip); return l.length > 0 && K.tip('这张单还有 ' + l.length + ' 条付款流水没核清：' + NOS(l) + '。都要查，查清之前别的单不能用。', 'wait'); }
  whose(q) { return [['谁提交的', Adm.staff(q.who)], ['提交时间', q.at], CAN() && q.o.slip && ['付款流水号', q.o.slip], CAN() && q.o.slip && ['打款账户', q.o.from]]; }
  draw() {
    this.me = Adm.id();
    const S = this.state, H = P.holds(), A = Object.fromEntries(Object.entries(H).filter(([, w]) => !w.ok)), busy = this.busy_, { L, c: at, lost: gone } = this.cur(), can = CAN(), N = Adm.payouts(), okd = S.ok && P.find(S.ok), wait = !okd && [at, gone].find(r => r && A[r.id]), c = wait || okd ? null : at, lost = !wait && !okd && gone, more = Object.keys(A).filter(id => !wait || id !== wait.id), code = c && c.m !== 'card', seen = c && this.ready(c), b = c && this.bill(c);
    const pass = () => {
      if (!CAN()) return this.no(Adm.deny);
      if (c.frz) return this.ask('fz', { title: '零钱已经冻结', text: '要先解冻，才能提现。', info: true });
      const e = this.stop(c) || (c.codeName ? '姓名不一致，不能通过' : code && !(S.ck.n && S.ck.c) ? '请先核对姓名和渠道，并勾选' : '');
      e ? this.setState({ e }) : this.put(c.id, 'a', 'p', {}, '', '已通过：' + c.n + '，转到「待打款」');
    };
    const paid = () => { if (!CAN()) return this.no(Adm.deny); const e = this.stop(c).replace('不能通过', '不能打款') || (!b.no.trim() ? '请填写付款流水号' : b.pic === 'up' ? '回单还在上传，请等一下' : b.pic !== 'ok' ? (b.other ? '流水号或打款账户改过了，请上传现在这一笔的付款回单' : '请上传付款回单') : ''); if (e) return this.setState({ e }); const dup = P.used(b.no, b.from, c.id); this.setState({ sure: '', re: '' }); this.open(dup ? 'dup' : 'paid', { id: dup ? dup.id : c.id, q: dup && dup.held, who: this.me, att: P.att(c.id), key: b.key }); };
    return K.admin({ title: '提现打款', body: [
      Page.solo && K.tip('这个浏览器不能让几个窗口排队，请只在一个窗口里处理提现。', 'wait'),
      more.length > 0 && K.tip('有 ' + more.length + ' 笔还不知道办成没有，查清楚之前不要再转账。', 'wait', h('button.k-link', { type: 'button', onclick: () => { const r = P.find(more[0]); this.go({ st: { a: 'a', p: 'p' }[r.st] || 'z', k: r.id }); } }, '去查')),
      h('div.k-toolbar', {}, h('div.po-tabs', { role: 'tablist' }, [['a', '待审核'], ['p', '待打款'], ['z', '已结束']].map(([k, t]) => h('button', { type: 'button', role: 'tab', 'aria-selected': S.st === k, onclick: () => this.go({ st: k, k: '' }) }, t + '（' + N[k] + '）'))), h('span.k-grow'), h('span', { style: 'color:var(--ink-label)' }, '这一栏合计 ' + K.yuan(L.reduce((a, r) => a + r.fen, 0)) + ' 元')),
      h('div.adm-split', {}, h('section.adm-q', {}, L.map(r => h('button', { type: 'button', key: r.id, 'aria-current': !okd && r === at, onclick: () => (okd || r !== at) && this.go({ k: r.id }) }, K.img(av(r.i), 40), h('span', {}, r.n, h('small', {}, r.at)), h('span.r', {}, K.yuan(r.fen), h('small', { class: r.tip && r.st === 'a' ? 'red' : null }, A[r.id] ? '结果待查' : H[r.id] ? '先核对银行' : r.frz ? '零钱已冻结' : r.st === 'a' ? (r.codeName ? '姓名不一致' : P.KIND[r.m][0]) : P.WD[r.st][0])))), !L.length && h('p.k-empty', {}, '都处理完了')),
        h('div.adm-d', { key: c ? c.id : 'none' }, S.msg && K.tip(S.msg, S.mk || 'ok'), okd && this.done(okd, L), wait && this.unk(wait, L), lost && h('section.k-card', {}, K.state({ kind: 'wait', icon: 'clock', t: '这张单刚刚在别处处理过', s: lost.n + '，' + K.yuan(lost.fen) + ' 元，单号 ' + lost.id + '。现在是「' + P.WD[lost.st][0] + '」。', btns: [K.btn('看这张单', () => this.go({ st: { a: 'a', p: 'p' }[lost.st] || 'z', k: lost.id }), 'plain'), L.length > 0 && K.btn('看下一单', () => this.go({ k: '' }))] })), c && [
          K.card(h('div', { style: 'display:flex;align-items:center;gap:16px' }, h('div', { style: 'flex:1' }, h('span', { style: 'color:var(--ink-label)' }, '提现金额'), h('div.adm-big', {}, '¥ ' + K.yuan(c.fen)), h('span', { style: 'color:var(--ink-label)' }, c.n + '，单号 ' + c.id + '。' + (S.st === 'z' ? '单子已经结束' : '不收手续费，这笔钱已经冻结'))), h('a.k-link', this.away('AdmUsers', { id: c.u }, c.id), '查看用户'))),
          can && H[c.id] && K.tip('上次「确认打款」查过了，系统里没有记上，银行有没有转出还不知道。' + Adm.staff(H[c.id].who) + '提交，' + H[c.id].o.from + '，流水号 ' + H[c.id].o.slip + '。已经转出，就用这个流水号确认；要换流水号或退回，先核对清楚那笔没有转出。', 'wait'), can && H[c.id] && this.rest(c.id, H[c.id].n),
          S.st === 'z' ? h('section.k-card', {}, h('b', {}, '处理结果'), K.kv([['状态', K.tag(...P.WD[c.st])], ['收款方式', c.to], ['收款人', c.name], c.slip && ['付款流水号', c.slip], c.from && ['打款账户', c.from], c.why && ['给用户的原因', c.why], c.note && ['内部备注', c.note], c.by && ['处理人', c.by], c.when && ['处理时间', c.when]]), code && K.note('已结束的提现只保留文字记录，不能再看收款码。'))
            : h('section.k-card', {}, h('b', {}, S.st === 'a' ? '第一步：审核' : '第二步：打款'), S.st === 'a' && c.frz && K.tip('零钱已经冻结，解冻以后才能通过。' + (Fz.wait(c.u).some(r => r.c[1].t === '解冻') ? '解冻申请在等财务主管处理。' : '还没有人申请解冻。'), 'wait'), S.st === 'a' && K.kv([['钱从哪来', c.src], ['以前提现', c.old], ['系统提示', c.tip || '没有异常', !!c.tip && !c.tip.includes('重新提交')]]), h('b', {}, '收款资料'), this.pay(c),
              S.st === 'p' && can && h('div.adm-2', {}, h('label', {}, '从哪个账户打款', K.select('从哪个账户打款', b.from, ['打款账户 B', '收款账户 A'], from => this.setBill(c.id, { from }))), h('label', {}, '付款流水号', K.input('付款流水号', b.no, no => this.setBill(c.id, { no }), { ph: '转账成功后，抄过来' }))), S.st === 'p' && can && h('div', {}, K.btn(b.pic === 'ok' ? '付款回单已上传' : b.pic === 'up' ? '正在上传…' : '上传付款回单', () => this.upload(c, b), 'plain', { disabled: b.pic === 'up' }), b.pic !== 'ok' && b.other && h('small', { style: 'display:block;margin-top:6px;color:var(--ink-label)' }, '原来的回单留在流水号 ' + b.other.split('|')[1] + '（' + b.other.split('|')[0] + '）那一笔。现在这一笔要另外上传。')), S.st === 'p' && can && K.note('同一个打款账户，一个流水号只能记在一张单上。'),
              K.err(S.e), !can ? K.note('审核、打款、驳回和退回由财务处理。') : h('div.k-btns.end', {}, S.st === 'a' ? [K.btn('驳回', () => this.rej(c), 'plain', { disabled: busy }), c.frz ? h('a.k-btn.primary', this.away('AdmFreeze', { u: c.u }, c.id), '看冻结申请') : K.btn(busy ? '处理中…' : '审核通过', pass, 'primary', { 'aria-disabled': !seen || !!c.codeName, disabled: busy })] : [K.btn('没转成功', () => this.rej(c, 1), 'plain'), K.btn('已经转好，确认打款', paid, 'primary', { 'aria-disabled': !seen })]))]))] });
  }
  rej(c, back) { if (!CAN()) return this.no(Adm.deny); this.setState({ why: '', more: '', note: '', re: '', sure: '' }); this.open('rej', { id: c.id, from: c.st, back, who: this.me, att: P.att(c.id) }); }
  /* 上次那笔打款银行有没有转出还不知道：换流水号或退回之前要勾选 */
  sure(odd, key) { const S = this.state; return odd && [K.tip((odd.length > 1 ? '以前提交过 ' + odd.length + ' 个流水号：' : '上次提交过流水号 ') + NOS(odd) + '，银行有没有转出还不知道。', 'wait'), K.agree(S.sure === key, on => this.setState({ sure: on ? key : '', re: '' }), odd.length > 1 ? '已核对银行流水，这 ' + odd.length + ' 笔都没有转出' : SURE_T), K.err(S.re === SURE && S.re)]; }
  no(text) { this.ask('no', this.no_(text)); }
  /* 弹窗开着的时候单子变了、或者没有权限了：换成说明，原来的按钮不再出现 */
  gone(id, from, who, att) {
    if (this.busy_) return null;
    const swap = who && CAN() && Adm.other(who); if (swap) return K.sheet(this, { title: '没有生效', w: 460, body: K.state({ kind: 'wait', icon: 'lock', t: '操作的人换了', s: swap }), foot: K.btn('知道了', () => this.close()) });
    const c = P.find(id), quit = () => this.close();
    if (!CAN()) return K.sheet(this, { title: '没有生效', w: 460, body: K.state({ kind: 'wait', icon: 'lock', t: '现在不能操作', s: Adm.deny }), foot: K.btn('知道了', quit) });
    if (P.waiting(id)) return this.layers.unk.call(this, { id, stop: 1 });
    if (c && c.st === from && att !== undefined && att !== P.att(id)) return this.layers.moved.call(this, { id });
    if (c && c.st === from) return null;
    const at = c && { a: 'a', p: 'p' }[c.st] || 'z';
    return K.sheet(this, { title: '这张单已经变了', w: 460, body: [K.tip('刚刚在别处处理过，这次没有改动。' + (c ? END[c.st] : '') + '请重新核对。', 'wait'), c && K.kv([['提现单号', c.id], ['用户', c.n], ['金额', '¥ ' + K.yuan(c.fen)], ['现在的状态', K.tag(...P.WD[c.st])], c.slip && ['付款流水号', c.slip], c.by && ['处理人', c.by], c.when && ['处理时间', c.when]])], foot: [K.btn('关闭', quit, 'plain'), c && K.btn('重新核对', () => { quit(); this.go({ st: at, k: c.id }); })] });
  }
  layers = {
    old({ id }) { return this.gone(id, ''); },
    /* 流水号已经记在另一张单上（id 是那张，q 是那张单上还没核清的那一条）。这一笔不动 */
    dup({ id, q }) {
      const c = P.find(id), w = !c.slip && q && P.slips(id).find(s => s.n === q.n), o = c.slip ? c : w && w.o; if (!o) return K.sheet(this, { title: '那张单刚刚查清了', w: 460, body: K.tip('这一笔没有改动。请重新核对，再确认一次。', 'wait'), foot: K.btn('知道了', () => this.close()) });
      return K.sheet(this, { title: w ? '这个流水号还在待查' : '这个流水号用过了', w: 460, body: [K.tip(w ? '同一个打款账户里，这个流水号已经填在下面这张单上，那张单还没查清。这一笔没有改动，也没有记成打款。请先查清那张单，不要再转一次。' : '同一个打款账户里，这个流水号已经记在下面这张单上。这一笔没有改动，也没有记成打款。请财务先核对原单和银行流水，不要再转一次。', 'bad'), K.kv([['原来的单号', c.id], ['用户', c.n], ['金额', '¥ ' + K.yuan(c.fen)], ['打款账户', o.from], ['付款流水号', o.slip], ['状态', w ? K.tag('结果待查', 'wait') : K.tag(...P.WD[c.st])], (w || c.by) && ['处理人', w ? Adm.staff(w.who) : c.by]])], foot: [K.btn('看原单', () => { this.close(); this.go({ st: { a: 'a', p: 'p' }[c.st] || 'z', k: id }); }, 'plain'), K.btn('知道了', () => this.close())] });
    },
    /* stop：这个窗口又想办，被拦住了 */
    unk({ id, stop }) {
      const q = P.waiting(id), c = P.find(id); if (this.run_) return this.unk_ || null; if (!CAN()) return this.gone(id, '');
      if (!q) return K.sheet(this, { title: '已经查清了', w: 460, body: [K.tip('别的窗口刚刚查清了这张单。请重新核对。', 'wait'), K.kv([['提现单号', id], ['用户', c.n], ['现在的状态', K.tag(...P.WD[c.st])]])], foot: K.btn('重新核对', () => { this.close(); this.go({ st: { a: 'a', p: 'p' }[c.st] || 'z', k: id }); }) });
      return this.unk_ = K.sheet(this, { title: '还不知道有没有办成', w: 460, body: [K.tip((stop ? '这张单正在待查，这次没有改动。' : '') + '没收到「' + P.DO[q.to] + '」的结果。可能已经记上，也可能没有，不能当成失败。先按单号查，查清楚之前不要再转账，也不要退回。', 'wait'), K.kv([['提现单号', id], ['用户', c.n], ['金额', '¥ ' + K.yuan(c.fen)], ...this.whose(q)]), this.rest(id, q.n)], foot: [K.btn('稍后再查', () => this.close(), 'plain'), K.btn('按单号查结果', () => this.find(id))] });
    },
    /* 弹窗开着时，这张单又提交过一次打款：原来的勾选和确认都不算 */
    moved({ id }) {
      const c = P.find(id), w = P.holds()[id];
      return K.sheet(this, { title: '打款记录变了', w: 460, body: [K.tip('这张单刚刚又提交过一次打款，这次没有改动。刚才的核对是对上一次的，请按现在的记录重新核对。', 'wait'), K.kv([['提现单号', id], ['用户', c.n], ['金额', '¥ ' + K.yuan(c.fen)], w && ['现在的流水号', w.o.slip], w && ['打款账户', w.o.from], w && ['谁提交的', Adm.staff(w.who)], w && ['提交时间', w.at]]), w && this.rest(id, w.n)], foot: K.btn('重新核对', () => { this.close(); this.setState(s => ({ bill: { ...s.bill, [id]: undefined }, sure: '', re: '' })); this.go({ st: { a: 'a', p: 'p' }[c.st] || 'z', k: id }); }) });
    },
    /* 最后再对一遍：打开时和确认时都重新取这张单，状态变了就不能确认 */
    paid({ id, who, att, key }) {
      const no = this.gone(id, 'p', who, att); if (no) return no;
      const S = this.state, c = P.find(id), b = this.bill(c), odd = P.odd(id, 'done', { slip: b.no, from: b.from }), sk = P.sureOf(id, 'done', { slip: b.no, from: b.from }), ok = () => {
        if (this.run_) return; if (odd && S.sure !== sk) return this.setState({ re: SURE }); const now = this.cur().c;
        if (CAN() && P.find(id).st === 'p' && (!now || now.id !== id || !this.ready(now) || b.key !== key || b.pic !== 'ok')) { this.close(); return this.say('这张单变了，请重新核对'); }
        this.put(id, 'p', 'done', { slip: b.no.trim(), from: b.from, sure: S.sure, pic: key }, '', '已打款：' + c.n, '已完成，并通知用户', who, att);
      };
      return K.sheet(this, { title: '确认已经转出 ' + K.yuan(c.fen) + ' 元？', w: 460, body: [K.kv([['提现单号', c.id], ['转给', c.n + '（' + c.name + '）'], ['渠道', P.KIND[c.m][0] + (c.m === 'card' ? '，' + c.to : '')], ['金额', '¥ ' + K.yuan(c.fen)], ['打款账户', b.from], ['付款流水号', b.no.trim()], ['付款回单', b.pic === 'ok' ? '已上传，和这个流水号、账户是同一笔' : '还没有上传']]), this.sure(odd, sk), K.note('确认后不能撤回，会通知用户。')], foot: [K.btn('取消', () => this.close(), 'plain', { disabled: this.busy_ }), K.btn(this.busy_ ? '处理中…' : '确认打款', ok, 'primary', { disabled: this.busy_ })] });
    },
    rej({ id, from, back, who, att }) {
      const no = this.gone(id, from, who, att); if (no) return no;
      const S = this.state, c = P.find(id), W = back ? ['卡号错误', '户名不符', '收款方无法收款', '其他'] : P.WHY.concat('其他'), why = W.includes(S.why) ? S.why : W[0], odd = back && P.odd(id, 'back', {}), sk = P.sureOf(id, 'back');
      const ok = () => {
        if (odd && S.sure !== sk) return this.setState({ re: SURE });
        if (why === '其他' && !(S.more || '').trim()) return this.setState({ re: '请写清楚原因' });
        this.put(id, from, back ? 'back' : 'rej', { why: [why !== '其他' && why, S.more].filter(Boolean).join('。'), note: S.note, sure: S.sure }, why === '其他' ? '其他，见单子' : why, (back ? '已退回：' : '已驳回：') + c.n, '已通知用户', who, att);
      };
      return K.sheet(this, { title: back ? '没转成功，退回零钱' : '驳回这笔提现', w: 460, body: [K.kv([['提现单号', c.id]]), K.note(c.n + '，' + K.yuan(c.fen) + ' 元。钱会退回用户的零钱，请先确认没有付过款。'), this.sure(odd, sk), K.field({ label: '给用户看的原因', opts: W, value: why, on: v => this.setState({ why: v }) }), K.field({ label: '补充说明（用户能看到）', area: 2, value: S.more, ph: '选填', on: more => this.setState({ more, re: '' }), err: S.re === SURE ? '' : S.re }), K.field({ label: '内部备注（只留在后台）', area: 2, value: S.note, ph: '选填，用户看不到', on: note => this.setState({ note }) })],
        foot: [K.btn('取消', () => this.close(), 'plain', { disabled: this.busy_ }), K.btn(this.busy_ ? '处理中…' : back ? '退回零钱' : '确认驳回', ok, 'danger', { disabled: this.busy_ })] });
    }
  };
}
Page.mount(Component);
