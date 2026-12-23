# BU Renhao 个人空间

`npm ci` 后运行 `npm run dev`。正式域名默认为 `https://www.burenhao.website`；如需迁移，构建时通过 `SITE_URL` 覆盖。该配置只影响页面元数据，不会改动 DNS。

## 页面与内容

| URL | 文件 | 用途 |
| --- | --- | --- |
| `/`、`/career` | `app/(website)/` | 首页精选、联系方式和个人履历。履历事实在 `content/history.ts`。 |
| `/blog`、`/ai-data-engine` | `app/(website)/` | 创作目录与原有文章。正文在 `content/articles/`。 |
| `/apps`、`/apps/<slug>` | `app/(products)/apps/` | 产品目录与独立产品。目录为空时不展示，访问返回 404。 |
| `/lab`、`/lab/<slug>` | `app/(lab)/lab/` | 工具、演示和实验。支持站内页面或外链。 |
| `/s/<id>` | `app/(sharing)/s/` | 预留分享页，不在导航中展示，没有上传服务。 |

根布局只管理文档和域名。主站使用 `SiteFrame`；产品和实验只在**目录页**引用它，新增工具不会继承网站的导航、页脚和排版。各模块目前一起构建发布，并非独立部署。

## 接入一个产品

1. 添加 `app/(products)/apps/<slug>/page.tsx`，设置独立的 `metadata` 和返回 `/apps` 或首页的入口。界面组件、状态、`*.module.css` 与页面放在一起，静态图片放在 `public/apps/<slug>/`。实验使用同样的 `lab` 目录约定。只有外链的工具不需要新建页面。
2. 在 `content/work.ts` 的 `products` 中登记 `{ category: "产品", title, topic, summary, cover, href: "/apps/<slug>" }`。`cover` 用站内图片路径；独立部署的产品可用 HTTPS 链接。实验登记到 `experiments`。第一个条目会自动开启对应目录入口。
3. 首页精选只取 `featured`，职业页只取 `careerWork`。按需引用同一个条目，不复制内容。导航定义在 `config/navigation.ts`，不在页面里逐处加链接。

分享页放在 `app/(sharing)/s/<id>/page.tsx`，默认请求搜索引擎不收录。**不收录不是访问控制**。未加服务端鉴权前只能发布公开资料；不要把私密文件、密钥、大型音视频放进代码仓库或 `public/`。

## 验证与发布

1. `npm run lint` 和 `npm run build` 通过后，运行 `npm run start` 验证生产构建（先关闭占用同一端口的开发服务）。
2. 桌面和手机检查：首页导航、精选、联系方式、创作目录、文章锚点、研究弹窗、职业筛选、实验室外链。检查旧 `/others/travel/` 跳回 `/#work`。新增产品需要验证直达、刷新、返回主站和样式隔离。
3. 先预览并确认版本、变更清单及对外展示内容，再按授权发布。不要混入离线导出、压缩包或测试样例。发布后复查正式域名、分享预览和手机网络；异常时恢复上一份正常部署。
