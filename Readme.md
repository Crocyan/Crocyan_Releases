# Crocyan (克罗西恩)

Crocyan 是面向 Emby 协议客户端的媒体库管理与媒体服务应用。它提供独立的 Emby 协议兼容服务，可管理实体媒体库和虚拟库，并处理元数据补全、合集订阅、智能追剧、演员订阅及封面生成等任务。用户与播放权限由 Crocyan 本地管理；客户端连接 Crocyan 提供的媒体服务，不需要 Emby 服务器。

## ✨ 功能特性

*   **演员信息处理**：自动翻译演员名、角色名、优先使用豆瓣角色名，没有的调用ai在线翻译。
*   **外部数据源集成**：从豆瓣获取Tmdb缺失的演员，补充进演员表。
*   **定时任务**：支持定时自动化按设置的顺序执行后台任务。
*   **实体媒体库**：每个媒体库可单独配置容器内媒体路径，可扫描媒体文件或启用实时监控；入库由 Crocyan 自建媒体服务管理。
*   **合集检查**：扫描库存合集，检查缺失并订阅（需配置MoviePilot）。
*   **智能追剧**：监控媒体库所有剧集，智能判断并更新状态，对缺失的季以及新出的季进行订阅操作（需配置MoviePilot）。
*   **演员订阅**：追踪喜欢的演员，按配置订阅过去以及将来的资源（需配置MoviePilot）。
*   **封面生成**：实时合成媒体库封面。
*   **虚拟库**：按各种规则筛选自己喜欢的合集，作为一个媒体库直接展示在客户端首页。
*   **自建媒体服务**：提供 Emby 协议兼容 API，客户端把服务器地址指向媒体服务端口（默认 `10000`）即可浏览媒体库并播放。
*   **本地用户管理**：账号、口令和媒体库可见范围由 Crocyan 管理，不依赖 Emby 用户同步。


## ➜ 快速开始

### 先决条件

*   已安装 Docker 和 Docker Compose (推荐)。
*   TMDb API Key（用于媒体信息补全及相关合集功能）。
*   MoviePilot、Telegram、AI 翻译等服务按需配置。

### Docker 部署 (推荐)

这是最简单和推荐的部署方式。

1.  **准备持久化数据目录**：
    在你的服务器上（例如 NAS）创建配置目录，例如：
    ```bash
    mkdir -p config
    ```
    PostgreSQL 数据保存在 Compose 命名卷 `postgres_data` 中。

2.  **使用 `docker-compose.yml` (推荐)**：
    创建一个 `compose.yaml` 文件，内容如下。将媒体目录和数据库口令替换为自己的值：

    ```yaml
    services:
      # --- 1. Crocyan 主程序 ---
      crocyan:
        image: crocyan/crocyan:latest 
        container_name: crocyan
        ports:
          - "1000:1000"                               # 管理端
          - "10000:10000"                             # Emby 兼容媒体服务
        volumes:
          - ./config:/config                         # 配置、日志及应用数据
          - /path/to/media:/media                    # 替换为宿主机媒体目录
        environment:
          DB_HOST: db
          DB_PORT: "5432"
          DB_USER: crocyan
          DB_PASSWORD: ${DB_PASSWORD:?Set DB_PASSWORD before starting}
          DB_NAME: crocyan
          TZ: Asia/Shanghai
        restart: unless-stopped
        depends_on:
          db:
            condition: service_healthy

      # --- 2. PostgreSQL 数据库服务 ---
      db:
        image: postgres:18
        container_name: crocyan-db
        restart: unless-stopped
        volumes:
          - postgres_data:/var/lib/postgresql
        environment:
          POSTGRES_USER: crocyan
          POSTGRES_PASSWORD: ${DB_PASSWORD:?Set DB_PASSWORD before starting}
          POSTGRES_DB: crocyan
        healthcheck:
          # 健康检查，确保数据库服务已准备好接受连接
          test: ["CMD-SHELL", "pg_isready -U crocyan -d crocyan"]
          interval: 10s
          timeout: 5s
          retries: 5

    volumes:
      postgres_data:

    ```
    然后在 Compose 文件所在目录设置数据库口令并启动：
    ```bash
    export DB_PASSWORD='replace-with-a-strong-password'
    docker compose up -d
    ```
    Windows PowerShell 可先运行 `$env:DB_PASSWORD = "replace-with-a-strong-password"`，再运行 `docker compose up -d`。


