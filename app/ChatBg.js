// 聊天背景：这里设的是默认背景；单独设过的聊天不受影响
class Component extends Page {
  constructor(p) { super(p); this.state = { b: Page.store.get('bg', '') }; }
  view() {
    const b = this.state.b;
    return K.app({ title: '聊天背景', back: 'Settings.html', body: [h('div.bg-pre', { class: 'bg-' + b, style: 'min-height:300px' }, h('p', {}, '周六一起去徒步吗？'), h('p.me', {}, '去，几点？'), h('p', {}, '早上八点，东门见')), h('div.bg-list', { role: 'radiogroup', 'aria-label': '聊天背景' }, BG.map(([k, t]) => h('button', { type: 'button', role: 'radio', 'aria-checked': k === b, onclick: () => this.setState({ b: k }) }, h('i', { class: 'bg-' + k }), t))), K.note('用在所有聊天。想给某个聊天单独换，去那个聊天的设置里改。')],
      foot: K.btn('用这个背景', () => { Page.store.set('bg', b); this.say('已换好'); }) });
  }
}
Page.mount(Component);
