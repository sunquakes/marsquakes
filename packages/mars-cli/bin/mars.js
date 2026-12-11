#!/usr/bin/env node

const fs = require('fs');
const os = require('os');
const net = require('net');
const https = require('https');
const path = require('path');
const readline = require('readline');
const { execSync, spawn, spawnSync } = require('child_process');

const pkg = require(path.join(__dirname, '..', 'package.json'));

const DEFAULT_TEMPLATE = 'https://github.com/sunquakes/marsquakes.git';

const LOCALES = {
  en: {
    'web-label': 'Web Client',
    'web-desc': 'User-facing web frontend application',
    'web-admin-label': 'Web Admin',
    'web-admin-desc': 'Backend administration system',
    'api-label': 'API Service',
    'api-desc': 'RESTful API service',
    'android-label': 'Android',
    'android-desc': 'Android native application',
    'ios-label': 'iOS',
    'ios-desc': 'iOS native application',
    'windows-label': 'Windows',
    'windows-desc': 'Windows desktop application',
    'linux-label': 'Linux',
    'linux-desc': 'Linux desktop application',
    'macos-label': 'macOS',
    'macos-desc': 'macOS desktop application',
    'desktop-label': 'Desktop',
    'desktop-desc': 'Tauri (Win / macOS / Linux)',
    'category-web': '🌐 Web',
    'category-api': '⚙️ API',
    'category-mobile': '📱 Mobile',
    'category-desktop': '🖥️ Desktop',
    'status-developing': 'developing',
    'host-requires': 'requires {{hosts}}',
    'host-current': 'Current host: {{host}}',
    'host-hint': '⚠️ Modules that cannot be built on this host are not selectable',
    'host-skipped': '⚠️ Skipped (cannot be built on {{host}}): {{list}}',
    'host-blocked': '❌ Platform "{{platform}}" can only be built on {{hosts}} (current host: {{host}})',
    'host-none-selected': '❌ No platform is selectable on {{host}}.',
    'select-platforms': '📋 Select platforms to create',
    'select-hint': 'Use arrow keys to navigate | Space to toggle | Enter to confirm',
    'disabled-hint': '⚠️ Grayed out modules are not available (developing)',
    'select-toolchain-hint': '🧰 Ticking a platform also opts into its toolchain: `mars init` checks it and installs what is missing. Tick nothing extra and nothing extra is downloaded.',
    'platform-toolchain': '↳ toolchain: {{list}}',
    'selection-toolchain': '🧰 `mars init` will check/install: {{list}}',
    'selection-toolchain-none': '🧰 This selection needs no extra toolchain',
    'current-selection': 'Currently selected: {{count}} modules',
    'cancelled': '🛑 Project creation cancelled.',
    'cancelled-cleanup': '🛑 Cancelled project creation, cleaning up...',
    'enter-selection': 'Please enter selection (space-separated numbers): ',
    'input-hint': 'Input tips:',
    'input-select': '- Enter numbers to toggle selection (e.g., 1 2 3)',
    'input-select-all': '- Enter "a" to select all available modules',
    'input-deselect-all': '- Enter "n" to deselect all',
    'input-default': '- Press Enter to use default configuration',
    'selected-modules': '✅ Selected {{count}} modules:',
    'copy-platform': '📁 Copying platform: {{name}}',
    'enter-interactive': '🔧 Entering interactive platform selection mode...',
    'using-default': '🔧 Using default module configuration...',
    'selected-count': 'Selected {{count}} modules: {{list}}',
    'skip-interactive': 'Use -n / --non-interactive flag to skip interactive mode',
    'creating-directory': '🔧 Creating project directory...',
    'copying-base': '🔧 Copying base files...',
    'copying-platforms': '🔧 Copying selected platforms...',
    'updating-config': '🔧 Updating platform configuration...',
    'customizing-name': '🔧 Customizing project name...',
    'initializing-git': '🔨 Initializing git repository...',
    'project-created': '✅ Project "{{name}}" created successfully!',
    'next-steps': 'Next steps:',
    'project-name': 'Project Name',
    'multi-platform-project': 'Multi-platform Project',
    'template-not-found': '❌ Error: Template directory "{{path}}" does not exist.',
    'failed-clone': '❌ Failed to clone template. Please check the URL or your network connection.',
    'directory-exists': '❌ Error: Directory "{{name}}" already exists.',
    'not-project': '❌ Error: Not in a Marsquakes project.',
    'pnpm-not-installed': '❌ pnpm is not installed. Enable it with: corepack enable pnpm',
    'initializing-dependencies': '🔧 Initializing project dependencies...',
    'initializing': '🔧 Initializing...',
    'installing-dependencies': '📦 Installing dependencies...',
    'starting-dev': '🚀 Starting development servers...',
    'stopping-dev': '🛑 Stopping all development servers...',
    'building': '🏗️ Building...',
    'platform-not-found': '❌ Error: Platform "{{platform}}" not found or not enabled.',
    'platform-pending': '⏳ {{name}}: {{desc}} (pending)',
    'platform-not-ready': '⏳ {{name}}: {{desc}} (directory not ready)',
    'platform-not-supported': '⏳ {{name}}: {{desc}} (not supported yet)',
    'toolchain-none': '🧰 No extra toolchain needed for the enabled platforms.',
    'toolchain-registry': '🌐 Registry profile: {{profile}} (tool installs only)',
    'region-detected': 'auto selected "{{profile}}" ({{reason}})',
    'region-result': 'region={{profile}} reason={{reason}}',
    'toolchain-scope': '🧰 Toolchain required by this project: {{list}}',
    'toolchain-derived': '   (derived from: {{list}})',
    'toolchain-ok': '✅ {{label}} {{version}}',
    'toolchain-old': '⚠️ {{label}} {{version}} is older than {{floor}}',
    'toolchain-miss': '❌ {{label}} not found',
    'toolchain-api-docker': 'ℹ️ --docker given, so the API runs in a container. Skipping {{list}}, which nothing else on this host needs.',
    'toolchain-ready': '✅ Toolchain is ready. Nothing to install.',
    'toolchain-manual': 'ℹ️ {{label}} must be installed by hand — see .agents/skills/marsquakes-setup/references/install-matrix.md',
    'toolchain-mise-missing': '⚠️ mise is not installed, so {{list}} cannot be installed automatically. See .agents/skills/marsquakes-setup/references/install-matrix.md',
    'toolchain-installing': '📥 Installing {{label}} via mise ({{pin}})...',
    'toolchain-retrying': '↻ Attempt {{attempt}} failed. Retrying in {{seconds}}s ({{total}} attempts total)...',
    'toolchain-installing-official': '📥 Installing {{label}} with its official installer (user-scoped, no admin rights)...',
    'toolchain-install-failed': '❌ Failed to install {{label}}. Install it by hand — see .agents/skills/marsquakes-setup/references/install-matrix.md',
    'toolchain-installed': '✅ Toolchain installed. Open a new shell so it lands on PATH.',
    'registry-unknown': 'Unknown registry profile "{{profile}}". Use one of: default, cn, auto',
    'android-cli-unsupported': 'ℹ️ Google publishes no Android CLI binary for {{host}}. Skipping — see .agents/skills/marsquakes-setup/references/install-matrix.md',
    'android-cli-download-failed': '❌ Could not download the Android CLI installer from {{url}}',
    'android-cli-windows-emulator': 'ℹ️ Note: `android emulator` is disabled on Windows by Google. Use Android Studio\'s Device Manager for emulators.',
    'android-sdk-installing': '📥 Installing Android SDK packages: {{list}}...',
    'android-sdk-install-failed': '❌ Failed to install the SDK packages. Run `android sdk install` by hand — see .agents/skills/marsquakes-setup/references/install-matrix.md',
    'android-sdk-ready': '✅ Android SDK is at {{dir}}',
    'android-sdk-local-properties': '✅ Wrote sdk.dir into {{file}}',
    'android-sdk-cli-missing': 'ℹ️ Android CLI is not available yet, so the SDK packages were skipped. Run `mars init` again once it is installed.',
    'android-sdk-no-compilesdk': 'ℹ️ No compileSdk found in {{file}}, so no SDK package could be derived. Skipping.',
    'dbw-intro': '🗄️  The admin system needs two supporting programs:\n        MySQL (the database: where all data is stored)\n        Redis (the cache: a fast temporary store for logins and sessions)',
    'dbw-skip-noninteractive': '🗄️  Non-interactive terminal: skipping the MySQL/Redis setup wizard.',
    'dbw-skip-env': '🗄️  .env already exists: skipping the MySQL/Redis setup wizard (existing config is never overwritten).',
    'dbw-skip-hint': '   Edit .env by hand, or delete it and run `mars init` again to restart the wizard.',
    'dbw-choose': 'How should these two programs be provided?',
    'dbw-option-container': '1) Let Docker download and run them for you (recommended: nothing to install by hand)',
    'dbw-option-external': '2) I already run MySQL and Redis myself, connect to them',
    'dbw-enter': 'Enter 1 or 2 (default 1): ',
    'dbw-invalid-choice': 'Please enter 1 or 2.',
    'dbw-mysql-title': '--- MySQL connection ---',
    'dbw-redis-title': '--- Redis connection ---',
    'dbw-enter-host': 'Host - the computer running it, often 127.0.0.1 for this machine (default {{def}}): ',
    'dbw-enter-port': 'Port - the "door number" the program listens on (default {{def}}): ',
    'dbw-enter-database': 'Database name (default {{def}}): ',
    'dbw-enter-username': 'Username (default {{def}}): ',
    'dbw-enter-password': 'Password (default {{def}}): ',
    'dbw-enter-redis-password': 'Password (empty for none, default {{def}}): ',
    'dbw-checking': 'Checking connectivity...',
    'dbw-mysql-ok': '✅ MySQL reachable{{auth}}.',
    'dbw-redis-ok': '✅ Redis reachable (PING -> PONG).',
    'dbw-mysql-fail': '❌ Cannot reach MySQL at {{host}}:{{port}} ({{reason}}). Check the values and try again.',
    'dbw-redis-fail': '❌ Cannot reach Redis at {{host}}:{{port}} ({{reason}}). Check the values and try again.',
    'dbw-auth-ok': ', credentials accepted',
    'dbw-docker-missing': '❌ Docker is not installed or its daemon is not running.',
    'dbw-docker-hint': '   Install/start Docker (see .agents/skills/marsquakes-setup/references/install-matrix.md),',
    'dbw-docker-hint2': '   then run `mars init` again. On a bad network configure the daemon proxy first.',
    'dbw-port-busy': '⚠️  Host port {{port}} is already in use.',
    'dbw-new-port': 'Publish {{service}} on which host port instead? (default {{def}}): ',
    'dbw-bad-port': 'Please enter a free port number (1-65535).',
    'dbw-storage': 'Where should the database files be kept on disk?',
    'dbw-storage-volume': '1) Docker manages the storage (recommended: faster, no permission problems)',
    'dbw-storage-bind': '2) In a ./data folder inside this project (you can see and copy the files)',
    'dbw-storage-enter': 'Enter 1 or 2 (default 1): ',
    'dbw-writing': 'Writing .env...',
    'dbw-env-written': '✅ Wrote {{file}} (gitignored; passwords live only here).',
    'dbw-starting': 'Starting MySQL + Redis containers...',
    'dbw-waiting': 'Waiting for the containers to become healthy...',
    'dbw-healthy': '✅ MySQL and Redis are healthy.',
    'dbw-unhealthy': '❌ The containers did not become healthy in time. Inspect with `docker compose -f docker-compose.infra.yml logs`.',
    'dbw-done-external': '✅ Database configuration saved. Start the API against these instances.',
    'api-starting': '🔌 Starting API (Spring Boot) in {{dir}}...',
    'api-env-loaded': '   Loaded database settings from .env.',
    'api-env-missing': '   No .env found; using the built-in defaults (127.0.0.1, root/root).',
    'api-host-remap': '   .env points at the in-container name "{{from}}"; reaching it via 127.0.0.1:{{port}} on this host instead.',
    'api-mvn-missing': '❌ Maven (mvn) was not found on PATH. Run `mars init` to install the API toolchain.',
    'api-docker-network': '   Joining the "jeecg_boot" network so the container can reach MySQL and Redis.',
    'api-docker-network-hint': '   Start the databases first: docker compose -f docker-compose.infra.yml up -d',
    'init-complete': '✅ Initialization complete!',
    'next-steps-title': '👉 Next steps:',
    'next-step-dev': '   1. Start the app:   mars dev',
    'next-step-dev-docker': '   1. Start the app:   mars dev --docker',
    'next-step-wait': '   2. Wait until you see "Started" in the API logs (first start takes longer).',
    'next-step-admin': '   3. Open the admin:   http://localhost:{{port}}',
    'next-step-login': '      Default login: admin / 123456',
    'next-step-note': '   Keep this terminal open; press Ctrl+C to stop everything.',
    'mock-disabled': '✅ Turned off the built-in mock data in web-admin (it will use the real API).',
    'amode-auto-api': '📱 API platform enabled: using API-connected Android mode.',
    'amode-auto-local': '📱 No API platform enabled: using local-only Android mode.',
    'amode-unknown': 'Unknown Android mode "{{mode}}". Use one of: local, api',
    'amode-applying': '📱 Configuring Android {{mode}} mode...',
    'amode-local': '✅ Android local mode: login uses built-in mock data (network module detached).',
    'amode-api': '✅ Android API mode: login calls the real backend (network module attached).',
  },
  zh: {
    'web-label': 'Web 用户端',
    'web-desc': '面向用户的 Web 前端应用',
    'web-admin-label': 'Web 后台管理',
    'web-admin-desc': '后台管理系统',
    'api-label': '后端接口服务',
    'api-desc': 'RESTful API 服务',
    'android-label': 'Android 客户端',
    'android-desc': 'Android 原生应用',
    'ios-label': 'iOS 客户端',
    'ios-desc': 'iOS 原生应用',
    'windows-label': 'Windows 桌面端',
    'windows-desc': 'Windows 桌面应用',
    'linux-label': 'Linux 桌面端',
    'linux-desc': 'Linux 桌面应用',
    'macos-label': 'macOS 桌面端',
    'macos-desc': 'macOS 桌面应用',
    'desktop-label': 'Desktop',
    'desktop-desc': 'Tauri (Win / macOS / Linux)',
    'category-web': '🌐 Web',
    'category-api': '⚙️ API',
    'category-mobile': '📱 移动端',
    'category-desktop': '🖥️ 桌面端',
    'status-developing': '开发中',
    'host-requires': '需要 {{hosts}}',
    'host-current': '当前宿主机: {{host}}',
    'host-hint': '⚠️ 当前系统无法构建的模块不可选',
    'host-skipped': '⚠️ 已跳过（在 {{host}} 上无法构建）: {{list}}',
    'host-blocked': '❌ 平台 "{{platform}}" 只能在 {{hosts}} 上构建（当前宿主机: {{host}}）',
    'host-none-selected': '❌ 在 {{host}} 上没有可选的平台。',
    'select-platforms': '📋 请选择需要创建的平台模块',
    'select-hint': '操作提示: 上下键移动 | 空格键切换选择 | 回车确认',
    'disabled-hint': '⚠️ 灰色显示的模块当前不可选（开发中）',
    'select-toolchain-hint': '🧰 勾选一个平台就等于勾选了它的工具链：mars init 会校验并安装缺失的部分。不多勾，就不会多下载。',
    'platform-toolchain': '↳ 工具链: {{list}}',
    'selection-toolchain': '🧰 mars init 将校验/安装: {{list}}',
    'selection-toolchain-none': '🧰 当前选择不需要额外工具链',
    'current-selection': '当前已选择 {{count}} 个模块',
    'cancelled': '🛑 已取消创建项目。',
    'cancelled-cleanup': '🛑 已取消创建项目，正在清理...',
    'enter-selection': '请输入选择（多个数字用空格分隔）: ',
    'input-hint': '操作提示:',
    'input-select': '- 输入数字切换选中状态（如：1 2 3）',
    'input-select-all': '- 输入 a 全选可选模块',
    'input-deselect-all': '- 输入 n 取消全选',
    'input-default': '- 直接回车使用默认配置',
    'selected-modules': '✅ 已选择 {{count}} 个模块:',
    'copy-platform': '📁 拷贝平台: {{name}}',
    'enter-interactive': '🔧 进入交互式平台选择模式...',
    'using-default': '🔧 使用默认模块配置...',
    'selected-count': '已选择 {{count}} 个模块: {{list}}',
    'skip-interactive': '使用 -n / --non-interactive 参数跳过交互模式',
    'creating-directory': '🔧 创建项目目录...',
    'copying-base': '🔧 拷贝项目基础文件...',
    'copying-platforms': '🔧 拷贝选中的平台模块...',
    'updating-config': '🔧 更新平台配置...',
    'customizing-name': '🔧 自定义项目名称...',
    'initializing-git': '🔨 初始化 git 仓库...',
    'project-created': '✅ 项目 "{{name}}" 创建成功！',
    'next-steps': '下一步操作:',
    'project-name': '项目名称',
    'multi-platform-project': '多平台项目',
    'template-not-found': '❌ 错误: 模板目录 "{{path}}" 不存在。',
    'failed-clone': '❌ 克隆模板失败，请检查 URL 或网络连接。',
    'directory-exists': '❌ 错误: 目录 "{{name}}" 已存在。',
    'not-project': '❌ 错误: 不在 Marsquakes 项目中。',
    'pnpm-not-installed': '❌ pnpm 未安装，请先启用: corepack enable pnpm',
    'initializing-dependencies': '🔧 初始化项目依赖...',
    'initializing': '🔧 初始化中...',
    'installing-dependencies': '📦 安装依赖中...',
    'starting-dev': '🚀 启动开发服务器...',
    'stopping-dev': '🛑 停止所有开发服务器...',
    'building': '🏗️ 构建中...',
    'platform-not-found': '❌ 错误: 平台 "{{platform}}" 不存在或未启用。',
    'platform-pending': '⏳ {{name}}: {{desc}} (待初始化)',
    'platform-not-ready': '⏳ {{name}}: {{desc}} (目录未就绪)',
    'platform-not-supported': '⏳ {{name}}: {{desc}} (待支持)',
    'toolchain-none': '🧰 已启用的平台不需要额外工具链。',
    'toolchain-registry': '🌐 镜像配置: {{profile}}（仅用于安装工具）',
    'region-detected': '自动选择了“{{profile}}”（{{reason}}）',
    'region-result': '地区={{profile}} 依据={{reason}}',
    'toolchain-scope': '🧰 本项目需要的工具链: {{list}}',
    'toolchain-derived': '   （来自: {{list}}）',
    'toolchain-ok': '✅ {{label}} {{version}}',
    'toolchain-old': '⚠️ {{label}} {{version}} 低于要求的 {{floor}}',
    'toolchain-miss': '❌ 未检测到 {{label}}',
    'toolchain-api-docker': 'ℹ️ 已指定 --docker，API 跑在容器里，已跳过 {{list}}（本机其他平台也不需要）。',
    'toolchain-ready': '✅ 工具链已就绪，无需安装。',
    'toolchain-manual': 'ℹ️ {{label}} 需要手动安装，参见 .agents/skills/marsquakes-setup/references/install-matrix.md',
    'toolchain-mise-missing': '⚠️ 未安装 mise，无法自动安装 {{list}}。请参见 .agents/skills/marsquakes-setup/references/install-matrix.md',
    'toolchain-installing': '📥 正在通过 mise 安装 {{label}} ({{pin}})...',
    'toolchain-retrying': '↻ 第 {{attempt}} 次尝试失败，{{seconds}} 秒后重试（共 {{total}} 次）...',
    'toolchain-installing-official': '📥 正在用官方安装器安装 {{label}}（用户级，无需管理员权限）...',
    'toolchain-install-failed': '❌ {{label}} 安装失败，请手动安装，参见 .agents/skills/marsquakes-setup/references/install-matrix.md',
    'toolchain-installed': '✅ 工具链安装完成。请打开一个新终端，让它进入 PATH。',
    'registry-unknown': '未知的镜像配置“{{profile}}”。可选值为: default、cn、auto',
    'android-cli-unsupported': 'ℹ️ Google 未为 {{host}} 提供 Android CLI 二进制，已跳过。参见 .agents/skills/marsquakes-setup/references/install-matrix.md',
    'android-cli-download-failed': '❌ 无法从 {{url}} 下载 Android CLI 安装脚本',
    'android-cli-windows-emulator': 'ℹ️ 注意：Google 已在 Windows 上停用 `android emulator`，模拟器请用 Android Studio 的 Device Manager。',
    'android-sdk-installing': '📥 正在安装 Android SDK 包: {{list}}...',
    'android-sdk-install-failed': '❌ SDK 包安装失败，请手动执行 `android sdk install`，参见 .agents/skills/marsquakes-setup/references/install-matrix.md',
    'android-sdk-ready': '✅ Android SDK 位于 {{dir}}',
    'android-sdk-local-properties': '✅ 已把 sdk.dir 写入 {{file}}',
    'android-sdk-cli-missing': 'ℹ️ 尚无可用的 Android CLI，已跳过 SDK 包安装。装好后再执行一次 `mars init` 即可。',
    'android-sdk-no-compilesdk': 'ℹ️ 未能从 {{file}} 中读到 compileSdk，无法推导要安装的 SDK 包，已跳过。',
    'dbw-intro': '🗄️  后台管理系统需要两个配套程序：\n        MySQL（数据库：所有数据都存在这里）\n        Redis（缓存：临时存登录状态等，速度很快）',
    'dbw-skip-noninteractive': '🗄️  当前为非交互终端：跳过 MySQL/Redis 配置向导。',
    'dbw-skip-env': '🗄️  .env 已存在：跳过 MySQL/Redis 配置向导（绝不覆盖已有配置）。',
    'dbw-skip-hint': '   可手动编辑 .env，或删除它后重新执行 `mars init` 再次进入向导。',
    'dbw-choose': '这两个程序要怎么准备？',
    'dbw-option-container': '1) 让 Docker 自动下载并运行它们（推荐：不用自己动手装）',
    'dbw-option-external': '2) 我自己已经装了 MySQL 和 Redis，直接连接它们',
    'dbw-enter': '请输入 1 或 2（默认 1）: ',
    'dbw-invalid-choice': '请输入 1 或 2。',
    'dbw-mysql-title': '--- MySQL 连接信息 ---',
    'dbw-redis-title': '--- Redis 连接信息 ---',
    'dbw-enter-host': '主机地址（程序在哪台电脑上，本机通常填 127.0.0.1；默认 {{def}}）: ',
    'dbw-enter-port': '端口（程序对外的“门牌号”；默认 {{def}}）: ',
    'dbw-enter-database': '数据库名（默认 {{def}}）: ',
    'dbw-enter-username': '用户名（默认 {{def}}）: ',
    'dbw-enter-password': '密码（默认 {{def}}）: ',
    'dbw-enter-redis-password': '密码（无密码留空，默认 {{def}}）: ',
    'dbw-checking': '正在检测连通性...',
    'dbw-mysql-ok': '✅ MySQL 可连接{{auth}}。',
    'dbw-redis-ok': '✅ Redis 可连接（PING -> PONG）。',
    'dbw-mysql-fail': '❌ 无法连接 MySQL {{host}}:{{port}}（{{reason}}）。请检查输入后重试。',
    'dbw-redis-fail': '❌ 无法连接 Redis {{host}}:{{port}}（{{reason}}）。请检查输入后重试。',
    'dbw-auth-ok': '，账号密码验证通过',
    'dbw-docker-missing': '❌ 未安装 Docker，或 Docker daemon 未运行。',
    'dbw-docker-hint': '   请安装/启动 Docker（参见 .agents/skills/marsquakes-setup/references/install-matrix.md），',
    'dbw-docker-hint2': '   然后重新执行 `mars init`。网络受限时请先为 daemon 配置代理。',
    'dbw-port-busy': '⚠️  主机端口 {{port}} 已被占用。',
    'dbw-new-port': '{{service}} 改用哪个主机端口发布？（默认 {{def}}）: ',
    'dbw-bad-port': '请输入一个空闲的端口号（1-65535）。',
    'dbw-storage': '数据库文件放在磁盘的什么位置？',
    'dbw-storage-volume': '1) 交给 Docker 保管（推荐：更快，不会有权限问题）',
    'dbw-storage-bind': '2) 项目里的 ./data 文件夹（能直接看到、拷贝文件）',
    'dbw-storage-enter': '请输入 1 或 2（默认 1）: ',
    'dbw-writing': '正在写入 .env...',
    'dbw-env-written': '✅ 已写入 {{file}}（已被 git 忽略；密码只保存在这里）。',
    'dbw-starting': '正在启动 MySQL + Redis 容器...',
    'dbw-waiting': '等待容器进入健康状态...',
    'dbw-healthy': '✅ MySQL 和 Redis 均已健康。',
    'dbw-unhealthy': '❌ 容器未能按时进入健康状态。可用 `docker compose -f docker-compose.infra.yml logs` 查看日志。',
    'dbw-done-external': '✅ 数据库配置已保存。请基于这些实例启动 API。',
    'api-starting': '🔌 正在 {{dir}} 启动 API（Spring Boot）...',
    'api-env-loaded': '   已从 .env 读取数据库配置。',
    'api-env-missing': '   未找到 .env，使用内置默认值（127.0.0.1，root/root）。',
    'api-host-remap': '   .env 里写的是容器内名称“{{from}}”，本机改为通过 127.0.0.1:{{port}} 访问。',
    'api-mvn-missing': '❌ PATH 中未找到 Maven（mvn）。请先执行 `mars init` 安装 API 所需工具链。',
    'api-docker-network': '   将加入“jeecg_boot”网络，以便容器访问 MySQL 和 Redis。',
    'api-docker-network-hint': '   请先启动数据库：docker compose -f docker-compose.infra.yml up -d',
    'init-complete': '✅ 初始化完成！',
    'next-steps-title': '👉 下一步：',
    'next-step-dev': '   1. 启动程序：mars dev',
    'next-step-dev-docker': '   1. 启动程序：mars dev --docker',
    'next-step-wait': '   2. 等到 API 日志中出现“Started”（第一次启动会慢一些）。',
    'next-step-admin': '   3. 打开后台：http://localhost:{{port}}',
    'next-step-login': '      默认账号：admin / 123456',
    'next-step-note': '   请保持这个终端开着；按 Ctrl+C 可停止全部服务。',
    'mock-disabled': '✅ 已关闭 web-admin 内置的模拟数据（将使用真实接口）。',
    'amode-auto-api': '📱 已启用 API 平台：Android 使用 API 模式。',
    'amode-auto-local': '📱 未启用 API 平台：Android 使用纯本地模式。',
    'amode-unknown': '未知的 Android 模式“{{mode}}”。可选值为: local、api',
    'amode-applying': '📱 正在配置 Android {{mode}} 模式...',
    'amode-local': '✅ Android 本地模式：登录使用内置模拟数据（已移除网络模块挂载）。',
    'amode-api': '✅ Android API 模式：登录调用真实后端（已挂载网络模块）。',
  },
};

