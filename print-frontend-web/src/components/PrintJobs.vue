<template>
  <div class="print-jobs">
    <div class="jobs-header">
      <span>打印任务列表</span>
      <el-button size="small" @click="$emit('refresh')">
        <RefreshIcon /> 刷新
      </el-button>
    </div>
    
    <div v-if="jobs.length === 0" class="empty-jobs">
      <el-empty description="暂无打印任务">
        <span class="empty-text">上传文件并选择打印机开始打印</span>
      </el-empty>
    </div>
    
    <div v-else class="jobs-list">
      <el-card 
        v-for="job in jobs" 
        :key="job.id" 
        class="job-card"
        :class="getJobStatusClass(job.status)"
      >
        <div class="job-header">
          <div class="job-title">
            <DocumentIcon />
            <span>{{ job.fileName || '未知文件' }}</span>
          </div>
          <el-tag :type="getJobStatusType(job.status)" size="small">
            {{ getJobStatusText(job.status) }}
          </el-tag>
        </div>
        
        <div class="job-details">
          <div class="job-info">
            <p><strong>任务ID:</strong> {{ job.id }}</p>
            <p><strong>文件ID:</strong> {{ job.fileId }}</p>
            <p><strong>打印机:</strong> {{ job.printerId }}</p>
            <p><strong>用户:</strong> {{ job.userId || '匿名' }}</p>
            <p><strong>创建时间:</strong> {{ formatTime(job.createdAt) }}</p>
            <p v-if="job.updatedAt !== job.createdAt">
              <strong>更新时间:</strong> {{ formatTime(job.updatedAt) }}
            </p>
          </div>
          
          <div v-if="job.ippJobId" class="ipp-info">
            <el-tag type="info" size="small">
              IPP任务ID: {{ job.ippJobId }}
            </el-tag>
          </div>
          
          <div v-if="job.errorCode" class="error-info">
            <el-tag type="danger" size="small">
              错误代码: {{ job.errorCode }}
            </el-tag>
          </div>
        </div>
        
        <div class="job-actions">
          <el-button 
            v-if="job.status === 'created'"
            type="primary" 
            size="small"
            @click="retryJob(job)"
          >
            <RefreshIcon /> 重试
          </el-button>
          
          <el-button 
            v-if="job.status === 'completed'"
            type="success" 
            size="small"
            @click="downloadResult(job)"
          >
            <DownloadIcon /> 下载结果
          </el-button>
          
          <el-button 
            v-if="job.status === 'failed'"
            type="warning" 
            size="small"
            @click="showErrorDetails(job)"
          >
            <WarningIcon /> 错误详情
          </el-button>
          
          <el-button 
            type="danger" 
            size="small"
            @click="deleteJob(job)"
          >
            <DeleteIcon /> 删除
          </el-button>
        </div>
      </el-card>
    </div>
    
    <!-- 错误详情对话框 -->
    <el-dialog
      v-model="errorDialogVisible"
      title="错误详情"
      width="500px"
    >
      <div v-if="selectedJob">
        <el-descriptions :column="1" border>
          <el-descriptions-item label="任务ID">
            {{ selectedJob.id }}
          </el-descriptions-item>
          <el-descriptions-item label="文件名称">
            {{ selectedJob.fileName }}
          </el-descriptions-item>
          <el-descriptions-item label="错误代码">
            {{ selectedJob.errorCode }}
          </el-descriptions-item>
          <el-descriptions-item label="状态">
            {{ getJobStatusText(selectedJob.status) }}
          </el-descriptions-item>
        </el-descriptions>
        
        <div class="error-suggestions">
          <h4>可能的解决方案：</h4>
          <ul>
            <li>检查打印机是否在线且正常工作</li>
            <li>确认文件格式是否被打印机支持</li>
            <li>检查网络连接是否正常</li>
            <li>尝试重新提交打印任务</li>
          </ul>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

