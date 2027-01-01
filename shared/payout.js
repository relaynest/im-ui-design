/*
 * 提现：收款资料和提现单。App 和后台共用同一份示例，用户提交后后台能看到，后台驳回后用户能看到原因。
 *
 * 收款资料状态：none 没添加 / wait 等待生效 / ok 可用 / stale 实名变更，要重新绑定
 * 提现单状态：a 待审核 / p 待打款 / done 已打款 / rej 已驳回 / back 打款失败，已退回
 * 只能这样走：a → p 或 rej，p → done 或 back。结束的单不能再动，钱也只退一次。
 * 后台的每一步都走 Payout.act(单号, 看到的状态, 改成什么, { slip 流水号, from 打款账户, why, note, sure 已核对银行流水（Payout.sureOf）, pic 回单是哪一条打款记录的（Payout.rec） }, 记进日志的原因, { who 点确认的人, att 打开时是哪一次打款 })，返回 Promise。
 * 先排队（Page.turn），轮到了再重新查权限、是不是同一个人、品牌、待查、原单、状态和流水号，然后把单子、零钱、账单和操作日志一起写进去。结果是下面几种，除了 ok 都没有改动：
 *   { ok } 办成了  { stop, now } 和看到的不一样，now 是最新的那张  { dup } 流水号已经记在这张单上，或正在这张单上待查  { wait } 这张单正在待查  { moved } 别处又提交过一次打款，要重新核对  { no } 不能办的原因
 * 同一个品牌、同一个打款账户，一个流水号只能记在一张单上。别的品牌、别的账户不管。
 * 日志只写单号、金额、状态和尾号，不写完整卡号、完整流水号、收款码和回单。
 * 甲、乙两个示例品牌各有各的提现单和收款资料。
 * 提现不收手续费。等待时长、单笔上限都是配置示例。
 */
