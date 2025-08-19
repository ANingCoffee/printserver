<template>
  <div id="app">
    <el-container>
      <el-header>
        <div class="header-content">
          <h1><PrinterIcon /> 打印服务器管理系统</h1>
          <div class="header-actions">
            <el-button @click="refreshPrinters" :loading="loading">
              <RefreshIcon /> 刷新打印机
            </el-button>
          </div>
        </div>
      </el-header>
      
      <el-main>
        <el-row :gutter="20">
          <!-- 左侧：文件上传和打印机列表 -->
          <el-col :span="12">
            <el-card>
              <template #header>
                <span><UploadIcon /> 文件上传</span>
              </template>
              <FileUpload @file-uploaded="onFileUploaded" />
            </el-card>
            
            <el-card style="margin-top: 20px;">
              <template #header>
                <span><PrinterIcon /> 可用打印机</span>
              </template>
              <PrinterList 
                :printers="printers" 
                :loading="loading"
                @refresh="refreshPrinters"
                @print="handlePrint"
              />
            </el-card>
          </el-col>
          
          <!-- 右侧：打印任务和状态 -->
          <el-col :span="12">
            <el-card>
              <template #header>
                <span><DocumentIcon /> 打印任务</span>
              </template>
              <PrintJobs :jobs="printJobs" @refresh="refreshJobs" />
            </el-card>
          </el-col>
        </el-row>
      </el-main>
    </el-container>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import FileUpload from './components/FileUpload.vue'
import PrinterList from './components/PrinterList.vue'
import PrintJobs from './components/PrintJobs.vue'
import { printerService, printJobService } from './services'

export default {
  name: 'App',
  components: {
    FileUpload,
    PrinterList,
    PrintJobs
  },
  setup() {
    const printers = ref([])
    const printJobs = ref([])
    const loading = ref(false)
    const currentFile = ref(null)

    const refreshPrinters = async () => {
      loading.value = true
      try {
        const data = await printerService.getPrinters()
        printers.value = data
        ElMessage.success(`发现 ${data.length} 台打印机`)
      } catch (error) {
        ElMessage.error('获取打印机列表失败: ' + error.message)
      } finally {
        loading.value = false
      }
    }

    const refreshJobs = async () => {
      try {
        // 这里可以调用后端API获取打印任务列表
        // const data = await printJobService.getJobs()
        // printJobs.value = data
      } catch (error) {
        ElMessage.error('获取打印任务失败: ' + error.message)
      }
    }

    const onFileUploaded = (fileInfo) => {
      currentFile.value = fileInfo
      ElMessage.success(`文件 ${fileInfo.fileName} 上传成功`)
    }

    const handlePrint = async (printerId, options) => {
      if (!currentFile.value) {
        ElMessage.warning('请先上传文件')
        return
      }

      try {
        const result = await printJobService.createPrintJob({
          fileId: currentFile.value.fileId,
          fileName: currentFile.value.fileName,
          printerId,
          options
        })
        
        ElMessage.success('打印任务已提交')
        refreshJobs()
      } catch (error) {
        ElMessage.error('提交打印任务失败: ' + error.message)
      }
    }

    onMounted(() => {
      refreshPrinters()
      refreshJobs()
    })

    return {
      printers,
      printJobs,
      loading,
      refreshPrinters,
      refreshJobs,
      onFileUploaded,
      handlePrint
    }
  }
}
</script>

<style>
#app {
  font-family: 'Helvetica Neue', Helvetica, 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', '微软雅黑', Arial, sans-serif;
}

.el-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 0 20px;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 100%;
}

.header-content h1 {
  margin: 0;
  font-size: 24px;
  display: flex;
  align-items: center;
  gap: 10px;
}

.el-main {
  padding: 20px;
  background-color: #f5f7fa;
  min-height: calc(100vh - 60px);
}

.el-card {
  margin-bottom: 20px;
}

.el-card__header {
  font-weight: bold;
  display: flex;
  align-items: center;
  gap: 8px;
}
</style> 