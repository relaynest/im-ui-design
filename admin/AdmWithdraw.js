// 提现 · 第一步审核：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const D = [
  { k: 1, st: 'a', by: [], n: '高手张', i: '../assets/avatars/bamboo.svg', s: '12-27 22:38', a: '9,800.00', f: '零钱已冻结', risk: 1, frz: 1, fee: '9.80', bank: '银行卡 8830', name: '张＊＊，和实名一致', src: '近 7 天收到 63 人转账，多为 800 元', old: '5 笔，共 36,400.00 元', tip: '短时间内多笔同额收款，又被 6 人举报' },
  { k: 2, st: 'a', by: ['许静'], n: '周建', i: '../assets/avatars/sail.svg', s: '12-28 09:10', a: '12,000.00', f: '等你复核', big: 1, fee: '12.00', bank: '银行卡 1175', name: '周＊，和实名一致', src: '本人充值 15,000.00 元', old: '3 笔，都已到账', tip: '没有异常' },
  { k: 3, st: 'a', by: [], n: 'Tan Wei Ming', i: '../assets/avatars/tea.svg', s: '12-28 09:26', a: '10,500.00', f: '需要两人审核', big: 1, fee: '10.50', bank: '银行卡 4402', name: 'T＊＊ W＊＊ M＊＊＊，和实名一致', src: '群收款和转账', old: '8 笔，都已到账', tip: '没有异常' },
  { k: 4, st: 'a', by: [], n: '安然', i: '../assets/avatars/persimmon.svg', s: '12-28 09:41', a: '3,000.00', f: '没有异常', fee: '3.00', bank: '银行卡 7093', name: '安＊，和实名一致', src: '本人充值', old: '2 笔，都已到账', tip: '没有异常' },
  { k: 5, st: 'a', by: [], n: '林晓雨', i: '../assets/avatars/cat.svg', s: '12-28 10:02', a: '1,460.00', f: '没有异常', fee: '1.46', bank: '银行卡 5518', name: '林＊＊，和实名一致', src: '红包和转账', old: '4 笔，都已到账', tip: '没有异常' },
  { k: 6, st: 'a', by: [], n: '苏念', i: '../assets/avatars/orchid.svg', s: '12-28 10:18', a: '1,000.00', f: '没有异常', fee: '1.00', bank: '银行卡 2260', name: '苏＊，和实名一致', src: '转账', old: '1 笔，已到账', tip: '没有异常' },
  { k: 7, st: 'a', by: [], n: '宁远', i: '../assets/avatars/koi.svg', s: '12-28 10:30', a: '500.00', f: '没有异常', fee: '0.50', bank: '银行卡 6021', name: '宁＊，和实名一致', src: '本人充值、红包', old: '3 笔，都已到账', tip: '没有异常' },
  { k: 8, st: 'p', by: ['许静'], n: '何建军', i: '../assets/avatars/tea.svg', s: '12-28 08:47', a: '2,000.00', f: '等打款', fee: '2.00', bank: '银行卡 3306' },
  { k: 9, st: 'p', by: ['许静'], n: 'Ahmad Faiz', i: '../assets/avatars/sail.svg', s: '12-28 08:59', a: '1,200.00', f: '等打款', fee: '1.20', bank: '银行卡 5471' }
].map(r => ({ ...r, full: r.n + '（示例户名）', bk: '[用户绑定的银行和开户行]', no: '0000 0000 0000 ' + r.bank.slice(-4) }));
const ACTS = {};
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) { super(p); this.state = { l: D, st: p.start === 'pay' ? 'p' : 'a', k: 1, d: false, msg: '', no: '', from: '打款账户 B', slip: false, card: false, e: '' }; }
  
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = 'var(--brand)';
    const st = S.st, all = S.l, L = all.filter(r => r.st === st), cur = { ...(L.find(r => r.k === S.k) || L[0] || {}) }, num = x => parseFloat(String(x).replace(/,/g, '')) || 0, fm = x => x.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const clr = { d: false, no: '', slip: false, card: false, e: '' }, me = '陈立';
    const put = (o, msg) => { const n = L.filter(r => r.k !== cur.k); this.setState(s => ({ ...clr, l: s.l.map(r => r.k === cur.k ? { ...r, ...o } : r), k: (o.st && n[0]) ? n[0].k : cur.k, msg })); };
    const rm = msg => { const n = L.filter(r => r.k !== cur.k); this.setState(s => ({ ...clr, l: s.l.filter(r => r.k !== cur.k), k: n[0] ? n[0].k : 0, msg })); };
    cur.tc = cur.risk ? '#B02F20' : '#1F5A3C'; cur.byT = (cur.by || []).length ? cur.by.join('、') + '已通过' : '还没有人审核';
    const pass = () => {
      if (cur.frz) return this.ask('fz', { title: '零钱已经冻结', text: '要先在「冻结审批」里解冻，才能提现。', ok: '去看看', go: 'AdmFreeze.html' });
      if (cur.by.includes(me)) return this.say('你已经审核过，要另一位财务复核');
      const by = [...cur.by, me];
      cur.big && by.length < 2 ? put({ by, f: '等另一位复核' }, '已通过：' + cur.n + '，等另一位财务复核') : put({ by, st: 'p', f: '等打款' }, '已通过：' + cur.n + '，转到「待打款」');
    };
    const paid = () => {
      const e = cur.by.includes(me) ? '这笔是你审核的，要由另一位财务打款' : !(S.no || '').trim() ? '请填写银行流水号' : !S.slip ? '请上传银行回单' : '';
      if (e) return this.setState({ e });
      this.ask('pd', { title: '确认已经转出 ' + cur.a + ' 元？', text: '转给 ' + cur.full + '，' + cur.bank + '。确认后不能撤回。', ok: '确认打款', toast: '已完成，并通知用户', fn: () => rm('已打款：' + cur.n) });
    };
    const sw = (k, t) => ({ t: t + '（' + all.filter(r => r.st === k).length + '）', on: st === k, bg: st === k ? 'var(--brand)' : 'var(--surface-card)', c: st === k ? 'var(--ink-on-brand)' : 'var(--ink)', go: () => this.setState({ ...clr, st: k, k: 0, msg: '' }) });
    return { brand, x: () => {}, cur, pass, paid, rm: () => rm('已驳回：' + cur.n), isA: st === 'a', isP: st === 'p', tabs: [sw('a', '待审核'), sw('p', '待打款')], sum: fm(L.reduce((n, r) => n + num(r.a), 0)),
      q: L.map(r => ({ ...r, sel: r.k === cur.k ? 'var(--brand-tint)' : 'transparent', fc: r.risk ? 'var(--danger-strong)' : 'var(--ink-muted)', go: () => this.setState({ ...clr, k: r.k, msg: '' }) })), empty: !L.length, has: L.length > 0, more: 0, msg: S.msg, dlg: S.d, open: () => this.setState({ d: true }), shut: () => this.setState({ d: false }),
      okT: cur.frz ? '先处理冻结' : cur.big && !(cur.by || []).length ? '通过，交给下一位复核' : cur.big ? '复核通过，转去打款' : '通过，转去打款', card: S.card ? cur.no : '＊＊＊＊ ＊＊＊＊ ＊＊＊＊ ' + String(cur.bank || '').slice(-4), showT: S.card ? '隐藏' : '显示完整卡号', show: () => { if (!S.card) this.say('已显示，这次查看会记入操作日志'); this.setState({ card: !S.card }); },
      from: S.from, on_from: e => this.setState({ from: e.target.value }), no: S.no, on_no: e => this.setState({ no: e.target.value, e: '' }), slipT: S.slip ? '银行回单已上传' : '上传银行回单', slip: () => { this.setState({ slip: true, e: '' }); this.say('已上传'); }, e: S.e,
      back: () => this.ask('bk', { title: '银行没转成功？', text: '钱会退回用户的零钱，手续费一起退。请先确认银行账户没有扣款。', sel: ['卡号错误', '户名不符', '银行卡已注销', '其他'], ok: '退回零钱', danger: true, toast: '已退回零钱，并通知用户', fn: () => rm('已退回：' + cur.n) }) };
  }
}

Page.mount(Component);
