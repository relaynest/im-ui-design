/* 工作台应用：App 工作台和后台「工作台应用」共用。st 状态：live 已生效 / saved 已保存未发布 / bad 地址校验失败 */
(function () {
  const L = [['kq', '考勤打卡', '办公', 'clock', 'var(--brand)', 1], ['sp', '审批', '办公', 'check', 'var(--brand)', 1], ['rb', '日报', '办公', 'file', 'var(--brand)', 0], ['hy', '会议室', '办公', 'video', '#1F6670', 0], ['bx', '报销', '财务', 'bill', '#8A5A14', 1], ['gz', '工资条', '财务', 'wallet', '#8A5A14', 0, { deny: 1 }], ['wx', '报修', '后勤', 'settings', '#1F5A3C', 0], ['dc', '订餐', '后勤', 'package', '#1F5A3C', 0, { bad: 1 }]]
    .map(([k, n, g, i, c, star, x]) => ({ k, n, g, i, c, star: !!star, on: true, url: 'https://app.example/' + k, st: 'live', ...x }));
  window.Apps = { list: () => Page.store.get('apps', L), save: l => Page.store.set('apps', l), groups: () => [...new Set(Apps.list().map(a => a.g))] };
})();
