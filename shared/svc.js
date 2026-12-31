/*
 * 第三方服务和线路的示例数据。甲、乙各一份，存在浏览器里。只在本机演示：不连接任何填写的地址，也不保存密钥的内容。
 *
 *   Svc.LIST              每个服务要填什么（每种服务商各有自己的字段）、检查哪几步
 *   Svc.get(k)            现在的配置：{ st 状态, p 服务商, v 已保存的内容, sec 填过的密钥, at, by, ver, why, f }
 *                         st：live 已生效 / bad 校验失败 / saved 已保存，等待生效 / none 没有配置
 *   Svc.save(k, x, who, out)  检查并启用。x：{ p, v, sec, ver, brand }。通过才替换；没通过返回 { at 停在哪一步, f 哪一项, why }，原来的配置不动
 *   Svc.bad()             要处理的服务，首页待办用
 *   Lines.get()           { ver, live 用户在用的, draft 草稿, res 检查结果, hist 发布记录 }
 */
(function () {
  /* 两个完整地址首尾粘在一起了吗。第二个地址跟在 = 后面的是正常参数，例如 ?to=wss://…，不算 */
  const TWO = '这里像是填了两个地址，请只保留一个', twice = t => [...String(t).matchAll(/(?:wss?|https?):\/\/(?=[^\s/?#]+\.[^\s/?#])/gi)].some(m => m.index > 0 && t[m.index - 1] !== '=');
  const T = Page.sample.of(Page.store), one = { must: 1 }, brand = () => (Page.sample.id() ? '乙' : '甲');
  /* 字段：[编号, 名称, { sec 密钥, opts 下拉, ph 示例, hint 说明, must 必填, re 格式, bad 格式不对时说什么 }] */
  const KEY = (k, n, hint) => [k, n, { sec: 1, must: 1, ph: '示例：DEMO-KEY-01', hint }], REG = [['cn-hangzhou', '华东 1（杭州）'], ['cn-shanghai', '华东 2（上海）'], ['cn-shenzhen', '华南 1（深圳）'], ['ap-southeast-1', '新加坡'], ['ap-southeast-3', '马来西亚（吉隆坡）']], QR = [['z0', '华东'], ['z2', '华南'], ['as0', '东南亚']];
  const BUCKET = ['bucket', '存储桶', { must: 1, ph: '示例：demo-files', re: /^[a-z0-9][a-z0-9-]{1,61}[a-z0-9]$/, bad: '只能用小写字母、数字和短横线，3 到 63 个字' }], DOMAIN = ['domain', '访问域名', { must: 1, ph: '示例：files.example', re: /^[a-z0-9-]+(\.[a-z0-9-]+)+$/i, bad: '只填域名，例如 files.example，不要带 https://', hint: '用户看图片、下文件用的地址' }];
  const LIST = [
    { k: 'oss', n: '对象存储', use: '图片、语音、视频和文件', steps: [['上传', '上传一个测试文件', 'bucket'], ['授权读取', '用临时地址打开它', 'secret'], ['旧文件', '打开一个以前的文件', 'domain']],
      ps: [['aliyun', '阿里云 OSS'], ['qiniu', '七牛云']], f: p => (p === 'qiniu' ? [['region', '地域', { opts: QR }], BUCKET, DOMAIN, KEY('keyid', 'AccessKey'), KEY('secret', 'SecretKey')] : [['region', '地域', { opts: REG }], BUCKET, DOMAIN, ['auth', '授权方式', { opts: [['key', '访问密钥'], ['role', '临时授权（角色）']] }], KEY('keyid', 'AccessKey ID'), KEY('secret', 'AccessKey Secret'), ['role', '角色名称', { must: 1, ph: '示例：demo-upload-role', when: v => v.auth === 'role' }]]),
      auto: (p, v) => [['服务地址', p === 'qiniu' ? 'upload-' + v.region + '.qiniup.com' : (v.bucket || '存储桶') + '.oss-' + v.region + '.aliyuncs.com']], def: { region: 'cn-shanghai', auth: 'key' }, set: { st: 'live', p: 'aliyun', v: { region: 'cn-shanghai', bucket: 'demo-files', domain: 'files.example', auth: 'key' }, sec: ['keyid', 'secret'] },
      out: [['bucket', '存储桶不存在', '没有找到这个存储桶，请核对存储桶和地域。'], ['secret', '密钥不对', '上传成功，但授权读取被拒绝。请核对密钥。'], ['domain', '旧文件打不开', '新文件正常，以前的文件打不开。请核对访问域名，或先把旧文件搬过来。']] },
    { k: 'sms', n: '短信', use: '注册、登录和找回密码的验证码', steps: [['账号', '核对密钥', 'secret'], ['签名和模板', '核对签名和模板有没有通过审核', 'tpl'], ['试发', '给测试号码发一条', 'sign']],
      ps: [['aliyun', '阿里云短信'], ['tencent', '腾讯云短信']], f: p => [p === 'tencent' && ['app', '短信应用编号', { must: 1, ph: '示例：1400000000', re: /^\d{6,12}$/, bad: '只填数字编号' }], ['sign', '短信签名', { must: 1, ph: '示例：示例应用' }], ['tpl', '验证码模板编号', { must: 1, ph: '示例：SMS_000001' }], KEY('keyid', p === 'tencent' ? 'SecretId' : 'AccessKey ID'), KEY('secret', p === 'tencent' ? 'SecretKey' : 'AccessKey Secret')].filter(Boolean),
      def: {}, set: { st: 'bad', p: 'aliyun', v: { sign: '示例应用', tpl: 'SMS_000001' }, sec: ['keyid', 'secret'], why: '验证码模板还没有通过审核，请核对模板编号。', f: 'tpl' },
      out: [['secret', '密钥不对', '服务商说密钥不对，请核对。'], ['tpl', '模板没通过审核', '验证码模板还没有通过审核，请核对模板编号。'], ['sign', '试发没收到', '账号和模板都对，测试短信没有送达。请核对短信签名。']] },
    { k: 'rtc', n: '音视频通话', use: '语音、视频和群通话', steps: [['应用', '核对应用编号', 'app'], ['凭证', '生成一次通话凭证', 'secret'], ['连通', '连接通话服务', 'host']],
      ps: [['rtc', '音视频服务']], f: () => [['app', '应用编号（AppID）', { must: 1, ph: '示例：1000000001', re: /^\d{6,12}$/, bad: '只填数字编号' }], KEY('secret', '服务端密钥（ServerSecret）'), ['host', '通话服务地址', { must: 1, ph: '示例：wss://rtc.example/ws', re: /^wss:\/\/[^\s/]+\.[^\s/]+/, bad: '要以 wss:// 开头', url: 1 }]],
      def: {}, set: { st: 'live', p: 'rtc', v: { app: '1000000001', host: 'wss://rtc.example/ws' }, sec: ['secret'] }, out: [['app', '应用编号不存在', '没有找到这个应用编号。'], ['secret', '密钥不对', '生成不了通话凭证，请核对服务端密钥。'], ['host', '地址连不上', '凭证正常，通话服务地址连不上。']] },
    { k: 'push', n: '推送', use: '锁屏后收到新消息', steps: [['包名', '核对应用包名', 'pkg'], ['凭据', '换取推送凭据', 'secret'], ['送达', '给测试手机推一条', 'app']],
      ps: [['huawei', '华为推送'], ['xiaomi', '小米推送'], ['oppo', 'OPPO 推送'], ['vivo', 'vivo 推送']], f: p => [['pkg', '应用包名', { must: 1, ph: '示例：com.example.im', re: /^[a-z]\w*(\.\w+)+$/i, bad: '格式不对，例如 com.example.im' }], ['app', 'App ID', { must: 1, ph: '示例：100000001' }], (p === 'oppo' || p === 'vivo') && KEY('keyid', 'App Key'), KEY('secret', p === 'oppo' ? 'Master Secret' : 'App Secret')].filter(Boolean),
      def: {}, set: { st: 'saved', p: 'huawei', v: { pkg: 'com.example.im', app: '100000001' }, sec: ['secret'], why: '保存了，还没有检查，锁屏后可能收不到消息。' }, out: [['pkg', '包名对不上', '包名和推送平台登记的不一样。'], ['secret', '密钥不对', '换取推送凭据被拒绝，请核对密钥。'], ['app', '手机没收到', '凭据正常，测试手机没有收到。请核对 App ID。']] },
    { k: 'ip', n: 'IP 归属地', use: '登录记录里显示城市', opt: 1, steps: [['查询', '查一个示例 IP', 'secret'], ['次数', '核对今天还能查几次', 'max']], ps: [['ip', '归属地查询']],
      f: () => [KEY('secret', '查询密钥（Token）', '启用后，用户的登录 IP 会发给这家服务商'), ['max', '每天最多查几次', { must: 1, ph: '示例：1000', re: /^[1-9]\d{0,6}$/, bad: '填大于 0 的整数' }]], def: { max: '1000' }, set: { st: 'none', p: 'ip', v: {}, sec: [] }, out: [['secret', '密钥不对', '服务商说密钥不对，请核对。'], ['max', '次数用完了', '今天的查询次数已经用完。']] }];
  const of = k => LIST.find(s => s.k === k), Svc = window.Svc = {
    LIST, of, get: k => { T.load(); return { at: '', by: '', ver: 0, ...of(k).set, ...(T.get('svc', {})[k] || {}) }; },
    fields: (k, p, v) => of(k).f(p).filter(f => !(f[2] || {}).when || f[2].when(v)),
    /* 填得对不对：返回 { 字段: 一句话 }。密钥留空表示不改；换了服务商要重新填。演示里只收 DEMO- 开头的示例值 */
    wrong(k, x) {
      const now = Svc.get(k), e = {}, same = now.p === x.p && now.st !== 'none';
      Svc.fields(k, x.p, x.v).forEach(([f, n, o = {}]) => { const t = String((o.sec ? x.sec : x.v)[f] || '').trim(); if (o.sec) { if (t && !/^DEMO-[A-Z0-9-]{3,40}$/i.test(t)) e[f] = '这是演示页面，只能填 DEMO- 开头的示例值，不要填真实密钥'; else if (!t && !(same && now.sec.includes(f))) e[f] = '请填写' + n; } else if (o.must && !t) e[f] = '请填写' + n; else if (o.url && twice(t)) e[f] = TWO; else if (t && o.re && !o.re.test(t)) e[f] = n + '：' + o.bad; });
      return e;
    },
    /* 改了哪几项，给人看的文字。密钥只写换没换，不写内容 */
    diff(k, x) {
      const now = Svc.get(k), w = (o, t) => (o.opts ? (o.opts.find(a => a[0] === t) || [])[1] : t) || '（没有）', l = [], none = now.st === 'none', p = i => (of(k).ps.find(a => a[0] === i) || [])[1]; if (now.p !== x.p && !none) l.push(['服务商', p(now.p) + ' → ' + p(x.p)]);
      Svc.fields(k, x.p, x.v).forEach(([f, n, o = {}]) => { if (o.sec) { if (x.sec[f]) l.push([n, none ? '已填' : '换新的']); } else if ((x.v[f] || '') !== (now.v[f] || '')) l.push([n, none ? w(o, x.v[f]) : w(o, now.v[f]) + ' → ' + w(o, x.v[f])]); }); return l;
    },
    save: (k, x, who, out = '') => Page.turn(() => {
      const s = of(k), now = Svc.get(k), no = !Adm.can('conf') ? Adm.deny : Adm.other(who) || (x.brand !== Page.sample.id() ? '示例品牌换了，这次没有改动。' : now.ver !== x.ver ? s.n + '刚刚在别处改过，这次没有改动。请核对最新的配置。' : ''); if (no) return { no };
      if (Object.keys(Svc.wrong(k, x)).length) return { no: '有几项没有填对，这次没有改动。' };
      const f = s.out.find(o => o[0] === out), names = Svc.diff(k, x).map(d => d.join('：')).join('；') || '没有改动，重新检查';
      if (f || out === 'late') { Adm.log('检查第三方服务', s.n + '（示例品牌' + brand() + '）', '没有启用：' + (f ? f[1] : '没有等到结果') + '。原来的配置不变', who); return { at: f ? s.steps.findIndex(a => a[2] === out) : 1, f: f ? f[0] : '', why: f ? f[2] : '没有等到结果，这次没有启用。可以稍后再试。' }; }
      const at = Adm.log('修改第三方服务', s.n + '（示例品牌' + brand() + '）', names, who), v = {}, sec = []; Svc.fields(k, x.p, x.v).forEach(([f, , o = {}]) => { if (o.sec) sec.push(f); else v[f] = x.v[f] || ''; });
      T.set('svc', { ...T.get('svc', {}), [k]: { st: 'live', p: x.p, v, sec, at, by: Adm.staff(who), ver: now.ver + 1, why: '', f: '' } }); return { ok: 1 };
    }),
    /* 演示：回到还没有配置的样子 */
    blank: k => T.set('svc', { ...T.get('svc', {}), [k]: { st: 'none', v: {}, sec: [], why: '', f: '', at: '', by: '', ver: Svc.get(k).ver + 1 } }),
    bad: () => LIST.filter(s => { const st = Svc.get(s.k).st; return st === 'bad' || st === 'saved' || (st === 'none' && !s.opt); })
  };

  /* ---------- 线路 ----------
   * 草稿随手存，用户用的一直是最近一次发布的那一版。改过的线路要检查通过才能发布；发布前列出差异；发布失败原来那版不变；以前的版本能退回去 */
  const NM = ['主线路', '备用线路 1', '备用线路 2'], V12 = [['https://api.example', 'wss://im.example'], ['https://api-b.example', 'wss://im-b.example'], ['', '']], V11 = [['https://api.example', 'wss://im.example'], ['', ''], ['', '']], str = JSON.stringify;
  const L0 = { ver: 12, live: V12, draft: V12, res: {}, hist: [{ ver: 12, at: '12-20 15:30', by: '系统管理员', what: '加上备用线路 1', l: V12 }, { ver: 11, at: '11-02 10:04', by: '系统管理员', what: '只有主线路', l: V11 }] };
  const get = () => { T.load(); return T.get('line-cfg', L0); }, put = o => T.set('line-cfg', { ...get(), ...o }), chg = (a, b) => NM.map((n, i) => (str(a[i]) !== str(b[i]) ? i : -1)).filter(i => i >= 0);
  const Lines = window.Lines = {
    NM, get, chg, err: ([a, m]) => [twice(a) ? TWO : a && !/^https:\/\/[^\s/]+\.[^\s/]+/.test(a) ? '要以 https:// 开头' : !a && m ? '还没有填' : '', twice(m) ? TWO : m && !/^wss:\/\/[^\s/]+\.[^\s/]+/.test(m) ? '要以 wss:// 开头' : !m && a ? '还没有填' : ''],
    edit(i, j, v) { const g = get(), d = g.draft.map(x => [...x]); d[i][j] = v; const res = { ...g.res }; delete res[i]; put({ draft: d, res }); },
    clear: i => { const g = get(), res = { ...g.res }; delete res[i]; put({ draft: g.draft.map((x, k) => (k === i ? ['', ''] : x)), res }); },
    drop: () => put({ draft: get().live, res: {} }),
    /* 记下检查结果。检查的地址和现在的草稿不一样就不记 */
    check: (i, at, r) => { const g = get(); if (str(g.draft[i]) === str(at)) put({ res: { ...g.res, [i]: r } }); },
    /* 现在能不能发布，不能返回一句话 */
    stop(g = get()) { const c = chg(g.live, g.draft); if (!c.length) return '没有要发布的修改'; if (!g.draft[0][0]) return '主线路不能空着'; const bad = c.filter(i => g.draft[i][0] || g.draft[i][1]).filter(i => { const r = g.res[i]; return !r || r.a.e || r.m.e || Lines.err(g.draft[i]).some(Boolean); }); return bad.length ? bad.map(i => NM[i]).join('、') + (bad.some(i => g.res[i]) ? '没有检查通过，改好再发布，或先停用这一条' : '还没有检查') : ''; },
    word: (a, b) => { const l = []; chg(a, b).forEach(i => ['接口地址', '消息地址'].forEach((t, j) => a[i][j] !== b[i][j] && l.push([NM[i] + '　' + t, (a[i][j] || '（没有）') + ' → ' + (b[i][j] || '（没有）')]))); return l; },
    /* seen 是打开确认框时看到的那一份；back 是要退回去的版本号。失败时返回 { fail }，生效的不变，草稿也还在 */
    publish: (seen, who, out, back) => Page.turn(() => {
      const g = get(), h = back && g.hist.find(x => x.ver === back), to = h ? h.l : g.draft, no = !Adm.can('conf') ? Adm.deny : Adm.other(who) || (str([g.ver, to]) !== seen ? '线路刚刚在别处改过，这次没有发布。请核对最新的内容。' : back ? '' : Lines.stop(g)); if (no) return { no };
      const n = g.ver + 1, text = Lines.word(g.live, to).map(x => x.join('：')).join('；'); if (out) { Adm.log(back ? '退回线路版本' : '发布线路', '第 ' + n + ' 版', '没有成功，用户用的仍是第 ' + g.ver + ' 版', who); return { fail: g.ver }; }
      const at = Adm.log(back ? '退回线路版本' : '发布线路', '第 ' + n + ' 版', (back ? '内容和第 ' + back + ' 版一样。' : '') + text, who); put({ ver: n, live: to, ...(back ? {} : { draft: to }), res: back ? g.res : {}, hist: [{ ver: n, at, by: Adm.staff(who), what: back ? '退回到第 ' + back + ' 版' : text, l: to }, ...g.hist] }); return { ok: n };
    })
  };
})();
