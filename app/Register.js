// 注册：规则和表单在 ../shared/auth.js。Register 跟着后台配置走，RegisterSms 固定显示短信注册
class Component extends RegisterPage {
  view() {
    const back = this.way === 'sms' && Reg.get().sms ? 'Login.html' : 'LoginPwd.html';
    return [h('header.k-nav', { style: 'background:none;border:0' }, h('a.k-nav-b', { href: back, 'aria-label': '返回' }, K.icon('back', 24)), h('span.k-nav-r', {}, K.navLink('登录', back))),
      h('div.k-body', {}, h('div.au-head', {}, K.logo(64), h('h1', {}, '注册新账号')), this.form())];
  }
}
Page.mount(Component);
