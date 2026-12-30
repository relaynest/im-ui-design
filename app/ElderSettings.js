// 大字版 · 设置：字号、朗读、换回普通版
class Component extends Page {
  constructor(p) { super(p); this.state = {}; }
  view() {
    const S = this.state, fs = Page.store.get('fs', 1), sw = (k, t, s) => h('div.e-set', {}, h('span', {}, h('b', {}, t), s && h('small', {}, s)), K.switch(Page.store.get('e_' + k, k !== 'read'), () => { Page.store.set('e_' + k, !Page.store.get('e_' + k, k !== 'read')); this.forceUpdate(); }, t));
    return [h('h1.e-title', {}, '设置'), h('div.e-list', { style: 'padding:0 16px 20px;display:flex;flex-direction:column;gap:14px;background:var(--surface-page)' },
      h('section.e-card', {}, h('b', {}, '字的大小'), h('div.e-two', { style: 'padding:0;border:0' }, [[1, '大'], [1.15, '特大']].map(([v, t]) => h('button.e-btn', { type: 'button', class: v === fs || (v === 1 && fs < 1.1) ? 'primary' : 'plain', 'aria-pressed': v === fs, onclick: () => { Page.store.set('fs', v); Page.look(); this.forceUpdate(); } }, t))), h('span', {}, '看看这行字清不清楚')),
      h('section.e-card', {}, sw('ring', '来消息有声音'), sw('vib', '来电话振动'), sw('read', '自动读出消息', '演示，还没接入真实朗读')),
      h('section.e-card', {}, h('b', {}, '打不通、不会用？'), Elder.btn('打给儿子', 'ElderCall.html?kind=voice&c=son', 'tint', 'phone-call')), Elder.btn('换回普通版', () => this.ask('back', { title: '换回普通版？', text: '字会变小，按钮会变多。以后可以在「设置」里再换回来。', ok: '换回普通版', fn: () => { Page.store.set('fs', 1); location.href = 'Main.html'; } }), 'white')), Elder.tabs('ElderSettings')];
  }
}
Page.mount(Component);
