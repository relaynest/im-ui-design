// 群好友权限：按品牌启用。新建的群默认能不能互相加，以及给谁授权。规则在 ../shared/friend.js
const U = [['me', '宁远', 'koi', 'ningyuan_88'], ['daliu', '大刘', 'bamboo', 'liu_dashan'], ['meng', '小孟', 'dog', 'meng_hike'], ['gao', '高手张', 'bamboo', 'gaoshou_z']];
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) { super(p); this.state = {}; }
  layers = { ...Friend.admin };
  view() {
    const name = u => (U.find(x => x[0] === u) || [])[1], L = Friend.logs();
    if (!Friend.brand()) return K.admin({ title: '群好友权限', body: K.state({ icon: 'lock', t: '这个品牌没有启用', s: '新群允许互相加好友，由群主自己决定要不要关。要看启用后的样子，在「演示」里把示例品牌换成乙。' }) });
    return K.admin({ title: '群好友权限', body: [h('section.k-card', {}, K.title('新建的群'), K.set('默认禁止互相加好友', '只影响以后新建的群，已有的群不变。群主和管理员可以自己改', K.switch(Friend.def(), () => { Friend.setDef(!Friend.def()); this.forceUpdate(); this.say('已保存'); }, '默认禁止互相加好友'))),
      h('section.k-card', {}, K.title('直接加好友授权'), K.note('有授权的人，在禁止互相加的群里也能发申请（对方仍要同意），还能批量添加（不需要对方同意）。'), K.table([{ t: '用户', w: '30%' }, '账号', '状态', '操作'], U.map(([u, n, i, acc]) => [{ t: n, i }, acc, Friend.granted(u) ? { t: '已授权', c: 'ok' } : { t: '没有授权', c: 'none' }, K.ops([{ t: Friend.granted(u) ? '收回' : '授权', red: Friend.granted(u), go: () => Friend.toggle(this, u, n) }])]), { label: '直接加好友授权' })),
      h('section.k-card', {}, K.title('授权记录'), L.length ? K.table(['时间', '用户', '操作', '操作人'], L.map(l => [l.at, name(l.u), l.on ? '授权' : '收回', '系统管理员']), { label: '授权记录' }) : K.note('还没有记录'))] });
  }
}
Page.mount(Component);