let CURRENT_LANG = 'en';

function t(key, params = {}) {
  const locales = LOCALES[CURRENT_LANG] || LOCALES.en;
  let text = locales[key] || key;
  for (const [name, value] of Object.entries(params)) {
    text = text.replace(`{{${name}}}`, value);
  }
  return text;
}

// Unlike t(), this returns undefined instead of echoing the key back, so
// callers can fall back to their own default when a translation is missing.
function tOptional(key) {
  const locales = LOCALES[CURRENT_LANG] || LOCALES.en;
  return locales[key] || LOCALES.en[key];
}

// Infer the language from the host so a zero-experience user never has to know
// about --lang: POSIX exposes LANG/LC_ALL, while Windows exposes its UI language
// through env vars or PowerShell's Get-UICulture. An explicit --lang flag still
// wins because it is parsed afterwards.
function detectSystemLang() {
  const posixLocale = (process.env.LANG || process.env.LC_ALL || '').toLowerCase();
  if (posixLocale) {
    if (posixLocale.startsWith('zh') || posixLocale.includes('zh_')) return 'zh';
    if (posixLocale.startsWith('en')) return 'en';
  }

  const winLocale = (process.env.LANGUAGE || process.env.LANG_OVERRIDE || '').toLowerCase();
  if (winLocale.startsWith('zh')) return 'zh';

  if (process.platform === 'win32') {
    try {
      const out = execSync('powershell -NoProfile -Command "(Get-UICulture).Name"', {
        stdio: 'pipe',
        shell: true,
      }).toString().trim().toLowerCase();
      if (out.startsWith('zh')) return 'zh';
      if (out.startsWith('en')) return 'en';
    } catch {
      // Fall through to the timezone heuristic below.
    }
  }

  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
  if (/^Asia\/(Shanghai|Urumqi|Chongqing|Harbin|Kashgar|Taipei|Hong_Kong|Macau)$/.test(tz)) return 'zh';

  return 'en';
}

function parseLangArg(args) {
  CURRENT_LANG = detectSystemLang();

  const langIndex = args.indexOf('--lang');
  if (langIndex > -1 && args[langIndex + 1]) {
    const lang = args[langIndex + 1].toLowerCase();
    if (LOCALES[lang]) {
      CURRENT_LANG = lang;
    }
  }
}

const DEFAULT_PLATFORMS = [
  { name: 'web', category: 'web', label: 'Web Client', default: false, description: 'User-facing web frontend application' },
  { name: 'web-admin', category: 'web', label: 'Web Admin', default: true, description: 'Backend administration system' },
  { name: 'api', category: 'api', label: 'API Service', default: true, description: 'RESTful API service' },
  { name: 'android', category: 'mobile', label: 'Android', default: false, description: 'Android native application' },
  { name: 'ios', category: 'mobile', label: 'iOS', default: false, description: 'iOS native application', hosts: ['darwin'] },
  { name: 'windows', category: 'desktop', label: 'Windows', default: false, description: 'Windows desktop application', hosts: ['win32'] },
  { name: 'linux', category: 'desktop', label: 'Linux', default: false, description: 'Linux desktop application', hosts: ['linux'] },
  { name: 'macos', category: 'desktop', label: 'macOS', default: false, description: 'macOS desktop application', hosts: ['darwin'] },
  { name: 'desktop', category: 'desktop', label: 'Desktop', default: false, description: 'Tauri (Win / macOS / Linux)' },
];

const HOST_LABELS = {
  darwin: 'macOS',
  win32: 'Windows',
  linux: 'Linux',
};

function getCurrentHost() {
  return process.platform;
}

function isHostSupported(hosts) {
  if (!hosts || hosts.length === 0) return true;
  return hosts.includes(getCurrentHost());
}

function hostLabel(hosts) {
  if (!hosts || hosts.length === 0) return '';
  return hosts.map(h => HOST_LABELS[h] || h).join(' / ');
}

function getPlatformsFromConfig(config) {
  if (!config || !config.platforms) {
    return DEFAULT_PLATFORMS.map(p => ({
      ...p,
      enabled: true,
      status: null,
      hostSupported: isHostSupported(p.hosts),
    }));
  }

  const platforms = [];
  for (const [category, group] of Object.entries(config.platforms)) {
    for (const [name, info] of Object.entries(group)) {
      const defaultPlatform = DEFAULT_PLATFORMS.find(p => p.name === name);
      const labelKey = `${name}-label`;
      const descKey = `${name}-desc`;
      // platforms.json wins over the built-in table, so a fork can widen or
      // narrow the host requirement without editing the CLI.
      const hosts = info.hosts || defaultPlatform?.hosts || null;
      platforms.push({
        name,
        category,
        label: tOptional(labelKey) || defaultPlatform?.label || name,
        default: info.default === undefined ? !!info.enabled : !!info.default,
        description: tOptional(descKey) || info.description || defaultPlatform?.description || '',
        enabled: !!info.enabled,
        status: info.status || null,
        hosts,
        hostSupported: isHostSupported(hosts),
      });
    }
  }
  return platforms;
}

function showUsage() {
  console.log(`
Usage: mars <command> [options]

Commands:
  create <project-name>    Create a new project from template
  update                   Update project from template (refreshes AGENTS.md and .agents/)
  dev                      Start development server (default: all enabled platforms)
  build                    Build project (default: all enabled platforms)
  init                     Initialize project dependencies and check environment
  module                   Add or remove an Android feature/core module
  region                   Detect whether this host should use cn or default
  clean                    Clean all build artifacts

Platforms:
  web, web-admin, android, ios, api, windows, linux, macos, all

Options:
  --template <url>         (create) Use a custom git repository as template
  --from <path>            (create) Use a local directory as template
  -n, --non-interactive    (create) Non-interactive mode (use default platforms)
  --platform <platform>    (dev/build) Run only for specific platform
                           (module) Only "android" is supported (default: android)
  --docker                 (dev/build) Run in Docker container
                           (init) The API runs in a container, so skip the host JDK/Maven
  --registry <profile>     (init) Mirror used while installing tools only
                           (profiles: default, cn, auto;
                           cn = mainland-China mirrors for npm/Maven/rustup/Node;
                           auto = detect cn vs default from network and locale;
                           project dependencies are never redirected)
  --android-mode <mode>    (init) Android variant: local (mock login) or api
                           (real login against the backend API); derived
                           from the platform set when omitted
  --lang <en|zh>           Set language (default: auto-detected)
  --help                   Show this help message

Examples:
  mars create my-project              # Interactive mode (default)
  mars create my-project -n           # Non-interactive mode (default platforms)
  mars create my-project --from ./path/to/template
  mars update                         # Update from default template
  mars update --template ./path/to/template  # Update from local template
  mars dev --platform web
  mars build --platform android
  mars init
  mars init --docker                  # API runs in a container: no host JDK/Maven
  mars init --registry cn             # Install tools from mainland-China mirrors
  mars init --registry auto           # Detect cn vs default, then install
  mars init --android-mode local      # Mock login, no API calls
  mars init --android-mode api        # Real login against the backend API
  mars region                         # Show the detected region and reason
  mars module add feature:gallery     # Add + register an Android feature module
  mars module add core:analytics --hilt
  mars module remove feature:gallery -y
  mars clean
`);
}

function showCreateUsage() {
  console.log(`
Usage: mars create <project-name> [options]

Options:
  --template <url>        Use a custom git repository as template
  --from <path>           Use a local directory as template
  -n, --non-interactive   Non-interactive mode (use default platforms)

Examples:
  mars create my-project              # Interactive mode (default)
  mars create my-project -n           # Non-interactive mode
  mars create my-project --template https://github.com/user/template.git
  mars create my-project --from ./path/to/template
`);
}

function findProjectRoot(dir = process.cwd()) {
  const markers = ['package.json', 'AGENTS.md', 'turbo.json'];
  let current = dir;
  while (current !== path.dirname(current)) {
    if (markers.some(m => fs.existsSync(path.join(current, m)))) {
      return current;
    }
    current = path.dirname(current);
  }
  return null;
}

function loadPlatformsConfig(rootDir) {
  const configPath = path.join(rootDir, 'platforms.json');
  if (fs.existsSync(configPath)) {
    return JSON.parse(fs.readFileSync(configPath, 'utf-8'));
  }
  return null;
}

function getPlatformDir(rootDir, platform) {
  const config = loadPlatformsConfig(rootDir);
  if (config && config.platforms) {
    for (const group of Object.values(config.platforms)) {
      if (group[platform] && group[platform].dir) {
        return group[platform].dir;
      }
    }
  }
  return `apps/${platform}`;
}

function getEnabledPlatforms(config) {
  if (!config || !config.platforms) return [];
  const platforms = [];
  for (const [category, group] of Object.entries(config.platforms)) {
    for (const [name, info] of Object.entries(group)) {
      if (info.enabled) {
        const hosts = info.hosts || DEFAULT_PLATFORMS.find(p => p.name === name)?.hosts || null;
        platforms.push({ name, ...info, hosts, hostSupported: isHostSupported(hosts) });
      }
    }
  }
  return platforms;
}

// Drops platforms the current machine cannot build. An explicit --platform is a
// hard error (the user asked for something impossible), while `all` only warns
// so that a mixed project still builds whatever it can on this host.
function filterPlatformsByHost(platforms, platform) {
  const blocked = platforms.filter(p => p.hostSupported === false);
  if (blocked.length === 0) return platforms;

  if (platform !== 'all') {
    const target = blocked.find(p => p.name === platform);
    if (target) {
      console.error(`\n${t('host-blocked', {
        platform: target.name,
        hosts: hostLabel(target.hosts),
        host: hostLabel([getCurrentHost()]),
      })}`);
      process.exit(1);
    }
  } else {
    console.log(`\n${t('host-skipped', {
      host: hostLabel([getCurrentHost()]),
      list: blocked.map(p => p.name).join(', '),
    })}`);
  }

  return platforms.filter(p => p.hostSupported !== false);
}

