/*
 * 示例账户：余额、账单、额度只有这一份，App、网页版、后台都从这里读。
 * 示例品牌甲、乙各有一个账户：余额、账单、付款单、提现、支付密码锁定、额度都不相通。
 *
 *   Acct.bal()             零钱余额（分）
 *   Acct.bills()           账单，新的在前：付成的单、领到的钱、提现和原有示例合在一起，按单号对得上
 *   Acct.lim()             额度，后台「红包和转账额度」里现在生效的值
 *   Acct.used('rp')        今天已经发了多少钱、几笔（tr 是转账）
 *   Acct.check(kind, fen)  能不能付。不能付时返回 { why, t 标题, s 说明 }
 *
 * 演示假设，业务定了以后以后台设置为准：
 *   每个红包、一次合计、每天总额、每天笔数、短时间笔数是五条分开的规则，全部满足才能发；
 *   短时间笔数红包和转账各算各的；示例里的「今天」固定是 2026-12-28。
 */
(function () {
  const S = Page.sample.of(Page.store, 1), DAY = '2026-12-28', av = n => '../assets/avatars/' + n + '.svg';
  const LIM = { rpMax: '200', rpTotal: '10000', rpCount: '100', rpDay: '20000', rpDayN: '50', trMax: '50000', trDay: '200000', trDayN: '50', winMin: '10', winN: '20', hours: '24' };
  const WD0 = () => ({ id: Page.sample.id() ? 'TX20261228103000829' : 'TX20261228103000817', fen: 50000, k: 'card', to: '工商银行 储蓄卡（6021）', name: '宁*', st: 'a', at: '12-28 10:30' });
  const WD = { a: '待审核', p: '待打款', done: '已到账', rej: '已驳回，已退回', back: '已退回零钱' };
  /* [单号, 类型, 头像, 名称, 时间, 金额（分）, 状态, 说明] */
  const BASE = [
    ['TF20261228102214062', '转账', 'lotus', '转账给妈妈', '2026-12-28 10:22', -20000, '对方已收', ''],
    ['HB20261228102104127', '红包', 'orchid', '姑姑的红包', '2026-12-28 10:21', 8800, '已存入', '元旦快乐'],
    ['TF20261227184012093', '转账', 'tea', '转账给何师傅', '2026-12-27 18:40', -26000, '对方已收', '空调维修'],
    ['CZ20261227091207558', '充值', '', '充值到零钱', '2026-12-27 09:12', 100000, '成功', ''],
    ['HB20261226200511904', '红包', 'mountain', '发到「相亲相爱一家人」', '2026-12-26 20:05', -6600, '已领完', '人齐就是福'],
    ['TF20261225132218637', '转账', 'cat', '林晓雨转来', '2026-12-25 13:22', 13200, '已存入', ''],
    ['TX20261224114752310', '提现', '', '提现到工商银行', '2026-12-24 11:47', -50000, '已到账', ''],
    ['TF20261122193044018', '转账', 'sail', '转账给老周', '2026-11-22 19:30', -5800, '对方已收', ''],
    ['HB20261111081520773', '红包', 'orchid', '姑姑的红包', '2026-11-11 08:15', 2000, '已存入', '']
  ].map(([id, k, i, n, at, fen, st, memo]) => ({ id, k, i: i && av(i), n, at, fen, st, memo }));
  /* 以前签到领到的奖励：[哪天, 时间, 连续第几天, 奖励（分）]。签到记录（checkin.js）和账单都从这里取，单号一样 */
  const SIGN = [['12-27', '08:06', 4, 10], ['12-26', '08:15', 3, 20], ['12-25', '07:58', 2, 10], ['12-24', '08:21', 1, 10], ['12-22', '09:02', 1, 10]], signId = (d, u = '10001') => 'QD2026' + d.replace('-', '') + (Page.sample.id() ? '2' : '1') + u;
  const full = at => at.startsWith('今天') ? DAY + at.slice(2) : /^\d\d-\d\d/.test(at) ? '2026-' + at : at;
  const paid = kind => S.get('orders', []).filter(o => o.st === 'ok' && (!kind || o.kind === kind));
  const yuan = v => (v / 100).toLocaleString('zh-CN', { maximumFractionDigits: 2 });
  const Acct = {
    S, LIM, SIGN, signId, get WD0() { return WD0(); },
    bal: () => S.get('pay', {}).balance ?? 128650,
    move: fen => S.set('pay', { ...S.get('pay', {}), balance: Acct.bal() + fen }),
    /* 领到的红包、收到的转账、签到奖励。同一单号只进一次账 */
    has: id => S.get('got', []).some(g => g.id === id),
    got(o) { S.load(); if (Acct.has(o.id)) return; S.set('got', S.get('got', []).concat({ at: '今天 10:32', ...o })); Acct.move(o.fen); },
    bills() {
      S.load();
      const w = [S.get('wd', WD0())].concat(S.get('wds', [])).map(r => ({ id: r.id, k: '提现', i: '', n: '提现到' + r.to.replace(/ 储蓄卡|（.*）/g, ''), at: full(r.at), fen: -r.fen, st: WD[r.st], memo: r.why || '' }));
      const o = paid().map(o => ({ id: o.id, k: o.kind === 'rp' ? '红包' : '转账', i: o.i, n: (o.kind !== 'rp' ? '转账给' + o.n : o.grp ? '发到「' + o.n + '」' : '发给' + o.n + '的红包'), at: full(o.at), fen: -o.fen, st: o.kind === 'rp' ? '等待领取' : '等对方收款', memo: o.memo || '' })).reverse();
      const g = S.get('got', []).map(g => ({ k: '红包', st: '已存入', memo: '', ...g, at: full(g.at) })).reverse();
      /* 提交了还没存入的充值。存入以后在 got 里，单号一样 */
      const u = S.get('topups', []).filter(o => o.st === 'wait' || o.st === 'rej').map(o => ({ id: o.id, k: '充值', i: '', n: '充值到零钱', at: '2026-' + o.at.replace(/(\d+)月(\d+)日/, '$1-$2'), fen: o.fen, st: o.st === 'wait' ? '待核对' : '已驳回', memo: '附言 ' + o.code + (o.why ? '，' + o.why : ''), up: 1 })).reverse();
      const q = SIGN.map(([d, t, n, fen]) => ({ id: signId(d), k: '签到奖励', i: '', n: '连续签到第 ' + n + ' 天', at: '2026-' + d + ' ' + t, fen, st: '已存入', memo: '2026-' + d + ' 签到' }));
      return o.concat(u, g, w, BASE, q).sort((a, b) => (a.at < b.at ? 1 : a.at > b.at ? -1 : 0));
    },
    bill: id => Acct.bills().find(b => b.id === id),
    /* −260.00、+88.00 */
    sign: fen => (fen < 0 ? '−' : '+') + K.yuan(Math.abs(fen)),
    day: at => { const [, m, d, t] = at.match(/-(\d+)-(\d+) (.+)/); return +m + '月' + +d + '日 ' + t; },
    /* 收入和支出：红包、转账和签到奖励。充值、提现是自己的钱进出，不算 */
    sum: (l, out) => l.filter(b => ['红包', '转账', '签到奖励'].includes(b.k)).reduce((a, b) => a + (out ? Math.max(0, -b.fen) : Math.max(0, b.fen)), 0),
    lim() {
      const e = { ...LIM, ...S.get('limits', {}).eff }, n = k => +e[k];
      return { max: { rp: n('rpMax') * 100, tr: n('trMax') * 100, total: n('rpTotal') * 100 }, count: n('rpCount'), day: { rp: n('rpDay') * 100, tr: n('trDay') * 100 }, dayN: { rp: n('rpDayN'), tr: n('trDayN') }, win: { min: n('winMin'), n: n('winN') }, hours: n('hours') };
    },
    used(kind) {
      const l = paid(kind).filter(o => o.at.startsWith('今天')).map(o => o.fen).concat(BASE.filter(b => b.fen < 0 && b.at.startsWith(DAY) && b.k === (kind === 'rp' ? '红包' : '转账')).map(b => -b.fen));
      return { fen: l.reduce((a, b) => a + b, 0), n: l.length };
    },
    off: kind => ({ why: 'off', t: (kind === 'rp' ? '红包' : '转账') + '暂未开放', s: '平台现在没有开启这个功能，这次没有付款。' }),
    /* n 红包个数。other = 不是这个示例账户（大字版的长辈），只查开关和单笔 */
    check(kind, fen, n = 1, other) {
      S.load();
      const L = Acct.lim(), U = Acct.used(kind), rp = kind === 'rp', nm = rp ? '红包' : '转账', no = (why, s, t = '超过上限') => ({ why, t, s }), bal = Acct.bal();
      if (!Feat.get(rp ? 'packet' : 'transfer')) return Acct.off(kind);
      if (rp && n > L.count) return no('count', '一次最多发 ' + L.count + ' 个');
      if (rp && fen < n) return no('low', '每个红包至少 0.01 元');
      if (rp && fen / n > L.max.rp) return no('each', '单个红包最多 ' + yuan(L.max.rp) + ' 元，请改小一点');
      if (rp && fen > L.max.total) return no('total', '一次发的红包合计最多 ' + yuan(L.max.total) + ' 元');
      if (!rp && fen > L.max.tr) return no('each', '单笔转账最多 ' + yuan(L.max.tr) + ' 元', '超过单笔上限');
      if (other) return null;
      if (fen + U.fen > L.day[kind]) return no('day', '今天的' + nm + '最多 ' + yuan(L.day[kind]) + ' 元，已付 ' + yuan(U.fen) + ' 元，还能付 ' + yuan(Math.max(0, L.day[kind] - U.fen)) + ' 元', '超过今天的上限');
      if (U.n >= L.dayN[kind]) return no('dayN', '今天最多付 ' + L.dayN[kind] + ' 笔' + nm + '，已经用完，请明天再付', '今天的次数用完了');
      if (paid(kind).filter(o => Date.now() - (o.ts || 0) < L.win.min * 60000).length >= L.win.n) return no('win', L.win.min + ' 分钟内最多付 ' + L.win.n + ' 笔' + nm + '，请过一会儿再付', '付得太频繁了');
      if (fen > bal) return no('bal', '零钱不够，还差 ' + K.yuan(fen - bal) + ' 元', '零钱不够了');
      return null;
    }
  };
  window.Acct = Acct;

  /*
   * 支付密码：还能试几次、锁没锁、还要等多久，只有这一份。转账、红包、提现、修改支付密码都看它。
   * 每次都重新读存储，所以另一个标签页刚锁定，这边旧页面最后提交时也会停下。真实环境以服务端返回的结果为准。
   *
   *   PayPin.now()    { pin: ok 可用 / none 没设置 / locked 已锁定, left 还能试几次, min 还要等几分钟 }
   *   PayPin.wrong()  输错一次，返回新的状态；次数用完就锁定 30 分钟
   *   PayPin.good()   输对了，次数恢复
   *   PayPin.put(pin) 直接改成某个状态：重新设好密码、演示面板用
   */
  const TRY = 4, WAIT = 1800e3; let tick = 0;
  const put = o => S.set('pay', { ...S.get('pay', {}), ...o });
  const PayPin = window.PayPin = {
    now() {
      S.load(); const c = S.get('pay', {}), pin = c.pin || 'ok';
      if (pin !== 'locked') return { pin, left: c.left ?? TRY, min: 0 };
      const ms = (c.till ?? Date.now() + WAIT) - Date.now();
      if (ms <= 0) { PayPin.put('ok'); return PayPin.now(); }
      if (!tick) tick = setTimeout(() => { tick = 0; if (Page.now) Page.now.forceUpdate(); }, Math.min(ms + 50, 20000)); // 开着页面等，时间到了自己恢复
      return { pin, left: 0, min: Math.ceil(ms / 60000) };
    },
    wrong() { const n = PayPin.now(); if (n.pin === 'ok') n.left > 1 ? put({ left: n.left - 1 }) : PayPin.put('locked'); return PayPin.now(); },
    good: () => put({ left: TRY }),
    put: pin => put({ pin, left: pin === 'locked' ? 0 : TRY, till: pin === 'locked' ? Date.now() + WAIT : undefined }),
    /* 锁定时说的话，各入口一样，只有最后一句不同 */
    text: end => ['输错次数太多。大约 ', h('strong', { style: 'font-size:inherit' }, PayPin.now().min + ' 分钟'), ' 后可以再试，也可以现在找回。' + end]
  };
})();
