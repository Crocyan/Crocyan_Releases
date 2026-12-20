# ![Crocyan（克罗西恩）](.github/assets/crocyan-banner.svg)

**Crocyan（克罗西恩）** 是一款自托管的媒体服务器，能帮你整理片库、补全影视资料、订阅剧集和生成封面。你可以在本地管理账号和片库权限，用兼容 Emby 协议的播放器直接连接 Crocyan。

[**快速部署**](#docker-部署) · [使用文档](https://crocyan.github.io/Crocyan_Releases/) · [版本发布](https://github.com/Crocyan/Crocyan_Releases/releases) · [GitHub Wiki](https://github.com/Crocyan/Crocyan_Releases/wiki)

订阅 [Telegram 频道](https://t.me/crocyanmediacenter) 接收发版通知和更新日志，或加入 [Telegram 交流群](https://t.me/crocyanmedia) 讨论使用问题、分享经验。

## 主要功能

- **媒体库**：扫描和实时监控本地媒体，按规则建立虚拟库与合集库。
- **元数据**：从 TMDb 获取影视资料和图片，按需通过豆瓣或 AI 补充演员、角色等信息。
- **订阅**：接入 MoviePilot 后，检查合集缺失、智能追剧和订阅演员作品。
- **库封面**：支持静态、动态与下载的 Studio 社区模板，统一设置标题、字体和角标。
- **用户与播放**：管理本地账号及媒体库权限，供 Emby 协议客户端浏览、播放和续播。
- **通知与同步**：通过 Telegram 接收通知；每位用户独立绑定 Trakt，同步自己的观看记录与进度，个人令牌仅保存在本机数据库。

> Crocyan uses Trakt but is not endorsed or certified by Trakt

Crocyan 使用 Trakt，但未获得 Trakt 的认可或认证。数据处理方式见[隐私政策](https://crocyan.github.io/Crocyan_Releases/privacy.html)。

## Docker 部署

安装 Docker 和 Docker Compose，创建 `docker-compose.yml`，将媒体路径替换为自己的目录：

```yaml
services:
  crocyan:
    image: crocyan/crocyan:latest
    ports:
      - "10000:10000"  # 网页、管理 API 与媒体服务
    volumes:
      - ./config:/config
      - /path/to/media:/media
    environment:
      DB_HOST: db
      DB_PORT: "5432"
      DB_USER: crocyan
      DB_PASSWORD: crocyan
      DB_NAME: crocyan
      # 可选：指定管理员账号和密码，以下两项需成对启用
      # CROCYAN_ADMIN_USERNAME: admin
      # CROCYAN_ADMIN_PASSWORD: "替换为自己的强密码"
    restart: unless-stopped
    depends_on:
      db:
        condition: service_healthy

  db:
    image: postgres:18   # 可与MoviePliot共用一个数据库
    environment:
      POSTGRES_USER: crocyan
      POSTGRES_PASSWORD: crocyan
      POSTGRES_DB: crocyan
    volumes:
      - postgres_data:/var/lib/postgresql
    restart: unless-stopped
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U crocyan -d crocyan"]
      interval: 10s
      timeout: 5s
      retries: 5

volumes:
  postgres_data:

networks:
  default:
    driver: bridge
```

在同一目录启动：

```bash
docker compose up -d
```

宿主机目录权限可通过 `PUID`、`PGID` 和 `UMASK` 调整，配置与日志保存在 `./config`。

## 首次使用

1. 打开 `http://服务器地址:10000`。登录后进入网页媒体库；首次登录时，从宿主机 `./config` 目录下的 `media_server_init_password.txt` 文件读取管理员口令。
2. 配置 TMDb API Key，添加媒体库并填写容器路径（例如 `/media`），保存后执行扫描。
3. 在齿轮菜单的用户管理中创建账号并分配媒体库权限；浏览器可直接浏览并播放 MP4 / WebM，Emby 客户端连接同一地址 `http://服务器地址:10000`。
4. 按需配置 MoviePilot、Telegram 和 AI；Trakt 在「设置 → 个人设置」中绑定，默认无需配置应用或回调。

详细步骤见[部署与首次登录](https://crocyan.github.io/Crocyan_Releases/wiki/Quick-Start.html)和[媒体库与播放器](https://crocyan.github.io/Crocyan_Releases/wiki/Library-Setup.html)。

## 更新与帮助

Linux 镜像和 [Release](https://github.com/Crocyan/Crocyan_Releases/releases) 中的应用更新包均包含已编译的后端模块，安装和更新无需编译器。

在管理端「版本管理」检查版本并执行应用内更新。升级前备份 `./config` 和 PostgreSQL；基础镜像升级方式见[版本与升级](https://crocyan.github.io/Crocyan_Releases/wiki/Upgrade.html)。

外部服务配置见[接入说明](https://crocyan.github.io/Crocyan_Releases/wiki/Integrations.html)，遇到问题先查看任务日志，再参考[常见问题](https://crocyan.github.io/Crocyan_Releases/wiki/FAQ.html)。