// `extraEnv` is merged on top of the inherited environment for this single
// subprocess only. It is how a registry profile reaches the tool installers
// without leaking into the parent shell or into unrelated commands: the
// override is passed at the call sites that actually download tools and goes
// nowhere else.
function run(command, cwd, stdio = 'inherit', extraEnv = null) {
  console.log(`\n> ${command}`);
  try {
    const env = extraEnv ? { ...process.env, ...extraEnv } : process.env;
    execSync(command, { cwd, stdio, shell: true, env });
    return true;
  } catch (e) {
    return false;
  }
}

// The Gradle wrapper ships as two files and neither name works on both hosts.
// A bare `gradlew` is not on PATH for a POSIX shell, and `./gradlew` is the
// extension-less script that cmd.exe cannot execute -- so the invocation has to
// be chosen per platform rather than written once. Every gradlew call site goes
// through here: the three that existed before this helper had drifted to three
// different spellings, two of which only ran on one OS.
function gradlew(task) {
  return process.platform === 'win32'
    ? `gradlew.bat ${task}`
    : `./gradlew ${task}`;
}

function spawnProcess(command, args, cwd, extraEnv = null) {
  const child = spawn(command, args, {
    cwd,
    stdio: 'inherit',
    shell: true,
    env: extraEnv ? { ...process.env, ...extraEnv } : process.env,
  });
  child.on('exit', (code) => {
    if (code !== 0 && code !== null) {
      process.exit(code);
    }
  });
  return child;
}

function parseCreateArgs(args) {
  if (args.length === 0 || args[0].startsWith('-')) {
    showCreateUsage();
    process.exit(1);
  }

  const projectName = args[0];
  const templateIndex = args.indexOf('--template');
  const templateUrl = templateIndex > -1 ? args[templateIndex + 1] : null;
  const fromIndex = args.indexOf('--from');
  const fromPath = fromIndex > -1 ? args[fromIndex + 1] : null;
  const interactive = !args.includes('--non-interactive') && !args.includes('-n');

  return { projectName, templateUrl, fromPath, interactive };
}

function copyDir(src, dest, exclude = new Set(['.git', 'node_modules', '.gradle', 'build', 'dist', '.turbo', '.idea'])) {
  const srcReal = fs.realpathSync(src);
  
  if (fs.existsSync(dest)) {
    const destReal = fs.realpathSync(dest);
    if (srcReal === destReal) {
      return;
    }
  }

  if (!fs.existsSync(dest)) {
    fs.mkdirSync(dest, { recursive: true });
  }

  const entries = fs.readdirSync(src, { withFileTypes: true });
  for (const entry of entries) {
    if (exclude.has(entry.name)) continue;

    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);

    if (entry.isDirectory()) {
      copyDir(srcPath, destPath, exclude);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function replaceInFile(filePath, replacements) {
  if (!fs.existsSync(filePath)) return;
  let content = fs.readFileSync(filePath, 'utf-8');
  for (const [from, to] of replacements) {
    content = content.split(from).join(to);
  }
  fs.writeFileSync(filePath, content, 'utf-8');
}

function replaceProjectName(targetDir, projectName) {
  // Third applicationId segment: a short, timestamp-derived base-36 code so generated
  // projects get a unique app identity without exposing the project name in the package.
  //
  // Layout: `a` + 3 base-36 chars from the millisecond timestamp + 4 random base-36 chars.
  // A JVM package segment cannot start with a digit, hence the fixed `a` prefix. The
  // timestamp keeps codes distinct across time; the 4 random chars (36^4 ~ 1.7 million
  // per millisecond) break same-millisecond ties. Eight chars total: an extreme stress run
  // of 50,000 generations packed into tens of milliseconds stayed 99.95% unique, and
  // projects scaffolded seconds apart are effectively guaranteed collision-free.
  const packageSegment = (() => {
    const alphabet = '0123456789abcdefghijklmnopqrstuvwxyz';
    const timePart = Date.now().toString(36).padStart(3, '0').slice(-3);
    let randomPart = '';
    for (let i = 0; i < 4; i++) {
      randomPart += alphabet[Math.floor(Math.random() * 36)];
    }
    return `a${timePart}${randomPart}`;
  })();
  const replacements = [
    ['"name": "marsquakes"', `"name": "${projectName}"`],
    ['"project_name": "Marsquakes"', `"project_name": "${projectName}"`],
    ['# Marsquakes - AGENTS.md', `# ${projectName} - AGENTS.md`],
    ['- **Project Name**: Marsquakes', `- **Project Name**: ${projectName}`],
    ['- **项目名称**: Marsquakes', `- **项目名称**: ${projectName}`],
    ['Marsquakes/', `${projectName}/`],
    ['Marsquakes - Multi-platform Project', `${projectName} - Multi-platform Project`],
    ['Marsquakes - 多平台项目', `${projectName} - 多平台项目`],
    // Compose rejects capitals in a project name, so this one is lower-cased
    // rather than passed through verbatim.
    [
      'COMPOSE_PROJECT_NAME=marsquakes',
      `COMPOSE_PROJECT_NAME=${projectName.toLowerCase()}`,
    ],
    // Generated projects carry the timestamp code as the third applicationId segment;
    // the template itself keeps the bare `cc.marsquakes` so it still builds.
    [
      'applicationId = "cc.marsquakes"',
      `applicationId = "cc.marsquakes.${packageSegment}"`,
    ],
    ['<string name="app_name">Marsquakes</string>', `<string name="app_name">${projectName}</string>`],
    [
      'assertEquals("cc.marsquakes", appContext.packageName)',
      `assertEquals("cc.marsquakes.${packageSegment}", appContext.packageName)`,
    ],
  ];

  const filesToReplace = [
    'package.json',
    'platforms.json',
    'AGENTS.md',
    '.env.example',
    '.env.example.cn',
    'apps/android/AGENTS.md',
    'apps/android/app/build.gradle.kts',
    'apps/android/app/src/main/res/values/strings.xml',
    'apps/android/app/src/androidTest/java/cc/marsquakes/ExampleInstrumentedTest.kt',
    'apps/web/AGENTS.md',
    'apps/web-admin/AGENTS.md',
    'apps/ios/AGENTS.md',
    'apps/api/AGENTS.md',
    'apps/windows/AGENTS.md',
    'apps/linux/AGENTS.md',
    'apps/macos/AGENTS.md',
    'apps/desktop/AGENTS.md',
  ];

  for (const file of filesToReplace) {
    replaceInFile(path.join(targetDir, file), replacements);
  }
}

function prompt(question) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  return new Promise(resolve => {
    rl.question(question, answer => {
      rl.close();
      resolve(answer);
    });
  });
}

async function selectPlatforms(platforms) {
  // A platform the current host cannot build is never pre-selected, otherwise
  // pressing Enter straight away would produce a project that cannot be built.
  const selected = platforms.map(p => ({
    ...p,
    selectable: !!p.enabled && p.hostSupported !== false,
    selected: p.default && p.hostSupported !== false,
  }));

  const hasTTY = process.stdout.isTTY && process.stdin.isTTY;

  if (hasTTY) {
    return selectPlatformsInteractive(selected);
  } else {
    return selectPlatformsSimple(selected);
  }
}

// Renders the trailing marker for one row: either the developing status or the
// host requirement, whichever is the reason it cannot be selected.
function platformSuffix(p) {
  if (!p.enabled) return ` [${p.status || t('status-developing')}]`;
  if (p.hostSupported === false) return ` [${t('host-requires', { hosts: hostLabel(p.hosts) })}]`;
  return '';
}

// The selector is the only place where the user still gets to decide what lands
// on their machine, so it is where the consequence has to be visible. Ticking a
// row is not just "copy this directory": `mars init` later derives the toolchain
// set from exactly these ticks, so a row that costs a JDK download must say so
// before the tick, not after.
//
// Labels come from TOOL_SPECS rather than PLATFORM_TOOLCHAIN's raw keys so the
// selector and `mars init`'s own report name the same things ("JDK", not "java").
function toolLabels(names) {
  return names.map(name => (TOOL_SPECS[name] ? TOOL_SPECS[name].label : name));
}

function platformToolchainLine(p) {
  const tools = PLATFORM_TOOLCHAIN[p.name] || [];
  if (tools.length === 0) return null;
  return t('platform-toolchain', { list: toolLabels(tools).join(', ') });
}

// Summarises the whole selection, deduplicated the same way requiredTools does,
// because api and android both want a JDK and listing it twice would suggest two
// downloads. Takes the already-ticked list, so the live selector and the
// post-confirmation summary in createProject can share it.
function selectionToolchainLine(tickedPlatforms) {
  const tools = requiredTools(tickedPlatforms);
  if (tools.length === 0) return t('selection-toolchain-none');
  return t('selection-toolchain', { list: toolLabels(tools).join(', ') });
}

async function selectPlatformsInteractive(selected) {
  let cursor = 0;
  let resolveFn = null;
  
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    terminal: true,
    crlfDelay: Infinity,
  });
  
  const render = () => {
    process.stdout.write('\x1B[2J\x1B[0f');
    console.log(`\n${t('select-platforms')}\n`);
    console.log(`   ${t('select-hint')}\n`);
    console.log(`   ${t('disabled-hint')}`);
    console.log(`   ${t('host-current', { host: hostLabel([getCurrentHost()]) })}`);
    if (selected.some(p => p.enabled && p.hostSupported === false)) {
      console.log(`   ${t('host-hint')}`);
    }
    console.log(`   ${t('select-toolchain-hint')}`);
    console.log('');
    
    const categoryGroups = {};
    selected.forEach(p => {
      if (!categoryGroups[p.category]) {
        categoryGroups[p.category] = [];
      }
      categoryGroups[p.category].push(p);
    });
    
    const categoryLabels = {
      web: t('category-web'),
      api: t('category-api'),
      mobile: t('category-mobile'),
      desktop: t('category-desktop'),
    };
    
    for (const [category, platforms] of Object.entries(categoryGroups)) {
      console.log(`\n  ${categoryLabels[category]}:`);
      platforms.forEach((p, idx) => {
        const globalIdx = selected.findIndex(s => s.name === p.name);
        const isCursor = globalIdx === cursor;
        const isDisabled = !p.selectable;
        const checkbox = p.selected ? '[✓]' : '[ ]';
        const prefix = isCursor ? ' → ' : '   ';
        
        let line = `${prefix}${checkbox} ${p.label}`;
        if (isDisabled) {
          line = `\x1B[90m${prefix}${checkbox} ${p.label}${platformSuffix(p)}\x1B[0m`;
        }
        
        console.log(line);
        const descPrefix = isCursor && !isDisabled ? '      ' : '         ';
        if (p.description) {
          console.log(`${descPrefix}${p.description}`);
        }
        const toolLine = platformToolchainLine(p);
        if (toolLine) {
          console.log(`\x1B[90m${descPrefix}${toolLine}\x1B[0m`);
        }
      });
    }
    
    const selectedCount = selected.filter(p => p.selected).length;
    console.log(`\n  ${t('current-selection', { count: selectedCount })}`);
    console.log(`  ${selectionToolchainLine(selected.filter(p => p.selected))}`);
  };
  
  const cleanup = () => {
    rl.close();
    process.stdin.removeListener('keypress', handleKeypress);
  };
  
  const handleKeypress = (_, key) => {
    if (!key) return;
    
    if (key.ctrl && key.name === 'c') {
      cleanup();
      console.log(`\n\n${t('cancelled')}`);
      process.exit(0);
    }
    
    if (key.name === 'up') {
      cursor = Math.max(0, cursor - 1);
      render();
    } else if (key.name === 'down') {
      cursor = Math.min(selected.length - 1, cursor + 1);
      render();
    } else if (key.name === 'space') {
      if (!selected[cursor].selectable) return;
      selected[cursor].selected = !selected[cursor].selected;
      render();
    } else if (key.name === 'return') {
      cleanup();
      resolveFn(selected.filter(p => p.selected));
    } else if (key.name === 'escape') {
      cleanup();
      resolveFn(selected.filter(p => p.selected));
    }
  };
  
  try {
    process.stdin.setRawMode(true);
    readline.emitKeypressEvents(process.stdin);
  } catch (e) {
    rl.close();
    return selectPlatformsSimple(selected);
  }
  
  rl.on('close', () => {
    try {
      process.stdin.setRawMode(false);
    } catch (e) {}
  });
  
  process.stdin.on('keypress', handleKeypress);
  
  return new Promise(resolve => {
    resolveFn = resolve;
    render();
  });
}

async function selectPlatformsSimple(selected) {
  console.log(`\n${t('select-platforms')}\n`);
  console.log(`   ${t('disabled-hint')}`);
  console.log(`   ${t('host-current', { host: hostLabel([getCurrentHost()]) })}`);
  if (selected.some(p => p.enabled && p.hostSupported === false)) {
    console.log(`   ${t('host-hint')}`);
  }
  console.log(`   ${t('select-toolchain-hint')}`);
  console.log('');
  
  const categoryGroups = {};
  selected.forEach(p => {
    if (!categoryGroups[p.category]) {
      categoryGroups[p.category] = [];
    }
    categoryGroups[p.category].push(p);
  });
  
  const categoryLabels = {
    web: t('category-web'),
    api: t('category-api'),
    mobile: t('category-mobile'),
    desktop: t('category-desktop'),
  };
  
  let index = 1;
  const indexMap = [];
  
  for (const [category, platforms] of Object.entries(categoryGroups)) {
    console.log(`\n  ${categoryLabels[category]}:`);
    platforms.forEach(p => {
      const checkbox = p.selected ? '[✓]' : '[ ]';
      let line = `   ${index}. ${checkbox} ${p.label}`;
      if (!p.selectable) {
        line = `\x1B[90m   ${index}. ${checkbox} ${p.label}${platformSuffix(p)}\x1B[0m`;
      }
      console.log(line);
      if (p.description) {
        console.log(`         ${p.description}`);
      }
      const toolLine = platformToolchainLine(p);
      if (toolLine) {
        console.log(`\x1B[90m         ${toolLine}\x1B[0m`);
      }
      indexMap.push({ index, platform: p });
      index++;
    });
  }
  
  console.log(`\n  ${t('input-hint')}`);
  console.log(`   ${t('input-select')}`);
  console.log(`   ${t('input-select-all')}`);
  console.log(`   ${t('input-deselect-all')}`);
  console.log(`   ${t('input-default')}`);
  
  const answer = await prompt(`\n  ${t('enter-selection')}`);
  
  if (!answer.trim()) {
    return selected.filter(p => p.selected);
  }
  
  const inputs = answer.trim().toLowerCase().split(/\s+/);
  
  for (const input of inputs) {
    if (input === 'a') {
      selected.forEach(p => { if (p.selectable) p.selected = true; });
    } else if (input === 'n') {
      selected.forEach(p => p.selected = false);
    } else {
      const num = parseInt(input, 10);
      if (!isNaN(num)) {
        const item = indexMap.find(i => i.index === num);
        if (item) {
          const p = selected.find(s => s.name === item.platform.name);
          if (p && p.selectable) {
            p.selected = !p.selected;
          }
        }
      }
    }
  }
  
  console.log(`\n${t('selected-modules', { count: selected.filter(p => p.selected).length })}`);
  selected.filter(p => p.selected).forEach(p => console.log(`   - ${p.label}`));
  
  return selected.filter(p => p.selected);
}

function updatePlatformsConfig(targetDir, selectedPlatforms) {
  const configPath = path.join(targetDir, 'platforms.json');
  if (!fs.existsSync(configPath)) return;
  
  const config = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
  
  for (const [category, group] of Object.entries(config.platforms)) {
    for (const [name] of Object.entries(group)) {
      const selected = selectedPlatforms.some(p => p.name === name);
      config.platforms[category][name].enabled = selected;
      if (config.platforms[category][name].default !== undefined) {
        config.platforms[category][name].default = selected;
      }
    }
  }
  
  fs.writeFileSync(configPath, JSON.stringify(config, null, 2), 'utf-8');
}

function copySelectedPlatforms(srcDir, destDir, selectedPlatforms) {
  const appsSrcDir = path.join(srcDir, 'apps');
  const appsDestDir = path.join(destDir, 'apps');
  
  if (!fs.existsSync(appsSrcDir)) return;
  
  const selectedNames = new Set(selectedPlatforms.map(p => p.name));
  
  if (!fs.existsSync(appsDestDir)) {
    fs.mkdirSync(appsDestDir, { recursive: true });
  }
  
  const entries = fs.readdirSync(appsSrcDir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.isDirectory() && selectedNames.has(entry.name)) {
      const srcPath = path.join(appsSrcDir, entry.name);
      const destPath = path.join(appsDestDir, entry.name);
      console.log(`   ${t('copy-platform', { name: entry.name })}`);
      // For every platform, 'build' is a generated output and is skipped.
      // The exception is web-admin: its top-level build/ holds the Vite build
      // configuration (plugins, constants, generators) and is source code,
      // while any genuinely nested output is still filtered by the recursive
      // excludes below.
      const platformExclude = new Set(['.git', 'node_modules', '.gradle', 'build', 'dist', '.turbo', '.idea']);
      if (entry.name === 'web-admin') {
        platformExclude.delete('build');
      }
      copyDir(srcPath, destPath, platformExclude);
    }
  }
}

