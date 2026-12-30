// 通讯录：好友、新的朋友、群聊、分组。?make=1 直接打开发起群聊。总数和在线数只算好友，搜索时不变
const SEL = Page.sample.of(Page.mem); // 勾选的人按示例品牌分开
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) { super(p); this.state = { v: p.c && Chats.who(p.c) ? p.c : 'lin', q: '', view: p.c ? 'main' : 'list', wide: innerWidth }; if (p.make) setTimeout(() => this.make()); addEventListener('resize', () => this.setState({ wide: innerWidth })); }
  demo() { const see = Page.mem.get('seeOn', true); if (this.state.v === 'new') return Friend.reqDemo(this); return [['好友在线状态', [[true, '可以看'], [false, '不可见']], see, v => { Page.mem.set('seeOn', v); this.forceUpdate(); }], ['群发助手', [[true, '开启'], [false, '关闭']], Feat.get('broadcast'), v => { Feat.set('broadcast', v); this.forceUpdate(); }]]; }
  moved() { const { v, view } = this.state; super.moved(); this.setState({ v: /^(new|grp|tag)$/.test(v) || Chats.who(v) ? v : 'lin', view }); }
  make() { this.setState({ sel: SEL.get('pick', []), pq: '' }); this.open('make'); }
  go(v) { this.setState({ v, view: 'main' }); }
  view() {
    const S = this.state, one = S.wide < 900, q = S.q.trim(), L = Chats.P.filter(p => !q || (p.n + p.note + p.acc).includes(q) || p.letter === q.toUpperCase()), ks = [...new Set(L.map(p => p.letter))], see = Page.mem.get('seeOn', true), left = Friend.left();
    const top = (t, k, n, hot) => h('button.wc-t', { type: 'button', class: S.v === k ? 'on' : null, onclick: () => this.go(k) }, h('span', {}, t), n != null && h('b', { class: hot ? 'hot' : null }, n));
    const side = h('aside.w-side', { 'aria-label': '联系人' }, h('div.w-top', {}, K.search(S.q, q => this.setState({ q }), '姓名、拼音或手机号'), h('button.w-ic', { type: 'button', 'aria-label': '添加朋友', title: '添加朋友', onclick: () => this.ask('add', { title: '添加朋友', input: true, ph: '账号或手机号', need: '请输入账号或手机号', ok: '发送申请', bad: v => (Friend.find(v) ? '' : '没有找到。账号可能不对，或对方关闭了搜索'), fn: v => { const p = Friend.find(v); this.say(Friend.apply(p.k) || '已向 ' + p.n + ' 发出申请，等对方同意'); } }) }, K.icon('user-add', 22))),
      h('div.w-list', {}, !q && [top('新的朋友', 'new', left, left > 0), top('群聊', 'grp', 2), top('好友分组', 'tag', Tags.all().length), Feat.get('broadcast') && h('a.wc-t', { href: 'WebBroadcast.html' }, h('span', {}, '群发助手'), K.icon('chevron-right', 18))], h('div.wc-k', {}, Chats.P.length + ' 位好友' + (see ? '，' + Chats.P.filter(p => p.on).length + ' 人在线' : '')),
        ks.map(k => [h('div.wc-k', {}, k), L.filter(p => p.letter === k).map(p => h('button.wc-p', { type: 'button', key: p.k, class: S.v === p.k ? 'on' : null, onclick: () => this.go(p.k) }, K.img(p.i, 42), h('span', {}, p.n, p.note && h('small', {}, p.note)), see && p.on && h('i', { title: '在线', role: 'img', 'aria-label': '在线' })))]), !L.length && h('p.k-empty', {}, '没有找到')));
    const main = h('main.wc-main', {}, h('div', {}, one && h('button.k-link', { type: 'button', onclick: () => this.setState({ view: 'list' }) }, '返回联系人'), S.v === 'new' ? this.news() : S.v === 'grp' ? this.groups() : S.v === 'tag' ? this.tags() : this.card(Chats.who(S.v))));
    return [(!one || S.view === 'list') && side, (!one || S.view === 'main') && main];
  }
  card(p) {
    const t = Tags.of(p.k), row = (a, b) => h('div.wc-r', {}, h('span', {}, a), h('span', {}, b));
    return [h('div.wc-h', {}, K.img(p.i, 96), h('div', {}, h('h1', {}, p.n), h('span', {}, '账号：' + p.acc))), row('备注', p.note || '没有'), row('分组', [t.join('、') || '没有', ' ', h('button.k-link', { type: 'button', onclick: () => this.open('tag', { k: p.k }) }, '修改')]), row('来自', '群聊添加'),
      h('div.wc-b', {}, K.btn('发消息', 'WebChat.html?c=' + p.k), K.btn('语音通话', 'WebVoice.html?c=' + p.k, 'tint'), K.btn('视频通话', 'WebCall.html?c=' + p.k, 'tint'))];
  }
  news() { return [h('h1', {}, '新的朋友'), Friend.reqList(this)]; }
  groups() { return [h('h1', {}, '群聊'), K.cells(Chats.list().filter(c => c.g).map(c => ({ t: c.n, s: c.g + ' 人', img: c.i, go: 'WebChat.html?c=' + c.k }))), K.btns(K.btn('发起群聊', () => this.make(), 'tint'))]; }
  tags() {
    const g = Tags.get(), nm = (title, val, fn) => this.ask('nm', { title, input: true, val, ph: '分组名称，最多 10 个字', ok: '保存', need: '请填写分组名称', toast: '已保存', bad: v => (v.slice(0, 10) !== val && Tags.all().includes(v.slice(0, 10)) ? '已经有这个分组了' : ''), fn: v => { fn(v.trim().slice(0, 10)); this.forceUpdate(); } });
    return [h('h1', {}, '好友分组'), K.cells(Tags.all().map(t => ({ t: t + '（' + g[t].length + '）', s: g[t].map(k => Chats.who(k).n).join('、') || '还没有人', right: K.ops([{ t: '成员', go: () => { this.setState({ sel: g[t], pq: '' }); this.open('mem', { t }); } }, { t: '改名', go: () => nm('改名', t, v => Tags.rename(t, v)) }, { t: '删除', red: 1, go: () => this.ask('d', { title: '删除「' + t + '」分组？', text: '只删分组，好友还在', ok: '删除', danger: true, toast: '已删除', fn: () => { Tags.drop(t); this.forceUpdate(); } }) }]) }))), K.btns(K.btn('新建分组', () => nm('新建分组', '', v => Tags.put({ ...g, [v]: [] })), 'tint')), K.note('分组只有你自己看得到，App 里也能用。')];
  }
  pick(why) { const S = this.state, L = Chats.recent().filter(p => (p.n + p.note + p.acc).includes((S.pq || '').trim())); return [K.search(S.pq || '', pq => this.setState({ pq }), '搜好友'), K.pickList(this, L, S.sel, sel => { this.setState({ sel }); if (why) SEL.set('pick', sel); })]; }
  layers = {
    make() { const S = this.state, n = S.sel.length; return K.drawer(this, { title: '发起群聊', body: [K.note('最近新增的好友排在前面。', h('button.k-link', { type: 'button', onclick: () => { this.forceUpdate(); this.say('已刷新，勾选还在'); } }, '刷新')), this.pick(1)], foot: K.btn(!n ? '先选人' : n === 1 ? '发消息' : '建群（' + n + ' 人）', () => { SEL.set('pick', undefined); location.href = 'WebChat.html?c=' + (n === 1 ? S.sel[0] : Chats.create(S.sel)); }, 'primary', { disabled: !n }) }); },
    mem({ t }) { return K.drawer(this, { title: t, body: this.pick(), foot: K.btn('保存（' + this.state.sel.length + ' 人）', () => { Tags.put({ ...Tags.get(), [t]: this.state.sel }); this.close(); this.say('已保存'); }) }); },
    tag({ k }) { const on = Tags.of(k); return K.sheet(this, { title: '分组', body: K.cells(Tags.all().map(t => ({ t, sel: on.includes(t), go: () => { Tags.toggle(k, t); this.forceUpdate(); } }))), foot: K.btn('完成', () => this.close()) }); }
  };
}
Page.mount(Component);
