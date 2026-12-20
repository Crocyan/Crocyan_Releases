import{_ as a,o,c as r,a3 as n}from"./chunks/framework.Bqv3yjCT.js";const h=JSON.parse('{"title":"快速开始","description":"","frontmatter":{},"headers":[],"relativePath":"wiki/Quick-Start.md","filePath":"wiki/Quick-Start.md","lastUpdated":1797388420000}'),t={name:"wiki/Quick-Start.md"};function i(c,e,l,d,s,_){return o(),r("div",null,[...e[0]||(e[0]=[n(`<h1 id="快速开始" tabindex="-1">快速开始 <a class="header-anchor" href="#快速开始" aria-label="Permalink to &quot;快速开始&quot;">​</a></h1><p>这条路径适合第一次部署 Crocyan，或者想先把已有本地视频接入播放器。先完成基础链路，再配置外部服务。</p><h2 id="_1-准备环境" tabindex="-1">1. 准备环境 <a class="header-anchor" href="#_1-准备环境" aria-label="Permalink to &quot;1. 准备环境&quot;">​</a></h2><ul><li>Docker 和 Docker Compose。</li><li>一个持久化的 /config 目录。</li><li>一个 PostgreSQL 数据卷。</li><li>Crocyan 容器能够读取的媒体目录。</li><li>TMDb API Key（建议配置，用于元数据与图片补全）。</li></ul><p>媒体目录要映射进容器；后续在 Crocyan 表单中填写的是容器路径，例如 /media/movies，不是宿主机路径。</p><h2 id="_2-启动-crocyan" tabindex="-1">2. 启动 Crocyan <a class="header-anchor" href="#_2-启动-crocyan" aria-label="Permalink to &quot;2. 启动 Crocyan&quot;">​</a></h2><p>创建 <code>docker-compose.yml</code>，最小结构如下，镜像版本和媒体路径按自己的环境替换：</p><pre><code>services:
  crocyan:
    image: crocyan/crocyan:latest
    ports:
      - &quot;10000:10000&quot;
    volumes:
      - ./config:/config
      - /path/to/media:/media
    environment:
      DB_HOST: db
      DB_PORT: &quot;5432&quot;
      DB_USER: crocyan
      DB_PASSWORD: crocyan
      DB_NAME: crocyan
      TZ: Asia/Shanghai
      # 可选：指定管理员账号和密码，以下两项需成对启用
      # CROCYAN_ADMIN_USERNAME: admin
      # CROCYAN_ADMIN_PASSWORD: &quot;替换为自己的强密码&quot;
    depends_on:
      db:
        condition: service_healthy

  db:
    image: postgres:18
    environment:
      POSTGRES_USER: crocyan
      POSTGRES_PASSWORD: crocyan
      POSTGRES_DB: crocyan
    volumes:
      - postgres_data:/var/lib/postgresql
    healthcheck:
      test: [&quot;CMD-SHELL&quot;, &quot;pg_isready -U crocyan -d crocyan&quot;]
      interval: 10s
      timeout: 5s
      retries: 5

volumes:
  postgres_data:

networks:
  default:
    driver: bridge
</code></pre><p>网页媒体库、管理 API 与媒体服务在容器内共用 <code>10000</code> 端口。如需使用其他外部端口，只改映射左侧的宿主机端口。例如，使用 <code>&quot;18080:10000&quot;</code> 时，浏览器和播放器均连接 <code>http://服务器地址:18080</code>。</p><p>在同一目录启动：</p><pre><code>docker compose up -d
</code></pre><h2 id="_3-完成首次登录" tabindex="-1">3. 完成首次登录 <a class="header-anchor" href="#_3-完成首次登录" aria-label="Permalink to &quot;3. 完成首次登录&quot;">​</a></h2><p>打开 <a href="http://xn--zfru1gfr6bz63i:10000" target="_blank" rel="noreferrer">http://服务器地址:10000</a>。首次启动没有管理员时，初始化口令会写入：</p><pre><code>/config/media_server_init_password.txt
</code></pre><p>也可以在启动容器时成对设置 CROCYAN_ADMIN_USERNAME 和 CROCYAN_ADMIN_PASSWORD。登录后立即修改或确认管理员凭据，再创建给播放器使用的本地用户。</p><h2 id="_4-建立第一座媒体库" tabindex="-1">4. 建立第一座媒体库 <a class="header-anchor" href="#_4-建立第一座媒体库" aria-label="Permalink to &quot;4. 建立第一座媒体库&quot;">​</a></h2><ol><li>打开媒体服务设置，新增电影或剧集媒体库。</li><li>填写容器内路径，例如 /media/movies。</li><li>保存后执行扫描。</li><li>在任务中心确认扫描、识别和图片任务完成。</li><li>登录后根路径打开网页媒体库；浏览器直接播放 MP4 / WebM。按示例部署时，Emby 播放器连接 <a href="http://xn--zfru1gfr6bz63i:10000/emby%E3%80%82%E8%8B%A5%E8%B0%83%E6%95%B4%E4%BA%86%E7%AB%AF%E5%8F%A3%E6%98%A0%E5%B0%84%EF%BC%8C%E8%AF%B7%E4%BD%BF%E7%94%A8%E5%AF%B9%E5%BA%94%E7%9A%84%E5%AE%BF%E4%B8%BB%E6%9C%BA%E7%AB%AF%E5%8F%A3%E3%80%82" target="_blank" rel="noreferrer">http://服务器地址:10000/emby。若调整了端口映射，请使用对应的宿主机端口。</a></li></ol><p>播放器账号由 Crocyan 管理，不需要 Emby Server 的账号同步。</p><h2 id="_5-基础链路通过后再配置" tabindex="-1">5. 基础链路通过后再配置 <a class="header-anchor" href="#_5-基础链路通过后再配置" aria-label="Permalink to &quot;5. 基础链路通过后再配置&quot;">​</a></h2><ul><li>TMDb：用于影片资料及图片补全。</li><li>MoviePilot：用于订阅和缺失资源处理。</li><li>Telegram：用于通知和管理命令。</li><li>Trakt：用于播放状态和已看记录同步。</li><li>AI：仅在需要相应的识别、翻译或助手功能时配置。</li></ul><p>遇到问题时，先看任务中心的失败日志，再按<a href="./FAQ.html">常见问题</a>排查路径、权限和端口。</p>`,21)])])}const u=a(t,[["render",i]]);export{h as __pageData,u as default};