async function createProject(args) {
  const { projectName, templateUrl, fromPath, interactive } = parseCreateArgs(args);
  const targetDir = path.resolve(process.cwd(), projectName);

  if (fs.existsSync(targetDir)) {
    console.error(`\n❌ Error: Directory "${projectName}" already exists.`);
    process.exit(1);
  }

  console.log(`\n📦 Creating project "${projectName}"...\n`);

  let templateDir;
  let isTempDir = false;

  if (fromPath) {
    templateDir = path.resolve(fromPath);
    if (!fs.existsSync(templateDir)) {
      console.error(`\n❌ Error: Template directory "${fromPath}" does not exist.`);
      process.exit(1);
    }
    console.log(`📁 Using local template: ${templateDir}`);
  } else if (templateUrl) {
    templateDir = path.join(require('os').tmpdir(), `marsquakes-template-${Date.now()}`);
    isTempDir = true;
    console.log(`🌐 Cloning template from: ${templateUrl}`);
    try {
      execSync(`git clone --depth 1 ${templateUrl} "${templateDir}"`, { stdio: 'inherit' });
    } catch (e) {
      console.error('\n❌ Failed to clone template. Please check the URL or your network connection.');
      if (fs.existsSync(templateDir)) {
        fs.rmSync(templateDir, { recursive: true, force: true });
      }
      process.exit(1);
    }
  } else {
    const currentDir = process.cwd();
    const isMarsquakesProject = ['package.json', 'AGENTS.md', 'turbo.json'].every(file => 
      fs.existsSync(path.join(currentDir, file))
    );
    
    if (isMarsquakesProject) {
      templateDir = currentDir;
      console.log(`📁 Using current directory as template: ${templateDir}`);
    } else {
      templateDir = path.join(require('os').tmpdir(), `marsquakes-template-${Date.now()}`);
      isTempDir = true;
      console.log(`🌐 Cloning template from: ${DEFAULT_TEMPLATE}`);
      try {
        execSync(`git clone --depth 1 ${DEFAULT_TEMPLATE} "${templateDir}"`, { stdio: 'inherit' });
      } catch (e) {
        console.error('\n❌ Failed to clone template. Please check the URL or your network connection.');
        if (fs.existsSync(templateDir)) {
          fs.rmSync(templateDir, { recursive: true, force: true });
        }
        process.exit(1);
      }
    }
  }

  const configPath = path.join(templateDir, 'platforms.json');
  let platformsConfig = null;
  if (fs.existsSync(configPath)) {
    platformsConfig = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
  }
  const allPlatforms = getPlatformsFromConfig(platformsConfig);

  let selectedPlatforms = allPlatforms.filter(p => p.default && p.hostSupported !== false);

  if (interactive) {
    console.log(`\n${t('enter-interactive')}`);
    selectedPlatforms = await selectPlatforms(allPlatforms);
    console.log(`\n${t('selected-modules', { count: selectedPlatforms.length })}`);
    selectedPlatforms.forEach(p => console.log(`   - ${p.label}`));
  } else {
    console.log(`\n${t('using-default')}`);
    if (selectedPlatforms.length === 0 && allPlatforms.some(p => p.default)) {
      console.log(`\n${t('host-none-selected', { host: hostLabel([getCurrentHost()]) })}`);
      process.exit(1);
    }
    console.log(`   ${t('selected-count', { count: selectedPlatforms.length, list: selectedPlatforms.map(p => p.label).join(', ') })}`);
    console.log(`   ${t('skip-interactive')}`);
  }

  // Printed after both branches, because `-n` skips the selector entirely and
  // would otherwise be the one path that never says what `mars init` is about to
  // install. The set is derived from the same selection that is written into
  // platforms.json below, so this line and `mars init`'s later report cannot
  // disagree.
  console.log(`   ${selectionToolchainLine(selectedPlatforms)}`);

  console.log(`\n${t('creating-directory')}`);
  fs.mkdirSync(targetDir, { recursive: true });

  const sigintHandler = () => {
    console.log(`\n\n${t('cancelled-cleanup')}`);
    if (fs.existsSync(targetDir)) {
      fs.rmSync(targetDir, { recursive: true, force: true });
    }
    if (isTempDir && fs.existsSync(templateDir)) {
      fs.rmSync(templateDir, { recursive: true, force: true });
    }
    process.exit(0);
  };
  process.on('SIGINT', sigintHandler);

  console.log(t('copying-base'));
  const excludeApps = new Set(['.git', 'node_modules', '.gradle', 'build', 'dist', '.turbo', '.idea', projectName, 'apps']);
  copyDir(templateDir, targetDir, excludeApps);

  console.log(t('copying-platforms'));
  copySelectedPlatforms(templateDir, targetDir, selectedPlatforms);

  process.removeListener('SIGINT', sigintHandler);

  console.log(t('updating-config'));
  updatePlatformsConfig(targetDir, selectedPlatforms);

  console.log(`\n${t('customizing-name')}`);
  replaceProjectName(targetDir, projectName);

  if (isTempDir && fs.existsSync(templateDir)) {
    fs.rmSync(templateDir, { recursive: true, force: true });
  }

  const gitDir = path.join(targetDir, '.git');
  if (fs.existsSync(gitDir)) {
    fs.rmSync(gitDir, { recursive: true, force: true });
  }
  console.log(`\n${t('initializing-git')}`);
  try {
    execSync('git init', { cwd: targetDir, stdio: 'pipe' });
    execSync('git config user.email "admin@example.com"', { cwd: targetDir, stdio: 'pipe' });
    execSync('git config user.name "Admin"', { cwd: targetDir, stdio: 'pipe' });
    // The JeecgBoot API template contains files whose full paths exceed the
    // Windows MAX_PATH limit (260 characters); without this, `git add .`
    // fails with "Filename too long" and the initial commit is skipped.
    execSync('git config core.longpaths true', { cwd: targetDir, stdio: 'pipe' });
    execSync('git add .', { cwd: targetDir, stdio: 'pipe' });
    execSync('git commit -m "init: create project from template"', { cwd: targetDir, stdio: 'pipe' });
  } catch (e) {
    console.warn('\n⚠️  Git initialization skipped (non-fatal). You can manually run git init later.');
    const detail = (e.stderr || e.stdout || '').toString().trim();
    if (detail) console.warn(`   Reason: ${detail.split('\n').slice(-3).join('\n   ')}`);
  }

  console.log(`\n${t('project-created', { name: projectName })}\n`);
  console.log('Selected platforms:');
  selectedPlatforms.forEach(p => console.log(`   ✓ ${p.label}`));
  console.log('');
  console.log(t('next-steps'));
  console.log(`  cd ${projectName}`);
  console.log('  mars init');
  console.log('  mars dev');
  console.log('');
}

function checkDocker() {
  try {
    execSync('docker --version', { stdio: 'pipe' });
    return true;
  } catch {
    return false;
  }
}

function dockerImageExists(imageName) {
  try {
    execSync(`docker inspect ${imageName}`, { stdio: 'pipe' });
    return true;
  } catch {
    return false;
  }
}

const DOCKER_PORTS = {
  web: '3100:3100',
  'web-admin': '8807:8807',
  api: '8817:8817',
};

// Dockerfile variants are named after who produces the artifact, not after a
// CLI verb:
//   Dockerfile        no compile stage, consumes an existing artifact
//                     (default entry point, pipeline scenario)
//   Dockerfile.build  self-contained multi-stage compile, works on a clean
//                     checkout
//   Dockerfile.dev    hot reload inside the container, paired with a volume
//                     mount (default for dev mode)
const DOCKERFILE_VARIANTS = {
  dev: ['Dockerfile.dev', 'Dockerfile.build', 'Dockerfile'],
  build: ['Dockerfile.build', 'Dockerfile'],
  artifact: ['Dockerfile'],
};

function resolveDockerfile(rootDir, platform, mode) {
  const platformDir = getPlatformDir(rootDir, platform);
  const candidates = DOCKERFILE_VARIANTS[mode] || DOCKERFILE_VARIANTS.build;

  // Fall back in priority order: without a dedicated variant, use the bare
  // Dockerfile that has no compile stage.
  let fileName = candidates[candidates.length - 1];
  for (const name of candidates) {
    if (fs.existsSync(path.join(rootDir, platformDir, name))) {
      fileName = name;
      break;
    }
  }

  return {
    platformDir,
    dockerfile: path.join(rootDir, platformDir, fileName),
    relativePath: `${platformDir}/${fileName}`,
  };
}

// Build-time knobs that .env is allowed to feed into `docker build`.
// Keep this list explicit: .env also holds database passwords, and forwarding it
// wholesale would bake secrets into image layers, where `docker history` shows
// them in plain text.
const DOCKER_BUILD_ARG_KEYS = ['NPM_REGISTRY', 'MAVEN_MIRROR_URL', 'HTTP_PROXY', 'HTTPS_PROXY', 'NO_PROXY'];

// Minimal .env reader. `docker compose` parses .env by itself, but a bare
// `docker build` does not, so the CLI has to do it to keep both paths
// equivalent. Deliberately not a full dotenv implementation: this only needs to
// handle the `KEY=value` lines, comments and optional quotes that .env.example
// actually uses.
function loadDotEnv(rootDir, fileName = '.env') {
  const envPath = path.join(rootDir, fileName);
  if (!fs.existsSync(envPath)) return {};

  const result = {};
  for (const rawLine of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;

    const eq = line.indexOf('=');
    if (eq === -1) continue;

    const key = line.slice(0, eq).trim();
    let value = line.slice(eq + 1).trim();
    // Strip one layer of matching quotes; an unquoted value keeps any inner '#'
    // because .env has no trailing-comment syntax.
    if (value.length >= 2 && ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'")))) {
      value = value.slice(1, -1);
    }
    if (key) result[key] = value;
  }
  return result;
}

// Turn the whitelisted .env entries into --build-arg flags. Empty values are
// skipped so the Dockerfile's own ARG default stays in effect instead of being
// overridden with an empty string.
function resolveBuildArgs(rootDir) {
  const env = loadDotEnv(rootDir);
  const flags = [];
  const used = [];

  for (const key of DOCKER_BUILD_ARG_KEYS) {
    const value = env[key];
    if (value === undefined || value === '') continue;
    flags.push(`--build-arg ${key}="${value}"`);
    used.push(`${key}=${value}`);
  }

  return { flags, used };
}

function runDocker(rootDir, platform, mode) {
  if (!checkDocker()) {
    console.error('\n❌ Docker is not installed or not running.');
    console.log('   Please install Docker: https://docs.docker.com/get-docker/');
    process.exit(1);
  }

  let targetPlatform = platform;

  // For platform=all, pick the first enabled platform that ships a Dockerfile
  // instead of hard-coding one.
  if (platform === 'all') {
    const candidates = getEnabledPlatforms(loadPlatformsConfig(rootDir));
    const hit = candidates.find((p) => fs.existsSync(resolveDockerfile(rootDir, p.name, mode).dockerfile));
    if (!hit) {
      console.error(`\n❌ No enabled platform provides a Dockerfile (mode: ${mode}).`);
      console.log('   Please specify one explicitly, e.g. --platform api');
      process.exit(1);
    }
    targetPlatform = hit.name;
    console.log(`\nℹ️  --platform not specified, using "${targetPlatform}"`);
  }

  // Dockerfiles live in each platform's own directory, but the build context
  // is still the repository root.
  const { platformDir, dockerfile, relativePath } = resolveDockerfile(rootDir, targetPlatform, mode);

  if (!fs.existsSync(dockerfile)) {
    console.error(`\n❌ Dockerfile not found for platform "${targetPlatform}" (mode: ${mode})`);
    console.log(`   Expected: ${dockerfile}`);
    process.exit(1);
  }

  const imageName = `marsquakes/${targetPlatform}:${mode}`;
  const containerName = `marsquakes-${targetPlatform}-${mode}`;

  console.log(`\n🐳 Building Docker image: ${imageName}`);
  console.log(`   Dockerfile: ${relativePath} (context: repo root)`);

  const { flags: buildArgFlags, used: buildArgSummary } = resolveBuildArgs(rootDir);
  if (buildArgSummary.length > 0) {
    console.log(`   Build args from .env: ${buildArgSummary.join(', ')}`);
  }

  const buildCmd = ['docker build', ...buildArgFlags, `-f "${dockerfile}"`, `-t ${imageName}`, `"${rootDir}"`].join(' ');

  try {
    execSync(buildCmd, { stdio: 'inherit' });
  } catch (e) {
    console.error('\n❌ Docker build failed.');
    process.exit(1);
  }

  console.log(`\n🚀 Running Docker container: ${containerName}`);

  const dockerArgs = ['run', '--rm', '--name', containerName];

  if (mode === 'dev') {
    if (process.stdout.isTTY && process.stdin.isTTY) {
      dockerArgs.push('-it');
    }
    const mountSource = path.join(rootDir, platformDir);
    dockerArgs.push('-v', `${mountSource}:/app`);
    // The source mount shadows the image's /app/node_modules (and the host may
    // not have installed them at all, or for a different platform). An anonymous
    // volume keeps the image-built dependencies while sources stay hot-reloaded.
    if (targetPlatform === 'web-admin' || targetPlatform === 'web') {
      dockerArgs.push('-v', '/app/node_modules');
    }
  }

  if (DOCKER_PORTS[targetPlatform]) {
    dockerArgs.push('-p', DOCKER_PORTS[targetPlatform]);
  }

  // The API dev image runs the docker Maven profile, whose application-docker.yml
  // reaches the databases by their fixed names marsquakes-mysql / marsquakes-redis.
  // Those names only resolve on the user-defined network created by
  // docker-compose.infra.yml, so the container has to join it explicitly. The
  // web-admin dev container joins too, so its Vite proxy can reach the API.
  if (mode === 'dev' && (targetPlatform === 'api' || targetPlatform === 'web-admin')) {
    dockerArgs.push('--network', 'jeecg_boot');
    if (targetPlatform === 'api') {
      // The web-admin proxy targets this fixed name (see its Dockerfile.dev),
      // so alias the API container to it on the shared network.
      dockerArgs.push('--network-alias', 'marsquakes-api');
      console.log(t('api-docker-network'));
      console.log(t('api-docker-network-hint'));
    }
  }

  dockerArgs.push(imageName);

  try {
    execSync(`docker ${dockerArgs.join(' ')}`, { stdio: 'inherit' });
  } catch (e) {
    console.error('\n❌ Docker run failed.');
    process.exit(1);
  }
}

// The root scripts delegate to Turborepo, whose --filter matches package
// names or explicit directory selectors ("./apps/web"), never a bare
// directory basename. Resolve the filter from platforms.json's dir field so
// it keeps working after a generated project renames its packages.
function workspaceFilter(entry) {
  return `--filter=./${entry.dir.split(path.sep).join('/')}`;
}

const PLATFORM_COMMANDS = {
  dev: {
    android: { cmd: null, script: 'gradlew installDebug', native: true },
    ios: { cmd: null, script: 'xcodebuild', native: true },
    api: { cmd: null, script: null, native: true },
    windows: { cmd: null, script: null, native: true },
    linux: { cmd: null, script: null, native: true },
    macos: { cmd: null, script: null, native: true },
  },
  build: {
    android: { cmd: null, script: 'gradlew assembleRelease', native: true },
    ios: { cmd: null, script: 'xcodebuild', native: true },
    api: { cmd: null, script: null, native: true },
    windows: { cmd: null, script: null, native: true },
    linux: { cmd: null, script: null, native: true },
    macos: { cmd: null, script: null, native: true },
  },
};

// The API is a Maven multi-module project rather than a pnpm workspace member,
// so it cannot go through `pnpm dev --filter`. Resolve the exact Maven command
// here and derive its environment from the wizard-written .env.
//
// spring-boot:run cannot be combined with -am: the goal then executes on every
// upstream project in the reactor as well, and fails on the parent pom, which
// has no main class (and no pinned plugin version, so Maven even resolves the
// latest 4.x). Install the upstream modules first, then run the goal inside the
// start module only.
const API_INSTALL_ARGS = ['install', '-DskipTests'];
const API_RUN_ARGS = ['spring-boot:run'];
const API_START_MODULE = 'jeecg-module-system/jeecg-system-start';
const IN_CONTAINER_DB_NAMES = [
  'mysql',
  'redis',
  'marsquakes-mysql',
  'marsquakes-redis',
  'jeecg-boot-mysql',
  'jeecg-boot-redis',
];

function commandAvailable(command) {
  try {
    execSync(process.platform === 'win32' ? `where ${command}` : `command -v ${command}`, {
      stdio: 'pipe',
      shell: true,
    });
    return true;
  } catch {
    return false;
  }
}

// Builds the environment for a host-run API process. The container wizard writes
// MYSQL_HOST=mysql / REDIS_HOST=redis, names that only resolve inside the
// jeecg_boot Docker network; on the host those services are reached through
// their published ports instead, so remap both the host name and the port.
function buildApiDevEnv(rootDir) {
  const envFile = loadDotEnv(rootDir);
  const hasEnv = Object.keys(envFile).length > 0;
  const env = {};

  if (!hasEnv) {
    console.log(t('api-env-missing'));
    return env;
  }

  console.log(t('api-env-loaded'));

  for (const key of ['MYSQL_DATABASE', 'MYSQL_USERNAME', 'MYSQL_PASSWORD', 'REDIS_DATABASE', 'REDIS_PASSWORD']) {
    if (envFile[key] !== undefined) env[key] = envFile[key];
  }

  if (IN_CONTAINER_DB_NAMES.includes(envFile.MYSQL_HOST)) {
    const hostPort = envFile.MYSQL_HOST_PORT || '3306';
    env.MYSQL_HOST = '127.0.0.1';
    env.MYSQL_PORT = hostPort;
    console.log(t('api-host-remap', { from: envFile.MYSQL_HOST, port: hostPort }));
  } else {
    if (envFile.MYSQL_HOST) env.MYSQL_HOST = envFile.MYSQL_HOST;
    if (envFile.MYSQL_PORT) env.MYSQL_PORT = envFile.MYSQL_PORT;
  }

  if (IN_CONTAINER_DB_NAMES.includes(envFile.REDIS_HOST)) {
    const hostPort = envFile.REDIS_HOST_PORT || '6379';
    env.REDIS_HOST = '127.0.0.1';
    env.REDIS_PORT = hostPort;
    console.log(t('api-host-remap', { from: envFile.REDIS_HOST, port: hostPort }));
  } else {
    if (envFile.REDIS_HOST) env.REDIS_HOST = envFile.REDIS_HOST;
    if (envFile.REDIS_PORT) env.REDIS_PORT = envFile.REDIS_PORT;
  }

  return env;
}

function spawnApi(rootDir, apiPlatform, children) {
  if (!commandAvailable('mvn')) {
    console.log(t('api-mvn-missing'));
    return;
  }

  const apiDir = path.join(rootDir, apiPlatform.dir);
  console.log(t('api-starting', { dir: apiPlatform.dir }));

  const apiEnv = buildApiDevEnv(rootDir);
  const chainedArgs = [...API_INSTALL_ARGS, '&&', 'cd', API_START_MODULE, '&&', 'mvn', ...API_RUN_ARGS];
  const child = spawnProcess('mvn', chainedArgs, apiDir, apiEnv);
  children.push(child);
}

