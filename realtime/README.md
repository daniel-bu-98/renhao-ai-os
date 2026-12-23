# River Club 实时房间

网页继续部署在 Vercel。Worker 使用 `POST /create` 分配六位房号，一个 Durable Object 管理一桌。浏览器在 `/room/0xxxxx` 建立 WebSocket，按玩家接收独立视图。首次连接才发送身份，重连只恢复状态，不重放下注。闹钟负责超时行动、清理申请和关桌。

## 本地联调

在仓库根目录完成 `npm ci`，分别在两个终端执行：

```sh
npx --yes wrangler@4.177.0 dev --local --config realtime/wrangler.jsonc --ip 127.0.0.1 --port 8787 --var ORIGINS:http://localhost:3100
```

```sh
NEXT_PUBLIC_RIVER_SERVER=http://127.0.0.1:8787 npm run dev -- -p 3100
```

访问 `http://localhost:3100/apps/poker?river=v2`。用不同浏览器会话分别测试邀请链接和房号申请。`node --test tests/river*.test.mjs` 可独立验证规则和房间。全站验证依次执行 `npm run lint`、`npm run build` 和 `npm test`。

## 上线与回退

1. `npx --yes wrangler@4.177.0 deploy --config realtime/wrangler.jsonc` 独立发布房间服务。仓库推送只部署网站，共用规则变动需同步部署两端。核对 `ORIGINS`、Worker 名称和持久化绑定，勿覆盖其他服务的域名。
2. `NEXT_PUBLIC_RIVER_SERVER` 为构建时指定的服务地址，不带尾斜杠。未指定时仅正式域名允许创建实时房。检查服务地址的 `/health`，从正式站 `/apps/poker?river=v2` 开房，验证加入、底牌隔离、断开与恢复、超时和筹码结算。仅健康检查成功不代表能开局。
3. 通过后，构建时设 `NEXT_PUBLIC_RIVER_DEFAULT=v2` 让新房默认走实时服务。设为 `v1` 重新构建可回退，单次用 `/apps/poker?river=v1` 创建旧版房。加入和恢复始终按完整六位房号分流，不跨服务重试。
4. 保留两端至少到各自最后一间房过期。监控连接错误、房间写入和请求用量，不记录会话密钥、邀请链接、手牌或消息内容。
