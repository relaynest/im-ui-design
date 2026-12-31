// 资金对账：选哪天就看哪天，汇总、差额、待核对的单子、下载和确认都跟着日期走。数据在 ../shared/recon.js，通用写法见 ../shared/page.js
const ACTS = {}, brandName = () => '示例品牌' + (Page.sample.id() ? '乙' : '甲'), T = Page.sample.of(Page.store);
/* 对账单：表格文件，浏览器直接存到本机 */
const file = (d, x) => {
  const n = v => (v / 100).toFixed(2), r = Recon.rec(d), L = [['对账单', brandName()], ['日期', d], ['对账结果', Recon.st(d)[0]], ['确认人', r ? r.by : ''], ['确认时间', r ? r.at : ''], [], ['前一天结余', n(x.open)], ['充值', n(x.top)], ['提现', n(x.out)], ['人工调账', n(x.adj)], ['应有结余', n(x.end)], ['收款账户 A', n(x.a)], ['打款账户 B', n(x.b)], ['银行里合计', n(x.bank)], ['还没查清是谁的来款', n(x.lost)], ['相差', n(x.gap)], [], ['需要人工核对的单号', '类型', '金额', '问题'], ...x.items.map(i => [i.id, i.k, n(i.fen), i.why])];
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + L.map(r => r.join(',')).join('\r\n')], { type: 'text/csv' })); a.download = 'recon-' + (Page.sample.id() ? 'B' : 'A') + '-' + d + '.csv'; // 文件名用英文：有的系统不认中文名
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) { super(p); this.state = { d: Recon.day(p.d) ? p.d : Recon.last, all: false }; }

  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, d = S.d, x = Recon.day(d), brand = 'var(--brand)', pick = d => this.setState({ d }), may = Adm.can('recon');
    const recs = h('section.k-card', { style: 'padding:20px' }, h('h2', { style: 'margin:0 0 14px;font-size:17px;font-weight:600' }, '对账记录'), K.table([{ t: '日期', w: '18%' }, { t: '结果', w: '20%' }, { t: '相差（元）', al: 'right' }, '谁确认的', '确认时间', { t: '操作', w: '14%' }], Recon.days.slice(0, S.all ? 99 : 5).map(k => { const r = Recon.rec(k), [t, c] = Recon.st(k); return { key: k, c: [k, { t, c }, K.yuan(Recon.day(k).gap), r && r.by, r && r.at, k === d ? '正在看' : K.ops([{ t: '看这一天', go: () => { pick(k); scrollTo(0, 0); } }])] }; }), { label: '对账记录', min: 680 }), !S.all && K.btns(K.btn('看全部 ' + Recon.days.length + ' 天', () => this.setState({ all: true }), 'plain')));
    const base = { brand, d, onD: e => pick(e.target.value), has: !!x, recs, dl: false, open: false };
    if (!x) return { ...base, none: h('section.k-card', {}, K.state({ icon: 'clock', t: d >= Recon.today ? '这一天还不能对账' : '没有这一天的记录', s: d >= Recon.today ? '当天的账第二天才能核对。最近能对的是 ' + Recon.last + '。' : '示例里有 2026-12-14 到 2026-12-27，请换个日期。', btns: K.btn('看 ' + Recon.last, () => pick(Recon.last), 'plain') })) };
    const r = Recon.rec(d), [st, c] = Recon.st(d), y = K.yuan, md = d.slice(5), trade = T.get('adm-trade', null);
    const was = () => { const r = Recon.rec(d); return r && d + ' 的对账已经由' + r.by + '在 ' + r.at + ' 确认过，这次没有重复记录。'; };
    const say = (x.gap ? '银行比账上多 ' + y(x.gap) + ' 元，当天没有处理完。' : '账目对得上，相差 0.00 元。') + (x.lost ? '另有 ' + y(x.lost) + ' 元来款没查清是谁的。' : '');
    return { ...base, y: { open: y(x.open), top: y(x.top), out: y(x.out), adj: (x.adj > 0 ? '+' : '') + y(x.adj), end: y(x.end), a: y(x.a), b: y(x.b), bank: y(x.bank), lost: y(x.lost), gap: y(x.gap), gc: x.gap ? 'var(--danger-text)' : 'inherit' },
      tag: h('span.adm-rec', {}, K.tag(st, c), r && h('span', {}, r.by + ' ' + r.at + ' 确认'), r && h('a', { href: 'AdmLogs.html?q=' + d }, '看操作日志')), memo: r && r.memo ? K.note('确认时的说明：' + r.memo) : null, title: d + ' 需要人工核对的单子',
      items: x.items.map(i => { const over = i.id.startsWith('CZ') && trade; return { ...i, amt: y(i.fen), why: i.why + (over ? '。现在' + { in: '已补入账', back: '已退回银行卡' }[trade.k] : ''), href: i.id.startsWith('CZ') ? 'AdmTrade.html?id=' + i.id : 'AdmTrades.html?q=' + i.id, act: over ? '查看' : '核对' }; }), clear: !x.items.length,
      dl: may, open: may && !r, yes: '确认 ' + md + ' 对账',
      a0: () => this.ask('dl', { power: 'recon', title: '下载 ' + d + ' 的对账单？', text: brandName() + '，包含当天的汇总、差额和要核对的单子。', ok: '下载', toast: '已下载 ' + d + ' 的对账单', fn: () => file(d, x), log: ['下载对账单', d, brandName()] }),
      a1: () => { if (was()) return this.ask('no', this.no_(was())); this.ask('ok' + d, { power: 'recon', old: was, title: '确认 ' + d + ' 的对账？', text: brandName() + '。' + say + '确认只记下对账结果，不会改动余额；补入账、调账、退款请到对应页面处理。', input: !!x.gap, ph: '差额是哪一笔、怎么处理', need: '有差额，请写清楚原因', ok: '确认', fn: v => { Recon.confirm(d, x.gap ? String(v).trim() : '') ? this.say('已确认 ' + d + ' 的对账，已记入操作日志') : this.ask('no', this.no_(was())); } }); } };
  }
}

Page.mount(Component);