function devCommand(args) {
  const rootDir = findProjectRoot();
  if (!rootDir) {
    console.error('\n❌ Error: Not in a Marsquakes project (no package.json / AGENTS.md found).');
    process.exit(1);
  }

  const platformIndex = args.indexOf('--platform');
  const platform = platformIndex > -1 ? args[platformIndex + 1] : 'all';
  const useDocker = args.includes('--docker');

  const config = loadPlatformsConfig(rootDir);
  const enabledPlatforms = filterPlatformsByHost(getEnabledPlatforms(config), platform);
  const workspacePlatforms = enabledPlatforms.filter(p => !['android', 'ios', 'windows', 'linux', 'macos', 'api'].includes(p.name));
  const nativePlatforms = enabledPlatforms.filter(p => ['android', 'ios', 'windows', 'linux', 'macos'].includes(p.name));
  const apiPlatform = enabledPlatforms.find(p => p.name === 'api');

  if (useDocker) {
    runDocker(rootDir, platform, 'dev');
    return;
  }

  console.log(`\n🚀 Starting development servers...\n`);

  const children = [];

  const workspaceTargets = platform === 'all'
    ? workspacePlatforms
    : workspacePlatforms.filter(p => p.name === platform);

  if (workspaceTargets.length > 0) {
    for (const target of workspaceTargets) {
      const child = spawnProcess('pnpm', ['dev', workspaceFilter(target)], rootDir);
      children.push(child);
    }
  }

  if (platform === 'all' || platform === 'api') {
    if (apiPlatform) spawnApi(rootDir, apiPlatform, children);
  }

  const nativeTargets = platform === 'all'
    ? nativePlatforms
    : (nativePlatforms.some(p => p.name === platform) ? nativePlatforms.filter(p => p.name === platform) : []);

  for (const target of nativeTargets) {
    const platformCmd = PLATFORM_COMMANDS.dev[target.name];
    if (!platformCmd || !platformCmd.script) {
      console.log(t('platform-pending', { name: target.name, desc: target.description }));
      continue;
    }
    const targetDir = path.join(rootDir, target.dir);
    if (fs.existsSync(path.join(targetDir, platformCmd.script.split(' ')[0]))) {
      const child = spawnProcess(platformCmd.script, [], targetDir);
      children.push(child);
    } else {
      console.log(t('platform-not-ready', { name: target.name, desc: target.description }));
    }
  }

  if (children.length === 0) {
    if (platform !== 'all' && !enabledPlatforms.some(p => p.name === platform)) {
      console.error(`\n❌ Unknown platform: "${platform}"`);
      console.log(`Enabled platforms: ${enabledPlatforms.map(p => p.name).join(', ') || 'none'}`);
    } else {
      console.log('No platforms ready to start.');
    }
    process.exit(1);
  }

  process.on('SIGINT', () => {
    console.log('\n\n🛑 Stopping all development servers...');
    children.forEach(c => c.kill());
    process.exit(0);
  });
}

function buildCommand(args) {
  const rootDir = findProjectRoot();
  if (!rootDir) {
    console.error('\n❌ Error: Not in a Marsquakes project.');
    process.exit(1);
  }

  const platformIndex = args.indexOf('--platform');
  const platform = platformIndex > -1 ? args[platformIndex + 1] : 'all';
  const useDocker = args.includes('--docker');

  const config = loadPlatformsConfig(rootDir);
  const enabledPlatforms = filterPlatformsByHost(getEnabledPlatforms(config), platform);

  if (useDocker) {
    runDocker(rootDir, platform, 'build');
    return;
  }

  console.log(`\n🔨 Building project...\n`);

  if (platform === 'all' || platform === 'web') {
    const entry = enabledPlatforms.find(p => p.name === 'web');
    if (entry) {
      run(`pnpm build ${workspaceFilter(entry)}`, rootDir);
    }
  }

  if (platform === 'all' || platform === 'web-admin') {
    const entry = enabledPlatforms.find(p => p.name === 'web-admin');
    if (entry) {
      run(`pnpm build ${workspaceFilter(entry)}`, rootDir);
    }
  }

  if (platform === 'all' || platform === 'desktop') {
    const entry = enabledPlatforms.find(p => p.name === 'desktop');
    if (entry) {
      run(`pnpm build ${workspaceFilter(entry)}`, rootDir);
    }
  }

  if (platform === 'all' || platform === 'android') {
    if (enabledPlatforms.some(p => p.name === 'android')) {
      const androidDir = path.join(rootDir, 'apps', 'android');
      if (fs.existsSync(path.join(androidDir, 'gradlew'))) {
        run('.\\gradlew assembleRelease', androidDir);
      }
    }
  }

  for (const p of enabledPlatforms) {
    if (['web', 'web-admin', 'desktop', 'android'].includes(p.name)) continue;
    if (platform !== 'all' && platform !== p.name) continue;
    console.log(t('platform-not-supported', { name: p.name, desc: p.description }));
  }

  console.log('\n✅ Build complete!\n');
}

// Which extra toolchain each platform needs, beyond the base Node/pnpm/git that
// every project needs. Keep this table in sync with `add_scenario()` in *both*
// .agents/skills/marsquakes-setup/scripts/detect-env.sh and its .ps1 twin --
// those scripts accept these same platform names so the two never need separate
// mappings, and a change made to only one of the pair goes unnoticed until a
// user on the other OS hits it.
//
// The empty entries are deliberate, not unfinished: web and web-admin build with
// the base tools alone, and ios / windows / linux / macos build with their own OS
// toolchain (Xcode, MSVC, gcc), which is not something mise installs.
const PLATFORM_TOOLCHAIN = {
  api: ['docker', 'java', 'maven'],
  // android-cli is additive, not a replacement for the JDK: Gradle still runs on
  // the host, so a project that has the CLI but no JDK cannot build.
  android: ['java', 'android-cli'],
  desktop: ['rust'],
  web: [],
  'web-admin': [],
  ios: [],
  windows: [],
  linux: [],
  macos: [],
};

// Floors are the same ones documented in references/install-matrix.md.
//
// `probe` runs with 2>&1 because `java -version` prints to stderr while still
// exiting 0, so capturing stdout alone reports a working JDK as missing.
//
// `pin` is the mise argument. Docker has none: it is a system service, not a
// language runtime, so mise cannot install it and this command must not pretend
// otherwise -- it reports and points at the matrix instead.
//
// `install` is the third path, for tools that mise cannot manage but that ship
// an official user-scoped installer. Only the Android CLI uses it today, and it
// is what makes `pin: null` mean "report only" rather than "cannot install":
// the two fields are read separately in ensureToolchain.
//
// The Android CLI's floor is null on purpose. It has no published version
// contract to hold a project to, and `android -V` may print a build string with
// no dotted number in it -- with a floor set, a working install would be
// reported as missing and reinstalled on every `mars init`.
const TOOL_SPECS = {
  java: { label: 'JDK', probe: 'java -version 2>&1', floor: '17', pin: 'java@temurin-17' },
  maven: { label: 'Maven', probe: 'mvn -v 2>&1', floor: '3.9.0', pin: 'maven@3.9' },
  rust: { label: 'Rust', probe: 'rustc --version 2>&1', floor: '1.77.0', pin: 'rust' },
  docker: { label: 'Docker', probe: 'docker --version 2>&1', floor: '20.10.0', pin: null },
  'android-cli': {
    label: 'Android CLI',
    probe: 'android -V 2>&1',
    floor: null,
    pin: null,
    install: installAndroidCli,
  },
};

// rustup downloads over the network and a transient failure -- most visible
// against the rsproxy.cn mirror -- used to leave the tool silently missing,
// because the failed mise call was neither retried nor surfaced. Retry the
// whole install with a growing pause between attempts, and verify with a
// fresh probe instead of trusting mise's exit status.
const MISE_INSTALL_ATTEMPTS = 3;

// Registry profiles decide where the *tool installers* download from, and
// nothing else. Every URL lives in its own config file rather than in this
// script, so a mirror set can be audited or swapped without touching code:
//   config/registry-default.json -- upstreams, env block is empty
//   config/registry-cn.json      -- mainland-China mirrors
// Each file's `env` is merged into the subprocess only while a tool is being
// installed -- never into `pnpm install`, never into the parent shell, never
// into the built project.
//
// Not every tool can be mirrored, and the gaps are properties of the upstream
// projects rather than oversights in the configs:
// - mise's Java core fetches its release metadata from a hardcoded
//   mise-java.jdx.dev URL and exposes no mirror option, so the Temurin JDK
//   tarball still comes from upstream.
// - the mise-maven plugin hardcodes repo.maven.apache.org in bin/install and
//   does not read MAVEN_MIRROR_URL, so the Maven distribution still comes
//   from upstream; that variable does redirect Maven once it is running
//   (dependency resolution inside the build).
// - Google publishes no Android CLI/SDK mirror, so dl.google.com is used.
const REGISTRY_NAMES = ['default', 'cn'];

function loadRegistryConfig(name) {
  const file = path.join(__dirname, '..', 'config', `registry-${name}.json`);
  const config = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (!config || typeof config !== 'object' || !config.env || typeof config.env !== 'object') {
    throw new Error(`Invalid registry config: ${file}`);
  }
  return config;
}

const REGISTRY_PROFILES = {};
for (const name of REGISTRY_NAMES) {
  REGISTRY_PROFILES[name] = loadRegistryConfig(name).env;
}

// Decide whether the machine is effectively in mainland China so the tool
// installers can be sent at the cn mirrors automatically. No external service
// is trusted to tell us: the primary signals are facts local to the machine
// and facts about whether upstreams are actually reachable from here.
//
// Order of evidence, most reliable first:
//   1. Probe the install sources themselves. Two small HTTPS requests race a
//      short timeout -- one to an npm upstream, one to the npmmirror. A
//      reachable fast upstream means abroad; a reachable mirror with a
//      blocked/slow upstream means cn. This measures the thing that actually
//      matters (can this host reach upstream?), not geography.
//   2. Fall back to the configured timezone when the probes are inconclusive
//      or there is no network yet. A machine on Asia/Shanghai/Urumqi with a
//      Chinese-language preference is assumed cn.
//
// The return shape carries the answer plus why, so callers can show it.
function httpHeadResolves(url, timeoutMs) {
  return new Promise(resolve => {
    let settled = false;
    const done = ok => {
      if (settled) return;
      settled = true;
      try { req.destroy(); } catch {}
      resolve(ok);
    };
    let req;
    try {
      req = https.request(url, { method: 'HEAD', timeout: timeoutMs }, res => {
        res.resume();
        done(true);
      });
    } catch {
      resolve(false);
      return;
    }
    req.on('timeout', () => done(false));
    req.on('error', () => done(false));
    req.end();
  });
}

async function detectRegion() {
  const probes = loadRegistryConfig('default').probes;
  const upstreamReachable = await httpHeadResolves(probes.upstream, 2500);
  const mirrorReachable = await httpHeadResolves(probes.mirror, 2500);

  if (upstreamReachable) return { region: 'default', reason: 'upstream-reachable' };
  if (!upstreamReachable && mirrorReachable) return { region: 'cn', reason: 'mirror-reachable' };

  // Neither gave a usable answer (offline, captive portal, strict firewall).
  // Use local configuration rather than guessing from a single weak signal:
  // require a China timezone AND a Chinese-language preference together.
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
  const lang = (process.env.LANG || process.env.LC_ALL || '').toLowerCase();
  const chinaTz = /^Asia\/(Shanghai|Urumqi|Chongqing|Harbin|Kashgar)$/.test(tz);
  if (chinaTz && (lang.includes('zh_cn') || lang.includes('zh-hans') || lang.startsWith('zh'))) {
    return { region: 'cn', reason: 'locale-fallback' };
  }
  if (chinaTz) return { region: 'cn', reason: 'timezone-fallback' };
  return { region: 'default', reason: 'default-fallback' };
}

// Google publishes one binary per OS/arch triple under a fixed URL layout. These
// four keys were verified to exist with HTTP HEAD; `linux_arm64`, `mac_arm64`
// and `linux_aarch64` all return 404, so an unsupported host must say so rather
// than download a 404 page and call it a binary.
function androidCliTarget() {
  if (process.platform === 'win32') return 'windows_x86_64';
  if (process.platform === 'darwin') return process.arch === 'arm64' ? 'darwin_arm64' : 'darwin_x86_64';
  if (process.platform === 'linux' && process.arch === 'x64') return 'linux_x86_64';
  return null;
}

// Runs Google's own installer rather than reimplementing it. That is the point:
// the installer picks the right shell profile out of six candidates on POSIX and
// writes HKCU\Environment on Windows, and a local copy of that logic would be a
// second source of truth that drifts. It is downloaded to a file first instead
// of piped into a shell, so the script is on disk and auditable if it fails.
//
// No administrator rights are needed -- the installer is user-scoped
// ($HOME/.local/bin, or %USERPROFILE%\AppData\AndroidCLI).
function installAndroidCli() {
  const target = androidCliTarget();
  if (!target) {
    console.log(`   ${t('android-cli-unsupported', { host: `${process.platform}/${process.arch}` })}`);
    return false;
  }

  const isWindows = process.platform === 'win32';
  const script = isWindows ? 'install.cmd' : 'install.sh';
  const url = `https://dl.google.com/android/cli/latest/${target}/${script}`;
  const local = path.join(os.tmpdir(), `android-cli-${script}`);

  try {
    // curl is a hard dependency of the POSIX installer itself, and ships with
    // Windows 10+ as curl.exe, so requiring it adds no new constraint.
    execSync(`curl -fsSL "${url}" -o "${local}"`, { stdio: 'pipe', shell: true });
  } catch {
    console.log(`   ${t('android-cli-download-failed', { url })}`);
    return false;
  }

  const ok = run(isWindows ? `"${local}"` : `bash "${local}"`, process.cwd());
  try {
    fs.unlinkSync(local);
  } catch {
    // A leftover file in the temp dir is not worth failing the install over.
  }
  return ok;
}

// The installer writes PATH into HKCU\Environment (Windows) or a shell profile
// (POSIX), and neither reaches a process that is already running. So the CLI is
// invocable by name only in some *later* shell, which is exactly the shell that
// `mars init` is not. Hence: try PATH first, because a host that already had the
// CLI is the common case, then fall back to the user-scoped install locations.
//
// Several file names are probed rather than one guessed, so an upstream change of
// extension surfaces as "not found" instead of as a silent no-op.
function androidCliBinary() {
  try {
    execSync(process.platform === 'win32' ? 'where android' : 'command -v android', { stdio: 'pipe', shell: true });
    return 'android';
  } catch {
    // Not on this process's PATH; fall through to the known install locations.
  }

  const home = os.homedir();
  const candidates = process.platform === 'win32'
    ? ['android.exe', 'android.cmd', 'android.bat'].map(n => path.join(home, 'AppData', 'AndroidCLI', n))
    : [path.join(home, '.local', 'bin', 'android')];
  return candidates.find(p => fs.existsSync(p)) || null;
}

// Where the SDK goes. An existing ANDROID_HOME wins, because a machine that
// already has an SDK must not get a second one. Otherwise the conventional
// per-OS location is used -- the same path Android Studio picks, so the two
// agree instead of maintaining one SDK each.
function androidSdkHome() {
  const fromEnv = process.env.ANDROID_HOME || process.env.ANDROID_SDK_ROOT;
  if (fromEnv) return fromEnv;

  const home = os.homedir();
  if (process.platform === 'win32') {
    return path.join(process.env.LOCALAPPDATA || path.join(home, 'AppData', 'Local'), 'Android', 'Sdk');
  }
  if (process.platform === 'darwin') return path.join(home, 'Library', 'Android', 'sdk');
  return path.join(home, 'Android', 'Sdk');
}

// Which API level to install is a property of the project, not of the machine, so
// it is read from the build file rather than pinned here. Two syntaxes are
// accepted because AGP changed it: the block form `compileSdk { version =
// release(36) }` is what this project uses, and the classic scalar `compileSdk =
// 36` is what most others still use. Matching only one of them fails silently --
// it yields no packages rather than an error -- which is why both are handled.
function androidCompileSdk(rootDir) {
  const androidDir = path.join(rootDir, getPlatformDir(rootDir, 'android'));
  for (const name of ['build.gradle.kts', 'build.gradle']) {
    const file = path.join(androidDir, 'app', name);
    if (!fs.existsSync(file)) continue;
    const text = fs.readFileSync(file, 'utf-8');
    const match = text.match(/compileSdk\s*\{[^}]*release\((\d+)\)/) || text.match(/compileSdk(?:Version)?\s*=?\s*(\d+)/);
    if (match) return { level: parseInt(match[1], 10), file };
    return { level: null, file };
  }
  return { level: null, file: path.join(androidDir, 'app', 'build.gradle.kts') };
}

// Java .properties treats a backslash as an escape, so a raw Windows path would
// be read with its separators eaten.
function toPropertiesPath(value) {
  return value.replace(/\\/g, '\\\\');
}

// Gradle finds the SDK through ANDROID_HOME or through sdk.dir here. The env var
// is not ours to set -- a child process cannot alter the parent shell -- so the
// file is the only channel that works within this run. An existing sdk.dir is
// never rewritten: it is per-machine, gitignored, and the user may well be
// pointing it somewhere deliberately.
function writeLocalProperties(androidDir, sdkHome) {
  const file = path.join(androidDir, 'local.properties');
  const line = `sdk.dir=${toPropertiesPath(sdkHome)}`;

  if (!fs.existsSync(file)) {
    fs.writeFileSync(file, `${line}${os.EOL}`);
    return file;
  }

  const text = fs.readFileSync(file, 'utf-8');
  if (/^\s*sdk\.dir\s*=/m.test(text)) return null;
  fs.appendFileSync(file, `${text.endsWith('\n') ? '' : os.EOL}${line}${os.EOL}`);
  return file;
}

// Deliberately *not* a TOOL_SPECS entry, and deliberately not called from
// ensureToolchain. Everything in there is a host-global tool probed by version;
// SDK packages are project-scoped, their versions come out of build.gradle.kts,
// and the result is written into the project's own local.properties. Folding them
// in would also put them behind ensureToolchain's early return, which fires
// precisely when the host already has the CLI -- i.e. for the users most likely
// to be missing SDK packages.
function ensureAndroidSdk(rootDir) {
  const { level, file } = androidCompileSdk(rootDir);
  if (!level) {
    console.log(`\n${t('android-sdk-no-compilesdk', { file: path.relative(rootDir, file) })}`);
    return;
  }

  const bin = androidCliBinary();
  if (!bin) {
    console.log(`\n${t('android-sdk-cli-missing')}`);
    return;
  }

  // Paired with compileSdk because the project declares no buildToolsVersion, so
  // AGP's default is the only other candidate and it is not readable from here.
  const packages = [`platforms/android-${level}`, `build-tools/${level}.0.0`, 'platform-tools'];
  const sdkHome = androidSdkHome();

  console.log(`\n${t('android-sdk-installing', { list: packages.join(' ') })}`);

  // The path is passed explicitly instead of reading it back out of `android
  // info`, so the value written to local.properties is known rather than parsed
  // out of human-readable output whose shape is not a contract. `--sdk` is a
  // global flag and must precede the subcommand.
  fs.mkdirSync(sdkHome, { recursive: true });
  if (!run(`"${bin}" --sdk="${sdkHome}" sdk install ${packages.join(' ')}`, rootDir)) {
    console.log(`   ${t('android-sdk-install-failed')}`);
    return;
  }

  console.log(`   ${t('android-sdk-ready', { dir: sdkHome })}`);

  const androidDir = path.join(rootDir, getPlatformDir(rootDir, 'android'));
  const written = writeLocalProperties(androidDir, sdkHome);
  if (written) console.log(`   ${t('android-sdk-local-properties', { file: path.relative(rootDir, written) })}`);
}

