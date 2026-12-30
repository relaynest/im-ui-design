// 注册：规则和表单在 ../shared/auth.js。WebRegister 跟着后台配置走，WebRegisterSms 固定显示短信注册
class Component extends RegisterPage {
  view() { return h('div.au.box', {}, K.logo(56), h('h1', { style: 'margin:0;font-size:26px;font-weight:600' }, '注册新账号'), this.form()); }
}
Page.mount(Component);
