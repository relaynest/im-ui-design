/*
 * 提现：收款资料和提现单。App 和后台共用同一份示例，用户提交后后台能看到，后台驳回后用户能看到原因。
 *
 * 收款资料状态：none 没添加 / wait 等待生效 / ok 可用 / stale 实名变更，要重新绑定
 * 提现单状态：a 待审核 / p 待打款 / done 已打款 / rej 已驳回 / back 打款失败，已退回
 * 只能这样走：a → p 或 rej，p → done 或 back。结束的单不能再动，钱也只退一次。
 * 后台的每一步都走 Payout.act(单号, 看到的状态, 改成什么)：按单号重新取这张单，和看到的不一样就不改，返回最新的那张。
 * 甲、乙两个示例品牌各有各的提现单和收款资料。
 * 提现不收手续费。等待时长、单笔上限都是配置示例。
 */
(function () {
  const ACC = { card: { st: 'ok', n: '工商银行 储蓄卡', tail: '6021' }, wx: { st: 'ok', name: '宁*' }, ali: { st: 'none' } };
  const KIND = { card: ['银行卡', 'bank-card'], wx: ['微信收款码', 'qr-code'], ali: ['支付宝收款码', 'qr-code'] };
  const ST = { none: ['未添加', 'none'], wait: ['等待生效', 'wait'], ok: ['可用', 'ok'], stale: ['需要重新绑定', 'bad'] };
  const WD = { a: ['待审核', 'wait'], p: ['待打款', 'info'], done: ['已打款', 'ok'], rej: ['已驳回', 'bad'], back: ['已退回零钱', 'none'] };
  const S = Acct.S, NEXT = { a: ['p', 'rej'], p: ['done', 'back'] }, held = st => ['a', 'p', 'done'].includes(st); // 这几种状态钱已经从零钱里扣出去
  /* 后台示例：其他用户的提现单 */
  const OTHERS = [
    { id: 'TX20261227223814052', st: 'a', n: '高手张', i: 'bamboo', at: '12-27 22:38', fen: 980000, m: 'card', to: '银行卡 8830', name: '张＊＊', src: '近 7 天收到 63 人转账，多为 800 元', old: '5 笔，共 36,400.00 元', tip: '短时间内多笔同额收款，又被 6 人举报', frz: 1 },
    { id: 'TX20261228091006318', st: 'a', n: '周建', i: 'sail', at: '12-28 09:10', fen: 1200000, m: 'wx', to: '微信收款码', name: '周＊', src: '本人充值 15,000.00 元', old: '3 笔，都已到账' },
    { id: 'TX20261228092641770', st: 'a', n: 'Tan Wei Ming', i: 'tea', at: '12-28 09:26', fen: 1050000, m: 'ali', to: '支付宝收款码', name: 'T＊＊ W＊＊ M＊＊＊', src: '群收款和转账', old: '8 笔，都已到账' },
    { id: 'TX20261228094127905', st: 'a', n: '安然', i: 'persimmon', at: '12-28 09:41', fen: 300000, m: 'wx', to: '微信收款码', name: '安＊', codeName: '李＊', src: '本人充值', old: '2 笔，都已到账', tip: '收款码上的姓名和实名不一致' },
    { id: 'TX20261228100233146', st: 'a', n: '林晓雨', i: 'cat', at: '12-28 10:02', fen: 146000, m: 'card', to: '银行卡 5518', name: '林＊＊', src: '红包和转账', old: '4 笔，都已到账' },
    { id: 'TX20261228084711903', st: 'p', n: '何建军', i: 'tea', at: '12-28 08:47', fen: 200000, m: 'card', to: '银行卡 3306', name: '何＊＊' },
    { id: 'TX20261228085920477', st: 'p', n: 'Ahmad Faiz', i: 'sail', at: '12-28 08:59', fen: 120000, m: 'ali', to: '支付宝收款码', name: 'A＊＊＊＊ F＊＊＊' },
    { id: 'TX20261227162008631', st: 'done', n: '苏念', i: 'orchid', at: '12-27 16:20', fen: 100000, m: 'wx', to: '微信收款码', name: '苏＊', slip: '0000 1227 0021' }];
  const Payout = {
    KIND, ST, WD, WAIT: '24 小时', MAX: 5000000, get BAL() { return Acct.bal(); },
    WHY: ['收款人姓名与实名认证姓名不一致', '收款码看不清，请重新上传', '收款码渠道不对，请换对应的收款码', '银行卡无法收款', '需要补充资金来源说明'],
    acc: k => { const a = { ...ACC, ...S.get('payacc', {}) }; return k ? a[k] : a; },
    setAcc(k, o) { S.set('payacc', { ...S.get('payacc', {}), [k]: { ...Payout.acc(k), ...o } }); },
    drop(k) { S.set('payacc', { ...S.get('payacc', {}), [k]: { st: 'none' } }); },
    label: k => { const a = Payout.acc(k); return k === 'card' ? a.n + '（' + a.tail + '）' : KIND[k][0]; },
    req: () => S.get('wd', Acct.WD0),
    /* 提现页记住选的收款方式，只在当前标签页有效 */
    pick: Page.sample.of(Page.mem),
    /* 演示面板用：直接把我这张单改成某个状态，零钱跟着对上 */
    set(o) { S.load(); const { slip, from, note, by, ...r } = Payout.req(), n = { ...r, ...o }; S.set('wd', n); if (held(r.st) !== held(n.st)) Acct.move(held(r.st) ? r.fen : -r.fen); },
    /* 我的提现单，新的在前 */
    mine: () => [Payout.req()].concat(S.get('wds', [])),
    /* 后台看到的全部提现单：示例里其他人的，加上我的（mine） */
    all() { S.load(); const q = S.get('wdq', {}); return OTHERS.map(r => ({ ...r, ...q[r.id] })).concat(Payout.mine().map(r => ({ n: '宁远', i: 'koi', m: r.k, src: '本人充值、红包', old: '3 笔，都已到账', tip: r.again ? '上次驳回后重新提交' : '', ...r, name: '宁＊', mine: 1 }))); },
    find: id => Payout.all().find(r => r.id === id),
    act(id, from, to, o = {}) {
      const r = Payout.find(id);
      if (!r || r.st !== from || !(NEXT[from] || []).includes(to)) return { stop: 1, now: r };
      const n = { ...o, st: to };
      if (!r.mine) S.set('wdq', { ...S.get('wdq', {}), [id]: { ...S.get('wdq', {})[id], ...n } });
      else {
        if (Payout.req().id === id) S.set('wd', { ...Payout.req(), ...n }); else S.set('wds', S.get('wds', []).map(x => (x.id === id ? { ...x, ...n } : x)));
        if (held(from) && !held(to)) Acct.move(r.fen);
      }
      return { ok: 1 };
    },
    create(fen, k) { S.set('wds', [Payout.req()].concat(S.get('wds', []))); Acct.move(-fen); S.set('wd', { id: 'TX' + String(Date.now()).padStart(17, '0'), fen, k, to: Payout.label(k), name: '宁*', st: 'a', at: '今天 10:32', again: Payout.req().st === 'rej' }); },
    /* 最后提交。余额、锁定、有没有在处理的单，都按这一刻的重新看。返回 { ok } / { lock } / { e 密码不对 } / { stop 没有提交的原因 } */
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