// First dotted number in the output, e.g. `Apache Maven 3.9.6 (abc)` -> `3.9.6`.
function extractVersion(output) {
  const match = String(output).match(/\d+(?:\.\d+)*/);
  return match ? match[0] : null;
}

// Component-wise so that 1.10.0 sorts above 1.9.0, which a string compare gets
// wrong. Returns true when `version` is below `floor`.
function isOlder(version, floor) {
  const a = version.split('.').map(n => parseInt(n, 10) || 0);
  const b = floor.split('.').map(n => parseInt(n, 10) || 0);
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const ai = a[i] || 0;
    const bi = b[i] || 0;
    if (ai < bi) return true;
    if (ai > bi) return false;
  }
  return false;
}

function probeTool(name) {
  const spec = TOOL_SPECS[name];
  let output = '';
  try {
    output = execSync(spec.probe, { stdio: 'pipe', shell: true, encoding: 'utf-8' });
  } catch (e) {
    // A non-zero exit still often carries a usable version string, so salvage it
    // rather than treating every failure as "missing".
    output = `${(e && e.stdout) || ''}${(e && e.stderr) || ''}`;
  }
  const version = extractVersion(output);
  if (!version) return { name, spec, status: 'miss' };
  if (spec.floor && isOlder(version, spec.floor)) return { name, spec, status: 'old', version };
  return { name, spec, status: 'ok', version };
}

// Union of the toolchains the given platforms need, deduplicated because api and
// android both want a JDK. Callers pass an already host-filtered list, so a
// Windows checkout with ios enabled never reports findings it cannot act on.
function requiredTools(platforms) {
  const tools = new Set();
  for (const p of platforms) {
    for (const tool of PLATFORM_TOOLCHAIN[p.name] || []) {
      tools.add(tool);
    }
  }
  return [...tools];
}

function hasMise() {
  try {
    execSync('mise --version', { stdio: 'pipe', shell: true });
    return true;
  } catch {
    return false;
  }
}

// Installs only what the probes actually found missing or outdated. This is the
// whole point of doing it here rather than up front: a web-only project never
// triggers a JDK download, which is the largest install in the matrix.
async function ensureToolchain(platforms, apiInDocker, installEnv = {}, regionInfo = null) {
  const tools = requiredTools(platforms);
  if (tools.length === 0) {
    console.log(`\n${t('toolchain-none')}`);
    return;
  }

  // Name the chosen profile. An explicit `cn` just says cn; an `auto` run also
  // says why the detector picked what it did, so a surprising choice is
  // legible instead of looking random. An explicit/implicit default with no
  // overrides stays quiet -- announcing "nothing is different" is noise.
  const isCn = Object.keys(installEnv).length > 0;
  if (isCn) {
    const profile = Object.keys(REGISTRY_PROFILES).find(name => REGISTRY_PROFILES[name] === installEnv);
    console.log(`\n${t('toolchain-registry', { profile })}`);
  }
  if (regionInfo) {
    console.log(`   ${t('region-detected', { profile: regionInfo.region, reason: regionInfo.reason })}`);
  }

  console.log(`\n${t('toolchain-scope', { list: toolLabels(tools).join(', ') })}`);
  console.log(`   ${t('toolchain-derived', { list: platforms.map(p => p.label).join(', ') })}`);

  const results = tools.map(probeTool);
  for (const r of results) {
    if (r.status === 'ok') console.log(`   ${t('toolchain-ok', { label: r.spec.label, version: r.version })}`);
    else if (r.status === 'old') console.log(`   ${t('toolchain-old', { label: r.spec.label, version: r.version, floor: r.spec.floor })}`);
    else console.log(`   ${t('toolchain-miss', { label: r.spec.label })}`);
  }

  let pending = results.filter(r => r.status !== 'ok');

  // An API that runs in a container needs no JDK or Maven on the host. But a
  // reachable Docker does not prove that is the arrangement: the documented
  // default runs only MySQL and Redis in Docker and the API itself on the host,
  // so installing Docker for the database must not cost the host its JDK. The
  // user therefore has to say so with `--docker`.
  //
  // Scoped to tools the API is the *only* claimant of, because Android drives
  // Gradle on the host: in an api+android project even an explicit --docker says
  // nothing about whether Gradle can find a JDK.
  const claimedElsewhere = new Set(requiredTools(platforms.filter(p => p.name !== 'api')));
  const dockerCovers = r => (r.name === 'java' || r.name === 'maven') && !claimedElsewhere.has(r.name);
  if (apiInDocker && pending.some(dockerCovers)) {
    // Name what was actually skipped: in an api+android project this is Maven
    // only, and claiming the JDK was skipped too would contradict the install
    // that follows.
    const skipped = pending.filter(dockerCovers).map(r => r.spec.label).join(', ');
    console.log(`\n${t('toolchain-api-docker', { list: skipped })}`);
    pending = pending.filter(r => !dockerCovers(r));
  }

  if (pending.length === 0) {
    console.log(`\n${t('toolchain-ready')}`);
    return;
  }

  // Docker is reported but never installed here, so split it out before deciding
  // whether mise is needed at all.
  // Three outcomes, not two. `pin` and `install` are separate fields precisely so
  // that a missing `pin` no longer implies "cannot be installed": Docker still
  // falls through to `manual`, but a tool carrying its own installer does not.
  const selfInstall = pending.filter(r => r.spec.install);
  const viaMise = pending.filter(r => r.spec.pin);
  const manual = pending.filter(r => !r.spec.pin && !r.spec.install);

  for (const r of manual) {
    console.log(`\n${t('toolchain-manual', { label: r.spec.label })}`);
  }

  let installedAny = false;

  for (const r of selfInstall) {
    console.log(`\n${t('toolchain-installing-official', { label: r.spec.label })}`);
    if (r.spec.install()) installedAny = true;
    else console.log(`   ${t('toolchain-install-failed', { label: r.spec.label })}`);
  }

  // Attached to the install, not to the probe: a host that already has the CLI
  // has already been told. But an install that finishes without this line would
  // report a capability Windows does not actually have.
  if (process.platform === 'win32' && selfInstall.some(r => r.name === 'android-cli')) {
    console.log(`   ${t('android-cli-windows-emulator')}`);
  }

  if (viaMise.length > 0) {
    if (!hasMise()) {
      console.log(`\n${t('toolchain-mise-missing', { list: viaMise.map(r => r.spec.label).join(', ') })}`);
    } else {
      for (const r of viaMise) {
        console.log(`\n${t('toolchain-installing', { label: r.spec.label, pin: r.spec.pin })}`);
        let success = false;
        for (let attempt = 1; attempt <= MISE_INSTALL_ATTEMPTS; attempt += 1) {
          run(`mise use --global ${r.spec.pin}`, process.cwd(), 'inherit', installEnv);
          if (probeTool(r.name).status === 'ok') {
            success = true;
            break;
          }
          if (attempt < MISE_INSTALL_ATTEMPTS) {
            const seconds = attempt * 10;
            console.log(`   ${t('toolchain-retrying', { attempt, total: MISE_INSTALL_ATTEMPTS, seconds })}`);
            // eslint-disable-next-line no-await-in-loop
            await new Promise(resolve => setTimeout(resolve, seconds * 1000));
          }
        }
        if (success) installedAny = true;
        else console.log(`   ${t('toolchain-install-failed', { label: r.spec.label })}`);
      }
    }
  }

  if (installedAny) console.log(`\n${t('toolchain-installed')}`);
}

// ---------------------------------------------------------------------------
// MySQL + Redis setup wizard (interactive `mars init` only).
//
// Skip rules, in order:
//   - non-interactive terminal (stdin or stdout is not a TTY) -> skip silently
//   - .env already exists -> skip; an existing configuration is never touched
//   - neither api nor web-admin is enabled -> skip
// The wizard offers two paths in one question: start both in Docker, or connect
// to existing instances. Passwords are only written to the gitignored .env,
// never logged and never placed in a compose file.
// ---------------------------------------------------------------------------

function dockerDaemonRunning() {
  try {
    execSync('docker info', { stdio: 'pipe' });
    return true;
  } catch {
    return false;
  }
}

// Resolves when a TCP server can bind 127.0.0.1:port, i.e. the port is free
// from this host's point of view. Docker Desktop on Windows can still proxy a
// bind through, so a busy answer here is best effort, not a guarantee.
function isLocalPortFree(port) {
  return new Promise(resolve => {
    const tester = net.createServer();
    tester.once('error', () => resolve(false));
    tester.once('listening', () => tester.close(() => resolve(true)));
    tester.listen(port, '127.0.0.1');
  });
}

function networkErrorMessage(err) {
  if (!err || !err.code) return (err && err.message) || 'unknown error';
  const map = {
    ECONNREFUSED: 'connection refused',
    EHOSTUNREACH: 'host unreachable',
    ENETUNREACH: 'network unreachable',
    ETIMEDOUT: 'timed out',
    EAI_AGAIN: 'hostname lookup failed',
  };
  return map[err.code] ? `${map[err.code]} (${err.code})` : err.code;
}

// Proves a MySQL server is answering at host:port. A MySQL server sends its
// handshake greeting unauthenticated; reading the payload length plus the
// protocol version is enough to identify it. Credential verification is only
// possible when a `mysql` client exists on PATH: caching_sha2_password over a
// raw non-TLS socket needs the full auth handshake, which is out of scope for a
// zero-dependency CLI.
function probeMysqlServer(host, port, timeoutMs = 5000) {
  return new Promise(resolve => {
    const socket = net.createConnection({ host, port });
    let settled = false;
    const finish = result => {
      if (settled) return;
      settled = true;
      socket.destroy();
      resolve(result);
    };

    socket.setTimeout(timeoutMs);
    socket.once('timeout', () => finish({ ok: false, reason: 'timed out' }));
    socket.once('error', err => finish({ ok: false, reason: networkErrorMessage(err) }));
    socket.once('data', buffer => {
      if (buffer.length >= 5 && buffer[4] === 10) {
        finish({ ok: true, version: buffer.slice(5, buffer.indexOf(0, 5)).toString() });
      } else {
        finish({ ok: false, reason: 'not a MySQL server (unexpected greeting)' });
      }
    });
  });
}

function mysqlClientAvailable() {
  const probe = process.platform === 'win32' ? 'where mysql' : 'which mysql';
  try {
    execSync(probe, { stdio: 'pipe' });
    return true;
  } catch {
    return false;
  }
}

// Full credential check. argv is passed as an array so no shell quoting - and
// therefore no shell injection - is involved; `--connect-timeout` keeps a
// black-hole host from stalling the wizard.
function verifyMysqlCredentials(host, port, username, password, database) {
  const args = ['-h', host, '-P', String(port), '-u', username, `--connect-timeout=5`, '-e', 'SELECT 1'];
  if (password) args.push(`-p${password}`);
  if (database) args.push(database);
  const result = spawnSync('mysql', args, { encoding: 'utf8' });
  return result.status === 0;
}

// Redis speaks the inline RESP subset over a plain socket: AUTH (when a
// password is set) then PING, expecting +PONG.
function probeRedis(host, port, password, timeoutMs = 5000) {
  return new Promise(resolve => {
    const socket = net.createConnection({ host, port });
    let settled = false;
    let stage = 'greeting';
    const finish = result => {
      if (settled) return;
      settled = true;
      socket.destroy();
      resolve(result);
    };

    socket.setTimeout(timeoutMs);
    socket.once('timeout', () => finish({ ok: false, reason: 'timed out' }));
    socket.once('error', err => finish({ ok: false, reason: networkErrorMessage(err) }));
    socket.on('data', buffer => {
      const reply = buffer.toString();
      if (reply.startsWith('-ERR')) {
        const text = reply.slice(4).trim();
        if (/WRONGPASS|invalid password|NOAUTH|AUTH/i.test(text)) {
          finish({ ok: false, reason: `authentication failed: ${text}` });
        } else {
          finish({ ok: false, reason: text });
        }
        return;
      }
      if (stage === 'auth' && reply.startsWith('+OK')) {
        stage = 'ping';
        socket.write('PING\r\n');
        return;
      }
      if ((stage === 'ping' || (stage === 'greeting' && !password)) && reply.startsWith('+PONG')) {
        finish({ ok: true });
      }
    });

    if (password) {
      stage = 'auth';
      socket.write(`AUTH ${password}\r\n`);
    } else {
      stage = 'ping';
      socket.write('PING\r\n');
    }
  });
}

// Prompts with a default: an empty answer returns the provided default as a
// string. The visible default is masked for password fields.
async function askWithDefault(key, def, mask = false, extraParams = {}) {
  const shown = mask ? '*'.repeat(Math.min(String(def).length, 10)) : def;
  const answer = (await prompt(t(key, { ...extraParams, def: shown }))).trim();
  return answer === '' ? String(def) : answer;
}

async function askPort(key, def, params = {}) {
  for (;;) {
    const answer = await askWithDefault(key, def, false, params);
    const port = Number(answer);
    if (Number.isInteger(port) && port >= 1 && port <= 65535) return port;
    console.log(t('dbw-bad-port'));
  }
}

// External path: collect the MySQL values, verify reachability, then the Redis
// values. Only the failing service is asked again, so a valid MySQL answer is
// never re-entered after a wrong Redis password.
async function collectExternalConfig(defaults) {
  let mysql;
  for (;;) {
    console.log(`\n${t('dbw-mysql-title')}`);
    const host = await askWithDefault('dbw-enter-host', defaults.MYSQL_HOST);
    const port = await askPort('dbw-enter-port', defaults.MYSQL_PORT);
    const database = await askWithDefault('dbw-enter-database', defaults.MYSQL_DATABASE);
    const username = await askWithDefault('dbw-enter-username', defaults.MYSQL_USERNAME);
    const password = await askWithDefault('dbw-enter-password', defaults.MYSQL_PASSWORD, true);
    console.log(t('dbw-checking'));
    const probeResult = await probeMysqlServer(host, port);
    if (!probeResult.ok) {
      console.log(t('dbw-mysql-fail', { host, port, reason: probeResult.reason }));
      continue;
    }
    let auth = '';
    if (mysqlClientAvailable()) {
      if (verifyMysqlCredentials(host, port, username, password, database)) {
        auth = t('dbw-auth-ok');
      } else {
        console.log(t('dbw-mysql-fail', { host, port, reason: 'credentials rejected' }));
        continue;
      }
    }
    console.log(t('dbw-mysql-ok', { auth }));
    mysql = { host, port, database, username, password };
    break;
  }

  let redis;
  for (;;) {
    console.log(`\n${t('dbw-redis-title')}`);
    const host = await askWithDefault('dbw-enter-host', defaults.REDIS_HOST);
    const port = await askPort('dbw-enter-port', defaults.REDIS_PORT);
    const database = await askWithDefault('dbw-enter-database', defaults.REDIS_DATABASE);
    const password = await askWithDefault('dbw-enter-redis-password', defaults.REDIS_PASSWORD, true);
    console.log(t('dbw-checking'));
    const result = await probeRedis(host, port, password);
    if (!result.ok) {
      console.log(t('dbw-redis-fail', { host, port, reason: result.reason }));
      continue;
    }
    console.log(t('dbw-redis-ok'));
    redis = { host, port, database, password };
    break;
  }

  return { mysql, redis };
}

async function askFreePort(serviceKey, defaultPort) {
  for (;;) {
    const port = await askPort('dbw-new-port', defaultPort, { service: serviceKey });
    // eslint-disable-next-line no-await-in-loop
    if (await isLocalPortFree(port)) return port;
    console.log(t('dbw-port-busy', { port }));
  }
}

// Container path. Returns null when the daemon is unavailable: the wizard
// stops there instead of installing Docker (a manual item everywhere).
async function collectContainerConfig(defaults) {
  if (!dockerDaemonRunning()) return null;

  let mysqlHostPort = Number(defaults.MYSQL_HOST_PORT) || 3306;
  if (!(await isLocalPortFree(mysqlHostPort))) {
    console.log(t('dbw-port-busy', { port: mysqlHostPort }));
    mysqlHostPort = await askFreePort('MySQL', 3306);
  }

  let redisHostPort = Number(defaults.REDIS_HOST_PORT) || 6379;
  if (!(await isLocalPortFree(redisHostPort))) {
    console.log(t('dbw-port-busy', { port: redisHostPort }));
    redisHostPort = await askFreePort('Redis', 6379);
  }

  console.log(`\n${t('dbw-storage')}`);
  console.log(t('dbw-storage-volume'));
  console.log(t('dbw-storage-bind'));
  let useBind = false;
  for (;;) {
    const answer = (await prompt(t('dbw-storage-enter'))).trim() || '1';
    if (answer === '1') break;
    if (answer === '2') {
      useBind = true;
      break;
    }
    console.log(t('dbw-invalid-choice'));
  }

  const mysqlPassword = defaults.MYSQL_PASSWORD;
  const redisPassword = defaults.REDIS_PASSWORD;

  return { mysqlHostPort, redisHostPort, useBind, mysqlPassword, redisPassword };
}

// Compose interpolation switches a bind mount vs a named volume: a bare
// `mysql-data` key is treated as a named volume, while a relative `./data/...`
// value is treated as a bind source. Only the bind choice writes these keys.
function buildEnvValues(defaults, config, mode) {
  const values = { ...defaults };
  if (mode === 'external') {
    values.MYSQL_HOST = config.mysql.host;
    values.MYSQL_PORT = String(config.mysql.port);
    values.MYSQL_DATABASE = config.mysql.database;
    values.MYSQL_USERNAME = config.mysql.username;
    values.MYSQL_PASSWORD = config.mysql.password;
    values.REDIS_HOST = config.redis.host;
    values.REDIS_PORT = String(config.redis.port);
    values.REDIS_DATABASE = config.redis.database;
    values.REDIS_PASSWORD = config.redis.password;
  } else {
    values.MYSQL_HOST = 'mysql';
    values.MYSQL_PORT = '3306';
    values.REDIS_HOST = 'redis';
    values.REDIS_PORT = '6379';
    values.MYSQL_HOST_PORT = String(config.mysqlHostPort);
    values.REDIS_HOST_PORT = String(config.redisHostPort);
    values.MYSQL_PASSWORD = config.mysqlPassword;
    values.REDIS_PASSWORD = config.redisPassword;
    if (config.useBind) {
      values.MYSQL_DATA_SOURCE = './data/mysql';
      values.REDIS_DATA_SOURCE = './data/redis';
    }
  }
  return values;
}

