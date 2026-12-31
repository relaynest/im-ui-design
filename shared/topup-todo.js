/*
 * 后台的充值待办：App、网页版提交的充值单（topup.js）和 5 笔固定示例排在一起，充值确认、数据概览、交易流水都从这里取。甲、乙分开。
 *
 *   Todo.rows()           等核对的，新的在前。k 是单号；固定示例的 k 是 1 到 5
 *   Todo.gone(k)          这一笔已经不在待办里的原因；还在就返回空
 *   Todo.used(流水号)      这个银行流水号有没有用过
 *   Todo.end(r, x)        处理一笔：x 是 { st: 'ok', real 分, no 流水号 } 或 { st: 'rej', why 原因 }。先读最新状态，处理过或撤回了就返回 false，什么都不改
 *   Todo.past()           处理过的，新的在前
 *
 * 只按单号处理，不按金额或附言猜。用户的截图只作参考，要在银行流水里看到钱才能存入。真实的入账、并发以服务端为准。
 */
(function () {
  const av = n => '../assets/avatars/' + n + '.svg', T = Page.sample.of(Page.store), MINE = 'CZ20261228103512044';
  const D = [
    { k: 1, n: '宁远', i: av('koi'), s: '12-28 10:35', a: '500.00', code: 'CZ4817', f: '附言对得上', name: '宁＊，和实名一致', card: '银行卡 6021', old: '6 笔，都正常', tip: '没有异常', id: MINE },
    { k: 2, n: '李文博', i: av('mountain'), s: '12-28 09:52', a: '2,000.00', code: '没有写', risk: 1, f: '没写附言', name: '李＊＊，和实名一致', card: '银行卡 2205', old: '1 笔异常', tip: '没写附言，请按户名和金额在银行流水里找', id: 'CZ20261228095214731' },
    { k: 3, n: '周建', i: av('sail'), s: '12-28 09:30', a: '20,000.00', code: 'CZ4802', f: '附言对得上', name: '周＊，和实名一致', card: '银行卡 1175', old: '4 笔，都正常', tip: '没有异常', id: 'CZ20261228093026418' },
    { k: 4, n: 'Ahmad Faiz', i: av('sail'), s: '12-28 09:18', a: '800.00', code: 'CZ4799', risk: 1, f: '付款人不同', name: '陈＊＊，和实名不一致', card: '银行卡 5580', old: '2 笔，都正常', tip: '付款人不是本人，应该退回', id: 'CZ20261228091841205' },
    { k: 5, n: '林晓雨', i: av('cat'), s: '12-28 09:05', a: '300.00', code: 'CZ4791', f: '附言对得上', name: '林＊＊，和实名一致', card: '银行卡 5518', old: '9 笔，都正常', tip: '没有异常', id: 'CZ20261228090533862' }
  ].map(r => ({ ...r, fen: K.fen(r.a.replace(/,/g, '')) }));
  const box = () => { T.load(); return T.get('adm-topup', { done: {}, used: ['B771204418820'] }); }, plain = x => String(x || '').replace(/\s/g, '').toUpperCase();
  const mine = o => ({ k: o.id, id: o.id, n: '宁远', i: av('koi'), s: TopUp.time(o), a: K.yuan(o.fen), fen: o.fen, code: o.code, f: '还没核对', name: '实名是宁＊，请和流水核对', card: '以银行流水为准', old: '6 笔，都正常', tip: '用户刚提交，还没核对流水' });
  const all = () => TopUp.all().slice().reverse();
  const Todo = window.Todo = {
    rows: () => { const d = box().done; return all().filter(o => o.st === 'wait').map(mine).concat(D.filter(r => !d[r.k])); },
    gone(k) { const o = typeof k === 'string' ? TopUp.get(k) : null; return o ? (o.st === 'wait' ? '' : o.st === 'off' ? 'off' : 'done') : box().done[k] ? 'done' : ''; },
    used: no => box().used.map(plain).includes(plain(no)),
    end(r, x) {
      if (Todo.gone(r.k) || (x.no && Todo.used(x.no))) return false;
      const ok = x.st === 'ok', at = Adm.log(ok ? '充值存入零钱' : '驳回充值', r.id, '附言 ' + r.code + '，申请 ' + r.a + ' 元，' + (ok ? '存入 ' + K.yuan(x.real) + ' 元，流水号 ' + x.no : '原因：' + x.why), undefined, r.s), o = { ...x, by: Adm.who, done: at }, g = box();
      if (typeof r.k === 'string') TopUp.settle(r.k, o); else if (ok && r.k === 1) Acct.got({ id: r.id, k: '充值', n: '充值到零钱', i: '', fen: x.real, st: '成功', at: r.s });
      T.set('adm-topup', { done: typeof r.k === 'string' ? g.done : { ...g.done, [r.k]: o }, used: x.no ? g.used.concat(x.no) : g.used }); return true;
    },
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
