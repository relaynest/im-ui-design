// 工作台：分组和应用来自后台「工作台应用」。打开失败、没有权限、应用停用都有提示
class Component extends Page {
  constructor(p) { super(p); this.state = { st: '', q: '' }; }
  demo() { return [['加载', [['', '正常'], ['err', '失败'], ['none', '没有应用']], this.state.st, st => this.setState({ st })]]; }
  view() {
    const S = this.state, q = S.q.trim(), L = S.st === 'none' ? [] : Apps.list().filter(a => a.on && a.n.includes(q)), G = [...new Set(L.map(a => a.g))], top = L.filter(a => a.star);
    const tile = a => h('button', { type: 'button', onclick: () => a.deny ? this.ask('d', { title: '没有权限打开「' + a.n + '」', text: '请联系管理员开通。', info: true }) : this.open('app', { a }) }, h('i', { style: 'background:' + a.c }, K.icon(a.i, 26)), a.n);
    return K.app({ title: '工作台', back: 'Discover.html', body: !Feat.get('workbench') ? K.state({ icon: 'grid', t: '工作台暂未开放' }) : S.st === 'err' ? K.state({ kind: 'bad', icon: 'wifi-off', t: '没加载出来', s: '请检查网络后重试', btns: K.btn('重试', () => this.setState({ st: '' }), 'tint') }) : [K.search(S.q, q => this.setState({ q }), '搜应用'), !L.length ? K.state({ icon: 'grid', t: q ? '没有找到' : '还没有应用', s: q ? '' : '管理员添加后会显示在这里' }) : [!q && top.length > 0 && K.card(K.title('常用'), h('div.wb', {}, top.map(tile))), G.map(g => K.card(K.title(g), h('div.wb', {}, L.filter(a => a.g === g).map(tile))))]] });
  }
  layers = { app({ a }) { return K.page(this, { title: a.n, body: a.bad ? K.state({ kind: 'bad', icon: 'wifi-off', t: '应用打不开', s: '应用地址没有响应，请稍后重试', btns: K.btn('重试', () => this.say('还是打不开，请联系管理员'), 'tint') }) : K.state({ kind: 'info', icon: a.i, t: a.n, s: '这里打开应用自己的页面（示例）' }) }); } };
}
Page.mount(Component);
