// 工作台应用：和 App 工作台共用一份（../shared/apps.js）。保存前检查地址，保存后要发布才生效
const ST = { live: ['已生效', 'ok'], saved: ['已保存，没发布', 'wait'], bad: ['地址校验失败', 'bad'] };
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) { super(p); this.state = { L: Apps.list(), q: '', g: '' }; }
  put(L, live) { this.setState({ L }); if (live) Apps.save(L); }
  view() {
    const S = this.state, L = S.L.filter(a => a.n.includes(S.q.trim()) && (!S.g || a.g === S.g)), wait = S.L.filter(a => a.st === 'saved').length, ed = (a, o) => this.put(S.L.map(x => x.k === a.k ? { ...x, ...o, st: 'saved' } : x)), mv = (a, d) => { const l = [...S.L], i = l.indexOf(a), j = i + d; if (j < 0 || j >= l.length) return; [l[i], l[j]] = [l[j], { ...a, st: a.st === 'bad' ? 'bad' : 'saved' }]; this.put(l); };
    return K.admin({ title: '工作台应用', role: '阿明（运营）', img: 'tea', right: [K.btn('添加应用', () => { this.setState({ f: { g: '办公', url: 'https://' }, e: {} }); this.open('ed', {}); }, 'plain'), K.btn(wait ? '发布 ' + wait + ' 项修改' : '发布', () => this.ask('pb', { title: '发布到 App？', text: '用户下次打开工作台就能看到。', ok: '发布', toast: '已发布，已生效', fn: () => this.put(S.L.map(a => a.st === 'saved' ? { ...a, st: 'live' } : a), 1) }), 'primary', { disabled: !wait })], body: [!Feat.get('workbench') && K.tip('工作台现在是关闭的，用户看不到。', 'wait', h('a', { href: 'AdmFeatures.html' }, '去打开')), K.toolbar(K.search(S.q, q => this.setState({ q }), '应用名称'), K.select('分组', S.g, [['', '全部分组'], ...new Set(S.L.map(a => a.g))], g => this.setState({ g }))),
      K.table(['应用', '分组', { t: '地址', w: '24%' }, '显示', '状态', { t: '操作', w: '24%' }], L.map(a => ({ key: a.k, c: [h('span.k-tc', {}, h('i.wb-i', { style: 'background:' + a.c }, K.icon(a.i, 18)), a.n), a.g, h('span', { style: 'overflow-wrap:anywhere' }, a.url), K.switch(a.on, () => ed(a, { on: !a.on }), a.n), { t: ST[a.st][0], c: ST[a.st][1] }, K.ops([{ t: '修改', go: () => { this.setState({ f: { ...a }, e: {} }); this.open('ed', { a }); } }, { t: '上移', go: () => mv(a, -1) }, { t: '下移', go: () => mv(a, 1) }, { t: '删除', red: 1, go: () => this.ask('d', { title: '删除「' + a.n + '」？', ok: '删除', danger: true, toast: '已删除', fn: () => this.put(S.L.filter(x => x !== a), 1) }) }])] })), { label: '工作台应用', min: 860 })] });
  }
  layers = {
    ed({ a }) {
      const S = this.state, f = S.f, e = S.e, set = k => v => this.setState(s => ({ f: { ...s.f, [k]: v }, e: { ...s.e, [k]: '' } }));
      const go = () => { const x = { n: (f.n || '').trim() ? '' : '请填写名称', url: /^https:\/\/[\w.-]+\.\w+/.test(f.url || '') ? '' : '地址要以 https:// 开头' }; if (x.n || x.url) return this.setState({ e: x }); const n = { i: 'grid', c: 'var(--brand)', on: true, k: 'n' + Date.now(), ...f, st: 'saved' }; this.put(a ? S.L.map(y => y.k === a.k ? n : y) : S.L.concat(n)); this.close(); this.say('已保存，发布后生效'); };
      return K.sheet(this, { title: a ? '修改应用' : '添加应用', body: [K.field({ label: '名称', value: f.n, on: set('n'), max: 8, err: e.n }), K.field({ label: '分组', opts: ['办公', '财务', '后勤', '其他'], value: f.g, on: set('g') }), K.field({ label: '打开的地址', value: f.url, on: set('url'), err: e.url }), K.agree(!!f.star, set('star'), '放到「常用」'), K.agree(!!f.deny, set('deny'), '只给有权限的人用')], foot: [K.btn('取消', () => this.close(), 'plain'), K.btn('保存', go)] });
    }
  };
}
Page.mount(Component);
