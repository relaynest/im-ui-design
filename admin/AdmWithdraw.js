// 提现打款：审核 → 打款 → 结束。「宁远」这一笔和 App 的提现是同一张单（../shared/payout.js）
// 每张单自己的流水号、回单、打款账户分开存（bill），换单、切标签、自动跳到下一单都不会串。
// 看没看到收款码、勾没勾选只对当前这一次打开有效（see、ck），离开这张单就清掉，回来要重新看
const P = Payout, av = n => '../assets/avatars/' + n + '.svg';
const D = [
  { k: 1, id: 'TX20261227223814052', st: 'a', n: '高手张', i: 'bamboo', at: '12-27 22:38', fen: 980000, m: 'card', to: '银行卡 8830', name: '张＊＊', src: '近 7 天收到 63 人转账，多为 800 元', old: '5 笔，共 36,400.00 元', tip: '短时间内多笔同额收款，又被 6 人举报', frz: 1 },
  { k: 2, id: 'TX20261228091006318', st: 'a', n: '周建', i: 'sail', at: '12-28 09:10', fen: 1200000, m: 'wx', to: '微信收款码', name: '周＊', src: '本人充值 15,000.00 元', old: '3 笔，都已到账' },
  { k: 3, id: 'TX20261228092641770', st: 'a', n: 'Tan Wei Ming', i: 'tea', at: '12-28 09:26', fen: 1050000, m: 'ali', to: '支付宝收款码', name: 'T＊＊ W＊＊ M＊＊＊', src: '群收款和转账', old: '8 笔，都已到账' },
  { k: 4, id: 'TX20261228094127905', st: 'a', n: '安然', i: 'persimmon', at: '12-28 09:41', fen: 300000, m: 'wx', to: '微信收款码', name: '安＊', codeName: '李＊', src: '本人充值', old: '2 笔，都已到账', tip: '收款码上的姓名和实名不一致' },
  { k: 5, id: 'TX20261228100233146', st: 'a', n: '林晓雨', i: 'cat', at: '12-28 10:02', fen: 146000, m: 'card', to: '银行卡 5518', name: '林＊＊', src: '红包和转账', old: '4 笔，都已到账' },
  { k: 8, id: 'TX20261228084711903', st: 'p', n: '何建军', i: 'tea', at: '12-28 08:47', fen: 200000, m: 'card', to: '银行卡 3306', name: '何＊＊' },
  { k: 9, id: 'TX20261228085920477', st: 'p', n: 'Ahmad Faiz', i: 'sail', at: '12-28 08:59', fen: 120000, m: 'ali', to: '支付宝收款码', name: 'A＊＊＊＊ F＊＊＊' },
  { k: 10, id: 'TX20261227162008631', st: 'done', n: '苏念', i: 'orchid', at: '12-27 16:20', fen: 100000, m: 'wx', to: '微信收款码', name: '苏＊', slip: '0000 1227 0021' }];
