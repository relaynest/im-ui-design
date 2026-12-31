/*
 * 后台的用户、群、单据和待办：每一条都有唯一编号，列表、详情、关联事项都按「示例品牌加编号」取，不按昵称猜。甲、乙的处理结果分开存。
 *
 *   Dir.users() / Dir.user(账号)      用户。st 是现在的状态，bal 是零钱（分）
 *   Dir.groups() / Dir.group(群号)    群，mem 是示例成员
 *   Dir.find(词)                      首页搜索：用户、群、单据，没有权限看的不返回
 *   Ord.all() / Ord.get(单号)         交易单据：充值、提现、红包、转账、调账、人工充值合在一起
 *   Fb / Rp / Ky / Fz / Bans          反馈和申诉 / 举报 / 实名 / 冻结申请 / 封禁记录
 *   Rech                              人工充值：核对、入账、按原来那次查结果
 *   Work.list()                       首页「等你处理」，只有自己能办的
 *
 * 全部是合成示例。真实的权限、余额和入账以服务端为准。
 */
(function () {
  const av = n => '../assets/avatars/' + n + '.svg', T = Page.sample.of(Page.store), plain = x => String(x || '').normalize('NFKC').replace(/\s/g, '').toUpperCase();
  const box = (k, d) => { T.load(); return T.get(k, d); };

  /* ---------- 用户 ----------
   * [账号, 昵称, 头像, 手机号, 地区, 实名, 注册, 最近登录, 登录设备, 零钱（分）, 一开始的状态] */
  const KYC = { y: '已认证', w: '待审核', n: '未认证' }, CN = '中国', MY = '马来西亚';
  const U = [
    ['ningyuan_88', '宁远', 'koi', '+86 138****6021', CN, 'y', '2026-03-12', '10:24', '手机 1 台，网页 1 个', 0],
    ['xiaoyu_lin', '林晓雨', 'cat', '+86 139****7718', CN, 'y', '2026-03-15', '09:50', '手机 1 台', 146000],
    ['tanwm', 'Tan Wei Ming', 'tea', '+60 12****834', MY, 'y', '2026-04-02', '10:11', '手机 1 台', 1050000],
    ['laozhou', '周建', 'sail', '+86 136****2290', CN, 'y', '2026-04-20', '09:36', '手机 1 台，电脑 1 台', 1200000],
    ['fuli_mei', '福利官小美', 'persimmon', '+60 17****519', MY, 'n', '2026-12-25', '12-25', '手机 2 台', 311000, { ban: ['12-25 11:20', '刷单诈骗', '永久'], frz: 1 }],
    ['nurul.aina', 'Nurul Aina', 'orchid', '+60 19****207', MY, 'w', '2026-12-27', '10:02', '手机 1 台', 0],
    ['chenli.work', '陈立', 'moon', '+86 150****4416', CN, 'y', '2026-05-08', '昨天', '手机 1 台，电脑 1 台', 82000],
    ['gaoshou_z', '高手张', 'bamboo', '+86 187****0932', CN, 'y', '2026-11-19', '昨天', '手机 1 台，电脑 1 台', 1248000, { frz: 1 }],
    ['sunian', '苏念', 'orchid', '+86 135****6604', CN, 'y', '2026-06-30', '昨天', '手机 1 台', 50000, { mute: ['12-26 09:12', '发广告', '还剩 5 天'] }],
    ['sunny_k', 'sunny_k', 'dog', '账号注册，没有手机号', MY, 'n', '2026-12-26', '昨天', '网页 1 个', 0],
    ['anran_01', '安然', 'persimmon', '+86 158****3317', CN, 'y', '2026-07-01', '12-26', '手机 1 台', 300000],
    ['limjiahui', 'Lim Jia Hui', 'cat', '+60 11****652', MY, 'w', '2026-12-27', '09:15', '手机 1 台', 0],
    ['liwenbo_88', '李文博', 'mountain', '+86 133****8841', CN, 'w', '2026-12-27', '08:40', '手机 1 台', 0],
    ['he-shifu', '何建军', 'tea', '+86 137****5520', CN, 'y', '2026-08-11', '昨天', '手机 1 台', 226000],
    ['rijie_zs', '日结小助手', 'moon', '+60 16****470', MY, 'n', '2026-12-25', '昨天', '手机 3 台', 86000],
    ['laojie_tea', '老街茶叶', 'mountain', '+86 180****9023', CN, 'y', '2026-09-05', '12-27', '手机 1 台，电脑 1 台', 41000],
    ['ahmadfaiz', 'Ahmad Faiz', 'sail', '+60 13****118', MY, 'y', '2026-10-19', '12-27', '手机 1 台', 120000],
    ['anran_2025', '安然', 'moon', '+86 159****0043', CN, 'n', '2026-12-20', '12-27', '手机 1 台', 0],
    ['ning_mom', '妈妈', 'lotus', '+86 138****1180', CN, 'y', '2026-03-13', '10:24', '手机 1 台', 23000],
    ['ning_dad', '爸爸', 'mountain', '+86 138****1181', CN, 'y', '2026-03-13', '10:12', '手机 1 台', 61000],
    ['zhaoshang8', '代理招商', 'sail', '+60 14****226', MY, 'n', '2026-12-24', '12-26', '手机 1 台', 0, { ban: ['12-26 16:40', '发广告', '还剩 5 天'] }],
    ['kefu_08', '客服中心 08', 'tea', '+60 18****390', MY, 'n', '2026-12-26', '12-27', '手机 1 台', 0],
    ['wanfeng_x', '晚风', 'moon', '+86 131****2075', CN, 'n', '2026-10-02', '12-26', '手机 1 台', 1200],
    ['wangfang_66', '王芳', 'persimmon', '+86 134****7760', CN, 'w', '2026-12-27', '昨天', '手机 1 台', 0],
    ['zhaoqiang', '赵强', 'dog', '+86 132****5098', CN, 'w', '2026-12-27', '昨天', '手机 1 台', 0],
    ['sunli_tea', '孙丽', 'tea', '+86 177****4402', CN, 'w', '2026-12-28', '10:20', '手机 1 台', 0]
  ].map(([id, n, i, tel, area, kyc, reg, last, dev, bal, x]) => ({ id, n, i: av(i), tel, area, kyc: KYC[kyc], reg, last, dev, base: bal, was: x || {} }));
  const now = u => { const o = { ...u.was, ...box('adm-u', {})[u.id] }, k = Ky && Ky.res(u.id); return { ...u, ...(k ? { kyc: k } : {}), ban: o.ban || null, mute: o.mute || null, frz: !!o.frz, bal: u.id === 'ningyuan_88' && window.Acct ? Acct.bal() : u.base + (o.add || 0), st: o.ban ? '已封号' : o.frz ? '零钱冻结' : o.mute ? '禁言中' : '正常', stc: o.ban || o.frz ? 'bad' : o.mute ? 'wait' : 'ok' }; };
  const digits = s => String(s).replace(/\D/g, '');
  /* 手机号只存了头尾几位：填完整号码按头尾对，或只填后几位 */
  const telHit = (tel, q) => { const m = tel.match(/^\+(\d+) (\d+)\*+(\d+)$/), d = digits(q); if (!m || d.length < 3 || /[A-Za-z_\u4e00-\u9fa5]/.test(q)) return false; const [, cc, a, z] = m, x = d.length > 9 && d.startsWith(cc) ? d.slice(cc.length) : d; return x === z || x === a || (x.length >= 9 && x.replace(/^0/, '').startsWith(a) && x.endsWith(z)); };
  const has = (s, q) => String(s).toLowerCase().includes(q.toLowerCase());

  /* ---------- 群 ----------
   * [群号, 群名, 头像, 群主账号, 人数, 昨日消息, 一开始的状态, 建群日期, 会话 key, 成员 [账号, 身份, 进群, 最近发言]] */
  const m = (id, role, at, last) => ({ u: id, role, at, last });
  const G = [
    ['80230311', '相亲相爱一家人', 'mountain', 'ning_dad', 12, 86, '', '2026-03-13', 'family', [m('ning_dad', '群主', '2026-03-13', '今天 10:12'), m('ning_mom', '', '2026-03-13', '今天 08:30'), m('ningyuan_88', '', '2026-03-13', '今天 10:13')]],
    ['80230427', '周末徒步群', 'sail', 'laozhou', 36, 412, '', '2026-04-21', 'hike', [m('laozhou', '群主', '2026-04-21', '今天 09:36'), m('chenli.work', '管理员', '2026-05-10', '今天 09:13'), m('xiaoyu_lin', '', '2026-04-22', '今天 09:20'), m('ningyuan_88', '', '2026-04-22', '昨天'), m('anran_01', '', '2026-07-02', '12-26'), m('he-shifu', '', '2026-08-15', '12-24')]],
    ['80230510', '项目组', 'moon', 'chenli.work', 9, 153, '', '2026-05-10', '', [m('chenli.work', '群主', '2026-05-10', '昨天'), m('xiaoyu_lin', '管理员', '2026-05-10', '昨天'), m('ningyuan_88', '', '2026-05-10', '昨天')]],
    ['80231920', '兼职日结群 3', 'persimmon', 'fuli_mei', 487, 2960, '已封群', '2026-12-25', '', [m('fuli_mei', '群主', '2026-12-25', '12-25'), m('rijie_zs', '管理员', '2026-12-25', '12-26'), m('anran_2025', '', '2026-12-26', '12-26')]],
    ['80230602', 'Kajang 羽毛球', 'tea', 'tanwm', 64, 238, '', '2026-06-02', '', [m('tanwm', '群主', '2026-06-02', '今天 10:11'), m('ahmadfaiz', '', '2026-10-20', '12-27'), m('limjiahui', '', '2026-12-27', '12-27')]],
    ['80231157', '花友会', 'orchid', 'sunian', 118, 305, '全群禁言', '2026-07-14', '', [m('sunian', '群主', '2026-07-14', '昨天'), m('xiaoyu_lin', '管理员', '2026-07-15', '今天 09:12'), m('ning_mom', '', '2026-07-20', '今天 08:30'), m('laozhou', '', '2026-08-01', '12-26'), m('anran_01', '', '2026-08-19', '12-25'), m('anran_2025', '', '2026-12-21', '12-27')]],
    ['80230808', '三楼邻居', 'bamboo', 'zhang_3f', 23, 41, '', '2026-08-08', '', [m('zhang_3f', '群主', '2026-08-08', '昨天'), m('ning_mom', '', '2026-08-08', '昨天')]],
    ['80230906', '老街茶友', 'mountain', 'laojie_tea', 206, 530, '', '2026-09-06', '', [m('laojie_tea', '群主', '2026-09-06', '12-27'), m('ning_dad', '', '2026-09-08', '12-26'), m('sunli_tea', '', '2026-12-28', '今天 10:18')]],
    ['80231227', 'PJ 妈妈群', 'lotus', 'nurul.aina', 92, 377, '', '2026-12-27', '', [m('nurul.aina', '群主', '2026-12-27', '今天 10:02'), m('limjiahui', '', '2026-12-27', '今天 09:15')]],
    ['80231001', '读书会', 'cat', 'xiaoyu_lin', 31, 66, '', '2026-10-01', '', [m('xiaoyu_lin', '群主', '2026-10-01', '昨天'), m('sunian', '', '2026-10-03', '12-26'), m('wangfang_66', '', '2026-12-27', '昨天')]]
  ].map(([id, n, i, own, cnt, msg, st, reg, k, mem]) => ({ id, n, i: av(i), own, cnt, msg, was: st, reg, k: k || 'g' + id, mem }));
  const OUT = { zhang_3f: '张叔叔' }; // 已经注销、查不到资料的人，只留昵称
  const gNow = g => { const o = box('adm-g', {})[g.id] || {}, st = o.st ?? g.was, own = o.own || g.own; return { ...g, st: st || '正常', stc: { 已封群: 'bad', 全群禁言: 'wait' }[st] || 'ok', own, owner: Dir.name(own), mem: g.mem.map(x => ({ ...x, role: x.u === own ? '群主' : x.role === '群主' ? '' : x.role, n: Dir.name(x.u), i: (Dir.user(x.u) || {}).i || av('bamboo'), mute: (o.mute || {})[x.u] || '' })) }; };

  /* ---------- 等处理的事 ----------
   * 每一类处理结果存一份：done 是 { 编号: { 结果, 处理人, 时间 } } */
  const pile = (key, D) => {
    const all = () => box(key, {}), put = (k, o) => T.set(key, { ...all(), [k]: { ...all()[k], ...o } });
    return { D, get: k => { const r = D.find(r => String(r.k) === String(k)); return r && { ...r, was: all()[r.k] || {} }; }, open: () => D.filter(r => !(all()[r.k] || {}).res), put, end: (k, res) => put(k, { res, by: Adm.who, at: '刚刚' }) };
  };
  const Fb = window.Fb = pile('adm-fb', [
    { k: 1, u: 'fuli_mei', n: '福利官小美', i: av('persimmon'), s: '封号申诉', a: '等 3 小时', ap: 'ban', say: '我只是帮朋友转发，不知道是骗人的，请解封。', r: '封号记录 12-25 11:20，刷单诈骗' },
    { k: 2, u: 'sunian', n: '苏念', i: av('orchid'), s: '禁言申诉', a: '等 2 小时', ap: 'mute', say: '我在花友会发的是自己种的花，不是广告。', r: '禁言记录 12-26 09:12，发广告' },
    { k: 3, u: 'liwenbo_88', n: '李文博', i: av('mountain'), s: '充值没到账', a: '等 1 小时', o: 'CZ20261226141503318', say: '我转了 2,000 元，零钱没有增加。', r: '' },
    { k: 4, u: 'sunny_k', n: 'sunny_k', i: av('dog'), s: '忘记密码', a: '等 40 分', say: '我用账号注册的，没有绑手机，忘记密码了。', r: '没有实名，没有手机号' },
    { k: 5, u: 'ning_mom', n: '妈妈', i: av('lotus'), s: '意见', a: '等 12 分', say: '大字版的字能不能再大一点？', r: '无' }]);
  Fb.appeal = u => Fb.open().find(r => r.u === u && r.ap);
  /* 客服交给财务核对的充值反馈，财务还没处理的 */
  Fb.asked = () => Fb.D.filter(r => r.o && (box('adm-fb', {})[r.k] || {}).ask && !['成功', '已补入账', '已退回'].includes((Ord.get(r.o) || {}).st));
  const Rp = window.Rp = pile('adm-rp', [
    { k: 1, no: 'R1203', u: 'gaoshou_z', n: '高手张', i: av('bamboo'), s: '诈骗', a: '6 人举报', f: '零钱已冻结', from: '聊天', risk: 1, t0: '12-27 21:40', m0: '跟着我做，每天稳赚三百', t1: '12-27 21:52', m1: '先转 800 保证金，晚上连本带利还你', by: '李＊ 等 6 人', old: '近 7 天 6 次' },
    { k: 2, no: 'R1204', u: 'rijie_zs', n: '日结小助手', i: av('moon'), s: '诈骗', a: '4 人举报', f: '新注册 3 天', from: '聊天', risk: 1, t0: '12-26 15:02', m0: '兼职日结，在家就能做', t1: '12-26 15:10', m1: '刷单返利，先垫付 200 元', by: '孙＊ 等 4 人', old: '近 7 天 4 次' },
    { k: 3, no: 'R1205', u: 'kefu_08', n: '客服中心 08', i: av('tea'), s: '诈骗', a: '2 人举报', f: '冒充客服', from: '聊天', risk: 1, t0: '12-27 10:20', m0: '您的账号异常，需要核实', t1: '12-27 10:21', m1: '请把短信验证码发给我', by: '王＊ 等 2 人', old: '第一次' },
    { k: 4, no: 'R1206', u: 'laojie_tea', n: '老街茶叶', i: av('mountain'), s: '广告', a: '3 人举报', f: '群聊', from: '群聊', g: '80230906', t0: '12-27 09:00', m0: '新茶到店', t1: '12-27 09:01', m1: '进群的都来看看，今天买一送一', by: '周＊ 等 3 人', old: '近 30 天 2 次' },
    { k: 5, no: 'R1207', u: 'wanfeng_x', n: '晚风', i: av('moon'), s: '骚扰', a: '1 人举报', f: '聊天', from: '聊天', t0: '12-26 23:12', m0: '怎么不回我', t1: '12-26 23:40', m1: '再不回我就天天给你打电话', by: '林＊＊', old: '第一次' }]);
  const Ky = window.Ky = pile('adm-ky', [
    { k: 1, u: 'nurul.aina', n: 'Nurul Aina', i: av('orchid'), s: 'MyKad', a: '等 1 小时 40 分', f: '信息一致', doc: '马来西亚身份证（MyKad）', no: '9＊＊＊＊＊-＊＊-＊＊＊8', dup: '没有' },
    { k: 2, u: 'liwenbo_88', n: '李文博', i: av('mountain'), s: '居民身份证', a: '等 1 小时 12 分', f: '信息一致', doc: '居民身份证', no: '3＊＊＊＊＊＊＊＊＊＊＊＊＊＊＊＊5', dup: '没有' },
    { k: 3, u: 'wangfang_66', n: '王芳', i: av('persimmon'), s: '居民身份证', a: '等 58 分', f: '证件被用过', risk: 1, doc: '居民身份证', no: '4＊＊＊＊＊＊＊＊＊＊＊＊＊＊＊＊2', dup: '已绑定另 1 个账号' },
    { k: 4, u: 'limjiahui', n: 'Lim Jia Hui', i: av('cat'), s: '护照', a: '等 45 分', f: '信息一致', doc: '护照', no: 'A＊＊＊＊＊＊1', dup: '没有' },
    { k: 5, u: 'zhaoqiang', n: '赵强', i: av('dog'), s: '居民身份证', a: '等 32 分', f: '照片看不清', risk: 1, doc: '居民身份证', no: '1＊＊＊＊＊＊＊＊＊＊＊＊＊＊＊＊9', dup: '没有' },
    { k: 6, u: 'sunli_tea', n: '孙丽', i: av('tea'), s: '居民身份证', a: '等 20 分', f: '信息一致', doc: '居民身份证', no: '3＊＊＊＊＊＊＊＊＊＊＊＊＊＊＊＊7', dup: '没有' }]);
  Ky.res = u => { const r = Ky.D.find(r => r.u === u), d = r && box('adm-ky', {})[r.k]; return d && d.res ? (d.res === 'ok' ? '已认证' : '未认证') : ''; };

  /* 冻结和解冻的申请：客服提，财务主管同意。u 是账号 */
  const Fz = window.Fz = Adm.book('freeze', [
    { k: '0', u: 'gaoshou_z', c: [{ t: '高手张', i: av('bamboo') }, { t: '解冻', c: 'blue' }, '12,480.00', '小何（客服）', '本人说是正常收款', '12-28 09:48', { t: '待处理', c: 'amber' }] },
    { k: '1', u: 'rijie_zs', c: [{ t: '日结小助手', i: av('moon') }, { t: '冻结', c: 'red' }, '860.00', '小何（客服）', '4 人举报刷单', '12-28 10:09', { t: '待处理', c: 'amber' }] },
    { k: '2', u: 'liwenbo_88', c: [{ t: '李文博', i: av('mountain') }, { t: '解冻', c: 'blue' }, '2,000.00', '系统自动', '充值异常已核对', '12-28 08:20', { t: '待处理', c: 'amber' }] },
    { k: '3', u: 'fuli_mei', c: [{ t: '福利官小美', i: av('persimmon') }, { t: '冻结', c: 'red' }, '3,110.00', '系统自动', '封号时一起冻结', '12-25 11:20', { t: '已同意', c: 'green' }] }]);
  Fz.of = u => Fz.all().filter(r => r.u === u); Fz.wait = u => Fz.all().filter(r => r.c[6].t === '待处理' && (!u || r.u === u));
  /* 用户详情里提交申请。已经有等处理的就不再提 */
  Fz.ask = (u, what, why) => { if (Fz.wait(u.id).length) return false; Fz.add([{ t: u.n, i: u.i }, { t: what, c: what === '冻结' ? 'red' : 'blue' }, K.yuan(u.bal), Adm.name, why, '刚刚', { t: '待处理', c: 'amber' }], { u: u.id }); return true; };

  /* 封禁记录：[种类 u 用户 g 群 d 设备 i IP, 名称, 头像, 编号, 原因, 还有多久, 谁封的, 时间] */
  const BAN = [['u', '日结小助手 2', 'moon', 'rijie_zs2', '刷单诈骗', '永久', '小何（客服）', '12-28 10:12'], ['u', '代理招商', 'sail', 'zhaoshang8', '发广告', '还剩 5 天', '小何（客服）', '12-26 16:40'], ['u', '福利官小美', 'persimmon', 'fuli_mei', '刷单诈骗', '永久', '小何（客服）', '12-25 11:20'], ['g', '兼职日结群 3', 'persimmon', '80231920', '传播诈骗内容', '永久', '小何（客服）', '12-27 16:30'], ['d', '安卓手机 A-0312', '', '3 个账号用过', '批量注册', '永久', '系统自动', '12-27 02:14'], ['i', '203.0.113.24', '', '1 小时注册 26 个账号', '批量注册', '还剩 22 小时', '系统自动', '12-28 03:30']].map((r, k) => ({ k, r }));
  const Bans = window.Bans = {
    all: () => box('adm-bans', BAN), save: L => T.set('adm-bans', L),
    /* 加一条或去掉一条，用户和群的状态一起变 */
    add(t, name, id, why, how, i = '') { Bans.save([{ k: Date.now(), r: [t, name, i, id, why, how, Adm.name, '刚刚'] }, ...Bans.all().filter(x => x.r[3] !== id || t === 'd' || t === 'i')]); if (t === 'u') Dir.set(id, { ban: ['12-28 10:32', why, how] }); if (t === 'g') Dir.setG(id, { st: '已封群' }); },
    drop(x) { Bans.save(Bans.all().filter(y => y.k !== x.k)); const [t, , , id] = x.r; if (t === 'u' && Dir.user(id)) Dir.set(id, { ban: 0 }); if (t === 'g' && Dir.group(id)) Dir.setG(id, { st: '' }); },
    of: id => Bans.all().find(x => x.r[3] === id)
  };

  const Dir = window.Dir = {
    users: () => U.map(now), user: id => { const u = U.find(u => u.id === id); return u ? now(u) : null; }, name: id => (U.find(u => u.id === id) || {}).n || OUT[id] || id,
    /* 按账号或昵称找人，填表时用。同名的有几个就返回几个，由人来选 */
    pick(q) { q = String(q || '').trim(); const u = Dir.user(q); return u ? [u] : q ? Dir.users().filter(u => u.n === q) : []; },
    /* 零钱加减。宁远的钱在 acct.js，由调用的地方自己记 */
    gain: (id, fen) => Dir.set(id, { add: ((box('adm-u', {})[id] || {}).add || 0) + fen }),
    set: (id, o) => T.set('adm-u', { ...box('adm-u', {}), [id]: { ...box('adm-u', {})[id], ...o } }),
    /* 昵称、账号；能处理账号的人还能按手机号查 */
    match: (u, q) => { q = q.trim(); return !q || has(u.n, q) || has(u.id, q) || (Adm.can('user') && telHit(u.tel, q)); },
    groups: () => G.map(gNow), group: id => { const g = G.find(g => g.id === id); return g ? gNow(g) : null; },
    setG: (id, o) => { const a = box('adm-g', {}), w = a[id] || {}; T.set('adm-g', { ...a, [id]: { ...w, ...o, mute: { ...w.mute, ...o.mute } } }); },
    matchG: (g, q) => { q = q.trim(); return !q || has(g.n, q) || has(g.id, q) || has(g.owner, q); },
    /* 首页搜索。按岗位返回：没有权限看的那一类是 null，页面只说明谁能查，不说有没有 */
    find(q) {
      q = q.trim(); if (!q) return null; const see = Adm.sees;
      return { users: see('AdmUsers') ? Dir.users().filter(u => Dir.match(u, q)) : null, groups: see('AdmGroups') ? Dir.groups().filter(g => Dir.matchG(g, q)) : null, orders: Adm.can('trade') ? Ord.all().filter(o => has(o.id, q) || (o.u && has(Dir.name(o.u), q))) : null };
    }
  };

  /* ---------- 单据 ----------
   * { id, k 类型, u 付款方账号, to 收款方, fen, st 状态, c 颜色, at 时间, x 说明 [[名称, 内容]…] } */
  const BASE = [
    ['TF20261228101530441', '转账', 'tanwm', 'nurul.aina', 15000, '待收款', '12-28 10:15'], ['HB20261228101002286', '红包', 'ning_dad', '相亲相爱一家人', 16800, '领取中', '12-28 10:10'], ['TZ20261228094018205', '调账', '', 'xiaoyu_lin', 2000, '已生效', '12-28 09:40'],
    ['TF20261227184012093', '转账', 'ningyuan_88', 'he-shifu', 26000, '成功', '12-27 18:40'], ['CZ20261227091207558', '充值', 'ningyuan_88', '收款账户 A', 100000, '成功', '12-27 09:12'], ['HB20261226200511904', '红包', 'ningyuan_88', '相亲相爱一家人', 6600, '成功', '12-26 20:05'],
    ['CZ20261226141503318', '充值', 'liwenbo_88', '收款账户 A', 200000, '异常', '12-26 14:15'], ['TF20261225132218637', '转账', 'xiaoyu_lin', 'ningyuan_88', 13200, '成功', '12-25 13:22'], ['TX20261225094122075', '提现', 'anran_01', '银行卡 7093', 60000, '已退回', '12-25 09:41'],
    ['CZ20261225080340112', '充值', 'laozhou', '收款账户 A', 30000, '已驳回', '12-25 08:03'], ['TX20261224114752310', '提现', 'ningyuan_88', '银行卡 6021', 50000, '成功', '12-24 11:47'], ['HB20261224080811620', '红包', 'chenli.work', '项目组', 9000, '已退回', '12-24 08:08']];
  const COL = { 成功: 'green', 已生效: 'green', 已补入账: 'green', 异常: 'red', 已驳回: 'gray', 已退回: 'gray' }, WD = { a: '待审核', p: '待打款', done: '成功', rej: '已驳回', back: '已退回' };
  const one = o => ({ to: '', x: [], ...o, c: COL[o.st] || 'amber' }), FIX = { in: '已补入账', back: '已退回' };
  const Ord = window.Ord = {
    all() {
      T.load(); const fix = T.get('adm-trade', null), l = [];
      if (window.Todo) Todo.rows().concat(Todo.past()).forEach(r => l.push(one({ id: r.id, k: '充值', u: r.u, to: '收款账户 A', fen: r.st === 'ok' && r.real ? r.real : r.fen, st: { ok: '成功', rej: '已驳回' }[r.st] || '待确认', at: r.s, go: r.st ? '' : 'AdmTopup.html?o=' + r.id, x: [['附言', r.code], r.no && ['银行流水号', r.no], r.why && ['驳回原因', r.why], r.by && ['处理人', r.by + '　' + (r.done || '')]] })));
      if (window.Payout) Payout.all().forEach(r => l.push(one({ id: r.id, k: '提现', u: r.u, to: r.to, fen: r.fen, st: Payout.waiting(r.id) ? '结果待查' : WD[r.st], at: r.at.replace('今天', '12-28'), go: 'AdmWithdraw.html?o=' + r.id, x: [r.slip && ['付款流水号', r.slip], r.from && ['打款账户', r.from], r.why && ['给用户的原因', r.why], r.by && ['处理人', r.by + '　' + (r.when || '')]] })));
      Rech.all().forEach(r => l.push(one({ id: r.id, k: '人工充值', u: r.u, to: '用户零钱', fen: r.fen, st: '成功', at: r.at, x: [['入账依据', r.why], [r.why === '银行转账' ? '银行流水号' : '依据说明', r.ref], ['处理人', r.by]] })));
      BASE.forEach(([id, k, u, to, fen, st, at]) => l.push(one({ id, k, u, to, fen, st: id === 'CZ20261226141503318' && fix ? FIX[fix.k] : st, at })));
      return l.sort((a, b) => (a.at < b.at ? 1 : a.at > b.at ? -1 : 0));
    },
    get: id => Ord.all().find(o => o.id === id) || null,
    of: u => Ord.all().filter(o => o.u === u || o.to === u),
    who: x => (U.some(u => u.id === x) ? Dir.name(x) : x)
  };

  /* ---------- 人工充值 ----------
   * 每次打开确认框有一个编号 rid，同一次只会入账一次；同一个银行流水号、同一个人同样的依据和金额，也只能用一次。
   * 用户有等核对的充值申请时，金额一样就拦住，去原单核对。结果不明先记成待查，按原来那次查，不再开一笔。
   *   Rech.check(x)      现在能不能办，不能返回一句话。x：{ rid, u, fen, why, ref, brand }
   *   Rech.run(x, who, net)  办。返回 { ok 流水 } / { no 原因 } / { lost }
   *   Rech.same(u, 分)   这个人同样金额、等核对的申请
   *   Rech.look(who)     查待查的那一笔。返回 { ok } / { none 没有记上 } */
  const WHY = ['银行转账', '活动奖励', '故障赔付', '其他'];
  const Rech = window.Rech = {
    WHY, MAX: 5000000, all: () => box('adm-rg', []), wait: () => box('adm-rgw', null),
    todo: u => (window.Todo ? Todo.rows().filter(r => r.u === u) : []),
    /* 这个用户同样金额、还在等核对的申请。拦不拦、去哪张原单，都看这一份 */
    same: (u, fen) => (fen > 0 ? Rech.todo(u).filter(r => r.fen === fen) : []),
    check(x) {
      const u = Dir.user(x.u); if (x.brand !== Page.sample.id()) return '示例品牌换了，这次没有改动。请重新选用户。';
      if (!Adm.can('adjust')) return Adm.deny; if (!u) return '没有找到这个用户，这次没有改动。'; if (u.ban) return u.n + '已经封号，不能充值。';
      if (!(x.fen > 0 && x.fen <= Rech.MAX)) return '金额要在 0.01 到 ' + K.yuan(Rech.MAX) + ' 元之间。'; if (!WHY.includes(x.why) || !String(x.ref || '').trim()) return '请填写入账依据。';
      const t = Rech.same(x.u, x.fen); if (t.length) return u.n + '有' + (t.length > 1 ? ' ' + t.length + ' 笔' : '一笔') + '同样金额的充值申请在等核对，请到原单核对，不要另外充值。';
      if (x.why === '银行转账' && Bank.used(x.ref) === 'wait') return Bank.WAIT + '这次没有改动。';
      if (x.why === '银行转账' ? Bank.used(x.ref) : Rech.all().some(r => r.u === x.u && r.fen === x.fen && plain(r.ref) === plain(x.ref))) return x.why === '银行转账' ? '这个银行流水号已经用过，这次没有改动。请核对交易流水。' : '同样的依据和金额已经给' + u.n + '充过一次，这次没有改动。请核对交易流水。';
      return '';
    },
    run: (x, who, net = 'ok') => Page.turn(() => {
      const old = Rech.all().find(r => r.rid === x.rid); if (old) return { ok: old, again: 1 };
      const no = (Adm.can('adjust') && Adm.other(who)) || (Rech.wait() && '上一笔人工充值还没查到结果，请先查清楚。') || Rech.check(x); if (no) return { no };
      const id = 'RG20261228' + String(103200 + Rech.all().length * 7) + (Page.sample.id() ? '2' : '1') + '08', u = Dir.user(x.u);
      if (net !== 'lost') {
        const at = Adm.log('人工充值', u.n + '（' + u.id + '）', '充值 ' + K.yuan(x.fen) + ' 元，' + x.why + '：' + x.ref + '，单号 ' + id, who), r = { ...x, id, by: Adm.staff(who), at: at.slice(0, 11) };
        T.set('adm-rg', [r].concat(Rech.all())); if (x.u === 'ningyuan_88') Acct.got({ id, k: '充值', n: '客服充值到零钱', i: '', fen: x.fen, st: '成功', at: r.at, memo: x.why }); else Dir.gain(x.u, x.fen);
        if (net === 'ok') return { ok: r };
      } else Adm.log('人工充值结果待查', u.n + '（' + u.id + '）', K.yuan(x.fen) + ' 元，没收到结果，等按原来那次查', who);
      T.set('adm-rgw', { ...x, who, at: '12-28 10:32' }); return { lost: 1 };
    }),
    look: (who = Adm.id()) => Page.turn(() => {
      const w = Rech.wait(), no = !Adm.can('adjust') ? Adm.deny : Adm.other(who); if (no) return { no }; if (!w) return { gone: 1 };
      const r = Rech.all().find(r => r.rid === w.rid); T.set('adm-rgw', null); Adm.log('查人工充值结果', Dir.name(w.u) + '（' + w.u + '）', K.yuan(w.fen) + ' 元。结果：' + (r ? '已经充上，单号 ' + r.id : '没有记上'), who); return r ? { ok: r } : { none: w };
    })
  };

  /* ---------- 首页「等你处理」 ----------
   * [数量, 名称, 说明, 去哪里, 是不是异常]。只列现在这个岗位能办的，点进去就是最早的那一条 */
  window.Work = { list() {
    const can = Adm.can, l = [], add = (n, t, s, to, bad) => n && l.push({ n, t, s, to, bad }), old = a => a[a.length - 1];
    if (can('payout')) {
      const H = Payout.holds(), un = Payout.all().filter(r => H[r.id] && !H[r.id].ok), a = Payout.all().filter(r => r.st === 'a' && !un.includes(r)), p = Payout.all().filter(r => r.st === 'p' && !un.includes(r)), sum = x => K.yuan(x.reduce((s, r) => s + r.fen, 0)) + ' 元';
      add(un.length, '提现结果待查', un.map(r => r.n).join('、') + '。查清楚之前不要再转账', un.length && 'AdmWithdraw.html?o=' + un[0].id, 1);
      const w = Rech.wait(); add(w ? 1 : 0, '人工充值结果待查', w && Dir.name(w.u) + '，' + K.yuan(w.fen) + ' 元', 'AdmRecharge.html', 1);
      const t = Todo.rows(), nc = t.filter(r => r.code === '没有写').length; add(t.length, '充值待审核', '合计 ' + sum(t) + (nc ? '，' + nc + ' 笔没写附言' : ''), t.length && 'AdmTopup.html?o=' + old(t).id);
      add(a.length, '提现待审核', '合计 ' + sum(a), a.length && 'AdmWithdraw.html?o=' + a[0].id); add(p.length, '提现待打款', '合计 ' + sum(p), p.length && 'AdmWithdraw.html?o=' + p[0].id);
      const f = Fb.asked(); add(f.length, '客服转来的充值反馈', f.length && f[0].n + '说充值没到账', f.length && 'AdmTrade.html?id=' + f[0].o);
    }
    if (can('freeze')) { const f = Fz.wait(); add(f.length, '冻结和解冻申请', f.length && f.map(r => r.c[0].t).join('、'), 'AdmFreeze.html?st=wait'); }
    if (can('recon')) { const d = Recon.days.filter(d => !Recon.rec(d) && Recon.day(d).gap); add(d.length, '银行和账上对不上', d.length && d[0].slice(5) + ' 相差 ' + K.yuan(Recon.day(d[0]).gap) + ' 元', d.length && 'AdmFunds.html?d=' + d[0], 1); }
    if (can('bonus')) { const f = Sign.all().filter(r => r.st !== 'ok'); add(f.length, '签到奖励没到账', '核对后补发', 'AdmCheckin.html?t=1&f=bad'); }
    if (can('apply')) { const f = Sign.all().filter(r => r.st === 'fail' && !r.req); add(f.length, '签到奖励发放失败', '提交给财务处理', 'AdmCheckin.html?t=1&f=fail'); }
    if (can('user')) {
      const f = Fb.open(), ap = f.filter(r => r.ap), r = Rp.open(), k = Ky.open();
      add(f.length, '反馈和申诉', f.length && (ap.length ? '其中 ' + ap.length + ' 条申诉，最早一条' + ap[0].a : '最早一条' + f[0].a), f.length && 'AdmFeedback.html?k=' + (ap[0] || f[0]).k);
      add(r.length, '举报待处理', r.length && r.filter(x => x.s === '诈骗').length + ' 条和诈骗有关', r.length && 'AdmReports.html?k=' + r[0].k); add(k.length, '实名待审核', k.length && '最早一条' + k[0].a, k.length && 'AdmKyc.html?k=' + k[0].k);
    }
    if (can('conf') && window.Svc) { const b = Svc.bad(); add(b.length, '第三方服务要处理', b.map(s => s.n).join('、') + (b.length ? '没有配好' : ''), b.length && 'AdmHealth.html?s=' + b[0].k, 1); }
    return l;
  } };
})();
