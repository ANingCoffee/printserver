#!/bin/bash

echo "🚀 启动打印代理服务..."

# 检查Node.js是否安装
if ! command -v node &> /dev/null; then
    echo "❌ 错误: 未找到Node.js，请先安装Node.js 16+"
    exit 1
fi

# 检查npm是否安装
if ! command -v npm &> /dev/null; then
    echo "❌ 错误: 未找到npm，请先安装npm"
    exit 1
fi

# 检查Node.js版本
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 16 ]; then
    echo "❌ 错误: Node.js版本过低，需要16+，当前版本: $(node -v)"
    exit 1
fi

echo "✅ Node.js版本: $(node -v)"
echo "✅ npm版本: $(npm -v)"

# 检查是否已安装依赖
if [ ! -d "node_modules" ]; then
    echo "📦 安装依赖..."
    npm install
    if [ $? -ne 0 ]; then
        echo "❌ 依赖安装失败"
        exit 1
    fi
    echo "✅ 依赖安装完成"
else
    echo "✅ 依赖已安装"
fi

# 检查环境配置文件
if [ ! -f ".env" ]; then
    echo "⚠️  警告: 未找到 .env 配置文件"
    echo "📝 请复制 env.example 为 .env 并根据需要修改配置"
    echo "💡 或者直接使用默认配置启动"
    echo ""
fi

# 启动服务
echo "🌐 启动打印代理服务..."
echo "📍 服务地址: http://localhost:9222"
echo "📍 健康检查: http://localhost:9222/health"
echo "📍 打印机列表: http://localhost:9222/printers"
echo ""
echo "按 Ctrl+C 停止服务"
echo ""

npm start 