export default {
  name: 'PrintJobs',
  props: {
    jobs: {
      type: Array,
      default: () => []
    }
  },
  emits: ['refresh'],
  setup(props, { emit }) {
    const errorDialogVisible = ref(false)
    const selectedJob = ref(null)
    
    const getJobStatusClass = (status) => {
      const statusMap = {
        'created': 'status-created',
        'submitted': 'status-submitted',
        'processing': 'status-processing',
        'completed': 'status-completed',
        'failed': 'status-failed',
        'cancelled': 'status-cancelled'
      }
      return statusMap[status] || 'status-unknown'
    }
    
    const getJobStatusType = (status) => {
      const typeMap = {
        'created': 'info',
        'submitted': 'warning',
        'processing': 'warning',
        'completed': 'success',
        'failed': 'danger',
        'cancelled': 'info'
      }
      return typeMap[status] || 'info'
    }
    
    const getJobStatusText = (status) => {
      const textMap = {
        'created': '已创建',
        'submitted': '已提交',
        'processing': '处理中',
        'completed': '已完成',
        'failed': '失败',
        'cancelled': '已取消'
      }
      return textMap[status] || '未知状态'
    }
    
    const formatTime = (timestamp) => {
      if (!timestamp) return '未知'
      const date = new Date(timestamp)
      return date.toLocaleString('zh-CN')
    }
    
    const retryJob = async (job) => {
      try {
        await ElMessageBox.confirm(
          `确定要重试任务 "${job.fileName}" 吗？`,
          '确认重试',
          {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning'
          }
        )
        
        // 这里可以调用API重试任务
        ElMessage.success('任务重试已提交')
        emit('refresh')
      } catch {
        // 用户取消
      }
    }
    
    const downloadResult = (job) => {
      // 这里可以实现下载打印结果的功能
      ElMessage.info('下载功能开发中...')
    }
    
    const showErrorDetails = (job) => {
      selectedJob.value = job
      errorDialogVisible.value = true
    }
    
    const deleteJob = async (job) => {
      try {
        await ElMessageBox.confirm(
          `确定要删除任务 "${job.fileName}" 吗？此操作不可恢复。`,
          '确认删除',
          {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning'
          }
        )
        
        // 这里可以调用API删除任务
        ElMessage.success('任务已删除')
        emit('refresh')
      } catch {
        // 用户取消
      }
    }
    
    return {
      errorDialogVisible,
      selectedJob,
      getJobStatusClass,
      getJobStatusType,
      getJobStatusText,
      formatTime,
      retryJob,
      downloadResult,
      showErrorDetails,
      deleteJob
    }
  }
}
</script>

<style scoped>
.print-jobs {
  padding: 10px 0;
}

.jobs-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding: 0 10px;
}

.empty-jobs {
  padding: 40px 20px;
}

.empty-text {
  color: #909399;
  font-size: 14px;
}

.jobs-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.job-card {
  border-left: 4px solid #e4e7ed;
  transition: all 0.3s;
}

.job-card:hover {
  transform: translateX(2px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.job-card.status-created {
  border-left-color: #409eff;
}

.job-card.status-submitted {
  border-left-color: #e6a23c;
}

.job-card.status-processing {
  border-left-color: #e6a23c;
}

.job-card.status-completed {
  border-left-color: #67c23a;
}

.job-card.status-failed {
  border-left-color: #f56c6c;
}

.job-card.status-cancelled {
  border-left-color: #909399;
}

.job-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.job-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: bold;
  color: #303133;
}

.job-details {
  margin-bottom: 15px;
}

.job-info p {
  margin: 5px 0;
  font-size: 14px;
  color: #606266;
}

.ipp-info, .error-info {
  margin-top: 10px;
}

.job-actions {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
}

.error-suggestions {
  margin-top: 20px;
}

.error-suggestions h4 {
  margin: 15px 0 10px 0;
  color: #303133;
  font-size: 14px;
}

.error-suggestions ul {
  margin: 10px 0;
  padding-left: 20px;
}

.error-suggestions li {
  margin: 5px 0;
  color: #606266;
  font-size: 14px;
}
</style> 