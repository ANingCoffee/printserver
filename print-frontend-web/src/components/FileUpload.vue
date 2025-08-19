<template>
  <div class="file-upload">
    <el-upload
      ref="uploadRef"
      :action="uploadUrl"
      :headers="uploadHeaders"
      :data="uploadData"
      :before-upload="beforeUpload"
      :on-success="onSuccess"
      :on-error="onError"
      :on-progress="onProgress"
      :show-file-list="false"
      :auto-upload="false"
      accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png"
      drag
    >
      <el-icon class="el-icon--upload"><UploadIcon /></el-icon>
      <div class="el-upload__text">
        将文件拖到此处，或<em>点击上传</em>
      </div>
      <template #tip>
        <div class="el-upload__tip">
          支持 PDF、Word、文本、图片等格式，文件大小不超过 50MB
        </div>
      </template>
    </el-upload>
    
    <div v-if="currentFile" class="file-info">
      <el-alert
        :title="`文件: ${currentFile.name}`"
        :description="`大小: ${formatFileSize(currentFile.size)}`"
        type="success"
        show-icon
        :closable="false"
      />
    </div>
    
    <div class="upload-actions">
      <el-button 
        type="primary" 
        @click="submitUpload" 
        :loading="uploading"
        :disabled="!currentFile"
      >
        {{ uploading ? '上传中...' : '开始上传' }}
      </el-button>
      <el-button @click="clearFile" :disabled="!currentFile">
        清除文件
      </el-button>
    </div>
    
    <el-progress 
      v-if="uploading" 
      :percentage="uploadProgress" 
      :status="uploadProgress === 100 ? 'success' : ''"
    />
  </div>
</template>

<script>
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'

export default {
  name: 'FileUpload',
  emits: ['file-uploaded'],
  setup(props, { emit }) {
    const uploadRef = ref()
    const currentFile = ref(null)
    const uploading = ref(false)
    const uploadProgress = ref(0)
    
    const uploadUrl = '/api/print/upload'
    const uploadHeaders = {}
    const uploadData = {}
    
    const beforeUpload = (file) => {
      // 检查文件大小 (50MB)
      const isLt50M = file.size / 1024 / 1024 < 50
      if (!isLt50M) {
        ElMessage.error('文件大小不能超过 50MB!')
        return false
      }
      
      currentFile.value = file
      return false // 阻止自动上传
    }
    
    const submitUpload = () => {
      if (!currentFile.value) {
        ElMessage.warning('请先选择文件')
        return
      }
      
      uploading.value = true
      uploadProgress.value = 0
      
      // 模拟上传进度
      const progressInterval = setInterval(() => {
        if (uploadProgress.value < 90) {
          uploadProgress.value += 10
        }
      }, 200)
      
      // 创建 FormData
      const formData = new FormData()
      formData.append('file', currentFile.value)
      
      // 发送上传请求
      fetch(uploadUrl, {
        method: 'POST',
        body: formData
      })
      .then(response => response.json())
      .then(data => {
        clearInterval(progressInterval)
        uploadProgress.value = 100
        
        setTimeout(() => {
          uploading.value = false
          uploadProgress.value = 0
          
          // 触发文件上传成功事件
          emit('file-uploaded', {
            fileId: data.fileId,
            fileName: data.fileName,
            originalFile: currentFile.value
          })
          
          ElMessage.success('文件上传成功!')
        }, 500)
      })
      .catch(error => {
        clearInterval(progressInterval)
        uploading.value = false
        uploadProgress.value = 0
        ElMessage.error('文件上传失败: ' + error.message)
      })
    }
    
    const onSuccess = (response, file) => {
      ElMessage.success('文件上传成功!')
      emit('file-uploaded', {
        fileId: response.fileId,
        fileName: response.fileName,
        originalFile: file
      })
    }
    
    const onError = (error, file) => {
      ElMessage.error('文件上传失败: ' + error.message)
    }
    
    const onProgress = (event, file) => {
      uploadProgress.value = Math.round(event.percent)
    }
    
    const clearFile = () => {
      currentFile.value = null
      uploadProgress.value = 0
      if (uploadRef.value) {
        uploadRef.value.clearFiles()
      }
    }
    
    const formatFileSize = (bytes) => {
      if (bytes === 0) return '0 Bytes'
      const k = 1024
      const sizes = ['Bytes', 'KB', 'MB', 'GB']
      const i = Math.floor(Math.log(bytes) / Math.log(k))
      return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
    }
    
    return {
      uploadRef,
      currentFile,
      uploading,
      uploadProgress,
      uploadUrl,
      uploadHeaders,
      uploadData,
      beforeUpload,
      submitUpload,
      onSuccess,
      onError,
      onProgress,
      clearFile,
      formatFileSize
    }
  }
}
</script>

<style scoped>
.file-upload {
  padding: 20px 0;
}

.file-info {
  margin: 20px 0;
}

.upload-actions {
  margin-top: 20px;
  display: flex;
  gap: 10px;
}

.el-upload__tip {
  color: #909399;
  font-size: 12px;
  margin-top: 10px;
}

.el-progress {
  margin-top: 20px;
}
</style> 