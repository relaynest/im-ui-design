// 大字版 · 消息：每个人打开自己的聊天，示例数据在 ../shared/elder.js
class Component extends Page {
  view() {
    return [h('h1.e-title', {}, '消息'), h('div.e-two', {}, Elder.btn('打视频', 'ElderContacts.html?do=video', 'primary', 'video'), Elder.btn('打电话', 'ElderContacts.html?do=voice', 'tint', 'phone-call')),
      h('div.e-list', {}, Elder.list().map(c => h('a.e-row', { key: c.k, 'data-c': c.k, href: 'ElderChat.html?c=' + c.k }, h('img', { alt: '', src: c.i }), h('span', {}, h('span', {}, h('b', {}, c.n), h('small', {}, c.t)), h('span', {}, h('span', {}, Elder.text(c.l[c.l.length - 1])), c.u ? h('em', {}, c.u) : null))))), Elder.tabs('Elder')];
  }
}
Page.mount(Component);
