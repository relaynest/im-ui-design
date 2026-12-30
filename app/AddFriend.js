// 添加朋友：按完整账号或手机号找人，不受群里的限制。示例：liu_dashan 能找到，meng_hike 关了搜索。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {};
class Component extends Page {
  constructor(p) { super(p); this.state = {}; }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = 'var(--brand)';

    const find = () => { const p = Friend.find(S.q); this.setState({ hit: p ? p.k : '', none: !p }); }, p = S.hit && Chats.person(S.hit);
    const add = () => { const e = Friend.apply(p.k); this.say(e || '申请已发出，等对方同意'); this.forceUpdate(); };
    const found = !(S.q || '').trim() ? null : p ? K.cells([{ t: p.n, s: '账号：' + p.acc, img: p.i, right: Friend.is(p.k) ? K.btn('看资料', 'FriendCard.html?c=' + p.k, 'plain') : Friend.waiting(p.k) ? K.tag('等对方同意', 'wait') : K.btn('加为好友', add) }]) : S.none ? K.note('没有找到。账号可能不对，或对方关闭了搜索。') : K.cells([{ t: '搜索「' + S.q.trim() + '」', go: find }]);
    return { brand, q: S.q || '', found, onQ: e => this.setState({ q: e.target.value, hit: '', none: false }), onKey: e => { if (e.key === 'Enter' && !e.isComposing) find(); } };
  }
}

Page.mount(Component);