3.  **首次配置**：
    *   容器启动后，通过浏览器访问 `http://<你的服务器IP>:1000`。
    *   未配置初始管理员时，Crocyan 会生成口令并写入配置卷的 `/config/media_server_init_password.txt`，也可从应用日志查看。也可成对设置 `CROCYAN_ADMIN_USERNAME` 和 `CROCYAN_ADMIN_PASSWORD` 指定初始管理员。
    *   登录后在用户管理中创建客户端账号；将 Emby 客户端连接到 `http://<服务器IP>:10000`。
    *   在媒体服务设置中添加媒体库并配置容器内路径，例如 `/media`。按需配置 TMDb 与其他外部服务。
    *   配置保存在挂载的 `/config` 目录中。

## ➜ MoviePilot 连接

在「智能服务 → MoviePilot → 配置」连接 MoviePilot v3：

1. 填写 Crocyan 容器可访问的 **MP 后端地址**，例如 `http://moviepilot:3001`；实际端口以部署配置为准。反向代理的路径前缀需要保留，不加 `/api/v1`。
2. 从 MoviePilot 系统设置获取 **API_TOKEN** 并填入。V3 首次初始化会生成该密钥；详见 [官方配置说明](https://wiki.movie-pilot.org/zh/configuration)。它具有管理员级权限，需要妥善保管，并保持 MP 超级管理员账号有效。
3. 点击「测试连接」验证订阅及管理员接口，再保存配置。测试只读取数据，不创建订阅、不删除文件，也不保存表单。

已保存的密钥显示为 `********`，保持原样可保留，输入新值可轮换；同时清空地址和密钥可停用连接。Crocyan 使用 `X-API-KEY` 调用 REST API，无需配置 MCP。更新到此认证方式后需要重新填写 API_TOKEN；不再支持账号密码登录，正常保存后旧用户名和密码字段会从配置中移除。

## ➜ 版本与更新

* 当前版本、Commit 与构建时间在管理端“版本管理”页面展示。
* 可在该页面检查 [Crocyan_Releases](https://github.com/Waynenet/Crocyan_Releases) Release、查看发布说明并执行应用内更新。
* 如服务器访问 GitHub 受限，可在系统设置中配置网络代理；API 限流时可配置只读 GitHub 更新令牌。
* 升级前备份 `/config` 与 PostgreSQL。生产环境建议固定镜像版本，便于控制升级与回滚。


## ➜ 应用内增量更新

应用内更新由容器内的 `supervisor` 管理后端进程，不需要挂载 Docker Socket。更新会获取并校验应用包、切换应用版本、重启后端并执行健康检查；失败时会切回旧版本。应用内更新不替换容器基础镜像。首次从旧版 Docker Socket 更新机制切换时，需先执行 `docker compose pull` 和 `docker compose up -d` 更新基础镜像。Telegram 管理员也可使用 `/update` 和 `/update_status` 管理更新。

在「媒体服务 → 服务设置 → 连接与入库」可以分别选择视频和附件后缀，全库扫描、局部扫描与实时监控共用。默认视频包括 MKV、MP4、STRM、ISO、WebM、M4V、M2TS、MTS 等 18 种；VOB、MXF、3GP 等格式可按需勾选。附件目前用于同目录外挂字幕，例如 `电影.mkv` 可关联 `电影.zh.forced.srt`。取消字幕格式后播放器即不再列出该格式；重新扫描可更新已入库视频记录中的字幕摘要。清空某一栏只关闭该类文件的识别，不删除文件。旧版自定义的混合名单不会自动拆分，升级后请按需重新勾选。

照片、NFO 和第三方 JSON 不作为视频入库。当前图片由媒体资源服务管理，影视元数据保存在数据库；Crocyan 自己的 `片名-streams.json` 在视频探测和播放时按需读取，不需要加入监控名单。

## ➜ 用户权限管理

镜像支持通过 `PUID`、`PGID` 和 `UMASK` 设置应用进程使用的 UID、GID 及新建文件权限。请确保指定身份可访问所有需要的挂载目录。

### 环境变量说明

*   **PUID / PGID**：应用进程使用的用户和组 ID。镜像默认值为 `0`；需要访问宿主机媒体目录时，可设置为有相应权限的 UID/GID。
*   **UMASK**：新建文件的权限掩码。镜像默认值为 `000`；按部署环境设置合适的权限。
*   **APP_DATA_DIR**：应用数据目录，已在镜像中默认设置为`/config`，无需在运行时重复指定
*   **ASSETS_DIR**：可选的独立媒体资源目录。默认使用 `/config/assets`；如需独立存放，可将卷挂载至 `/assets` 并设置 `ASSETS_DIR=/assets`。

海报、背景/艺术图、分集图片/剧照、演员图片和 Logo/徽标可在「通用设置 → 元数据 → 图像抓取」分别选择缩略图和原图。仅选缩略图直接下载 TMDb 小图（海报 342px、背景 1280px、分集剧照 1280px、演员 185px、Logo 500px），无需下载原图，也不做本地二次缩放；仅选原图则原图直出，都选保存两份并优先显示缩略图，都不选则停止该类图片的获取和输出，Logo 保留透明背景。分集优先使用自身 TMDb 剧照，缺少剧照时由「无剧照时视频截图」开关决定是否按设置的位置从本集视频截图（默认关闭）；电影同样可截图。分集播放器主图与剧照字段用途不同但共享同一有效图片来源；没有分集图片时依次回退到剧集背景图和海报。先点击「保存设置」，新入库媒体便会使用当前选择；补齐已有媒体图片、重新下载已删除的图片或补本地封面预览，请在「任务中心 → 任务集市」运行「同步媒体资源」。

如需手动清理旧图，先仅选缩略图并完成同步。下载图片位于 `<ASSETS_DIR>/library/<分片>/<媒体ID>-<类型>/`（未设 ASSETS_DIR 时为 `/config/assets/library/`）：旧海报文件为 `poster.jpg`，新原尺寸海报为 `poster.original.jpg`，背景原图为 `backdrop.original.jpg`。只处理确认不再需要的图片文件，保留 `thumbnails/`、自定义上传图和其它资源；应用不会自动删除旧图。本地开发默认目录是项目下的 `local_data/assets/library/`。

## ➜ Trakt 观看同步

在「通用设置 → Trakt 观看同步」连接自己的 Trakt 账号：

1. 在 [Trakt 开发者中心](https://developer.trakt.tv/docs/create-an-app) 创建自己的应用，将 Client ID 填入 Crocyan 并保存。
2. 点击「连接 Trakt」，打开授权页面输入设备码。授权完成后，分别选择「上传用户」和「回写用户」，启用同步并保存。
3. 分别选择「播放进度同步」和「已看标记同步」：前者在停止播放时保存电影、分集进度，达到本地看完条件（90% 或剩余不超过 2 分钟）时上传已看；后者在手动或自动标记已看时上传。两项均默认开启，受总开关控制。
4. 豆瓣同步结束后自动提交 Trakt 上传，豆瓣未启用或失败也不影响 Trakt。不足 1% 的播放进度只保留本地续播，不计入本地播放历史或统计，也不上传或凑成 1%；达到 1% 后正常记录，时长仍按实际观影计量。只需本地自动上传时无需定时任务；若需持续回写 Trakt 的记录（包括其它设备或其它上传用户的观看）并重试失败，请在任务中心保留或配置 Trakt 定时同步，系统不会自动创建。任务集市「系统维护」分别提供「Trakt 观看同步」与「Trakt 全量观看同步」：普通同步回写记录、同步进度并重试待上传记录；全量同步还按开关补录旧本地已看记录，并重新匹配之前跳过的媒体。两者均可手动执行或配置自动单任务；设置页的「全量同步」使用同一个全量任务。

所有回写用户共享同一个 Trakt 账号的观看记录。例如上传用户 A 看完的影片，也会写成回写用户 B 的已看状态。同步不传播取消已看或历史删除；另一边保留的记录可能恢复本地已看状态。未匹配的媒体不会自动创建或等待入库补写，需要手动全量同步重新匹配。

旧本地已看记录每部电影、每集最多补一条，采用可用的最近播放时间，无时间则标记为未知；不会根据播放次数虚构旧重看日期。后续真实重看逐次记录。播放进度按最近时间合并，正在播放或较新的本地续播会暂缓回写；外部记录不计入本地实际观影时长，不同步评分、收藏或待看列表。

授权失效时卡片显示「需要重新授权」。失败或待核对记录保留在数据库，可重试任务或执行全量同步，详情在任务中心查看；解绑会停止同步并保留两边观看历史。Trakt 数据仅通过官方 API 访问，Crocyan 使用 Trakt，但未经 Trakt 背书或认证。

## ➜ 日志

*   应用日志可在管理端查看，持久化日志文件位于 `/config/logs/`。
*   未配置初始管理员时生成的口令会写入 `/config/media_server_init_password.txt`，文件权限为 `0600`。

管理员账号可通过成对设置 `CROCYAN_ADMIN_USERNAME` 与 `CROCYAN_ADMIN_PASSWORD` 指定。环境变量会出现在容器配置中，含真实口令的 Compose 文件不要提交到版本库。

## ➜ 源码导航

后端由 `web_app.py` 启动，公共基础模块、外部平台接口和业务服务分别位于 `core/`、`integrations/` 与 `services/`；前端路由页面、布局和复用组件分别位于 `frontend/src/pages/`、`layouts/` 与 `components/`。完整目录职责、命名约定与审计文档入口见 [项目结构说明](docs/project-structure.md)，开发约定见 [AGENTS.md](AGENTS.md)。