const IMG = [['ok', '正常'], ['load', '加载中'], ['exp', '已过期'], ['fail', '加载失败'], ['deny', '没有权限']];
const BLANK = { no: '', slip: false, from: '打款账户 B' }, FRESH = { see: null, ck: {}, card: false, e: '' };
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) { super(p); this.n = 0; this.state = { l: D, st: p.start === 'pay' ? 'p' : 'a', k: 0, img: 'ok', bill: {}, ...FRESH }; }
  demo() { return [['收款码图片', IMG, this.state.img, img => this.setState({ img, ...FRESH })]]; }
  rows() { const r = P.req(); return this.state.l.concat({ k: 7, id: r.id, st: r.st, n: '宁远', i: 'koi', at: r.at, fen: r.fen, m: r.k, to: r.to, name: '宁＊', src: '本人充值、红包', old: '3 笔，都已到账', tip: r.again ? '上次驳回后重新提交' : '', why: r.why, note: r.note, slip: r.slip, mine: 1 }); }
  /* 当前这张单：所有按钮都从这里取，不另外记 */
  cur() { const S = this.state, G = { a: ['a'], p: ['p'], z: ['done', 'rej', 'back'] }, L = this.rows().filter(r => G[S.st].includes(r.st)); return { L, G, c: L.find(r => r.k === S.k) || L[0] }; }
  bill(c) { return { ...BLANK, ...this.state.bill[c.id] }; }
  setBill(c, o) { this.setState(s => ({ bill: { ...s.bill, [c.id]: { ...BLANK, ...s.bill[c.id], ...o } }, e: '' })); }
  go(o) { this.setState({ msg: '', ...FRESH, ...o }); }
  put(c, o, msg) { if (c.mine) P.set(o); this.setState(s => ({ l: s.l.map(r => (r.k === c.k ? { ...r, ...o } : r)), k: 0, ...FRESH, msg })); }
  /* 打开收款码。每次打开一个新编号：图片回来时编号或单号对不上，说明已经换单或重试过，结果作废 */
  look(c, sim = this.state.img) {
    const see = { id: c.id, n: ++this.n, st: 'load' }; clearTimeout(this.tl); this.setState({ see, ck: {}, e: '' });
    if (sim === 'exp' || sim === 'fail') setTimeout(() => this.seen(see, sim), 500);
    else if (sim !== 'load') this.tl = setTimeout(() => this.seen(see, 'fail'), 10000);
  }
  seen(see, st) { this.setState(s => { const w = s.see; return w && w.n === see.n && w.id === this.cur().c.id && (w.st === 'load' || st === 'fail') ? { see: { ...w, st }, ck: {} } : {}; }); }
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
    const S = this.state, all = this.rows(), { L, G, c } = this.cur(), n = k => all.filter(r => G[k].includes(r.st)).length, code = c && c.m !== 'card', seen = c && this.ready(c), b = c && this.bill(c);
    const pass = () => {
      if (c.frz) return this.ask('fz', { title: '零钱已经冻结', text: '要先解冻，才能提现。', ok: '去看看', go: 'AdmFreeze.html' });
      const e = this.stop(c) || (c.codeName ? '姓名不一致，不能通过' : code && !(S.ck.n && S.ck.c) ? '请先核对姓名和渠道，并勾选' : '');
      e ? this.setState({ e }) : this.put(c, { st: 'p' }, '已通过：' + c.n + '，转到「待打款」');
    };
    const paid = () => { const e = this.stop(c).replace('不能通过', '不能打款') || (!b.no.trim() ? '请填写付款流水号' : !b.slip ? '请上传付款回单' : ''); e ? this.setState({ e }) : this.open('paid', { id: c.id }); };
    return K.admin({ title: '提现打款', role: '陈立（财务主管）', img: 'moon', body: [
      h('div.k-toolbar', {}, h('div.po-tabs', { role: 'tablist' }, [['a', '待审核'], ['p', '待打款'], ['z', '已结束']].map(([k, t]) => h('button', { type: 'button', role: 'tab', 'aria-selected': S.st === k, onclick: () => this.go({ st: k, k: 0 }) }, t + '（' + n(k) + '）'))), h('span.k-grow'), h('span', { style: 'color:var(--ink-label)' }, '这一栏合计 ' + K.yuan(L.reduce((a, r) => a + r.fen, 0)) + ' 元')),
      h('div.adm-split', {}, h('section.adm-q', {}, L.map(r => h('button', { type: 'button', key: r.k, 'aria-current': r === c, onclick: () => r !== c && this.go({ k: r.k }) }, K.img(av(r.i), 40), h('span', {}, r.n, h('small', {}, r.at)), h('span.r', {}, K.yuan(r.fen), h('small', { class: r.tip && r.st === 'a' ? 'red' : null }, r.frz ? '零钱已冻结' : r.st === 'a' ? (r.codeName ? '姓名不一致' : P.KIND[r.m][0]) : P.WD[r.st][0])))), !L.length && h('p.k-empty', {}, '都处理完了')),
        h('div.adm-d', { key: c ? c.id : 'none' }, S.msg && K.tip(S.msg, 'ok'), c && [
          K.card(h('div', { style: 'display:flex;align-items:center;gap:16px' }, h('div', { style: 'flex:1' }, h('span', { style: 'color:var(--ink-label)' }, '提现金额'), h('div.adm-big', {}, '¥ ' + K.yuan(c.fen)), h('span', { style: 'color:var(--ink-label)' }, c.n + '，单号 ' + c.id + '。' + (S.st === 'z' ? '单子已经结束' : '不收手续费，这笔钱已经冻结'))), h('a.k-link', { href: 'AdmUser.html' }, '查看用户'))),
          S.st === 'z' ? h('section.k-card', {}, h('b', {}, '处理结果'), K.kv([['状态', K.tag(...P.WD[c.st])], ['收款方式', c.to], ['收款人', c.name], c.slip && ['付款流水号', c.slip], c.from && ['打款账户', c.from], c.why && ['给用户的原因', c.why], c.note && ['内部备注', c.note]]), code && K.note('已结束的提现只保留文字记录，不能再看收款码。'))
            : h('section.k-card', {}, h('b', {}, S.st === 'a' ? '第一步：审核' : '第二步：打款'), S.st === 'a' && K.kv([['钱从哪来', c.src], ['以前提现', c.old], ['系统提示', c.tip || '没有异常', !!c.tip && !c.tip.includes('重新提交')]]), h('b', {}, '收款资料'), this.pay(c),
              S.st === 'p' && h('div.adm-2', {}, h('label', {}, '从哪个账户打款', K.select('从哪个账户打款', b.from, ['打款账户 B', '收款账户 A'], from => this.setBill(c, { from }))), h('label', {}, '付款流水号', K.input('付款流水号', b.no, no => this.setBill(c, { no }), { ph: '转账成功后，抄过来' }))), S.st === 'p' && h('div', {}, K.btn(b.slip ? '付款回单已上传' : '上传付款回单', () => { this.setBill(c, { slip: true }); this.say('已上传到 ' + c.n + ' 这一笔'); }, 'plain')),
              K.err(S.e), h('div.k-btns.end', {}, S.st === 'a' ? [K.btn('驳回', () => this.rej(c), 'plain'), K.btn(c.frz ? '先处理冻结' : '通过，转去打款', pass, 'primary', { 'aria-disabled': !c.frz && (!seen || !!c.codeName) })] : [K.btn('没转成功', () => this.rej(c, 1), 'plain'), K.btn('已经转好，确认打款', paid, 'primary', { 'aria-disabled': !seen })]))]))] });
  }
  rej(c, back) { this.setState({ why: '', more: '', note: '', re: '' }); this.open('rej', { c, back }); }
  layers = {
    /* 最后再对一遍：打开时和确认时都重新取这张单，状态变了就不能确认 */
    paid({ id }) {
      const c = this.rows().find(r => r.id === id), b = this.bill(c), ok = () => { const now = this.cur().c; if (!now || now.id !== id || now.st !== 'p' || !this.ready(now) || !b.no.trim() || !b.slip) { this.close(); return this.say('这张单变了，请重新核对'); } this.close(); this.put(c, { st: 'done', slip: b.no.trim(), from: b.from }, '已打款：' + c.n); this.say('已完成，并通知用户'); };
      return K.sheet(this, { title: '确认已经转出 ' + K.yuan(c.fen) + ' 元？', w: 460, body: [K.kv([['提现单号', c.id], ['转给', c.n + '（' + c.name + '）'], ['渠道', P.KIND[c.m][0] + (c.m === 'card' ? '，' + c.to : '')], ['金额', '¥ ' + K.yuan(c.fen)], ['打款账户', b.from], ['付款流水号', b.no.trim()], ['付款回单', '已上传']]), K.note('确认后不能撤回，会通知用户。')], foot: [K.btn('取消', () => this.close(), 'plain'), K.btn('确认打款', ok)] });
    },
    rej({ c, back }) {
      const S = this.state, W = back ? ['卡号错误', '户名不符', '收款方无法收款', '其他'] : P.WHY.concat('其他'), why = W.includes(S.why) ? S.why : W[0];
      return K.sheet(this, { title: back ? '没转成功，退回零钱' : '驳回这笔提现', w: 460, body: [K.note(c.n + '，' + K.yuan(c.fen) + ' 元。钱会退回用户的零钱，请先确认没有付过款。'), K.field({ label: '给用户看的原因', opts: W, value: why, on: v => this.setState({ why: v }) }), K.field({ label: '补充说明（用户能看到）', area: 2, value: S.more, ph: '选填', on: more => this.setState({ more, re: '' }), err: S.re }), K.field({ label: '内部备注（只留在后台）', area: 2, value: S.note, ph: '选填，用户看不到', on: note => this.setState({ note }) })],
        foot: [K.btn('取消', () => this.close(), 'plain'), K.btn(back ? '退回零钱' : '确认驳回', () => { if (why === '其他' && !(S.more || '').trim()) return this.setState({ re: '请写清楚原因' }); this.close(); this.setState({ more: '', note: '', why: '' }); this.put(c, { st: back ? 'back' : 'rej', why: [why !== '其他' && why, S.more].filter(Boolean).join('。'), note: S.note }, (back ? '已退回：' : '已驳回：') + c.n); this.say('已通知用户'); }, 'danger')] });
    }
  };
}
Page.mount(Component);