(function () {
  const ACC = { card: { st: 'ok', n: '工商银行 储蓄卡', tail: '6021' }, wx: { st: 'ok', name: '宁*' }, ali: { st: 'none' } };
  const KIND = { card: ['银行卡', 'bank-card'], wx: ['微信收款码', 'qr-code'], ali: ['支付宝收款码', 'qr-code'] };
  const ST = { none: ['未添加', 'none'], wait: ['等待生效', 'wait'], ok: ['可用', 'ok'], stale: ['需要重新绑定', 'bad'] };
  const WD = { a: ['待审核', 'wait'], p: ['待打款', 'info'], done: ['已打款', 'ok'], rej: ['已驳回', 'bad'], back: ['已退回零钱', 'none'] };
  const S = Acct.S, NEXT = { a: ['p', 'rej'], p: ['done', 'back'] }, held = st => ['a', 'p', 'done'].includes(st); // 这几种状态钱已经从零钱里扣出去
  const DO = { p: '通过提现', rej: '驳回提现', done: '确认打款', back: '退回提现' }, plain = x => String(x || '').normalize('NFKC').replace(/\s/g, '').toUpperCase(), tail = x => { const t = plain(x); return t.slice(t.length - Math.min(4, t.length >> 1)) || '＊'; };
  const day = at => { const t = String(at).replace('今天', '12-28'); return t.startsWith('12-28') ? t : ''; }; // 日志时间排在提交之后；前一天的单不用
  const same = (a, b) => plain(a.slip) === plain(b.slip) && a.from === b.from, guard = who => (!Adm.can('payout') ? Adm.deny : Adm.other(who));
  /* 核对这张单，dry 只核对不写。都在排队里调用 */
  const step = (id, from, to, { sure, pic, ...o }, memo, dry) => {
    const r = Payout.find(id); if (!r || r.st !== from || !(NEXT[from] || []).includes(to)) return { stop: 1, now: r };
    if (to === 'p' && (r.frz || r.codeName)) return { no: r.frz ? '零钱已经冻结，要先解冻，才能提现。' : '姓名不一致，不能通过。' };
    if (to === 'done') { if (!plain(o.slip) || !o.from) return { no: '请填写付款流水号和打款账户。' }; const dup = Payout.used(o.slip, o.from, id); if (dup) return { dup }; if (pic !== undefined && pic !== Payout.rec(o)) return { no: '付款回单和现在填的流水号、打款账户不是同一笔。这次没有改动，请上传这一笔的回单。' }; }
    const odd = Payout.odd(id, to, o); if (odd && sure !== Payout.sureOf(id, to, o)) return { no: '上次那笔打款没收到结果。要换流水号或退回，先核对银行流水，确认上次那笔没有转出。这次没有改动。' };
    if (dry) return { ok: 1 };
    const back = held(from) && !held(to), when = Adm.log(DO[to], id, [r.n + '，' + K.yuan(r.fen) + ' 元，' + WD[from][0] + ' → ' + WD[to][0], to === 'done' && o.from + '，流水号尾号 ' + tail(o.slip), odd && (odd.length > 1 ? '已核对之前 ' + odd.length + ' 笔都没有转出' : '已核对上次那笔没有转出'), back && memo && '原因：' + memo, back && '钱退回零钱', '结果：成功'].filter(Boolean).join('。'), undefined, day(r.at)), n = { ...o, by: Adm.who, when, st: to };
    if (!r.mine) S.set('wdq', { ...S.get('wdq', {}), [id]: { ...S.get('wdq', {})[id], ...n } });
    else {
      if (Payout.req().id === id) S.set('wd', { ...Payout.req(), ...n }); else S.set('wds', S.get('wds', []).map(x => (x.id === id ? { ...x, ...n } : x)));
      if (back) Acct.move(r.fen);
    }
    free(id); return { ok: 1 };
  };
  const free = id => { const { [id]: w, ...l } = Payout.holds(); if (w) S.set('wdwait', l); };
  /* more 是这张单以前提交过、还没核清的流水（见 holds）。left 是别的窗口补记的：prev 留着补记之前的样子，原来那个人刷新回来接着办时放回去 */
  const hold = (id, { from, to, o, who, n }, more = [], left) => {
    const r = Payout.find(id); if (!r) return false; const p = to === 'done' ? { slip: o.slip, from: o.from } : {}, { prev: _, ...prev } = Payout.holds()[id] || {};
    const at = Adm.log('提现结果待查', id, r.n + '，' + K.yuan(r.fen) + ' 元，「' + DO[to] + '」没收到结果' + (p.slip ? '，' + p.from + '，流水号尾号 ' + tail(p.slip) : '') + '。结果：等按单号核对', who, day(r.at));
    put(id, { n: n || newId(), from, to, o: p, who, at, ...(more.length && { more }), ...(left && { left, prev: prev.n ? prev : 0 }) }); return true;
  };
  const put = (id, w) => { const { [id]: _, ...l } = Payout.holds(); S.set('wdwait', w ? { ...l, [id]: w } : l); };
  /* 关了窗口的、换了品牌的那一次：这张单没在待查，就记成待查，以前没核清的流水接着留。正为别的一次待查，先把流水号挂在这张单上（wait，别的单不能用），等那次查清再轮到它。返回 1 记上了或不用记  2 先挂着 */
  const late = (id, q, left) => {
    const c = Payout.find(id), w = Payout.holds()[id], me = { n: q.n, o: q.o, who: q.who }; if (!c || c.st !== q.from || (w && w.n === q.n)) return 1;
    const more = Payout.slips(id).filter(s => s.n !== q.n && !(q.to === 'done' && same(s.o, q.o)));
    if (!w || w.ok) return hold(id, q, more, left) ? 1 : 2;
    if (q.to === 'done' && !Payout.slips(id).some(s => s.n === q.n)) put(id, { ...w, more: [...(w.more || []), { ...me, wait: 1 }] }); return 2;
  };
  /* 点了确认、还没有结果的，每一次单独存一条：im-ui-demo-wd/品牌/单号/第几次。点确认的那一刻就存（TRY.on），不用等排队；有了结果才拿掉（TRY.off）。
   * 每个窗口一打开就占着一把自己的锁（im-ui-demo-wd-at/窗口），记录里的 w 写着是哪个窗口办的。窗口关了锁就放开，这一条却还在，说明不知道有没有办成：别的窗口看到（或者下次打开后台时）就记成待查，只记一次。
   * 一定要先占到锁再写记录：写了记录才去占，中间有空当，开着的窗口会被当成已经关了
   * 不和别的数据存在一起，免得两个窗口同时写，互相盖掉 */
  const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7), locks = navigator.locks, AT = 'im-ui-demo-wd-at/', me = newId(), seen = {};
  let here = !locks, wait; const open = () => wait || (wait = new Promise(y => { const go = () => { here = true; y(); }; locks.request(AT + me, () => { go(); return new Promise(() => {}); }).catch(go); }));
  const TRY = {
    key: (b, id, n) => 'im-ui-demo-wd/' + (b || 'a') + '/' + id + '/' + n,
    all() { try { return Object.keys(localStorage).filter(k => k.startsWith('im-ui-demo-wd/')).map(k => { const [, b, id, n] = k.split('/'); return { k, b: b === 'a' ? '' : b, id, q: { ...JSON.parse(localStorage.getItem(k)), n } }; }); } catch (e) { return []; } },
    has: k => { try { return localStorage.getItem(k) !== null; } catch (e) { return false; } },
    write(k, q) { try { localStorage.setItem(k, JSON.stringify({ ...q, w: me })); } catch (e) { /* 浏览器不让存，就只有这个窗口自己知道 */ } },
    /* 页面刚打开、锁还没占到就点的，等占到再写，写好了才去排队 */
    on(k, q) { if (here) return TRY.write(k, q); return open().then(() => TRY.write(k, q)); },
    /* 这个窗口不再办这一次。keep：还没记成待查，那一条先留着，w 去掉，谁都可以补记 */
    off(k, keep) { if (!keep) return TRY.drop(k); const t = TRY.all().find(t => t.k === k); if (t) try { localStorage.setItem(k, JSON.stringify({ ...t.q, w: '' })); } catch (e) { /* 同上 */ } },
    drop(k) { try { localStorage.removeItem(k); } catch (e) { /* 同上 */ } },
    /* 办的窗口已经不在了的。锁还占着，说明还开着，不算 */
    async dead() { const l = []; for (const t of TRY.all()) if (!t.q.w || (t.q.w !== me && (!locks || await locks.request(AT + t.q.w, { mode: 'shared', ifAvailable: true }, x => !!x)))) l.push(t); return l; },
    /* 在排队里调用：记成待查。返回真，那一条就可以拿掉；先挂着的还要留 */
    settle: t => Page.sample.run(t.b, () => late(t.id, t.q, 1) === 1),
    /* 补记。轮到时对方其实还在，就不动，接着等（watch）。先留着的（keep）不用再等，查清上一次以后会再补 */
    async sweep(more = 5, calm = 1) {
      if (!(await TRY.dead()).length) return TRY.watch(); const r = await Page.turn(l => { const done = l.filter(t => TRY.settle(t)); return { l: done, keep: l.filter(t => !done.includes(t)) }; }, TRY.dead, calm);
      if (r.no) { if (more) setTimeout(TRY.sweep, 1000, more - 1, calm); return; } r.l.forEach(t => TRY.drop(t.k)); r.keep.forEach(t => { seen[t.k] = 1; }); if (r.l.length && Page.now) Page.now.forceUpdate(); TRY.watch();
    },
    /* 别的窗口正在办的：等它关掉。关掉时那一条还在，就是没等到结果 */
    watch() { if (locks) TRY.all().filter(t => t.q.w !== me && !seen[t.k] && !seen[t.q.w]).forEach(({ k, q: { w } }) => { if (!w) { seen[k] = 1; return TRY.sweep(); } seen[w] = 1; locks.request(AT + w, { mode: 'shared' }, () => {}).then(() => { delete seen[w]; if (TRY.all().some(t => t.q.w === w)) TRY.sweep(); }).catch(() => {}); }); }
  };
  if (/\/admin\//.test(location.pathname)) { if (locks) open(); addEventListener('load', () => TRY.sweep(5, 2)); addEventListener('storage', e => { if (e.newValue && String(e.key).startsWith('im-ui-demo-wd/')) TRY.watch(); }); }
  /* 后台示例：其他用户的提现单 */
  const OTHERS = [
    { id: 'TX20261227223814052', u: 'gaoshou_z', n: '高手张', i: 'bamboo', at: '12-27 22:38', fen: 980000, m: 'card', to: '银行卡 8830', name: '张＊＊', src: '近 7 天收到 63 人转账，多为 800 元', old: '5 笔，共 36,400.00 元', tip: '短时间内多笔同额收款，又被 6 人举报', frz: 1 },
    { id: 'TX20261228091006318', u: 'laozhou', n: '周建', i: 'sail', at: '12-28 09:10', fen: 1200000, m: 'wx', to: '微信收款码', name: '周＊', src: '本人充值 15,000.00 元', old: '3 笔，都已到账' },
    { id: 'TX20261228092641770', u: 'tanwm', n: 'Tan Wei Ming', i: 'tea', at: '12-28 09:26', fen: 1050000, m: 'ali', to: '支付宝收款码', name: 'T＊＊ W＊＊ M＊＊＊', src: '群收款和转账', old: '8 笔，都已到账' },
    { id: 'TX20261228094127905', u: 'anran_01', n: '安然', i: 'persimmon', at: '12-28 09:41', fen: 300000, m: 'wx', to: '微信收款码', name: '安＊', codeName: '李＊', src: '本人充值', old: '2 笔，都已到账', tip: '收款码上的姓名和实名不一致' },
    { id: 'TX20261228100233146', u: 'xiaoyu_lin', n: '林晓雨', i: 'cat', at: '12-28 10:02', fen: 146000, m: 'card', to: '银行卡 5518', name: '林＊＊', src: '红包和转账', old: '4 笔，都已到账' },
    { id: 'TX20261228084711903', u: 'he-shifu', n: '何建军', i: 'tea', at: '12-28 08:47', fen: 200000, m: 'card', to: '银行卡 3306', name: '何＊＊' },
    { id: 'TX20261228085920477', u: 'ahmadfaiz', n: 'Ahmad Faiz', i: 'sail', at: '12-28 08:59', fen: 120000, m: 'ali', to: '支付宝收款码', name: 'A＊＊＊＊ F＊＊＊' },
    { id: 'TX20261227162008631', u: 'sunian', n: '苏念', i: 'orchid', at: '12-27 16:20', fen: 100000, m: 'wx', to: '微信收款码', name: '苏＊', slip: '0000 1227 0021', from: '打款账户 B' }].map(r => ({ ...r, st: Adm.PAYS[r.id] }));
  const Payout = {
    KIND, ST, WD, DO, plain, WAIT: '24 小时', MAX: 5000000, get BAL() { return Acct.bal(); },
    WHY: ['收款人姓名与实名认证姓名不一致', '收款码看不清，请重新上传', '收款码渠道不对，请换对应的收款码', '银行卡无法收款', '需要补充资金来源说明'],
    acc: k => { const a = { ...ACC, ...S.get('payacc', {}) }; return k ? a[k] : a; },
    setAcc(k, o) { S.set('payacc', { ...S.get('payacc', {}), [k]: { ...Payout.acc(k), ...o } }); },
    drop(k) { S.set('payacc', { ...S.get('payacc', {}), [k]: { st: 'none' } }); },
    label: k => { const a = Payout.acc(k); return k === 'card' ? a.n + '（' + a.tail + '）' : KIND[k][0]; },
    req: () => S.get('wd', Acct.WD0),
    /* 提现页记住选的收款方式，只在当前标签页有效 */
    pick: Page.sample.of(Page.mem),
    /* 演示面板用：直接把我这张单改成某个状态，零钱跟着对上 */
    set(o) { S.load(); const { slip, from, note, by, when, ...r } = Payout.req(), n = { ...r, ...o }; S.set('wd', n); if (held(r.st) !== held(n.st)) Acct.move(held(r.st) ? r.fen : -r.fen); free(n.id); TRY.all().filter(t => t.id === n.id && t.b === Page.sample.id()).forEach(t => TRY.drop(t.k)); },
    /* 我的提现单，新的在前 */
    mine: () => [Payout.req()].concat(S.get('wds', [])),
    /* 后台看到的全部提现单：示例里其他人的，加上我的（mine） */
    all() { S.load(); const q = S.get('wdq', {}); const f = r => (window.Dir ? { frz: Dir.user(r.u).frz ? 1 : 0 } : {}); return OTHERS.map(r => ({ ...r, ...f(r), ...q[r.id] })).concat(Payout.mine().map(r => ({ u: 'ningyuan_88', n: '宁远', i: 'koi', m: r.k, src: '本人充值、红包', old: '3 笔，都已到账', tip: r.again ? '上次驳回后重新提交' : '', ...r, name: '宁＊', mine: 1 }))); },
    find: id => Payout.all().find(r => r.id === id),
    /* 待查的单：点了确认，没收到结果。按品牌和单号存一份，所有窗口都看得到，关掉窗口也还在。{ 单号: { n 第几次（每次都不一样，同一个流水号再试一次也算新的）, from 原来的状态, to 要改成的, o { slip, from }, who 谁点的, at 时间, ok, left 办的窗口关了、由别的窗口记的 } }
     * 没有 ok：还没查清，这张单谁都不能再办，流水号也不能给别的单用。ok：打款查过了，系统里没有记上，但银行有没有转出去还不知道，所以流水号继续留着，要换流水号或退回得先勾选核对过银行
     * more：同一张单以前提交过、也没核清的流水 [{ n, o, who, wait 还没轮到按单号查 }]，和上面那条一样留着。单子办完、退回，或者勾选核对过，才一起放开 */
    holds() { S.load(); return S.get('wdwait', {}); },
    waiting: id => { const w = Payout.holds()[id]; return w && !w.ok ? w : null; },
    /* 这张单每一条没核清的流水：现在这条，加上 more */
    slips: id => { const w = Payout.holds()[id]; return !w ? [] : [...(w.to === 'done' ? [{ n: w.n, o: w.o, who: w.who, at: w.at, ...(!w.ok && { wait: 1 }) }] : []), ...(w.more || [])]; },
    /* 打款查过、系统里没有记上的单：除了这次要用的流水号，还有哪几条没核清。有就返回这几条，要先勾选核对过银行（sure），没有是 null */
    odd: (id, to, o) => { const w = Payout.holds()[id], l = w && w.ok ? Payout.slips(id).filter(s => !(to === 'done' && same(s.o, o))) : []; return l.length ? l : null; },
    /* 这张单没收到结果的打款是哪几次，没有就是空。打开确认框时记下来，确认时再对一遍（act 的 att） */
    att: id => { const w = Payout.holds()[id]; return w ? [w.n, ...(w.more || []).map(s => s.n)].join('+') : ''; },
    /* 一条打款记录：打款账户加流水号。回单只认这一条，换了账户或流水号就是另一条 */
    rec: o => o.from + '|' + plain(o.slip),
    /* 「已核对银行流水」只对这一下有效：品牌、单号、哪几次打款、原来的账户和流水、现在的人、要做什么、新的账户和流水，有一项变了就不算 */
    sureOf: (id, to, o = {}) => { const w = Payout.holds()[id]; return w ? [Page.sample.id() || 'a', id, Payout.att(id), Payout.slips(id).map(s => Payout.rec(s.o)).join('+'), Adm.id(), to, to === 'done' ? Payout.rec(o) : ''].join('/') : ''; },
    /* 单子现在是不是就是当时要改成的样子。打款还要对上流水号和打款账户 */
    did: (c, q) => c.st === q.to && (q.to !== 'done' || same(c, q.o)),
    /* 这个流水号在同一个打款账户里已经记在哪张单上、或者在哪张单上还没核清（带 held，就是那一条），没有就是 undefined。只在当前品牌里找，别的账户不算 */
    used(no, from, id) {
      if (!plain(no)) return; const l = Payout.all().filter(r => r.id !== id), o = { slip: no, from }, hit = r => Payout.slips(r.id).find(s => same(s.o, o)), r = l.find(r => r.slip && same(r, o)) || l.find(hit);
      return r && (r.slip ? r : { ...r, held: hit(r) });
    },
    /* x.who 点确认的人（不写就是现在的人）；x.net 演示用：late 记上了但没收到结果，lost 没有记上也没收到结果。这两种都记成待查，返回 { lost }
     * x.att 打开确认框时的 Payout.att：确认前别处又提交过一次打款，就返回 { moved }，不办
     * x.n 是第几次（Payout.newId）。刷新后接着办用原来那个：刷新的空当被别的窗口记成待查的，还是同一次，可以接着办 */
    act(id, from, to, o = {}, memo = '', { who = Adm.id(), net = 'ok', att, n = newId() } = {}) {
      const k = TRY.key(Page.sample.id(), id, n); let over = [];
      return Promise.resolve(TRY.on(k, { from, to, o: { slip: o.slip, from: o.from }, who })).then(() => Page.turn(l => {
        const no = guard(who); if (no) return { no };
        /* 刷新的空当被别的窗口补记成待查的，还是这一次：放回补记之前的样子，下面照样一项一项核对，勾选过的也要对得上。这张单另外还有没轮到查的，就不放回，先查 */
        const own = Payout.holds()[id]; if (own && own.left && !own.ok && own.n === n && !(own.more || []).some(s => s.wait) && !l.some(t => t.id === id && t.k !== k && t.b === Page.sample.id())) put(id, own.prev);
        over = l.filter(t => t.k !== k && TRY.settle(t)); const w = Payout.waiting(id); if (w) return { wait: w };
        if (att !== undefined && att !== Payout.att(id) && (Payout.find(id) || {}).st === from) return { moved: 1 };
        const r = step(id, from, to, o, memo, net === 'lost'); if (net === 'ok' || r.no || r.dup) return r;
        return hold(id, { from, to, o, who, n }) ? { lost: 1 } : r;
      }, TRY.dead)).then(r => { if (!r.no) over.forEach(t => TRY.drop(t.k)); TRY.off(k, r.away); return r; });
    },
    newId, open: (id, n) => TRY.has(TRY.key(Page.sample.id(), id, n)),
    /* 点了确认没等到结果，重开时又不能接着办的：也记成待查。单子已经变了就不用。这张单正为别的一次待查，就先挂着，返回 { kept }
     * brand 是点确认时的示例品牌：现在换到了别的品牌，也记回原来那个，不动现在这个。这一次别的窗口已经记过、或者已经查清了，返回 { gone } */
    hold(id, q, brand = Page.sample.id()) {
      const k = q.n && TRY.key(brand, id, q.n), t = { ...q, n: q.n || newId() }; let kept = false;
      return Page.turn(() => Page.sample.run(brand, () => { const c = Payout.find(id), w = Payout.waiting(id); if (k && (!TRY.has(k) || (w && w.n === q.n))) return { gone: 1 }; if (!c || c.st !== q.from) return false; kept = late(id, t) === 2; return kept ? { kept: 1 } : true; })).then(r => { if (k && !kept && !(r && r.no)) TRY.drop(k); return r; });
    },
    /* 按原单号查。只看单子现在是什么样，不会再办一次。how：unsure 演示仍不明确。返回 { did } 记上了  { none } 系统里没有记上  { unsure } 还是不知道，继续待查  { stop } 单子早就是别的结果  { gone } 别处已经查清 */
    check: (id, how, who = Adm.id()) => Page.turn(() => {
      const no = guard(who); if (no) return { no }; const w = Payout.waiting(id), c = Payout.find(id); if (!w) return { gone: 1 };
      const r = how === 'unsure' ? 'unsure' : Payout.did(c, w) ? 'did' : c.st !== w.from ? 'stop' : 'none', old = (w.more || []).filter(s => !s.wait);
      Adm.log('按单号核对提现', id, c.n + '，' + K.yuan(c.fen) + ' 元，查「' + DO[w.to] + '」，' + Adm.staff(w.who) + '提交。结果：' + { unsure: '仍不明确，继续待查', did: '已经记上', stop: '没有记上，单子早就是「' + WD[c.st][0] + '」', none: '系统里没有记上' }[r], undefined, day(c.at));
      /* 没有记上：这条流水留着，以前没核清的也留着。查的是通过、驳回、退回，就只剩以前那些 */
      const { left, prev, ...one } = w, [a, ...b] = old; if (r !== 'unsure') put(id, r !== 'none' ? 0 : w.to === 'done' ? { ...one, ok: 1 } : a && { from: 'p', to: 'done', o: a.o, who: a.who, at: a.at || w.at, n: a.n, ok: 1, ...(b.length && { more: b }) });
      return { [r]: 1, w };
    }).then(r => { TRY.sweep(); return r; }),
    /* 看收款资料：一次查看记一条「打开」（只有收款码有），再记一条结果。日志先记上，才显示。日志里只有尾号，没有图片地址
     * live()：轮到时还是不是这一次、这张单，不是就不记。end：ok 真的显示了，fail 加载失败，exp 过期，who 换了人，off 没等到就离开了。身份换了、单子办完了，一律不显示，也不记成已查看 */
    view: (id, what, { who = Adm.id(), end = 'ok', live = () => true } = {}) => Page.turn(() => {
      const r = Payout.find(id), no = guard(who), stop = !r || !NEXT[r.st]; if (!live()) return { off: 1 }; if (!r || (no && end === 'open')) return { no: no || '没有这张单。' }; if (stop && end === 'open') return { stop: 1, now: r };
      const bad = end !== 'ok' ? '' : no ? '身份变了，没有显示' : stop ? '单子已经办完，没有显示' : '';
      if (what === '查看完整卡号' && bad) return no ? { no } : { stop: 1, now: r };
      Adm.log(what, id, r.n + '，' + (r.m === 'card' ? '银行卡尾号 ' + r.to.replace(/\D/g, '') : KIND[r.m][0]) + '。结果：' + (bad || { open: '已申请，等图片显示', ok: '已查看', fail: '加载失败，没有显示', exp: '链接过期，没有显示', who: '身份变了，没有显示', off: '没等到显示就离开了' }[end]), who, day(r.at));
      return bad ? (no ? { deny: no, log: 1 } : { stop: 1, now: r, log: 1 }) : { ok: 1, deny: end === 'who' && (no || '操作的人换过，请重新查看。') }; // 要把失败记下来，所以不能返回 no（那样一项都不写）
    }),
    create(fen, k) { S.set('wds', [Payout.req()].concat(S.get('wds', []))); Acct.move(-fen); S.set('wd', { id: 'TX' + String(Date.now()).padStart(17, '0'), fen, k, to: Payout.label(k), name: '宁*', st: 'a', at: '今天 10:32', again: Payout.req().st === 'rej' }); },
    /* 最后提交。余额、锁定、有没有在处理的单，都按这一刻的重新看。要放在 Page.turn 里调用，免得两个窗口各提一笔。返回 { ok } / { lock } / { e 密码不对 } / { stop 没有提交的原因 } */
    submit(pin, fen, k) {
      const c = PayPin.now(), stop = c.pin === 'none' ? '还没有设置支付密码' : !Feat.get('wallet') ? '零钱暂未开放' : Payout.live() ? '还有一笔提现在处理' : Payout.acc(k).st !== 'ok' ? '收款方式现在不能用' : fen > Acct.bal() ? '零钱不够，最多可提 ' + K.yuan(Acct.bal()) + ' 元' : '';
      if (c.pin === 'locked') return { lock: 1 };
      if (stop) return { stop: stop + '，这次没有提交' };
      if (pin === '000000') { const p = PayPin.wrong(); return p.pin === 'locked' ? { lock: 1 } : { e: '支付密码不对，还能再试 ' + p.left + ' 次' }; }
      PayPin.good(); Payout.create(fen, k); return { ok: 1 };
    },
    lockView: () => K.state({ kind: 'wait', icon: 'lock', t: '暂时不能提现', s: PayPin.text('这次没有提交提现。') }),
    live: () => ['a', 'p'].includes(Payout.req().st)
  };
  /* 收款码图片（示意）。k 决定边框颜色和文字，img 可以带 onload、onerror、key */
  Payout.code = (k, name, w = 210, img) => h('div.po-code.' + k, { style: `width:${w}px` }, h('b', {}, k === 'wx' ? '微信收款' : '支付宝收款'), h('img', { src: '../assets/samples/qr-receive.svg', alt: KIND[k][0] + '示意图', ...img }), h('span', {}, name || '宁*'));
  window.Payout = Payout;
})();
