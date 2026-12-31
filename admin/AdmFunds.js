// 资金对账：选哪天就看哪天。先看差额、没查清的来款和要核对的单子，下面才是怎么算出来的，最后是走势。数据在 ../shared/recon.js，通用写法见 ../shared/page.js
const brandName = () => '示例品牌' + (Page.sample.id() ? '乙' : '甲'), T = Page.sample.of(Page.store), y = K.yuan;
/* 对账单：表格文件，浏览器直接存到本机 */
const file = (d, x) => {
  const n = v => (v / 100).toFixed(2), r = Recon.rec(d), L = [['对账单', brandName()], ['日期', d], ['对账结果', Recon.st(d)[0]], ['确认人', r ? r.by : ''], ['确认时间', r ? r.at : ''], [], ['前一天结余', n(x.open)], ['充值', n(x.top)], ['提现', n(x.out)], ['人工调账', n(x.adj)], ['应有结余', n(x.end)], ['收款账户 A', n(x.a)], ['打款账户 B', n(x.b)], ['银行里合计', n(x.bank)], ['还没查清是谁的来款', n(x.lost)], ['相差', n(x.gap)], [], ['需要人工核对的单号', '类型', '金额', '问题'], ...x.items.map(i => [i.id, i.k, n(i.fen), i.why])];
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + L.map(r => r.join(',')).join('\r\n')], { type: 'text/csv' })); a.download = 'recon-' + (Page.sample.id() ? 'B' : 'A') + '-' + d + '.csv'; // 文件名用英文：有的系统不认中文名
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) { super(p); this.state = { d: Recon.day(p.d) ? p.d : Recon.last, all: false, how: 0, out: 0 }; }
  pick(d) { this.setState({ d }); }
  rows(d, x) { const t = T.get('adm-trade', null), at = d === Recon.last && !new URLSearchParams(location.search).get('d') ? {} : { d }; return x.items.map(i => { const cz = i.id.startsWith('CZ'), over = cz && t; return { ...i, over, why: i.why + (over ? '。现在' + { in: '已补入账', back: '已退回银行卡' }[t.k] : ''), href: cz ? Adm.to('AdmTrade', { id: i.id }, Adm.here({ d, ...at })) : Adm.to('AdmTrades', { q: i.id }, Adm.here({ d, ...at })) }; }); }
  down(d, x) { this.ask('dl', { power: 'recon', title: '下载 ' + d + ' 的对账单？', text: brandName() + '，包含当天的汇总、差额和要核对的单子。', ok: '下载', toast: '已下载 ' + d + ' 的对账单', fn: () => file(d, x), log: ['下载对账单', d, brandName()] }); }
  sure(d, x) {
    const was = () => { const r = Recon.rec(d); return r && d + ' 的对账已经由' + r.by + '在 ' + r.at + ' 确认过，这次没有重复记录。'; }; if (was()) return this.ask('no', this.no_(was()));
    const say = (x.gap ? '银行比账上多 ' + y(x.gap) + ' 元，当天没有处理完。' : '账目对得上，相差 0.00 元。') + (x.lost ? '另有 ' + y(x.lost) + ' 元来款没查清是谁的。' : '');
    this.ask('ok' + d, { power: 'recon', old: was, title: '确认 ' + d + ' 的对账？', text: brandName() + '。' + say + '确认只记下对账结果，不会改动余额；补入账、调账、退款请到对应页面处理。', input: !!x.gap, ph: '差额是哪一笔、怎么处理', need: '有差额，请写清楚原因', ok: '确认', fn: v => { Recon.confirm(d, x.gap ? String(v).trim() : '') ? this.say('已确认 ' + d + ' 的对账，已记入操作日志') : this.ask('no', this.no_(was())); } });
  }
  view() {
    const S = this.state, d = S.d, x = Recon.day(d), may = Adm.can('recon'), r = x && Recon.rec(d), sum = (t, l, end) => h('section.k-card', {}, K.title(t), h('dl.adm-sum', {}, l.map(([s, n, v, b, red]) => h('div', { key: n, class: b ? 'sum' : null }, h('dt', {}, h('i', {}, s), n), h('dd', { class: red ? 'red' : null }, v)))), end && K.note(end));
    const M = Recon.days.slice().reverse().map(k => [k, Recon.day(k)]), top = 50000000;
    return K.admin({ title: '资金对账', body: [Adm.tip(), K.toolbar(h('label.adm-date', {}, '对账日期', h('input.k-input', { type: 'date', 'aria-label': '对账日期', min: '2026-12-14', max: '2026-12-27', value: d, onchange: e => this.pick(e.target.value), oninput: e => this.pick(e.target.value) })), x && h('span.adm-rec', {}, K.tag(...Recon.st(d)), r && h('span', {}, r.by + ' ' + r.at + ' 确认'), r && h('a', { href: 'AdmLogs.html?q=' + d }, '看操作日志')), h('span.k-grow'), may && x && K.btn('下载对账单', () => this.down(d, x), 'plain'), may && x && !r && K.btn('确认 ' + d.slice(5) + ' 对账', () => this.sure(d, x))),
      !x ? h('section.k-card', {}, K.state({ icon: 'clock', t: d >= Recon.today ? '这一天还不能对账' : '没有这一天的记录', s: d >= Recon.today ? '当天的账第二天才能核对。最近能对的是 ' + Recon.last + '。' : '示例里有 2026-12-14 到 2026-12-27，请换个日期。', btns: K.btn('看 ' + Recon.last, () => this.pick(Recon.last), 'plain') }))
      : [r && r.memo && K.note('确认时的说明：' + r.memo),
        h('div.adm-nums', {}, h('div', {}, '相差（元）', h('strong', { class: x.gap ? 'red' : null }, y(x.gap)), h('small', {}, x.gap ? '银行比账上多' : '账目对得上')), h('div', {}, '还没查清是谁的来款（元）', h('strong', { class: x.lost ? 'red' : null }, y(x.lost)), h('small', {}, x.lost ? '没有算进差额' : '没有')), h('div', {}, '要核对的单子', h('strong', {}, x.items.length + ' 笔'), h('small', {}, x.items.length ? '合计 ' + y(x.items.reduce((n, i) => n + i.fen, 0)) + ' 元' : '没有'))),
        h('section.k-card', {}, K.title(d + ' 需要人工核对的单子'), x.items.length ? K.table([{ t: '单号', w: '24%' }, { t: '类型', w: '10%' }, { t: '金额（元）', al: 'right', w: '14%' }, '问题', { t: '操作', w: '12%' }], this.rows(d, x).map(i => ({ key: i.id, c: [i.id, i.k, y(i.fen), i.why, h('a.k-link', { href: i.href }, i.over ? '查看' : '核对')] })), { label: '需要人工核对的单子', min: 760 }) : K.note('这一天没有要核对的单子')),
        K.fold('这一天是怎么算出来的', '应有结余 ' + y(x.end) + '，银行里合计 ' + y(x.bank), S.how, () => this.setState({ how: !S.how }), h('div.k-grid', {}, sum('用户零钱怎么变的（元）', [['', '前一天结余', y(x.open)], ['+', '充值', y(x.top)], ['−', '提现', y(x.out)], ['±', '人工调账', (x.adj > 0 ? '+' : '') + y(x.adj)], ['=', '应有结余', y(x.end), 1]]),
          sum('银行里有多少钱（元）', [['', '收款账户 A', y(x.a)], ['', '打款账户 B', y(x.b)], ['=', '银行里合计', y(x.bank), 1], ['−', '用户零钱总额', y(x.end)], ['−', '还没查清是谁的来款', y(x.lost)], ['=', '相差', y(x.gap), 1, x.gap]], '红包和转账只在用户之间流动，不影响总额。没领的红包、没收的转账、还没打款的提现，都算在用户零钱里。'))), may && h('div', {}, h('a.k-link', { href: 'AdmAccounts.html' }, '录入银行余额'))],
      h('section.k-card', {}, K.title('对账记录'), K.table([{ t: '日期', w: '18%' }, { t: '结果', w: '20%' }, { t: '相差（元）', al: 'right' }, '谁确认的', '确认时间', { t: '操作', w: '14%' }], Recon.days.slice(0, S.all ? 99 : 5).map(k => { const r = Recon.rec(k), [t, c] = Recon.st(k); return { key: k, c: [k, { t, c }, y(Recon.day(k).gap), r && r.by, r && r.at, k === d ? '正在看' : K.ops([{ t: '看这一天', go: () => { this.pick(k); scrollTo(0, 0); } }])] }; }), { label: '对账记录', min: 680 }), !S.all && K.btns(K.btn('看全部 ' + Recon.days.length + ' 天', () => this.setState({ all: true }), 'plain'))),
      K.fold('近 14 天充值和提现', '每天各有多少', S.out, () => this.setState({ out: !S.out }), [h('div.adm-key', {}, h('span', {}, h('i'), '充值'), h('span', {}, h('i.o'), '提现')), h('div.adm-bars', { role: 'img', 'aria-label': '近 14 天每天的充值和提现，单位千元' }, M.map(([k, v]) => h('div', { key: k, title: k.slice(5) + '　充值 ' + y(v.top) + ' 元，提现 ' + y(v.out) + ' 元' }, h('span', {}, h('i', { style: 'height:' + v.top / top * 100 + '%' }), h('i.o', { style: 'height:' + v.out / top * 100 + '%' })), h('small', {}, k.slice(5).replace('-', '/')))))])] });
  }
}
Page.mount(Component);