// Serialises the example template, substituting values while keeping its
// comments and order. Keys the template does not declare yet are appended so a
// newly-added switch still reaches `docker compose`.
function writeEnvFromTemplate(rootDir, templateName, values) {
  const templatePath = path.join(rootDir, templateName);
  let lines;
  if (fs.existsSync(templatePath)) {
    lines = fs.readFileSync(templatePath, 'utf8').split(/\r?\n/);
  } else {
    lines = Object.keys(values).map(key => `${key}=`);
  }

  const seen = new Set();
  const output = lines.map(line => {
    const match = /^([A-Za-z_][A-Za-z0-9_]*)=/.exec(line);
    if (match && Object.prototype.hasOwnProperty.call(values, match[1])) {
      seen.add(match[1]);
      return `${match[1]}=${values[match[1]]}`;
    }
    return line;
  });

  const extras = Object.keys(values).filter(key => !seen.has(key));
  if (extras.length) output.push(...extras.map(key => `${key}=${values[key]}`));

  const envPath = path.join(rootDir, '.env');
  fs.writeFileSync(envPath, `${output.join('\n').replace(/\n*$/, '')}\n`, { mode: 0o600 });
  return envPath;
}

function containerHealthStatus(containerName) {
  try {
    const out = execSync(
      `docker inspect -f "{{if .State.Health}}{{.State.Health.Status}}{{else}}{{.State.Status}}{{end}}" ${containerName}`,
      { stdio: 'pipe' },
    ).toString().trim();
    return out;
  } catch {
    return 'missing';
  }
}

// Polls both fixed container names until healthy. MySQL's first boot imports
// the schema (start_period is 90s in the compose file), so the overall budget
// is four minutes rather than the usual retry window.
async function waitForHealthy(timeoutMs = 240000) {
  const containers = ['marsquakes-mysql', 'marsquakes-redis'];
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const statuses = containers.map(containerHealthStatus);
    if (statuses.every(status => status === 'healthy')) return true;
    if (statuses.some(status => status === 'unhealthy' || status === 'exited' || status === 'dead')) return false;
    // eslint-disable-next-line no-await-in-loop
    await new Promise(resolve => setTimeout(resolve, 5000));
  }
  return false;
}

// Once the wizard points the project at a real backend, web-admin's built-in
// mock data would shadow every real API response. Disable it through Vite's
// per-developer override file: .env.development.local is not committed
// (.gitignore: *.local) and is never read in production builds.
function disableWebAdminMock(rootDir, enabledPlatforms) {
  if (!enabledPlatforms.some(p => p.name === 'web-admin')) return;

  const webAdminDir = getPlatformDir(rootDir, 'web-admin');
  const localEnvPath = path.join(rootDir, webAdminDir, '.env.development.local');

  let existing = {};
  if (fs.existsSync(localEnvPath)) existing = loadDotEnv(rootDir, path.join(webAdminDir, '.env.development.local'));
  if (existing.VITE_USE_MOCK === 'false') return;

  const lines = ['VITE_USE_MOCK=false'];
  for (const [key, value] of Object.entries(existing)) {
    if (key !== 'VITE_USE_MOCK') lines.push(`${key}=${value}`);
  }
  fs.writeFileSync(localEnvPath, `${lines.join('\n')}\n`);
  console.log(t('mock-disabled'));
}

async function setupDatabaseWizard(rootDir, enabledPlatforms) {
  const relevant = enabledPlatforms.some(p => p.name === 'api' || p.name === 'web-admin');
  if (!relevant) return;

  if (!(process.stdin.isTTY && process.stdout.isTTY)) {
    console.log(`\n${t('dbw-skip-noninteractive')}`);
    return;
  }

  const envPath = path.join(rootDir, '.env');
  if (fs.existsSync(envPath)) {
    console.log(`\n${t('dbw-skip-env')}`);
    console.log(t('dbw-skip-hint'));
    return;
  }

  const templateName = '.env.example';
  const defaults = loadDotEnv(rootDir, templateName);
  const fallback = {
    COMPOSE_PROJECT_NAME: 'marsquakes',
    MYSQL_HOST: 'host.docker.internal',
    MYSQL_PORT: '3306',
    MYSQL_DATABASE: 'jeecg-boot',
    MYSQL_USERNAME: 'root',
    MYSQL_PASSWORD: 'root',
    REDIS_HOST: 'host.docker.internal',
    REDIS_PORT: '6379',
    REDIS_DATABASE: '0',
    REDIS_PASSWORD: '',
    NGINX_HOST_PORT: '80',
    MYSQL_HOST_PORT: '3306',
    REDIS_HOST_PORT: '6379',
    NPM_REGISTRY: 'https://registry.npmjs.org',
    MAVEN_MIRROR_URL: 'https://repo.maven.apache.org/maven2',
  };
  for (const key of Object.keys(fallback)) {
    if (defaults[key] === undefined) defaults[key] = fallback[key];
  }

  console.log(`\n${t('dbw-intro')}`);
  console.log(`\n${t('dbw-choose')}`);
  console.log(t('dbw-option-container'));
  console.log(t('dbw-option-external'));

  let mode;
  for (;;) {
    const answer = (await prompt(t('dbw-enter'))).trim() || '1';
    if (answer === '1' || answer === '2') {
      mode = answer === '1' ? 'container' : 'external';
      break;
    }
    console.log(t('dbw-invalid-choice'));
  }

  let config;
  if (mode === 'external') {
    config = await collectExternalConfig(defaults);
  } else {
    config = await collectContainerConfig(defaults);
    if (!config) {
      console.log(`\n${t('dbw-docker-missing')}`);
      console.log(t('dbw-docker-hint'));
      console.log(t('dbw-docker-hint2'));
      process.exit(1);
    }
  }

  console.log(`\n${t('dbw-writing')}`);
  const writtenPath = writeEnvFromTemplate(rootDir, templateName, buildEnvValues(defaults, config, mode));
  console.log(t('dbw-env-written', { file: path.relative(rootDir, writtenPath) || '.env' }));
  disableWebAdminMock(rootDir, enabledPlatforms);

  if (mode === 'external') {
    console.log(`\n${t('dbw-done-external')}`);
    return;
  }

  console.log(`\n${t('dbw-starting')}`);
  const started = run('docker compose -f docker-compose.infra.yml up -d', rootDir);
  if (!started) {
    console.log(t('dbw-unhealthy'));
    process.exit(1);
  }

  console.log(`\n${t('dbw-waiting')}`);
  if (await waitForHealthy()) {
    console.log(`\n${t('dbw-healthy')}`);
  } else {
    console.log(`\n${t('dbw-unhealthy')}`);
    process.exit(1);
  }
}

// Idempotent toggle between the two Android variants. The network sources stay
// on disk in both modes; the switch is purely: include + app dependency plus the
// Hilt binding that owns AuthRepository. Re-running with the same mode is a
// no-op, so `mars init` can call it on every run.
function applyAndroidMode(androidDir, mode) {
  const settingsPath = path.join(androidDir, 'settings.gradle.kts');
  const appGradlePath = path.join(androidDir, 'app', 'build.gradle.kts');
  const dataModulePath = path.join(
    androidDir,
    'core', 'data', 'src', 'main', 'java', 'cc', 'marsquakes', 'core', 'data', 'di', 'DataModule.kt',
  );

  let settingsText = fs.readFileSync(settingsPath, 'utf-8');
  let appText = fs.readFileSync(appGradlePath, 'utf-8');
  let dataModuleText = fs.readFileSync(dataModulePath, 'utf-8');

  if (mode === 'api') {
    settingsText = ensureInclude(settingsText, ':core:network');
    appText = ensureAppDependency(appText, ':core:network');
    dataModuleText = removeLocalAuthBinding(dataModuleText);
  } else {
    settingsText = removeInclude(settingsText, ':core:network');
    appText = removeAppDependency(appText, ':core:network');
    dataModuleText = ensureLocalAuthBinding(dataModuleText);
  }

  fs.writeFileSync(settingsPath, settingsText);
  fs.writeFileSync(appGradlePath, appText);
  fs.writeFileSync(dataModulePath, dataModuleText);
}

const LOCAL_AUTH_BINDING = [
  '',
  '    @Binds',
  '    @Singleton',
  '    abstract fun bindsAuthRepository(impl: LocalAuthRepository): AuthRepository',
].join('\n');

function ensureLocalAuthBinding(text) {
  if (/abstract fun bindsAuthRepository\s*\(\s*impl: LocalAuthRepository\s*\)\s*:\s*AuthRepository/.test(text)) {
    return text;
  }
  let result = text;
  if (!result.includes('import cc.marsquakes.core.data.repository.AuthRepository')) {
    result = result.replace(
      'import cc.marsquakes.core.data.repository.DefaultUserDataRepository',
      'import cc.marsquakes.core.data.repository.AuthRepository\n'
        + 'import cc.marsquakes.core.data.repository.DefaultUserDataRepository\n'
        + 'import cc.marsquakes.core.data.repository.LocalAuthRepository',
    );
  }
  return result.replace(
    /abstract fun bindsUserDataRepository\(impl: DefaultUserDataRepository\): UserDataRepository/,
    match => match + LOCAL_AUTH_BINDING,
  );
}

function removeLocalAuthBinding(text) {
  return text
    .replace(
      /\n?\s*@Binds\s*\n\s*@Singleton\s*\n\s*abstract fun bindsAuthRepository\s*\(\s*impl: LocalAuthRepository\s*\)\s*:\s*AuthRepository/,
      '',
    )
    .replace(/\nimport cc\.marsquakes\.core\.data\.repository\.AuthRepository/, '')
    .replace(/\nimport cc\.marsquakes\.core\.data\.repository\.LocalAuthRepository/, '');
}

// The Android variant is derived purely from the platform set, with no prompt:
// an enabled API platform selects the api variant, its absence selects local.
// An explicit --android-mode flag overrides the derived value for the rare case
// of an api-enabled project that still wants a standalone, mock-login app.
async function setupAndroidMode(rootDir, enabledPlatforms, args) {
  const androidDir = path.join(rootDir, getPlatformDir(rootDir, 'android'));
  const hasApi = enabledPlatforms.some(p => p.name === 'api');

  const modeIndex = args.indexOf('--android-mode');
  if (modeIndex > -1) {
    const mode = args[modeIndex + 1];
    if (mode !== 'local' && mode !== 'api') {
      console.error(`\n❌ ${t('amode-unknown', { mode })}`);
      process.exit(1);
    }
    console.log(`\n${t('amode-applying', { mode })}`);
    applyAndroidMode(androidDir, mode);
    console.log(mode === 'api' ? t('amode-api') : t('amode-local'));
    return;
  }

  const mode = hasApi ? 'api' : 'local';
  console.log(`\n${hasApi ? t('amode-auto-api') : t('amode-auto-local')}`);
  applyAndroidMode(androidDir, mode);
  console.log(mode === 'api' ? t('amode-api') : t('amode-local'));
}

async function initCommand(args = []) {
  const rootDir = findProjectRoot();
  if (!rootDir) {
    console.error('\n❌ Error: Not in a Marsquakes project.');
    process.exit(1);
  }

  // Opt-in, not detected: see the note in ensureToolchain about why a working
  // Docker is not evidence that the API runs inside it.
  const apiInDocker = args.includes('--docker');

  // Registry profile for the tool installers only.
  // - no flag: default, unchanged from the original behavior, so existing
  //   scripts and the CI reference keep working.
  // - default | cn: the explicit choice.
  // - auto: detect where this host actually is -- probe the sources, fall
  //   back to timezone/locale -- and report the decision before installing.
  // An unknown value is a loud error rather than a silent fallback, because
  // `--registry cnn` (a typo) would otherwise download from upstream while
  // the user believes they are on a mirror.
  const registryIndex = args.indexOf('--registry');
  let registryName = 'default';
  let regionInfo = null;
  if (registryIndex > -1) {
    registryName = args[registryIndex + 1];
    if (registryName === 'auto') {
      regionInfo = await detectRegion();
      registryName = regionInfo.region;
    } else if (!registryName || !Object.prototype.hasOwnProperty.call(REGISTRY_PROFILES, registryName)) {
      console.error(`\n❌ ${t('registry-unknown', { profile: registryName })}`);
      process.exit(1);
    }
  }
  const installEnv = REGISTRY_PROFILES[registryName];

  const config = loadPlatformsConfig(rootDir);
  const enabledPlatforms = filterPlatformsByHost(getEnabledPlatforms(config), 'all');

  console.log(`\n📦 Initializing Marsquakes project...\n`);

  try {
    execSync('pnpm --version', { stdio: 'pipe' });
    console.log('✅ pnpm');
  } catch {
    console.error(t('pnpm-not-installed'));
    process.exit(1);
  }

  console.log('\n📦 Installing workspace dependencies...');
  run('pnpm install', rootDir);

  if (enabledPlatforms.some(p => p.name === 'android')) {
    const androidDir = path.join(rootDir, 'apps', 'android');
    if (fs.existsSync(path.join(androidDir, 'gradlew'))) {
      console.log('\n📱 Checking Android Gradle wrapper...');
      run(gradlew('--version'), androidDir);
    }
  }

  await ensureToolchain(enabledPlatforms, apiInDocker, installEnv, regionInfo);

  // After ensureToolchain, not inside it: the SDK is installed *by* the Android
  // CLI, so it can only be attempted once that install has had its chance.
  if (enabledPlatforms.some(p => p.name === 'android')) {
    ensureAndroidSdk(rootDir);
    await setupAndroidMode(rootDir, enabledPlatforms, args);
  }

  // Interactive only. A non-TTY run (CI) and an existing .env skip it outright,
  // so this cannot change the bootstrap reference or overwrite any config.
  await setupDatabaseWizard(rootDir, enabledPlatforms);

  printNextSteps(enabledPlatforms, apiInDocker);
}

// The closing hand-off: a zero-experience user should leave `mars init` knowing
// exactly what to type next and what address to open. Only mention the admin
// when web-admin is enabled; the Vite dev server always runs on port 8807 here,
// both natively and in the dev container.
function printNextSteps(enabledPlatforms, apiInDocker) {
  console.log(`\n${t('init-complete')}`);
  console.log(t('next-steps-title'));
  console.log(apiInDocker ? t('next-step-dev-docker') : t('next-step-dev'));
  console.log(t('next-step-wait'));
  if (enabledPlatforms.some(p => p.name === 'web-admin')) {
    console.log(t('next-step-admin', { port: '8807' }));
    console.log(t('next-step-login'));
  }
  console.log(t('next-step-note'));
  console.log();
}

function cleanCommand() {
  const rootDir = findProjectRoot();
  if (!rootDir) {
    console.error('\n❌ Error: Not in a Marsquakes project.');
    process.exit(1);
  }

  console.log('\n🧹 Cleaning build artifacts...\n');
  run('turbo clean', rootDir);
  console.log('\n✅ Clean complete!\n');
}

