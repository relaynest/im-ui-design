// 群内加好友权限：按部署能力启用，只有系统管理员（超级管理员）能看和改。新建的群默认能不能互相加，以及给谁授权。规则在 ../shared/friend.js
const U = [['me', '宁远', 'koi', 'ningyuan_88'], ['daliu', '大刘', 'bamboo', 'liu_dashan'], ['meng', '小孟', 'dog', 'meng_hike'], ['gao', '高手张', 'bamboo', 'gaoshou_z']];
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) { super(p); this.state = {}; }
  layers = { ...Friend.admin };
  view() {
    const name = u => (U.find(x => x[0] === u) || [])[1], L = Friend.logs(), page = body => K.admin({ title: '群内加好友权限', body });
    if (!Friend.brand()) return page(K.state({ icon: 'lock', t: '这个品牌没有启用', s: '这项按部署能力启用。没有启用时，新群允许互相加好友，由群主自己决定要不要关。要看启用后的样子，在「演示」里把示例品牌换成乙。' }));
    if (!Adm.sup) return page(K.state({ icon: 'lock', t: '没有权限看这一页', s: '只有系统管理员（超级管理员）能查看授权状态、授权和收回。用户需要时，请把账号发给系统管理员处理。', btns: K.btn('回到用户管理', 'AdmUsers.html', 'plain') }));
    return page([h('section.k-card', {}, K.title('新建的群', K.tag('演示', 'wait')), K.set('默认禁止互相加好友', '只影响以后新建的群，已有的群不变。群主和管理员可以自己改', K.switch(Friend.def(), () => Friend.save(this, () => { Friend.setDef(!Friend.def()); this.say('已保存'); }), '默认禁止互相加好友')), K.note('按部署能力启用。这个开关只用来演示效果，实际默认值以部署配置为准，不一定能在后台改。')),
      h('section.k-card', {}, K.title('直接加好友授权'), K.note('有授权的人，在禁止互相加的群里也能向普通成员发申请（对方仍要同意），还能批量添加（不需要对方同意）。向群主和管理员申请，看对方有没有接收权限，和这里的授权无关。'), K.table([{ t: '用户', w: '30%' }, '账号', '状态', '操作'], U.map(([u, n, i, acc]) => [{ t: n, i }, acc, Friend.granted(u) ? { t: '已授权', c: 'ok' } : { t: '没有授权', c: 'none' }, K.ops([{ t: Friend.granted(u) ? '收回' : '授权', red: Friend.granted(u), go: () => Friend.toggle(this, u, n) }])]), { label: '直接加好友授权' })),
      h('section.k-card', {}, K.title('授权记录'), L.length ? K.table(['时间', '用户', '操作', '操作人'], L.map(l => [l.at, name(l.u), l.on ? '授权' : '收回', l.by]), { label: '授权记录' }) : K.note('还没有记录'))]);
  }
}
Page.mount(Component);
