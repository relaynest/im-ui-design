// 角色权限：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {"a0": {"title": "添加角色", "input": true, "val": "", "ph": "角色名称", "toast": "已添加，请勾选权限", "ok": "保存", "need": "请填写角色名称"}, "a1": {"title": "保存权限修改？", "text": "相关成员要重新登录才生效", "ok": "保存", "toast": "已保存", "danger": false}, "a2": {"title": "添加成员", "input": true, "ph": "姓名或工号", "need": "请填写姓名或工号", "sel": ["客服", "运营", "财务", "财务主管"], "ok": "添加", "toast": "已添加，首次登录要设动态码"}, "a3": {"title": "换成哪个角色", "val": "", "opts": ["系统管理员", "财务主管", "财务", "客服", "运营"], "toast": "已改为：%s"}, "a4": {"title": "停用这位成员？", "text": "停用后马上退出后台，操作记录保留", "ok": "停用", "toast": "已停用", "danger": true}, "a5": {"title": "换成哪个角色", "val": "", "opts": ["系统管理员", "财务主管", "财务", "客服", "运营"], "toast": "已改为：%s"}, "a6": {"title": "停用这位成员？", "text": "停用后马上退出后台，操作记录保留", "ok": "停用", "toast": "已停用", "danger": true}, "a7": {"title": "换成哪个角色", "val": "", "opts": ["系统管理员", "财务主管", "财务", "客服", "运营"], "toast": "已改为：%s"}, "a8": {"title": "停用这位成员？", "text": "停用后马上退出后台，操作记录保留", "ok": "停用", "toast": "已停用", "danger": true}, "a9": {"title": "换成哪个角色", "val": "", "opts": ["系统管理员", "财务主管", "财务", "客服", "运营"], "toast": "已改为：%s"}, "a10": {"title": "停用这位成员？", "text": "停用后马上退出后台，操作记录保留", "ok": "停用", "toast": "已停用", "danger": true}};
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) { super(p); this.state = {}; }
  
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = this.props.brand ?? '#27508C';
    return { brand, x: () => {} };
  }
}

Page.mount(Component);
