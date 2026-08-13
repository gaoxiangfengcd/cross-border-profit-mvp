# trade-jiandengcun-api

后端用于自动拉取国外法规、召回、税务海关和商品安全公告，并提供给前端：

```text
GET /api/regulatory-news
GET /health
```

## 本地运行

```bash
cd server
npm start
```

默认端口：

```text
3018
```

法规动态默认每 30 分钟刷新一次缓存。可通过环境变量调整：

```bash
REFRESH_MS=900000 npm start
```

## 服务器部署规则

按项目统一规则：

```text
/www/trade.jiandengcun.com          # 前端静态入口
/opt/trade-jiandengcun-api          # 后端服务
```

PM2 建议名称：

```text
trade-jiandengcun-api
```

Nginx 给前端站点增加：

```nginx
location /api/ {
    proxy_pass http://127.0.0.1:3018/api/;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
}
```
