/*
 * 签到：规则、签到记录、奖励有没有到账，App 和后台都从这里读写。
 * 规则甲、乙共用；记录和奖励按示例品牌分开。一个人一天只有一条记录，记录的单号就是奖励入账的单号，所以重复点、几个标签页一起点、补发，都只会入账一次。
 *
 *   Sign.rule()              现在的规则；amt(n) 连续第 n 天能得多少（分）。ids 和 bonus 一一对应，是每一档固定的编号，改天数也不变
 *   Sign.all() / get(单号)   全部记录 / 其中一条：{ id, u, n, i, day, at, run, fen, st, req, by }
 *                            st：ok 已到账 / wait 待确认（没有返回结果，先查账）/ fail 发放失败
 *   Sign.today() / streak()  我今天的记录 / 到现在连续签了几天
 *   Sign.go(结果)            我签到。已经签过就返回原来那条，不再入账
 *   Sign.pay(单号, 结果)     补发。只认失败的那条，人和金额都用原记录的，规则后来怎么改都不影响
 *   Sign.settle(单号, 到账)  待确认的查账：到账就补记入账，没到账变成失败，才可以补发
 */
(function () {
  const S = Acct.S, DAY = '2026-12-28', BASE = { on: true, base: 10, bonus: [[3, 20], [7, 88]] };
  /* [谁, 头像, 编号, 哪天, 时间, 连续第几天, 奖励（分）, 状态] */
  const ME = ['宁远', 'koi', '10001'], RAW = [['高手张', 'bamboo', '10062', '12-28', '08:02', 3, 20, 'ok'], ['林晓雨', 'cat', '10015', '12-28', '07:55', 7, 88, 'ok'], ['妈妈', 'lotus', '10008', '12-28', '07:31', 12, 10, 'ok'], ['苏念', 'orchid', '10033', '12-28', '00:03', 1, 10, 'fail'], ['周建', 'sail', '10047', '12-27', '22:10', 2, 10, 'ok'], ...Acct.SIGN.map(([d, t, run, fen]) => [...ME, d, t, run, fen, 'ok'])];
  const make = ([n, i, u, d, t, run, fen, st]) => ({ id: Acct.signId(d, u), u, n, i, day: '2026-' + d, at: d + ' ' + t, run, fen, st });
  const mine = () => S.get('signs', {}), put = r => { S.set('signs', { ...mine(), [r.id]: r }); return r; };
  const prev = d => new Date(Date.parse(d) - 864e5).toISOString().slice(0, 10);
  /* 入账：余额和账单一起变，单号相同只入一次。别人的钱包不在这个示例里，只记状态 */
  const paid = r => { if (r.u === ME[2]) Acct.got({ id: r.id, k: '签到奖励', n: '连续签到第 ' + r.run + ' 天', i: '', fen: r.fen, st: '已存入', at: '今天 10:32', memo: r.day + ' 签到' }); };
  const Sign = window.Sign = {
    rule: () => { Page.store.load(); const R = { ...BASE, ...Page.store.get('checkin', {}), on: Feat.get('checkin') }; return { ...R, ids: R.ids && R.ids.length === R.bonus.length ? R.ids : R.bonus.map(b => 'd' + b[0]) }; },
    amt(n) { const R = Sign.rule(), b = R.bonus.find(x => x[0] === n); return b ? b[1] : R.base; },
    all: () => { S.load(); const m = mine(), l = RAW.map(make), has = l.map(r => r.id); return l.map(r => m[r.id] || r).concat(Object.values(m).filter(r => !has.includes(r.id))).sort((a, b) => b.at.localeCompare(a.at)); },
    get: id => Sign.all().find(r => r.id === id) || null,
    mine: () => Sign.all().filter(r => r.u === ME[2]),
    today: () => Sign.mine().find(r => r.day === DAY) || null,
    streak() { const l = Sign.mine(), at = d => l.find(r => r.day === d), r = at(DAY) || at(prev(DAY)); return r ? r.run : 0; },
    go(st = 'ok') { const old = Sign.today(); if (old) return { r: old, dup: 1 }; const r = put(make([...ME, DAY.slice(5), '10:32', Sign.streak() + 1, Sign.amt(Sign.streak() + 1), st])); if (st === 'ok') paid(r); return { r }; },
    pay(id, st = 'ok') { const r = Sign.get(id); if (!r || r.st !== 'fail') return null; const n = put({ ...r, st, by: Adm.who }); if (st === 'ok') paid(n); return n; },
    settle(id, ok) { const r = Sign.get(id); if (!r || r.st !== 'wait') return null; const n = put({ ...r, st: ok ? 'ok' : 'fail', by: Adm.who }); if (ok) paid(n); return n; },
    apply(id, memo) { const r = Sign.get(id); return r && r.st === 'fail' && !r.req ? put({ ...r, req: { by: Adm.who, memo } }) : null; },
    /* 只给演示面板用：把我今天的签到恢复成没签，入账的也一起退掉 */
    undo() { const r = Sign.today(); if (!r) return; const m = { ...mine() }; delete m[r.id]; S.set('signs', m); if (Acct.has(r.id)) { S.set('got', S.get('got', []).filter(g => g.id !== r.id)); Acct.move(-r.fen); } }
  };
})();
