import axios from 'axios'

// 创建axios实例
const api = axios.create({
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json'
  }
})

// 请求拦截器
api.interceptors.request.use(
  config => {
    // 可以在这里添加认证token等
    return config
  },
  error => {
    return Promise.reject(error)
  }
)

// 响应拦截器
api.interceptors.response.use(
  response => {
    return response.data
  },
  error => {
    console.error('API Error:', error)
    return Promise.reject(error)
  }
)

// 打印机服务
export const printerService = {
  // 获取打印机列表
  async getPrinters() {
    try {
      const response = await fetch('/agent/printers')
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      return await response.json()
    } catch (error) {
      console.error('获取打印机列表失败:', error)
      throw new Error('获取打印机列表失败: ' + error.message)
    }
  },

  // 获取打印机能力
  async getPrinterCapabilities(printerId) {
    try {
      const response = await fetch(`/agent/printers/${encodeURIComponent(printerId)}/capabilities`)
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      return await response.json()
    } catch (error) {
      console.error('获取打印机能力失败:', error)
      throw new Error('获取打印机能力失败: ' + error.message)
    }
  },

  // 提交打印任务到代理服务
  async submitPrintJob(printData) {
    try {
      const response = await fetch('/agent/print', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Local-Agent-Token': process.env.VUE_APP_LOCAL_AGENT_TOKEN || 'your-token-here'
        },
        body: JSON.stringify(printData)
      })
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      
      return await response.json()
    } catch (error) {
      console.error('提交打印任务失败:', error)
      throw new Error('提交打印任务失败: ' + error.message)
    }
  },

  // 获取打印任务状态
  async getPrintJobStatus(jobId) {
    try {
      const response = await fetch(`/agent/jobs/${jobId}`)
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      return await response.json()
    } catch (error) {
      console.error('获取打印任务状态失败:', error)
      throw new Error('获取打印任务状态失败: ' + error.message)
    }
  }
}

// 打印任务服务
export const printJobService = {
  // 创建打印任务
  async createPrintJob(jobData) {
    try {
      const response = await api.post('/api/print/jobs', jobData)
      return response
    } catch (error) {
      console.error('创建打印任务失败:', error)
      throw new Error('创建打印任务失败: ' + error.message)
    }
  },

  // 更新打印任务
  async updatePrintJob(jobId, updateData) {
    try {
      const response = await api.patch(`/api/print/jobs/${jobId}`, updateData)
      return response
    } catch (error) {
      console.error('更新打印任务失败:', error)
      throw new Error('更新打印任务失败: ' + error.message)
    }
  },

  // 获取打印任务详情
  async getPrintJob(jobId) {
    try {
      const response = await api.get(`/api/print/jobs/${jobId}`)
      return response
    } catch (error) {
      console.error('获取打印任务详情失败:', error)
      throw new Error('获取打印任务详情失败: ' + error.message)
    }
  },

  // 获取打印任务列表
  async getPrintJobs() {
    try {
      // 这里需要后端提供获取任务列表的API
      // const response = await api.get('/api/print/jobs')
      // return response
      
      // 暂时返回空数组
      return []
    } catch (error) {
      console.error('获取打印任务列表失败:', error)
      throw new Error('获取打印任务列表失败: ' + error.message)
    }
  }
}

// 文件服务
export const fileService = {
  // 上传文件
  async uploadFile(file) {
    try {
      const formData = new FormData()
      formData.append('file', file)
      
      const response = await api.post('/api/print/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })
      return response
    } catch (error) {
      console.error('文件上传失败:', error)
      throw new Error('文件上传失败: ' + error.message)
    }
  },

  // 获取文件下载链接
  async getFileDownloadUrl(fileId, minutes = 10) {
    try {
      const response = await api.post(`/api/print/files/${fileId}/presign`, null, {
        params: { minutes }
      })
      return response
    } catch (error) {
      console.error('获取文件下载链接失败:', error)
      throw new Error('获取文件下载链接失败: ' + error.message)
    }
  }
}

// 导出默认API实例
export default api 