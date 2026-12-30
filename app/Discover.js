// 发现：结构和样式见同名 .html。签到、工作台按后台「功能开关和品牌」显示；生活服务是提案，见 LifeServices
class Component extends Page {
  constructor(p) { super(p); this.state = {}; }
  demo() { return [['按品牌启用', [['checkin', '签到'], ['workbench', '工作台']].map(([k, t]) => [k, (Feat.get(k) ? '✓ ' : '') + t]), '', k => { Feat.set(k, !Feat.get(k)); this.forceUpdate(); }]]; }
  renderVals() { return { ...this.ui({}), more: this.more() }; }
  more() { const L = [Feat.get('checkin') && { t: '签到', icon: 'check', v: Page.sample.of(Page.mem).get('signed') ? '今天已签到' : '今天还没签', go: 'CheckIn.html' }, Feat.get('workbench') && { t: '工作台', icon: 'grid', go: 'Workbench.html' }].filter(Boolean); return L.length ? h('div.dc', {}, K.cells(L)) : null; }
}

Page.mount(Component);
