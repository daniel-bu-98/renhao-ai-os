# BU Renhao 个人空间

`npm ci` 后运行 `npm run dev`。正式域名默认为 `https://www.burenhao.website`；如需迁移，构建时通过 `SITE_URL` 覆盖。该配置只影响页面元数据，不会改动 DNS。

## 页面与内容

| URL | 文件 | 用途 |
| --- | --- | --- |
| `/`、`/others/*` | `next.config.ts` | 临时重定向至 `/apps`，不返回个人首页。 |
| `/me` | `app/(website)/me/` | 个人介绍、各模块入口及完整联系方式。`/life` 暂未开放。 |
| `/career` | `app/(website)/career/` | 仅站内锚点及职业邮箱，精选履历在 `content/history.ts`，研究在 `content/work.ts`。 |
| `/blog`、`/ai-data-engine` | `app/(website)/` | 创作目录与原有文章。正文在 `content/articles/`，文章仅返回创作目录。 |
| `/apps`、`/apps/<slug>` | `app/(products)/apps/` | 独立产品目录与应用，条目在 `content/products.ts`，空目录仍可访问。 |
| `/lab`、`/lab/<slug>` | `app/(lab)/lab/` | 工具、演示和实验，在 `content/work.ts` 的 `experiments` 登记。 |
| `/s/<id>` | `app/(sharing)/s/` | 预留分享页，不在导航中展示，没有上传服务。 |

根布局只管理文档和域名。导航是单向的：只有 `/me` 列出其他模块。个人与职业页使用 `PersonalFrame`，创作与实验室使用 `Publication`，均不在根布局中引入。产品和分享页面不要引入个人导航、头像、联系组件或履历数据。各模块一起构建发布，并非独立部署。

## 接入一个产品

1. 英语听力和德州扑克预留 `listening`、`poker`。在 `app/(products)/apps/<slug>/page.tsx` 创建真实页面，组件和 `*.module.css` 与页面放在一起，图片放在 `public/apps/<slug>/`。如需返回入口，只返回 `/apps`。
2. 用 `siteMetadata("/apps/<slug>", 标题, 描述, { icon, image })` 设置产品自己的图标和分享图，不引用个人素材。仅外链产品无需新建站内页面。
3. 在 `content/products.ts` 设置 `title`、`subtitle`、`category`、`cover` 和 `href`。`href: null` 只展示筹备状态。直达和刷新验证通过后再填 `/apps/<slug>` 或 HTTPS 外链。未打算公开的产品不要登记。

分享页放在 `app/(sharing)/s/<id>/page.tsx`。`/me`、`/career` 与分享页默认请求搜索引擎不收录。**入口隔离与不收录不是访问控制**。知道路径的人仍能打开页面，公开仓库及 `public/` 下的文件也可直接读取。不要在这里存放私密文件、密钥或大型音视频。

## 验证与发布

1. 依次运行 `npm run lint`、`npm run build`、`npm test`。测试读取最新生产构建，检查重定向、页面和首屏脚本中的个人入口与联系方式。用 `npm run start -- -p 3100` 预览构建。
2. 桌面和手机检查：根路径、旧旅游链接、产品分类、直达与刷新、逐层删路径、个人导航与联系方式、职业锚点与研究弹窗、文章目录。核对产品和分享预览中无个人素材。
3. 先预览并确认版本、变更清单及对外展示内容，再按授权发布。不要混入离线导出、压缩包或测试样例。发布后复查正式域名、分享预览和手机网络；异常时恢复上一份正常部署。
