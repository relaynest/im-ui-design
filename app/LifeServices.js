// 生活服务：仅设计提案，没有接入任何服务，默认业务里没有入口
const L = [['生活缴费', 'bolt'], ['手机充值', 'phone-topup'], ['查快递', 'package'], ['挂号', 'hospital'], ['火车票', 'train'], ['打车', 'taxi'], ['社保公积金', 'shield-check'], ['全部服务', 'grid']];
class Component extends Page {
  constructor(p) { super(p); this.state = {}; }
  view() { return K.app({ title: '生活服务', back: 'Discover.html', body: K.card(h('div.wb.plain', {}, L.map(([t, i]) => h('button', { type: 'button', onclick: () => this.say('这项服务暂未开通') }, h('i', {}, K.icon(i, 28)), t)))) }); }
}
Page.mount(Component);
