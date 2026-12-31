# BU Renhao 个人空间

[架构边界、性能对照与验收方法](ARCHITECTURE.md)

`npm ci` 后运行 `npm run dev`。正式域名默认为 `https://www.burenhao.website`；如需迁移，构建时通过 `SITE_URL` 覆盖。该配置只影响页面元数据，不会改动 DNS。

## 页面与内容

| URL | 文件 | 用途 |
| --- | --- | --- |
| `/`、`/others/travel/*` | `next.config.ts` | 临时重定向至当前产品入口。 |
| `/others` | `app/(website)/others/` | 临时演示网页与实验原型的独立收纳区。 |
| `/me` | `app/(website)/me/` | 一屏个人首页，提供产品、实验室、职业、其他和联系五个入口。 |
| `/contact` | `app/(website)/contact/` | 独立联系页，兼容旧入口 `/me#contact`。 |
| `/career` | `app/(website)/career/` | 双语履历、代表项目、研究、教育和奖项。履历和项目在 `content/history.ts`，研究在 `content/work.ts`。 |
| `/blog`、`/ai-data-engine` | `app/(website)/` | 创作目录与原有文章。正文在 `content/articles/`，文章仅返回创作目录。 |
| `/apps`、`/apps/<slug>` | `app/(products)/apps/` | 仅有一个已上线的站内产品时，「产品」直达应用，`/apps` 临时重定向至同一地址。多个公开产品时显示目录。入口由 `content/products.ts` 决定。 |
| `/apps/listening` | `public/apps/listening/` | 《遇见》校园听说，独立静态包，`next.config.ts` 内部重写到 `index.html`。`POST /api/listening/feedback` 只转发提交，不提供收件箱。 |
| `/apps/poker` | `app/(products)/apps/poker/` | River Club，2 至 9 人私人娱乐桌，不提供公开房间列表或筹码兑换。 |
| `/lab` | `app/(lab)/lab/` | 自进化工作室，展示品牌标志和随滚动生长的理念树。 |
| `/s/<id>` | `app/(sharing)/s/` | 预留分享页，不在导航中展示，没有上传服务。 |

根布局只管理文档和域名。主页面共用 `Surface` 顶栏，首页与联系页使用 `PersonalFrame`，职业页使用 `Resume`，创作使用 `Publication`。产品详情和分享页保持独立，不引入个人导航、头像、联系组件或履历数据。各模块一起构建发布，并非独立部署。

从 `/me` 进入子页后可用侧边栏（`⌘K` / `Ctrl+K`）切换模块。首页、联系、职业、实验室、其他和跨页目录支持中英文切换，语言偏好保存在 `localStorage`。只有 `/me` 提供完整目录，保存在当前标签页的 `sessionStorage`，选择「隐藏跨页入口」可清除。直接访问公开链接时仅提供本模块的快捷入口或章节。此功能不用于鉴权。

## 临时演示

将可信的静态网页和相对路径资源放入 `public/others/<slug>/`，分享 `/others/<slug>/index.html`。也可以在 `app/(website)/others/<slug>/page.tsx` 创建独立页面。`travel` 保留给历史链接。

需要在 `/others` 列出时，在 `content/demos.ts` 添加 `{ href, title, english }`，英文名可选。不登记仍可凭链接访问；彻底下线需同时移除对应页面及资源并重新部署。

## 接入一个产品

1. 英语听力和德州扑克预留 `listening`、`poker`。在 `app/(products)/apps/<slug>/page.tsx` 创建真实页面，组件和 `*.module.css` 与页面放在一起，图片放在 `public/apps/<slug>/`。如需返回入口，只返回 `/apps`。
2. 用 `siteMetadata("/apps/<slug>", 标题, 描述, { icon, image })` 设置产品自己的图标和分享图，不引用个人素材。仅外链产品无需新建站内页面。
3. 在 `content/products.ts` 设置 `title`、`subtitle`、`category`、`cover` 和 `href`。`href: null` 只展示筹备状态。直达和刷新验证通过后再填 `/apps/<slug>` 或 HTTPS 外链。未打算公开的产品不要登记。

分享页放在 `app/(sharing)/s/<id>/page.tsx`。`/me`、`/contact`、`/career`、`/lab`、`/others` 与分享页默认请求搜索引擎不收录。**入口隔离与不收录不是访问控制**。知道路径的人仍能打开页面，公开仓库及 `public/` 下的文件也可直接读取。不要在这里存放私密文件、密钥或大型音视频。

## River Club

房号首位为 `0` 的牌桌通过 [实时房间服务](realtime/README.md) 使用 WebSocket 和 Cloudflare Durable Objects。其他房号走 `POST /api/poker`，由 `workflows/river.js` 串行处理，使用 Vercel Workflow 和长轮询。切换新牌桌的默认服务不影响已开的房间。

两种服务只通过 `lib/river/room.mjs` 的 `view()` 生成当前玩家可见的信息。不要把私有流、房间快照或调试数据放进静态资源或返回给浏览器。房间最长开放 8 小时，最后一位玩家离桌即关闭；平台日志与执行记录按平台保留策略管理。房主离线超过 90 秒后由在线玩家接管。

本地运行 `npm run dev`，使用两个独立浏览器窗口测试邀请链接和房号审批。重连依赖原标签页的会话存储。规则回归可单独运行 `node --test tests/river.test.mjs`。发布时查验底牌隔离、手机刷新、摊牌分池和离桌。不要记录或提交邀请链接、玩家密钥与牌局数据。

## 验证与发布

1. 依次运行 `npm run lint`、`npm run build`、`npm test`。测试读取最新生产构建，检查重定向、页面和首屏脚本中的个人入口与联系方式。用 `npm run start -- -p 3100` 预览构建。
2. 桌面和手机检查：根路径、旧旅游链接、产品分类、直达与刷新、逐层删路径、个人导航与联系方式、职业锚点与研究弹窗、文章目录。核对产品和分享预览中无个人素材。
3. 先预览并确认版本、变更清单及对外展示内容，再按授权发布。不要混入离线导出、压缩包或测试样例。发布后复查正式域名、分享预览和手机网络；异常时恢复上一份正常部署。

生产构建完成后，安装了 Chrome 的本机还可以依次运行 `npm run test:browser` 和 `npm run bench`。两者会临时使用 `127.0.0.1:3198`，勿同时运行。前者覆盖四种屏宽、主题、侧栏、轨迹、研究弹窗、文章跳转和两个独立会话的本地 Workflow 对局。后者测七条路由，先预热服务端，再用三个新浏览器上下文取中位数。`KiB` 为浏览器记录的压缩响应体总量（含预取，不含请求头），`taskMs` 为主线程任务总耗时，不能代替真实公网加载时长。

模块目录、产品目录和长文入口按点击加载，不预取全部子站。文章正文在构建时完整生成，浏览器按章排版；指定锚点时优先保证定位。牌桌大厅按入房状态加载对局界面。两种传输共享 `lib/river/` 的设置和规则；HTTP 客户端明确请求 `minimal: true` 时，未变化的同步可返回 `204`。单独发布 WebSocket 服务前仍需按 [实时房间说明](realtime/README.md) 联调。
