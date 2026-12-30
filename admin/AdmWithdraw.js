// 提现打款：审核 → 打款 → 结束。单子都在 ../shared/payout.js，「宁远」的和 App、网页版是同一张
// 通过、驳回、打款、退回都按单号走 P.act：先重新取这张单，状态和刚才看到的不一样就不改，让人重新核对
// 只有财务能处理（Adm.can('payout')），打开和确认时都查；其他身份只能看列表，看不到收款资料
// 每张单自己的流水号、回单、打款账户分开存（bill），换单、切标签、自动跳到下一单都不会串。
// 看没看到收款码、勾没勾选只对当前这一次打开有效（see、ck），离开这张单就清掉，回来要重新看
const P = Payout, av = n => '../assets/avatars/' + n + '.svg';
const IMG = [['ok', '正常'], ['load', '加载中'], ['exp', '已过期'], ['fail', '加载失败'], ['deny', '没有权限']];
let turn = 0; // 每次打开收款码换一个编号
const CAN = () => Adm.can('payout'), BLANK = { no: '', slip: false, from: '打款账户 B' }, FRESH = { see: null, ck: {}, card: false, e: '' };
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) { super(p); this.state = { st: p.start === 'pay' ? 'p' : 'a', k: '', img: 'ok', bill: {}, ...FRESH }; }
  demo() { return [['收款码图片', IMG, this.state.img, img => this.setState({ img, ...FRESH })]]; }
  /* 当前这张单：所有按钮都从这里取。on 是现在画面上的单号：它在别处处理掉以后不会悄悄换成下一单（lost），免得点到别人的单 */
  cur() { const S = this.state, G = { a: ['a'], p: ['p'], z: ['done', 'rej', 'back'] }, all = P.all(), L = all.filter(r => G[S.st].includes(r.st)), id = S.k || this.on, c = id ? L.find(r => r.id === id) : L[0]; if (c) this.on = c.id; return { all, L, G, c, lost: id && !c && all.find(r => r.id === id) }; }
  bill(c) { return { ...BLANK, ...this.state.bill[c.id] }; }
  setBill(c, o) { this.setState(s => ({ bill: { ...s.bill, [c.id]: { ...BLANK, ...s.bill[c.id], ...o } }, e: '' })); }
  go(o) { this.on = ''; this.setState({ msg: '', ...FRESH, ...o }); }
  /* 改一张单。from 是刚才看到的状态，对不上就什么都不改 */
  put(id, from, to, o, msg) {
    if (!CAN()) return this.no(Adm.deny);
    const r = P.act(id, from, to, { ...o, by: Adm.who });
    if (r.stop) { this.go({}); this.open('old', { id }); return false; }
    this.on = ''; this.setState(s => ({ k: '', ...FRESH, msg, bill: { ...s.bill, [id]: undefined } })); return true;
  }
  /* 打开收款码。每次打开一个新编号：图片回来时编号或单号对不上，说明已经换单或重试过，结果作废 */
  look(c, sim = this.state.img) {
    if (sim !== 'deny') Adm.log('查看收款码', c.id);
    const see = { id: c.id, n: ++turn, st: 'load' }; clearTimeout(this.tl); this.setState({ see, ck: {}, e: '' });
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
    if (c.m === 'card') return h('div.po-side', {}, K.kv([['银行', '[用户绑定的银行和开户行]'], ['卡号', h('span', {}, S.card ? '0000 0000 0000 ' + c.to.replace(/\D/g, '') : '**** **** **** ' + c.to.replace(/\D/g, ''), ' ', h('button.k-link', { type: 'button', onclick: () => { if (!S.card) this.say('已显示，这次查看会记入操作日志'); this.setState({ card: !S.card }); } }, S.card ? '隐藏' : '显示完整卡号'))], ['户名', c.name + '，和实名一致']]));
    if (S.img === 'deny') return K.state({ kind: 'gray', icon: 'lock', t: '没有权限看收款码', s: '请联系管理员开通「查看提现收款资料」。看不到收款码时，不能通过或打款。' });
    if (!w) return h('div.po-blur', {}, K.icon('qr-code', 40), h('span', {}, P.KIND[c.m][0] + '，查看会记入操作日志'), K.btn('查看收款码', () => this.look(c), 'tint'));
    if (w.st === 'exp' || w.st === 'fail') return K.state({ kind: 'wait', icon: w.st === 'exp' ? 'clock' : 'wifi-off', t: w.st === 'exp' ? '图片链接过期了' : '图片没加载出来', s: w.st === 'exp' ? '为了安全，图片只能看一小会儿。重新获取前，不能通过或打款。' : '看不到收款码时，不能通过或打款。请检查网络后重试。', btns: [K.btn(w.st === 'exp' ? '重新获取' : '重试', () => { this.setState({ img: 'ok' }); this.look(c, 'ok'); })] });
    const ok = w.st === 'ok', no = !!c.codeName, sim = S.img !== 'ok';
    const pic = P.code(c.m, (c.codeName || c.name).replace(/＊/g, '*'), 200, { key: w.n, onload: e => sim ? 0 : this.seen(w, e.target.naturalWidth > 0 ? 'ok' : 'fail'), onerror: () => this.seen(w, 'fail') });
    return h('div.po-side', {}, h('div.po-box', { class: ok ? null : 'wait' }, pic, !ok && K.busy('正在加载收款码')), ok && h('div', { style: 'flex:1;min-width:240px;display:flex;flex-direction:column;gap:10px' }, K.kv([['实名认证姓名', c.name], ['收款码姓名', c.codeName || c.name, no], ['应付渠道', P.KIND[c.m][0]]]), no && K.tip('姓名不一致，不能通过。请驳回，让用户换成本人的收款码。', 'bad'),
      c.st === 'a' && !no && [K.agree(!!S.ck.n, n => this.setState({ ck: { ...S.ck, n }, e: '' }), '收款码姓名和实名一致'), K.agree(!!S.ck.c, v => this.setState({ ck: { ...S.ck, c: v }, e: '' }), '渠道正确，图片清楚完整')]));
  }
  view() {
    const S = this.state, { all, L, G, c, lost } = this.cur(), can = CAN(), n = k => all.filter(r => G[k].includes(r.st)).length, code = c && c.m !== 'card', seen = c && this.ready(c), b = c && this.bill(c);
    const pass = () => {
      if (!CAN()) return this.no(Adm.deny);
      if (c.frz) return this.ask('fz', { title: '零钱已经冻结', text: '要先解冻，才能提现。', ok: '去看看', go: 'AdmFreeze.html' });
      const e = this.stop(c) || (c.codeName ? '姓名不一致，不能通过' : code && !(S.ck.n && S.ck.c) ? '请先核对姓名和渠道，并勾选' : '');
      e ? this.setState({ e }) : this.put(c.id, 'a', 'p', {}, '已通过：' + c.n + '，转到「待打款」');
    };
    const paid = () => { if (!CAN()) return this.no(Adm.deny); const e = this.stop(c).replace('不能通过', '不能打款') || (!b.no.trim() ? '请填写付款流水号' : !b.slip ? '请上传付款回单' : ''); e ? this.setState({ e }) : this.open('paid', { id: c.id }); };
    return K.admin({ title: '提现打款', body: [
      h('div.k-toolbar', {}, h('div.po-tabs', { role: 'tablist' }, [['a', '待审核'], ['p', '待打款'], ['z', '已结束']].map(([k, t]) => h('button', { type: 'button', role: 'tab', 'aria-selected': S.st === k, onclick: () => this.go({ st: k, k: '' }) }, t + '（' + n(k) + '）'))), h('span.k-grow'), h('span', { style: 'color:var(--ink-label)' }, '这一栏合计 ' + K.yuan(L.reduce((a, r) => a + r.fen, 0)) + ' 元')),
      h('div.adm-split', {}, h('section.adm-q', {}, L.map(r => h('button', { type: 'button', key: r.id, 'aria-current': r === c, onclick: () => r !== c && this.go({ k: r.id }) }, K.img(av(r.i), 40), h('span', {}, r.n, h('small', {}, r.at)), h('span.r', {}, K.yuan(r.fen), h('small', { class: r.tip && r.st === 'a' ? 'red' : null }, r.frz ? '零钱已冻结' : r.st === 'a' ? (r.codeName ? '姓名不一致' : P.KIND[r.m][0]) : P.WD[r.st][0])))), !L.length && h('p.k-empty', {}, '都处理完了')),
        h('div.adm-d', { key: c ? c.id : 'none' }, S.msg && K.tip(S.msg, 'ok'), lost && h('section.k-card', {}, K.state({ kind: 'wait', icon: 'clock', t: '这张单刚刚在别处处理过', s: lost.n + '，' + K.yuan(lost.fen) + ' 元，单号 ' + lost.id + '。现在是「' + P.WD[lost.st][0] + '」。', btns: [K.btn('看这张单', () => this.go({ st: { a: 'a', p: 'p' }[lost.st] || 'z', k: lost.id }), 'plain'), L.length > 0 && K.btn('看下一单', () => this.go({ k: '' }))] })), c && [
          K.card(h('div', { style: 'display:flex;align-items:center;gap:16px' }, h('div', { style: 'flex:1' }, h('span', { style: 'color:var(--ink-label)' }, '提现金额'), h('div.adm-big', {}, '¥ ' + K.yuan(c.fen)), h('span', { style: 'color:var(--ink-label)' }, c.n + '，单号 ' + c.id + '。' + (S.st === 'z' ? '单子已经结束' : '不收手续费，这笔钱已经冻结'))), h('a.k-link', { href: 'AdmUser.html' }, '查看用户'))),
          S.st === 'z' ? h('section.k-card', {}, h('b', {}, '处理结果'), K.kv([['状态', K.tag(...P.WD[c.st])], ['收款方式', c.to], ['收款人', c.name], c.slip && ['付款流水号', c.slip], c.from && ['打款账户', c.from], c.why && ['给用户的原因', c.why], c.note && ['内部备注', c.note], c.by && ['处理人', c.by]]), code && K.note('已结束的提现只保留文字记录，不能再看收款码。'))
            : h('section.k-card', {}, h('b', {}, S.st === 'a' ? '第一步：审核' : '第二步：打款'), S.st === 'a' && K.kv([['钱从哪来', c.src], ['以前提现', c.old], ['系统提示', c.tip || '没有异常', !!c.tip && !c.tip.includes('重新提交')]]), h('b', {}, '收款资料'), this.pay(c),
              S.st === 'p' && can && h('div.adm-2', {}, h('label', {}, '从哪个账户打款', K.select('从哪个账户打款', b.from, ['打款账户 B', '收款账户 A'], from => this.setBill(c, { from }))), h('label', {}, '付款流水号', K.input('付款流水号', b.no, no => this.setBill(c, { no }), { ph: '转账成功后，抄过来' }))), S.st === 'p' && can && h('div', {}, K.btn(b.slip ? '付款回单已上传' : '上传付款回单', () => { this.setBill(c, { slip: true }); this.say('已上传到 ' + c.n + ' 这一笔'); }, 'plain')),
              K.err(S.e), !can ? K.note('审核、打款、驳回和退回由财务处理。') : h('div.k-btns.end', {}, S.st === 'a' ? [K.btn('驳回', () => this.rej(c), 'plain'), K.btn(c.frz ? '先处理冻结' : '通过，转去打款', pass, 'primary', { 'aria-disabled': !c.frz && (!seen || !!c.codeName) })] : [K.btn('没转成功', () => this.rej(c, 1), 'plain'), K.btn('已经转好，确认打款', paid, 'primary', { 'aria-disabled': !seen })]))]))] });
  }
  rej(c, back) { if (!CAN()) return this.no(Adm.deny); this.setState({ why: '', more: '', note: '', re: '' }); this.open('rej', { id: c.id, from: c.st, back }); }
  no(text) { this.ask('no', this.no_(text)); }
  /* 弹窗开着的时候单子变了、或者没有权限了：换成说明，原来的按钮不再出现 */
  gone(id, from) {
    const c = P.find(id), quit = () => this.close();
    if (!CAN()) return K.sheet(this, { title: '没有生效', w: 460, body: K.state({ kind: 'wait', icon: 'lock', t: '现在不能操作', s: Adm.deny }), foot: K.btn('知道了', quit) });
    if (c && c.st === from) return null;
    const at = c && { a: 'a', p: 'p' }[c.st] || 'z';
    return K.sheet(this, { title: '这张单已经变了', w: 460, body: [K.tip('刚刚在别处处理过，这次没有改动。请重新核对。', 'wait'), c && K.kv([['提现单号', c.id], ['用户', c.n], ['金额', '¥ ' + K.yuan(c.fen)], ['现在的状态', K.tag(...P.WD[c.st])], c.slip && ['付款流水号', c.slip]])], foot: [K.btn('关闭', quit, 'plain'), c && K.btn('重新核对', () => { quit(); this.go({ st: at, k: c.id }); })] });
  }
  layers = {
    old({ id }) { return this.gone(id, ''); },
    /* 最后再对一遍：打开时和确认时都重新取这张单，状态变了就不能确认 */
    paid({ id }) {
      const no = this.gone(id, 'p'); if (no) return no;
      const c = P.find(id), b = this.bill(c), ok = () => { this.close(); if (!CAN()) return this.no(Adm.deny); const now = this.cur().c; if (P.find(id).st === 'p' && (!now || now.id !== id || !this.ready(now) || !b.no.trim() || !b.slip)) return this.say('这张单变了，请重新核对'); if (this.put(id, 'p', 'done', { slip: b.no.trim(), from: b.from }, '已打款：' + c.n)) this.say('已完成，并通知用户'); };
      return K.sheet(this, { title: '确认已经转出 ' + K.yuan(c.fen) + ' 元？', w: 460, body: [K.kv([['提现单号', c.id], ['转给', c.n + '（' + c.name + '）'], ['渠道', P.KIND[c.m][0] + (c.m === 'card' ? '，' + c.to : '')], ['金额', '¥ ' + K.yuan(c.fen)], ['打款账户', b.from], ['付款流水号', b.no.trim()], ['付款回单', '已上传']]), K.note('确认后不能撤回，会通知用户。')], foot: [K.btn('取消', () => this.close(), 'plain'), K.btn('确认打款', ok)] });
    },
    rej({ id, from, back }) {
      const no = this.gone(id, from); if (no) return no;
      const S = this.state, c = P.find(id), W = back ? ['卡号错误', '户名不符', '收款方无法收款', '其他'] : P.WHY.concat('其他'), why = W.includes(S.why) ? S.why : W[0];
      const ok = () => {
        if (why === '其他' && !(S.more || '').trim()) return this.setState({ re: '请写清楚原因' });
        this.close(); this.setState({ more: '', note: '', why: '' });
        if (this.put(id, from, back ? 'back' : 'rej', { why: [why !== '其他' && why, S.more].filter(Boolean).join('。'), note: S.note }, (back ? '已退回：' : '已驳回：') + c.n)) this.say('已通知用户');
      };
      return K.sheet(this, { title: back ? '没转成功，退回零钱' : '驳回这笔提现', w: 460, body: [K.kv([['提现单号', c.id]]), K.note(c.n + '，' + K.yuan(c.fen) + ' 元。钱会退回用户的零钱，请先确认没有付过款。'), K.field({ label: '给用户看的原因', opts: W, value: why, on: v => this.setState({ why: v }) }), K.field({ label: '补充说明（用户能看到）', area: 2, value: S.more, ph: '选填', on: more => this.setState({ more, re: '' }), err: S.re }), K.field({ label: '内部备注（只留在后台）', area: 2, value: S.note, ph: '选填，用户看不到', on: note => this.setState({ note }) })],
        foot: [K.btn('取消', () => this.close(), 'plain'), K.btn(back ? '退回零钱' : '确认驳回', ok, 'danger')] });
    }
  };
}
Page.mount(Component);
