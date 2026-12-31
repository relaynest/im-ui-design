// 系统通知：一页里选范围、写内容、看手机上的样子，点「预览并提交」再确认一次。提交后照原来的流程等审核，定时的到时间再发。只在本机演示，不会真的发出去
// 提交过的存在这里，甲、乙分开；没写完的草稿也留着
const T = Page.sample.of(Page.store), M = Page.sample.of(Page.mem), WHO = [['all', '所有人', 48216], ['cn', '中国地区', 41870], ['my', '马来西亚地区', 6346], ['one', '指定用户', 0]], LANG = ['简体中文', '繁體中文', 'English', 'Bahasa Melayu'], NOW = '2026-12-28T10:30';
const OLD = [['谨防冒充客服', '所有人', '46,902', '18,340', '12-20 10:00', { t: '已发送', c: 'ok' }], ['新版本上线', '所有人', '45,110', '9,874', '12-05 10:00', { t: '已发送', c: 'ok' }], ['元旦客服时间', '所有人', '', '', '12-31 09:00', { t: '等待发送', c: 'wait' }]];
const ids = s => [...new Set(String(s).split(/[\s,，、]+/).filter(Boolean))], at = s => s.slice(5, 16).replace('T', ' ');
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) { super(p); this.state = { to: 'all', u: '', lang: LANG[0], t: '', c: '', when: '现在', at: '2026-12-29T09:00', e: {}, ...M.get('notice', {}) }; }
  set(o) { this.setState(s => { const n = { ...s, ...o, e: {} }; const { to, u, lang, t, c, when, at } = n; M.set('notice', { to, u, lang, t, c, when, at }); return { ...o, e: {} }; }); }
  /* 发给谁、多少人。指定用户按账号认，查不到就说是哪一个 */
  whom() { const S = this.state, w = WHO.find(w => w[0] === S.to); if (S.to !== 'one') return { n: w[2], s: w[1] + '（' + w[2].toLocaleString('en-US') + ' 人）' }; const l = ids(S.u), P = l.map(x => [x, Dir.pick(x)]), no = P.filter(x => x[1].length !== 1); return { n: l.length, s: '指定用户（' + l.length + ' 人）', bad: no.length ? no[0][0] + (no[0][1].length ? ' 有同名的，请填账号' : ' 没有找到') : '', l: P.map(x => x[1][0]) }; }
  check() { const S = this.state, w = this.whom(), e = {}; if (S.to === 'one' && (!w.n || w.bad)) e.u = w.bad || '请填写要发给谁'; if (!S.t.trim()) e.t = '请填写标题'; if (!S.c.trim()) e.c = '请填写内容'; if (S.when === '定时发送' && !(S.at > NOW)) e.at = '发送时间要晚于现在'; return e; }
  next(who) { const e = this.check(); if (Object.keys(e).length) return this.setState({ e }, () => { const i = document.querySelector('.adm-write [aria-invalid=true], .adm-write .k-err'), b = i && (i.matches('input,textarea') ? i : i.closest('.k-field, div').querySelector('input, textarea')); if (b) b.focus(); }); this.open('sure', { who: this.seenBy, brand: Page.sample.id(), id: Date.now().toString(36) }); }
  phone() { const S = this.state; return h('div.adm-phone', {}, h('small', {}, '系统通知　' + (S.when === '现在' ? '审核通过后' : at(S.at))), h('strong', {}, S.t.trim() || '标题'), h('p', {}, S.c.trim() || '内容会显示在这里')); }
  view() {
    const S = this.state, can = Adm.can('notice'), w = this.whom(), L = T.get('notices', []).concat(OLD.map((c, i) => ({ k: 'o' + i, c })));
    return K.admin({ title: '系统通知', body: [!can && K.tip('你现在是' + Adm.name + '，这一页只能看。能发通知的是运营和系统管理员。', 'info'), can && h('div.adm-two.adm-write', {}, h('section.k-card.adm-set', {}, h('b', {}, '写一条通知'),
      h('div.adm-2', {}, K.field({ label: '发给谁', opts: WHO.map(w => [w[0], w[1] + (w[2] ? '（' + w[2].toLocaleString('en-US') + ' 人）' : '')]), value: S.to, on: to => this.set({ to }) }), K.field({ label: '语言', opts: LANG, value: S.lang, on: lang => this.set({ lang }) })),
      S.to === 'one' && K.field({ label: '用户账号', value: S.u, on: u => this.set({ u }), ph: '多个账号用逗号隔开', err: S.e.u, hint: !w.bad && w.n ? '找到：' + w.l.map(u => u.n).join('、') : '' }),
      K.field({ label: '标题', value: S.t, on: t => this.set({ t: t.slice(0, 30) }), ph: '最多 30 个字', err: S.e.t }), K.field({ label: '内容', area: 4, value: S.c, on: c => this.set({ c: c.slice(0, 300) }), ph: '最多 300 个字', err: S.e.c }),
      h('div.adm-2', {}, K.field({ label: '什么时候发', opts: ['现在', '定时发送'], value: S.when, on: when => this.set({ when }) }), S.when === '定时发送' && K.field({ label: '发送时间', type: 'datetime-local', value: S.at, on: at => this.set({ at }), err: S.e.at, hint: '按北京时间' })),
      h('div.k-btns.end', {}, K.btn('先发给我看看', () => { const e = this.check(); delete e.at; delete e.u; Object.keys(e).length ? this.setState({ e }) : this.say('示例：已发到你的手机'); }, 'plain'), K.btn('预览并提交', () => this.next()))),
      h('section.k-card', {}, h('b', {}, '手机上看到的样子'), this.phone())),
      h('section.k-card', {}, K.title('发过的通知'), K.table([{ t: '标题', w: '28%' }, '发给谁', { t: '送达', al: 'right' }, { t: '打开', al: 'right' }, '发送时间', '状态'], L, { label: '发过的通知', min: 720 }))] });
  }
  layers = {
    sure({ who, brand, id }) {
      const S = this.state, w = this.whom(), now = S.when === '现在';
      const go = () => this.turn(() => { const no = !Adm.can('notice') ? Adm.deny : Adm.other(who) || (brand !== Page.sample.id() ? '示例品牌换了，这次没有提交。' : T.get('notices', []).some(x => x.k === id) ? '这条已经提交过，不会再提交一次。' : ''); if (no) return { no }; Adm.log('提交系统通知', S.t.trim(), w.s + '，' + (now ? '审核通过后发送' : at(S.at) + ' 发送'), who); T.set('notices', [{ k: id, c: [S.t.trim(), w.s.split('（')[0], '', '', now ? '审核通过后' : at(S.at), { t: '等待审核', c: 'wait' }] }, ...T.get('notices', [])]); return { ok: 1 }; },
        r => { this.close(); if (r.no) return this.ask('no', this.no_(r.no)); this.set({ t: '', c: '', u: '' }); this.say('已提交，等待审核'); });
      return K.sheet(this, { title: '提交这条通知？', w: 480, body: [this.phone(), K.kv([['发给谁', w.s], ['语言', S.lang], ['什么时候发', now ? '审核通过后马上发' : at(S.at) + '，北京时间']]), K.note('审核通过后才会发出，发出后不能撤回。')], foot: [K.btn('回去修改', () => this.close(), 'plain'), K.btn('确认提交', go)] });
    }
  };
}
Page.mount(Component);
