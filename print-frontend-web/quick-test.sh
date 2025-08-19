#!/bin/bash

echo "🧪 快速测试前端项目..."

# 检查是否在正确的目录
if [ ! -f "package.json" ]; then
    echo "❌ 错误: 请在 print-frontend-web 目录下运行此脚本"
    exit 1
fi

# 检查依赖是否安装
if [ ! -d "node_modules" ]; then
    echo "📦 安装依赖..."
    npm install
    if [ $? -ne 0 ]; then
        echo "❌ 依赖安装失败"
        exit 1
    fi
fi

# 检查端口是否被占用
PORT=3000
if lsof -Pi :$PORT -sTCP:LISTEN -t >/dev/null ; then
    echo "⚠️  警告: 端口 $PORT 已被占用"
    echo "请停止其他服务或修改 vite.config.js 中的端口配置"
    exit 1
fi

echo "✅ 依赖已安装"
echo "✅ 端口 $PORT 可用"
echo ""
echo "🚀 启动开发服务器..."
echo "📍 前端地址: http://localhost:$PORT"
echo "📍 测试页面: http://localhost:$PORT/test.html"
echo ""
echo "按 Ctrl+C 停止服务器"
echo ""

# 启动开发服务器
npm run dev 