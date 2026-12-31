/*
 * 后台的充值待办和银行流水号查重：App、网页版提交的充值单（topup.js）和 5 笔固定示例排在一起，充值确认、数据概览、交易流水都从这里取。甲、乙分开。
 *
 *   Todo.rows()           等核对的，新的在前。k 是单号；固定示例的 k 是 1 到 5
 *   Todo.gone(k)          这一笔已经不在待办里的原因；还在就返回空
 *   Bank.used(流水号)      这个银行流水号有没有用过。充值审核和人工充值查的是同一份：'' 没有，'done' 用过，'wait' 用在一笔还没查到结果的人工充值上
 *   Todo.used(流水号)      同上，只说有没有
 *   Todo.end(r, x, who)   处理一笔：x 是 { st: 'ok', real 分, no 流水号 } 或 { st: 'rej', why 原因 }，who 是点确认的人。轮到时重新查是不是同一个人、权限、单子状态、金额和流水号，有一项不对就返回 { no 原因 }，什么都不改
 *   Todo.past()           处理过的，新的在前
 *
 * 只按单号处理，不按金额或附言猜。用户的截图只作参考，要在银行流水里看到钱才能存入。真实的入账、并发以服务端为准。
 */
(function () {
  const av = n => '../assets/avatars/' + n + '.svg', T = Page.sample.of(Page.store), MINE = 'CZ20261228103512044';
  const D = [
    { k: 1, u: 'ningyuan_88', n: '宁远', i: av('koi'), s: '12-28 10:35', a: '500.00', code: 'CZ4817', f: '附言对得上', name: '宁＊，和实名一致', card: '银行卡 6021', old: '6 笔，都正常', tip: '没有异常', id: MINE },
    { k: 2, u: 'liwenbo_88', n: '李文博', i: av('mountain'), s: '12-28 09:52', a: '2,000.00', code: '没有写', risk: 1, f: '没写附言', name: '李＊＊，和实名一致', card: '银行卡 2205', old: '1 笔异常', tip: '没写附言，请按户名和金额在银行流水里找', id: 'CZ20261228095214731' },
    { k: 3, u: 'laozhou', n: '周建', i: av('sail'), s: '12-28 09:30', a: '20,000.00', code: 'CZ4802', f: '附言对得上', name: '周＊，和实名一致', card: '银行卡 1175', old: '4 笔，都正常', tip: '没有异常', id: 'CZ20261228093026418' },
    { k: 4, u: 'ahmadfaiz', n: 'Ahmad Faiz', i: av('sail'), s: '12-28 09:18', a: '800.00', code: 'CZ4799', risk: 1, f: '付款人不同', name: '陈＊＊，和实名不一致', card: '银行卡 5580', old: '2 笔，都正常', tip: '付款人不是本人，应该退回', id: 'CZ20261228091841205' },
    { k: 5, u: 'xiaoyu_lin', n: '林晓雨', i: av('cat'), s: '12-28 09:05', a: '300.00', code: 'CZ4791', f: '附言对得上', name: '林＊＊，和实名一致', card: '银行卡 5518', old: '9 笔，都正常', tip: '没有异常', id: 'CZ20261228090533862' }
  ].map(r => ({ ...r, fen: K.fen(r.a.replace(/,/g, '')) }));
  const box = () => { T.load(); return T.get('adm-topup', { done: {}, used: ['B771204418820'] }); }, plain = x => String(x || '').normalize('NFKC').replace(/\s/g, '').toUpperCase();
  const mine = o => ({ k: o.id, id: o.id, u: 'ningyuan_88', n: '宁远', i: av('koi'), s: TopUp.time(o), a: K.yuan(o.fen), fen: o.fen, code: o.code, f: '还没核对', name: '实名是宁＊，请和流水核对', card: '以银行流水为准', old: '6 笔，都正常', tip: '用户刚提交，还没核对流水' });
  const all = () => TopUp.all().slice().reverse();
  const WAS = { done: '这笔刚刚已经在别处处理过，这次没有改动。请重新核对。', off: '用户刚刚撤回了这笔充值，这次没有改动。请重新核对。' };
  /* 一笔来款只能入账一次，不管从哪个入口。直接读两边已经写下的记录，两个入口都来问这里。空格、大小写、全角不算不同；甲、乙分开 */
  const Bank = window.Bank = {
    used(no) {
      const p = plain(no), hit = r => r && r.why === '银行转账' && plain(r.ref) === p; if (!p) return '';
      return box().used.map(plain).includes(p) || T.get('adm-rg', []).some(hit) ? 'done' : hit(T.get('adm-rgw', null)) ? 'wait' : '';
    },
    WAIT: '这个流水号用在一笔还没查到结果的人工充值上。请先到「人工充值」查清楚。'
  };
  const Todo = window.Todo = {
    rows: () => { const d = box().done; return all().filter(o => o.st === 'wait').map(mine).concat(D.filter(r => !d[r.k])); },
    gone(k) { const o = typeof k === 'string' ? TopUp.get(k) : null; return o ? (o.st === 'wait' ? '' : o.st === 'off' ? 'off' : 'done') : box().done[k] ? 'done' : ''; },
    used: no => !!Bank.used(no),
    /* 这一下能不能办，不能就返回一句话。点的时候查一次，轮到自己写之前再查一次 */
    check(r, x) {
      const g = Todo.gone(r.k), o = typeof r.k === 'string' ? TopUp.get(r.k) : D.find(d => d.k === r.k);
      if (!Adm.can('topup')) return Adm.deny; if (g || !o) return WAS[g || 'done']; if (o.fen !== r.fen) return '这笔的申请金额变了，这次没有改动。请重新核对。'; if (x.st !== 'ok') return x.why ? '' : '请写驳回的原因。';
      if (!plain(x.no)) return '请填写银行流水号。'; const b = Bank.used(x.no); if (b) return b === 'wait' ? Bank.WAIT + '这次没有存入。' : '这个流水号刚刚已经用过了，这次没有存入。请重新核对。';
      return Todo.gap(o, x.real);
    },
    /* 实际到账和申请金额对不对得上。差一分也不能存入，也不改原单的金额 */
    gap(o, real) {
      if (!TopUp.okFen(real)) return '金额不对，系统只能记 0.01 到 ' + K.yuan(TopUp.TECH) + ' 元，这次不能存入。';
      return real === o.fen ? '' : '金额对不上，不能存入。申请 ' + K.yuan(o.fen) + ' 元，实收 ' + K.yuan(real) + ' 元，' + (real < o.fen ? '少了 ' : '多了 ') + K.yuan(Math.abs(real - o.fen)) + ' 元。请再核对流水，没查清就先留着；确实不是这个数再驳回。驳回不会自动退款，要告诉用户带上转账凭证联系客服。';
    },
    /* 处理一笔。先排队，轮到了重新读订单、流水号、身份，再把订单、零钱、账单、流水号和日志一起写进去。没办成返回 { no 原因 }，什么都不写 */
    end: (r, x, who = Adm.id()) => Page.turn(() => {
      const no = (Adm.can('topup') && Adm.other(who)) || Todo.check(r, x); if (no) return { no };
      const ok = x.st === 'ok', at = Adm.log(ok ? '充值存入零钱' : '驳回充值', r.id, '附言 ' + r.code + '，申请 ' + r.a + ' 元，' + (ok ? '存入 ' + K.yuan(x.real) + ' 元，流水号 ' + x.no : '原因：' + x.why), undefined, r.s), o = { ...x, by: Adm.who, done: at }, g = box();
      if (typeof r.k === 'string') { if (!TopUp.settle(r.k, o)) return { no: WAS.done }; } else if (ok && r.u === 'ningyuan_88') Acct.got({ id: r.id, k: '充值', n: '充值到零钱', i: '', fen: x.real, st: '成功', at: r.s }); else if (ok) Dir.gain(r.u, x.real); // 存进这张单所属用户的零钱。用户新提交的单在 settle 里已经记过，不再记
      T.set('adm-topup', { done: typeof r.k === 'string' ? g.done : { ...g.done, [r.k]: o }, used: x.no ? g.used.concat(x.no) : g.used }); return true;
    }),
    past() {
      const d = box().done, l = all().filter(o => o.st === 'ok' || o.st === 'rej').map(o => ({ ...mine(o), ...o, fen: o.fen })).concat(D.filter(r => d[r.k]).map(r => ({ ...r, ...d[r.k] })));
      return l.sort((a, b) => ((a.done || '') < (b.done || '') ? 1 : -1));
    },
    /* 交易流水里本来就有的那一行（宁远的 500 元），处理后状态跟着变 */
    sync: r => { const x = r.c[0] === MINE && box().done[1]; return x ? { ...r, c: r.c.map((c, i) => (i === 4 && x.real ? K.yuan(x.real) : i === 5 ? (x.st === 'ok' ? { t: '成功', c: 'green' } : { t: '已驳回', c: 'gray' }) : c)) } : r; },
    /* 交易流水里的行：[单号, 类型, 用户, 收款账户, 金额, 状态, 时间] */
    trades: () => all().filter(o => TopUp.sent(o)).map(o => ({ k: o.id, u: 1, c: [o.id, '充值', { t: '宁远', i: av('koi') }, '收款账户 A', K.yuan(o.st === 'ok' ? o.real : o.fen), { wait: { t: '待确认', c: 'amber' }, ok: { t: '成功', c: 'green' }, rej: { t: '已驳回', c: 'gray' } }[o.st], TopUp.time(o)] }))
  };
})();