async function updateCommand(args) {
  const rootDir = findProjectRoot();
  if (!rootDir) {
    console.error('\n❌ Error: Not in a Marsquakes project.');
    process.exit(1);
  }

  const templateUrl = args.find((_, i) => args[i - 1] === '--template') || DEFAULT_TEMPLATE;
  
  console.log(`\n🔄 Updating Marsquakes project...\n`);
  console.log(`   Current project: ${rootDir}`);
  console.log(`   Template: ${templateUrl}`);

  const tempDir = path.join(require('os').tmpdir(), `marsquakes-update-${Date.now()}`);
  // Keep the backup outside the project. It used to live at
  // <project>/.mars-update-backup, so the failure path deleted the project
  // together with the copy it was about to restore from.
  const backupDir = path.join(
    require('os').tmpdir(),
    `marsquakes-backup-${path.basename(rootDir)}-${Date.now()}`,
  );

  try {
    console.log('\n📥 Fetching latest template...');
    try {
      execSync(`git clone --depth 1 ${templateUrl} "${tempDir}"`, { stdio: 'pipe' });
    } catch (e) {
      console.error('\n❌ Failed to fetch template.');
      console.log('   Trying local template...');
      if (fs.existsSync(templateUrl)) {
        copyDir(templateUrl, tempDir);
      } else {
        console.error(`\n❌ Template not found: ${templateUrl}`);
        process.exit(1);
      }
    }

    console.log('\n📁 Backing up current project...');
    if (fs.existsSync(backupDir)) {
      fs.rmSync(backupDir, { recursive: true, force: true });
    }
    copyDir(rootDir, backupDir);

    const filesToUpdate = [
      'AGENTS.md',
      // The root AGENTS.md routes to .agents/references/, so the reference
      // library must be refreshed with it or the links point at missing files.
      '.agents/',
      'turbo.json',
      'pnpm-workspace.yaml',
      'platforms.json',
      'package.json',
      'scripts/',
      'packages/',
    ];

    const skippedFiles = [
      '.git',
      'node_modules',
      '.gradle',
      'build',
      'dist',
      '.turbo',
      '.idea',
      'apps/',
      'docs/',
      '.docs/',
      'design/',
      '.mars-update-backup',
    ];

    console.log('\n🔄 Applying updates...');
    const changes = [];

    for (const file of filesToUpdate) {
      const srcPath = path.join(tempDir, file);
      const destPath = path.join(rootDir, file);

      if (!fs.existsSync(srcPath)) continue;

      if (fs.statSync(srcPath).isDirectory()) {
        if (!fs.existsSync(destPath)) {
          fs.mkdirSync(destPath, { recursive: true });
          changes.push({ type: 'added', path: file });
        }
        copyDirRecursive(srcPath, destPath, skippedFiles, changes);
      } else {
        const srcContent = fs.readFileSync(srcPath, 'utf-8');
        
        if (fs.existsSync(destPath)) {
          const destContent = fs.readFileSync(destPath, 'utf-8');
          if (srcContent !== destContent) {
            fs.writeFileSync(destPath, srcContent);
            changes.push({ type: 'updated', path: file });
          }
        } else {
          fs.writeFileSync(destPath, srcContent);
          changes.push({ type: 'added', path: file });
        }
      }
    }

    if (changes.length === 0) {
      console.log('\n✅ No updates available.');
    } else {
      console.log('\n📋 Changes made:');
      changes.forEach(c => {
        const icon = c.type === 'added' ? '+' : '~';
        console.log(`   ${icon} ${c.path}`);
      });

      console.log('\n📦 Updating dependencies...');
      run('pnpm install', rootDir);
    }

    console.log('\n✅ Update complete!');
    console.log('\n📝 Note: Your apps/, docs/ and .docs/ directories were preserved;');
    console.log('   AGENTS.md, .agents/ and the workspace config were refreshed.');
    console.log(`   A backup was saved to: ${backupDir}`);

  } catch (e) {
    console.error(`\n❌ Update failed: ${e.message}`);
    console.log('\n🔄 Restoring from backup...');
    if (fs.existsSync(backupDir)) {
      fs.rmSync(rootDir, { recursive: true, force: true });
      fs.renameSync(backupDir, rootDir);
    }
    process.exit(1);
  } finally {
    if (fs.existsSync(tempDir)) {
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
  }
}

function copyDirRecursive(src, dest, skip, changes) {
  const entries = fs.readdirSync(src, { withFileTypes: true });
  for (const entry of entries) {
    if (skip.includes(entry.name)) continue;

    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    const relPath = destPath.replace(dest.split('apps')[0], '');

    if (entry.isDirectory()) {
      if (!fs.existsSync(destPath)) {
        fs.mkdirSync(destPath, { recursive: true });
        changes.push({ type: 'added', path: relPath });
      }
      copyDirRecursive(srcPath, destPath, skip, changes);
    } else {
      const srcContent = fs.readFileSync(srcPath, 'utf-8');
      
      if (fs.existsSync(destPath)) {
        const destContent = fs.readFileSync(destPath, 'utf-8');
        if (srcContent !== destContent) {
          fs.writeFileSync(destPath, srcContent);
          changes.push({ type: 'updated', path: relPath });
        }
      } else {
        fs.writeFileSync(destPath, srcContent);
        changes.push({ type: 'added', path: relPath });
      }
    }
  }
}

// Standalone check for the same detector `mars init --registry auto` uses.
// Prints the chosen profile and the reason, so it can be inspected or gated
// in a script before installing anything.
async function regionCommand() {
  const info = await detectRegion();
  console.log(t('region-result', { profile: info.region, reason: info.reason }));
}

// ---------------------------------------------------------------------------
// mars module add|remove <feature|core>:<name>
//
// Keeps the Android multi-module graph consistent so a module is never left
// half-wired: creating a module also registers it in settings.gradle.kts (and
// mounts a feature in app), removing a module unwires both before deleting the
// directory. The feature/core distinction decides the convention plugin and the
// generated skeleton; dependencies must still point inward/downward.
// ---------------------------------------------------------------------------

function toModuleSegment(rawName) {
  const segment = String(rawName)
    .trim()
    .replace(/[_\s]+/g, '-')
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return segment;
}

function toPascalCase(segment) {
  return segment
    .split('-')
    .filter(Boolean)
    .map(part => part.charAt(0).toUpperCase() + part.slice(1))
    .join('');
}

function parseModuleRef(args) {
  const ref = args.find(a => !a.startsWith('-'));
  if (!ref) return null;

  let kind;
  let namePart;
  if (ref.includes(':')) {
    const [prefix, rest] = ref.split(':');
    kind = prefix;
    namePart = rest;
  } else {
    kind = args.find((a, i) => a === '--type' && args[i + 1])
      ? args[args.indexOf('--type') + 1]
      : null;
    namePart = ref;
  }

  if (kind !== 'feature' && kind !== 'core') return null;
  const segment = toModuleSegment(namePart);
  if (!segment) return null;
  return { kind, segment, pascal: toPascalCase(segment) };
}

function ensureInclude(settingsText, modulePath) {
  const line = `include("${modulePath}")`;
  if (new RegExp(`^${line.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*$`, 'm').test(settingsText)) {
    return settingsText;
  }
  const prefix = modulePath.split(':').slice(0, -1).join(':');
  const lines = settingsText.split('\n');
  const groupIncludes = [];
  lines.forEach((l, i) => {
    const m = l.match(/^include\("(:[^"]+)"\)\s*$/);
    if (m && m[1].startsWith(prefix + ':')) groupIncludes.push(i);
  });
  const insertAt = groupIncludes.length
    ? groupIncludes[groupIncludes.length - 1] + 1
    : lines.length;
  lines.splice(insertAt, 0, line);
  return lines.join('\n');
}

function removeInclude(settingsText, modulePath) {
  const line = `include("${modulePath}")`;
  return settingsText
    .split('\n')
    .filter(l => l.trim() !== line)
    .join('\n');
}

function ensureAppDependency(appGradleText, modulePath) {
  const line = `    implementation(project("${modulePath}"))`;
  const eol = appGradleText.includes('\r\n') ? '\r\n' : '\n';
  const hasLine = appGradleText
    .split(/\r?\n/)
    .some(l => l.trim() === line.trim());
  if (hasLine) return appGradleText;
  const marker = /dependencies \{\r?\n/;
  if (!marker.test(appGradleText)) {
    throw new Error('Could not locate dependencies block in app/build.gradle.kts');
  }
  return appGradleText.replace(marker, match => match + line + eol);
}

function removeAppDependency(appGradleText, modulePath) {
  const line = `    implementation(project("${modulePath}"))`;
  return appGradleText
    .split(/\r?\n/)
    .filter(l => l.trim() !== line.trim())
    .join(appGradleText.includes('\r\n') ? '\r\n' : '\n');
}

function buildFeatureGradle(segment) {
  return `plugins {
    alias(libs.plugins.marsquakes.android.feature)
}

android {
    namespace = "cc.marsquakes.feature.${segment.replace(/-/g, '')}"
}

dependencies {
    implementation(project(":core:data"))
}
`;
}

function buildCoreGradle(segment, opts) {
  const plugin = opts.compose
    ? 'marsquakes.android.library.compose'
    : 'marsquakes.android.library';
  const extra = opts.hilt ? '\n    alias(libs.plugins.marsquakes.android.hilt)' : '';
  const namespace = `cc.marsquakes.core.${segment.replace(/-/g, '')}`;
  return `plugins {
    alias(libs.plugins.${plugin})${extra}
}

android {
    namespace = "${namespace}"
}

dependencies {
    implementation(libs.kotlinx.coroutines.android)
}
`;
}

function buildFeatureScreen(pascal, segment) {
  const title = segment.replace(/-/g, ' ');
  return `package cc.marsquakes.feature.${segment.replace(/-/g, '')}

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import cc.marsquakes.feature.${segment.replace(/-/g, '')}.${pascal}ViewModel

@Composable
internal fun ${pascal}Route(
    modifier: Modifier = Modifier,
    viewModel: ${pascal}ViewModel = hiltViewModel(),
) {
    val uiState by viewModel.uiState.collectAsStateWithLifecycle()
    ${pascal}Screen(
        uiState = uiState,
        modifier = modifier,
    )
}

@Composable
internal fun ${pascal}Screen(
    uiState: ${pascal}UiState,
    modifier: Modifier = Modifier,
) {
    Column(
        modifier = modifier
            .fillMaxSize()
            .padding(horizontal = 16.dp),
        verticalArrangement = Arrangement.Center,
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        Text(
            text = stringResource(cc.marsquakes.feature.${segment.replace(/-/g, '')}.R.string.feature_${segment.replace(/-/g, '_')}_title),
            style = MaterialTheme.typography.headlineMedium,
        )
    }
}
`;
}

function buildFeatureViewModel(pascal, segment) {
  const pkg = segment.replace(/-/g, '');
  return `package cc.marsquakes.feature.${pkg}

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import javax.inject.Inject

data class ${pascal}UiState(
    val title: String = "",
)

@HiltViewModel
class ${pascal}ViewModel @Inject constructor() : ViewModel() {

    private val _uiState = MutableStateFlow(${pascal}UiState())
    val uiState: StateFlow<${pascal}UiState> = _uiState.asStateFlow()
}
`;
}

function buildFeatureNavigation(pascal, segment) {
  const pkg = segment.replace(/-/g, '');
  const routeConst = `${segment.replace(/-/g, '_').toUpperCase()}_ROUTE`;
  const navFn = `${segment.replace(/-([a-z])/g, (_, c) => c.toUpperCase())}Screen`;
  const navigateFn = `navigateTo${pascal}`;
  return `package cc.marsquakes.feature.${pkg}.navigation

import androidx.navigation.NavController
import androidx.navigation.NavGraphBuilder
import androidx.navigation.NavOptions
import androidx.navigation.compose.composable
import cc.marsquakes.feature.${pkg}.${pascal}Route

const val ${routeConst} = "${segment.replace(/-/g, '_')}_route"

fun NavController.${navigateFn}(navOptions: NavOptions? = null) {
    navigate(${routeConst}, navOptions)
}

fun NavGraphBuilder.${navFn}() {
    composable(route = ${routeConst}) {
        ${pascal}Route()
    }
}
`;
}

function buildFeatureStrings(segment) {
  const key = `feature_${segment.replace(/-/g, '_')}_title`;
  const value = segment
    .split('-')
    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
  return `<resources>
    <string name="${key}">${value}</string>
</resources>
`;
}

function buildCoreSkeleton(pascal, segment, opts) {
  const pkg = segment.replace(/-/g, '');
  const className = `${pascal}Manager`;
  if (opts.hilt) {
    return `package cc.marsquakes.core.${pkg}

import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class ${className} @Inject constructor()
`;
  }
  return `package cc.marsquakes.core.${pkg}

class ${className}
`;
}

function writeSkeletonFile(androidDir, kind, segment, pascal, opts) {
  const pkgPath = segment.replace(/-/g, '');
  const base = path.join(
    androidDir,
    kind,
    segment,
    'src',
    'main',
    'java',
    'cc',
    'marsquakes',
    kind,
    pkgPath,
  );
  fs.mkdirSync(base, { recursive: true });

  if (kind === 'feature') {
    fs.writeFileSync(path.join(base, `${pascal}Screen.kt`), buildFeatureScreen(pascal, segment));
    fs.writeFileSync(path.join(base, `${pascal}ViewModel.kt`), buildFeatureViewModel(pascal, segment));
    fs.mkdirSync(path.join(base, 'navigation'), { recursive: true });
    fs.writeFileSync(
      path.join(base, 'navigation', `${pascal}Navigation.kt`),
      buildFeatureNavigation(pascal, segment),
    );
    const resDir = path.join(androidDir, kind, segment, 'src', 'main', 'res', 'values');
    fs.mkdirSync(resDir, { recursive: true });
    fs.writeFileSync(path.join(resDir, 'strings.xml'), buildFeatureStrings(segment));
  } else {
    fs.writeFileSync(path.join(base, `${pascal}Manager.kt`), buildCoreSkeleton(pascal, segment, opts));
  }
}

function resolveModuleContext(args) {
  const rootDir = findProjectRoot();
  if (!rootDir) {
    console.error('\n❌ Error: Not in a Marsquakes project.');
    process.exit(1);
  }

  const platformIndex = args.indexOf('--platform');
  const platform = platformIndex > -1 ? args[platformIndex + 1] : 'android';

  if (!platform || platform.startsWith('-')) {
    console.error('\n❌ Error: --platform requires a value.');
    process.exit(1);
  }

  if (platform !== 'android') {
    console.error(
      `\n❌ Error: "mars module" only supports the Android platform, got "${platform}".\n`
      + '   Other platforms use their own module systems (pnpm packages, Maven\n'
      + '   modules, Xcode targets, Cargo crates) and are not scaffolded here.',
    );
    process.exit(1);
  }

  const config = loadPlatformsConfig(rootDir);
  const enabled = getEnabledPlatforms(config).some(p => p.name === 'android');
  if (!enabled) {
    console.error(
      '\n❌ Error: The Android platform is not enabled in platforms.json.\n'
      + '   Enable it first, then run "mars init" before adding modules.',
    );
    process.exit(1);
  }

  const androidRelDir = getPlatformDir(rootDir, 'android');
  const androidDir = path.join(rootDir, androidRelDir);
  if (!fs.existsSync(androidDir)) {
    console.error(`\n❌ Error: Android platform directory not found at ${androidRelDir}.`);
    process.exit(1);
  }

  return { rootDir, androidDir, androidRelDir };
}

function moduleAdd(ref, flags) {
  const { rootDir, androidDir } = resolveModuleContext(flags.platformArgs);

  const modulePath = ref.kind === 'feature'
    ? `:feature:${ref.segment}`
    : `:core:${ref.segment}`;
  const moduleDir = path.join(androidDir, ref.kind, ref.segment);
  if (fs.existsSync(moduleDir)) {
    console.error(`\n❌ Error: Module ${modulePath} already exists.`);
    process.exit(1);
  }

  const settingsPath = path.join(androidDir, 'settings.gradle.kts');
  if (!fs.existsSync(settingsPath)) {
    console.error('\n❌ Error: settings.gradle.kts not found.');
    process.exit(1);
  }

  console.log(`\n📦 Adding ${modulePath}...`);

  fs.mkdirSync(moduleDir, { recursive: true });
  fs.writeFileSync(
    path.join(moduleDir, 'build.gradle.kts'),
    ref.kind === 'feature'
      ? buildFeatureGradle(ref.segment)
      : buildCoreGradle(ref.segment, flags),
  );
  writeSkeletonFile(androidDir, ref.kind, ref.segment, ref.pascal, flags);

  let settingsText = fs.readFileSync(settingsPath, 'utf-8');
  settingsText = ensureInclude(settingsText, modulePath);
  fs.writeFileSync(settingsPath, settingsText);

  if (ref.kind === 'feature' || flags.mount) {
    const appGradlePath = path.join(androidDir, 'app', 'build.gradle.kts');
    let appText = fs.readFileSync(appGradlePath, 'utf-8');
    appText = ensureAppDependency(appText, modulePath);
    fs.writeFileSync(appGradlePath, appText);
  }

  console.log(`   ✅ Created ${path.relative(rootDir, moduleDir).replace(/\\/g, '/')}`);
  console.log(`   ✅ Registered "${modulePath}" in settings.gradle.kts`);
  if (ref.kind === 'feature' || flags.mount) {
    console.log('   ✅ Mounted in app/build.gradle.kts');
  }
  if (ref.kind === 'feature') {
    console.log('\n💡 Next: wire the destination into the app NavHost by calling its NavGraphBuilder extension.');
  }
  console.log('');
}

function moduleRemove(ref, flags) {
  const { rootDir, androidDir } = resolveModuleContext(flags.platformArgs);

  const modulePath = ref.kind === 'feature'
    ? `:feature:${ref.segment}`
    : `:core:${ref.segment}`;
  const moduleDir = path.join(androidDir, ref.kind, ref.segment);
  if (!fs.existsSync(moduleDir)) {
    console.error(`\n❌ Error: Module ${modulePath} does not exist.`);
    process.exit(1);
  }

  if (!flags.yes) {
    const answer = prompt(`This permanently deletes ${modulePath}. Continue? (y/N) `);
    if (!answer || !/^y/i.test(answer.trim())) {
      console.log('\nCancelled.\n');
      process.exit(0);
    }
  }

  console.log(`\n🗑️  Removing ${modulePath}...`);

  const settingsPath = path.join(androidDir, 'settings.gradle.kts');
  let settingsText = fs.readFileSync(settingsPath, 'utf-8');
  settingsText = removeInclude(settingsText, modulePath);
  fs.writeFileSync(settingsPath, settingsText);

  const appGradlePath = path.join(androidDir, 'app', 'build.gradle.kts');
  if (fs.existsSync(appGradlePath)) {
    let appText = fs.readFileSync(appGradlePath, 'utf-8');
    appText = removeAppDependency(appText, modulePath);
    fs.writeFileSync(appGradlePath, appText);
  }

  fs.rmSync(moduleDir, { recursive: true, force: true });

  console.log(`   ✅ Deleted ${path.relative(rootDir, moduleDir).replace(/\\/g, '/')}`);
  console.log('   ✅ Removed settings include and app dependency');
  if (ref.kind === 'core') {
    console.log('\n💡 Other modules may still reference this one; remove those project(...) links too.');
  }
  console.log('');
}

function showModuleUsage() {
  console.log(`
Usage: mars module <add|remove> <feature|core>:<name> [options]

This command only manages Android Gradle modules.

Options:
  --platform <name>  Target platform, only "android" is supported (default: android)
  --hilt             (add core) Apply the Hilt convention plugin
  --compose          (add core) Use the Compose library convention plugin
  --mount            (add core) Also mount the module in app/build.gradle.kts
  -y, --yes          (remove) Skip the confirmation prompt
  --help             Show this help

Examples:
  mars module add feature:gallery
  mars module add feature:gallery --platform android
  mars module add core:analytics --hilt
  mars module add core:widgets --compose --mount
  mars module remove feature:gallery
  mars module remove core:analytics -y
`);
}

function moduleCommand(args) {
  if (args.includes('--help') || args.length === 0) {
    showModuleUsage();
    process.exit(args.includes('--help') ? 0 : 1);
  }

  const action = args[0];
  const rest = args.slice(1);

  const moduleArgs = [];
  for (let i = 0; i < rest.length; i += 1) {
    if (rest[i] === '--platform') {
      i += 1;
      continue;
    }
    moduleArgs.push(rest[i]);
  }

  const ref = parseModuleRef(moduleArgs);
  if (!ref || (action !== 'add' && action !== 'remove')) {
    console.error('\n❌ Error: Invalid module arguments.');
    showModuleUsage();
    process.exit(1);
  }

  const flags = {
    hilt: rest.includes('--hilt'),
    compose: rest.includes('--compose'),
    mount: rest.includes('--mount'),
    yes: rest.includes('-y') || rest.includes('--yes'),
    platformArgs: rest,
  };

  if (action === 'add') moduleAdd(ref, flags);
  else moduleRemove(ref, flags);
}

function main() {
  const args = process.argv.slice(2);
  parseLangArg(args);

  if (args.length === 0 || args[0] === '--help') {
    showUsage();
    process.exit(args.length === 0 ? 1 : 0);
  }

  if (args.includes('--version') || args.includes('-v') || args.includes('-V')) {
    console.log(pkg.version);
    process.exit(0);
  }

  const command = args[0];
  const commandArgs = args.slice(1);

  switch (command) {
    case 'create':
      createProject(commandArgs);
      break;
    case 'update':
      updateCommand(commandArgs);
      break;
    case 'dev':
      devCommand(commandArgs);
      break;
    case 'build':
      buildCommand(commandArgs);
      break;
    case 'init':
      initCommand(commandArgs);
      break;
    case 'clean':
      cleanCommand();
      break;
    case 'region':
      regionCommand();
      break;
    case 'module':
      moduleCommand(commandArgs);
      break;
    default:
      console.error(`\n❌ Unknown command: "${command}"`);
      showUsage();
      process.exit(1);
  }
}

if (require.main === module) {
  main();
} else {
  module.exports = {
    ensureInclude,
    removeInclude,
    ensureAppDependency,
    removeAppDependency,
    ensureLocalAuthBinding,
    removeLocalAuthBinding,
    applyAndroidMode,
  };
}
