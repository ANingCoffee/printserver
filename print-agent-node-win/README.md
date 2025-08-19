# Win IPP Print Agent

一个基于Node.js的Windows IPP打印代理服务，用于发现网络打印机并处理打印任务。

## 功能特性

- 🔍 自动发现网络中的IPP/IPPS打印机
- 🖨️ 支持多种文档格式的打印
- 🔐 可选的认证Token保护
- 📊 打印任务状态跟踪
- 🌐 RESTful API接口
- 🚀 支持作为Windows服务运行

## 系统要求

- Windows 10/11 或 Windows Server 2016+
- Node.js 16.0.0 或更高版本
- npm 8.0.0 或更高版本

## 快速开始

### 1. 安装依赖

```bash
cd print-agent-node-win
npm install
```

### 2. 配置环境变量

复制 `env.example` 为 `.env` 并根据需要修改：

```bash
cp env.example .env
```

主要配置项：
- `PORT`: 服务端口 (默认: 9222)
- `ALLOW_ORIGIN`: 允许的CORS来源 (默认: http://localhost:3000)
- `LOCAL_AGENT_TOKEN`: 认证Token (可选)

### 3. 启动服务

#### 方式一：直接启动
```bash
npm start
# 或
node agent.js
```

#### 方式二：使用启动脚本
```bash
# Linux/macOS
chmod +x start.sh
./start.sh

# Windows
start.sh
```

#### 方式三：作为Windows服务安装
```bash
# 安装服务
npm run service:install

# 卸载服务
npm run service:uninstall
```

### 4. 验证服务

服务启动后，可以通过以下方式验证：

- 健康检查: http://localhost:9222/health
- 打印机列表: http://localhost:9222/printers
- 服务状态: 查看控制台输出

## API接口

### 基础接口

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | `/health` | 健康检查 |
| GET | `/printers` | 获取打印机列表 |
| GET | `/printers/:id/capabilities` | 获取打印机能力 |
| POST | `/print` | 提交打印任务 |
| GET | `/jobs` | 获取所有任务 |
| GET | `/jobs/:id` | 获取任务状态 |

### 打印任务提交

```bash
POST /print
Content-Type: application/json
X-Local-Agent-Token: your-token (如果配置了)

{
  "printerId": "printer@192.168.1.100:631",
  "jobName": "document.pdf",
  "documentUrl": "http://example.com/document.pdf",
  "options": {
    "copies": 2,
    "media": "iso_a4_210x297mm",
    "sides": "two-sided-long-edge",
    "print-quality": 4,
    "color": "color"
  }
}
```

### 支持的打印选项

- `copies`: 打印份数 (1-99)
- `media`: 纸张尺寸
- `sides`: 双面打印设置
- `print-quality`: 打印质量 (3=草稿, 4=正常, 5=高质量)
- `color`: 颜色模式 (color/monochrome)

## 打印机发现

服务使用Bonjour/mDNS协议自动发现网络中的IPP打印机：

- 支持IPP (端口631) 和IPPS (端口443)
- 自动检测TLS加密状态
- 实时更新打印机状态

## 安全配置

### CORS设置

默认允许本地开发环境访问，生产环境建议配置具体的域名：

```env
ALLOW_ORIGIN=https://yourdomain.com
```

### 认证Token

可以设置认证Token来保护打印接口：

```env
LOCAL_AGENT_TOKEN=your-secret-token
```

设置后，前端请求需要包含 `X-Local-Agent-Token` 头。

## 故障排除

### 常见问题

1. **打印机无法发现**
   - 检查网络连接
   - 确认打印机支持IPP协议
   - 检查防火墙设置

2. **打印任务失败**
   - 验证打印机在线状态
   - 检查文档格式是否支持
   - 查看控制台错误日志

3. **CORS错误**
   - 检查ALLOW_ORIGIN配置
   - 确认前端域名配置正确

### 日志查看

服务运行时会输出详细的日志信息，包括：
- 打印机发现状态
- 打印任务处理过程
- 错误信息和堆栈跟踪

### 调试模式

可以设置环境变量启用调试模式：

```env
NODE_ENV=development
DEBUG=*
```

## 部署说明

### 开发环境

```bash
npm start
```

### 生产环境

推荐使用PM2或作为Windows服务运行：

```bash
# 使用PM2
npm install -g pm2
pm2 start agent.js --name "print-agent"

# 或作为Windows服务
npm run service:install
```

### Docker部署

可以创建Dockerfile进行容器化部署（需要额外的网络配置）。

## 开发说明

### 项目结构

```
print-agent-node-win/
├── agent.js              # 主服务文件
├── install-service.js    # Windows服务安装脚本
├── package.json          # 项目配置
├── env.example           # 环境变量示例
├── start.sh              # 启动脚本
└── README.md             # 说明文档
```

### 依赖说明

- `express`: Web框架
- `bonjour`: mDNS服务发现
- `ipp`: IPP协议实现
- `cors`: 跨域资源共享
- `uuid`: 唯一标识符生成
- `dotenv`: 环境变量管理

## 许可证

MIT License
