# 打印服务器前端

这是一个基于 Vue 3 + Element Plus 的打印服务器前端应用，用于管理打印任务和打印机。

## 功能特性

- 🖨️ 自动发现网络打印机
- 📁 文件上传和管理
- 🖨️ 打印任务提交和监控
- 📊 实时任务状态显示
- 🎨 现代化的用户界面
- 📱 响应式设计

## 技术栈

- **前端框架**: Vue 3 (Composition API)
- **UI组件库**: Element Plus
- **构建工具**: Vite
- **HTTP客户端**: Axios
- **样式**: CSS3 + Element Plus 主题

## 项目结构

```
print-frontend-web/
├── src/
│   ├── components/          # Vue组件
│   │   ├── FileUpload.vue   # 文件上传组件
│   │   ├── PrinterList.vue  # 打印机列表组件
│   │   └── PrintJobs.vue    # 打印任务组件
│   ├── services/            # API服务层
│   │   └── index.js         # 服务接口定义
│   ├── App.vue              # 主应用组件
│   └── main.js              # 应用入口
├── index.html               # HTML模板
├── package.json             # 项目配置
├── vite.config.js           # Vite配置
└── README.md                # 项目说明
```

## 快速开始

### 环境要求

- Node.js 16+ 
- npm 或 yarn

### 安装依赖

```bash
cd print-frontend-web
npm install
```

### 开发模式

```bash
npm run dev
```

应用将在 http://localhost:3000 启动

### 构建生产版本

```bash
npm run build
```

### 预览生产版本

```bash
npm run preview
```

## 配置说明

### 代理配置

在 `vite.config.js` 中配置了代理：

- `/api/*` → 后端服务 (http://localhost:8080)
- `/agent/*` → 代理服务 (http://localhost:9222)

### 环境变量

可以创建 `.env` 文件配置环境变量：

```env
VUE_APP_LOCAL_AGENT_TOKEN=your-agent-token
```

## API 接口

### 打印机服务

- `GET /agent/printers` - 获取打印机列表
- `GET /agent/printers/:id/capabilities` - 获取打印机能力
- `POST /agent/print` - 提交打印任务

### 文件服务

- `POST /api/print/upload` - 上传文件
- `POST /api/print/files/:id/presign` - 获取文件下载链接

### 打印任务服务

- `POST /api/print/jobs` - 创建打印任务
- `GET /api/print/jobs/:id` - 获取任务详情
- `PATCH /api/print/jobs/:id` - 更新任务状态

## 使用说明

### 1. 发现打印机

应用启动后会自动搜索网络中的打印机，也可以手动点击"刷新打印机"按钮。

### 2. 上传文件

支持拖拽或点击上传文件，支持格式：PDF、Word、文本、图片等，最大50MB。

### 3. 提交打印任务

选择打印机后，可以设置打印参数（份数、纸张、双面、质量、颜色等），然后提交打印任务。

### 4. 监控任务状态

在右侧面板可以查看所有打印任务的状态，包括创建、提交、处理中、完成、失败等状态。

## 开发说明

### 组件开发

所有组件都使用 Vue 3 Composition API 编写，支持 TypeScript（可选）。

### 样式规范

- 使用 Element Plus 的设计规范
- 响应式布局，支持移动端
- 统一的颜色和间距系统

### 错误处理

- 统一的错误提示机制
- 网络请求异常处理
- 用户友好的错误信息

## 部署说明

### 构建

```bash
npm run build
```

### 部署到 Web 服务器

将 `dist` 目录下的文件部署到 Web 服务器即可。

### Docker 部署

可以创建 Dockerfile 进行容器化部署：

```dockerfile
FROM nginx:alpine
COPY dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

## 故障排除

### 常见问题

1. **打印机无法发现**
   - 检查代理服务是否正常运行
   - 确认网络连接正常
   - 检查防火墙设置

2. **文件上传失败**
   - 检查后端服务状态
   - 确认文件大小不超过限制
   - 检查网络连接

3. **打印任务提交失败**
   - 检查代理服务状态
   - 确认打印机在线
   - 检查认证token

### 日志查看

在浏览器开发者工具的 Console 中查看详细错误信息。

## 贡献指南

欢迎提交 Issue 和 Pull Request！

## 许可证

MIT License 