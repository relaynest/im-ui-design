/*
 * 资金对账：每天一份，日期、汇总、差额、待核对的单子都从这里取，页面上看到的一定是同一天。
 * 确认结果按示例品牌和日期各存一条，只能确认一次。确认只是记下结果，不动余额；补入账、调账、退款各走各的页面。
 *
 *   Recon.day(d)          这一天的数字；没有这一天就返回 null
 *   Recon.rec(d)          谁在什么时候确认的；没确认返回 null
 *   Recon.st(d)           [文字, 颜色]：已确认 / 有差异 / 待核对
 *   Recon.confirm(d, 说明) 记下结果，已经有了就不改，返回 null
 */
(function () {
  const S = Page.sample.of(Page.store), Y = '2026-';
  /* [日期, 充值, 提现, 人工调账]，单位分。前一天结余由最后一天往前倒推，天天接得上 */
  const RAW = [['12-14', 35211000, 19824000], ['12-15', 33796000, 20488000], ['12-16', 36125000, 18703000], ['12-17', 34372000, 20965000], ['12-18', 37048000, 22130000], ['12-19', 40169000, 23588000], ['12-20', 41834000, 24821000], ['12-21', 36483000, 20894000], ['12-22', 34927000, 19612000], ['12-23', 35756000, 20341000], ['12-24', 37718000, 21795000], ['12-25', 39594000, 22673000], ['12-26', 42136000, 23987000, 60000], ['12-27', 38642000, 21430000, 0]];
  const CZ = { id: 'CZ20261226141503318', k: '充值', fen: 200000, why: '银行收到了钱，附言没写，不知道是谁' }, TX = { id: 'TX20261225094122075', k: '提现', fen: 60000, why: '银行退回，户名不符。钱回到了银行，当天还没退回用户零钱' };
  /* 那天结束时：lost 还没查清是谁的来款，gap 银行比账上多出来的钱，items 要核对的单子 */
  const MORE = { '12-25': { gap: 60000, items: [TX] }, '12-26': { lost: 200000, items: [CZ, { ...TX, why: '银行退回，户名不符。当天已用调账退回用户零钱' }] }, '12-27': { lost: 200000, items: [CZ] } };
  const DAYS = {}; let end = 301824050;
  RAW.slice().reverse().forEach(([d, top, out, adj = 0]) => { const open = end - top + out - adj, m = { gap: 0, lost: 0, items: [], ...MORE[d] }, bank = end + m.gap + m.lost, a = d === '12-27' ? 182262450 : Math.round(bank * .6035 / 100) * 100; DAYS[Y + d] = { d: Y + d, open, top, out, adj, end, a, b: bank - a, bank, ...m }; end = open; });
  /* 12-24 以前的都已经确认过，第二天上午由财务确认 */
  const OLD = {}; Object.keys(DAYS).filter(d => d <= Y + '12-24').forEach((d, i) => { OLD[d] = { by: '许静', at: '12-' + (+d.slice(8) + 1) + ' 09:' + (31 + i % 9), memo: '' }; });
  const Recon = window.Recon = {
    days: Object.keys(DAYS).sort().reverse(), last: Y + '12-27', today: Y + '12-28',
    day: d => DAYS[d] || null,
    rec: d => { S.load(); return S.get('recon', {})[d] || OLD[d] || null; },
    st: d => { const r = Recon.rec(d), x = DAYS[d]; return r ? [x.gap ? '已确认，有差异' : '已确认', x.gap ? 'wait' : 'ok'] : x.gap ? ['有差异', 'bad'] : ['待核对', 'wait']; },
    confirm(d, memo) {
      if (!DAYS[d] || Recon.rec(d)) return null;
      const at = Adm.log('确认对账', d, '相差 ' + K.yuan(DAYS[d].gap) + ' 元' + (memo ? '，' + memo : '')), r = { by: Adm.who, at, memo: memo || '' }; S.set('recon', { ...S.get('recon', {}), [d]: r }); return r;
    },
    /* 以前那些确认，在操作日志里也查得到 */
    logs: () => Object.keys(OLD).map((d, i) => ({ k: 'r' + i, c: [OLD[d].at + ':0' + i % 10, OLD[d].by, '确认对账', d, '相差 0.00 元', '10.2.0.19'] }))
  };
})();
