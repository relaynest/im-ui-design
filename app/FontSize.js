// 字体大小：拖动时先预览，点保存才生效
const FS = [[0.9, '小'], [1, '标准'], [1.15, '大'], [1.3, '特大']];
class Component extends Page {
  constructor(p) { super(p); this.state = { i: Math.max(0, FS.findIndex(f => f[0] === Page.store.get('fs', 1))) }; }
  view() {
    const i = this.state.i, now = Page.store.get('fs', 1), big = FS[i][0] / now, px = n => `font-size:calc(var(--txt-${n}) * ${big})`;
    return K.app({ title: '字体大小', back: 'Settings.html', body: [h('div.bg-pre', { style: 'background:var(--surface-page);' + px(17) }, h('p', { style: 'font-size:inherit;line-height:1.45' }, '晚上回来吃饭吧？'), h('p.me', { style: 'font-size:inherit;line-height:1.45' }, '好，六点半到家')), K.cells([{ t: h('span', { style: px(17) }, '妈妈'), s: h('span', { style: px(14) }, '你爸买了条鲈鱼'), img: Chats.av('lotus'), v: '10:24', noArrow: 1 }]),
      K.card(h('div.fs-row', { role: 'radiogroup', 'aria-label': '字体大小' }, FS.map(([v, t], k) => h('button', { type: 'button', role: 'radio', 'aria-checked': k === i, onclick: () => this.setState({ i: k }) }, h('span', { style: 'font-size:' + 18 * v + 'px' }, '文'), t)))), K.note('金额、按钮和提示会一起变大。想要更大的按钮和更少的功能，可以用大字版。')],
      foot: K.btn(FS[i][0] === now ? '已经是「' + FS[i][1] + '」' : '保存', () => { Page.store.set('fs', FS[i][0]); Page.look(); this.say('已保存'); this.forceUpdate(); }, 'primary', { disabled: FS[i][0] === now }) });
  }
}
Page.mount(Component);
