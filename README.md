# 飞机大战游戏

一个基于 HTML5 Canvas 的简单飞机射击游戏。

## 游戏特性

- 经典的飞机大战玩法
- 使用方向键控制飞机移动
- 按空格键射击
- 三种道具系统：
  - ❤️ 增加生命值
  - 🔫 散弹枪（10秒内发射3发子弹）
  - 🛡️ 保护罩（10秒内无敌）
- 爆炸特效和星空背景

## 部署方式

### 方法1：GitHub Pages（免费）

1. 在 GitHub 上创建一个新仓库
2. 将所有文件上传到仓库
3. 进入仓库设置（Settings）
4. 向下滚动到 "GitHub Pages" 部分
5. 在 "Source" 下拉菜单中选择 "main" 分支
6. 点击保存，稍等片刻后页面会提供一个链接
7. 通过该链接即可访问游戏

### 方法2：Netlify（免费）

1. 访问 [Netlify](https://netlify.com)
2. 注册或登录账户
3. 将 `index.html`、`style.css` 和 `script.js` 三个文件打包成 zip 文件
4. 将 zip 文件拖拽到 Netlify 部署区域
5. Netlify 会自动生成一个唯一的 URL 供访问

### 方法3：Vercel（免费）

1. 访问 [Vercel](https://vercel.com)
2. 注册或登录账户
3. 创建新项目
4. 上传游戏文件或从 Git 仓库导入
5. Vercel 会自动部署并提供访问链接

### 方法4：自有服务器

如果你有自己的 Web 服务器：

1. 确保服务器上安装了 Web 服务器软件（如 Apache 或 Nginx）
2. 将所有文件上传到服务器的 Web 目录
   - Apache: 通常是 `/var/www/html/`
   - Nginx: 通常是 `/usr/share/nginx/html/`
3. 确保文件权限正确（通常为 644）
4. 重启 Web 服务器
5. 通过服务器 IP 或域名访问游戏

## 本地运行

1. 下载所有游戏文件
2. 在浏览器中打开 `index.html` 即可开始游戏

## 控制说明

- 方向键：控制飞机移动
- 空格键：射击