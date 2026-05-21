# AC Celebration

Hydro OJ 插件 — 提交代码 AC 后自动弹出庆祝图片。

## 功能

- 提交代码评测结果为 AC 时，自动弹出庆祝图片（缩放弹入动画）
- 图片显示指定时长后自动淡出消失
- 管理员可在后台设置图片和显示时长
- 使用 Hydro 内置文件系统的短链接作为图片地址

## 兼容性

- Hydro OJ >= 4.19

## 一键安装

在 Hydro 服务器上执行（按 Hydro 官方文档标准，插件路径使用 `/root/` 下）：

```bash
# 1. 克隆插件
git clone https://github.com/wangjiaxi/ac-celebration.git /root/ac-celebration

# 2. 注册插件（必须使用绝对路径）
hydrooj addon add /root/ac-celebration

# 3. 重启 Hydro
pm2 restart hydrooj
```

> **注意：** `hydrooj addon add` 要求绝对路径。插件未发布到 npm，因此不能用 `yarn add` + `hydrooj addon add <包名>` 的方式安装。

## 启用和配置

1. 安装完成后重启 Hydro
2. 进入管理后台 → **插件管理**
3. 找到 `ac-celebration`，点击**设置**
4. 配置以下参数：

   | 参数 | 说明 |
   |------|------|
   | **庆祝图片 URL** | 上传图片到 Hydro 文件系统后复制的短链接，如 `/fs/xxx.png` |
   | **显示时长（秒）** | 图片展示秒数，默认 `3` |

### 获取图片链接

1. 在 Hydro 管理后台 → **文件管理** 上传一张图片
2. 复制文件链接（格式如 `/fs/abc123.png`）
3. 粘贴到插件设置中

## 效果

- 学生提交代码并 AC 后，页面弹出全屏遮罩 + 庆祝图片
- 图片从中心缩放弹出（0.5s 弹性动画）
- 显示 3 秒后淡出消失
- 不可点击关闭

## 原理

- 后端：`index.ts` — 定义配置 Schema，提供配置 API 路由
- 前端：`frontend/ac-celebration.page.ts` — 监听 `record_detail` 页面，通过 `MutationObserver` 监测评测状态变化，AC 时触发弹窗

## License

MIT
