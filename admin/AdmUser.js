// 用户详情：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {};
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) { super(p); this.state = { d: false }; }
  
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = 'var(--brand)';
    const has = Adm.sup && Friend.granted('gao'), friend = Friend.brand() && h('section.k-card', {}, K.title('直接加好友授权', Adm.sup && K.tag(has ? '已授权' : '没有授权', has ? 'ok' : 'none')),
      Adm.sup ? [K.note(has ? '在禁止互相加的群里也能发申请，还能批量添加。' : '授权后，在禁止互相加的群里也能发申请，还能批量添加。'), K.btn('去群好友权限', 'AdmFriend.html', 'plain')] : K.note('授权和收回由系统管理员处理。用户需要时，请把账号发给系统管理员。')); // 客服只看到引导，看不到授权状态
    return { brand, friend, x: () => {}, dlg: S.d, open: () => this.setState({ d: true }), shut: () => this.setState({ d: false }), done: e => { const b = e.target.closest('[role=dialog]'); Adm.log('处理账号', '高手张', [b.querySelector('select').value, b.querySelector('textarea').value.trim()].filter(Boolean).join('，')); this.setState({ d: false }); this.say('已处理，已记入操作日志'); } };
  }
}

Page.mount(Component);
