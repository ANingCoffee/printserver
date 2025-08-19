<template>
  <div class="printer-list">
    <div class="printer-header">
      <span>发现 {{ printers.length }} 台打印机</span>
      <el-button size="small" @click="$emit('refresh')" :loading="loading">
        <RefreshIcon /> 刷新
      </el-button>
    </div>
    
    <div v-if="loading" class="loading-state">
      <el-skeleton :rows="3" animated />
    </div>
    
    <div v-else-if="printers.length === 0" class="empty-state">
      <el-empty description="未发现打印机">
        <el-button type="primary" @click="$emit('refresh')">
          重新搜索
        </el-button>
      </el-empty>
    </div>
    
    <div v-else class="printer-grid">
      <el-card 
        v-for="printer in printers" 
        :key="printer.id" 
        class="printer-card"
        shadow="hover"
      >
        <div class="printer-info">
          <div class="printer-icon">
            <PrinterIcon :size="24" />
          </div>
          <div class="printer-details">
            <h4>{{ printer.name }}</h4>
            <p class="printer-host">{{ printer.host }}:{{ printer.port }}</p>
            <p class="printer-protocol">
              <el-tag :type="printer.secure ? 'success' : 'warning'" size="small">
                {{ printer.secure ? 'IPPS' : 'IPP' }}
              </el-tag>
            </p>
          </div>
        </div>
        
        <div class="printer-actions">
          <el-button 
            type="primary" 
            size="small"
            @click="showPrintDialog(printer)"
          >
            <PrintIcon /> 打印
          </el-button>
          <el-button 
            size="small"
            @click="showCapabilities(printer)"
          >
            <InfoFilledIcon /> 详情
          </el-button>
        </div>
      </el-card>
    </div>
    
    <!-- 打印设置对话框 -->
    <el-dialog
      v-model="printDialogVisible"
      title="打印设置"
      width="500px"
    >
      <div v-if="selectedPrinter">
        <el-form :model="printOptions" label-width="100px">
          <el-form-item label="打印机">
            <span>{{ selectedPrinter.name }}</span>
          </el-form-item>
          
          <el-form-item label="份数">
            <el-input-number 
              v-model="printOptions.copies" 
              :min="1" 
              :max="99"
              controls-position="right"
            />
          </el-form-item>
          
          <el-form-item label="纸张">
            <el-select v-model="printOptions.media" placeholder="选择纸张">
              <el-option label="A4" value="iso_a4_210x297mm" />
              <el-option label="A3" value="iso_a3_297x420mm" />
              <el-option label="Letter" value="na_letter_8.5x11in" />
              <el-option label="Legal" value="na_legal_8.5x14in" />
            </el-select>
          </el-form-item>
          
          <el-form-item label="双面打印">
            <el-radio-group v-model="printOptions.sides">
              <el-radio label="one-sided">单面</el-radio>
              <el-radio label="two-sided-long-edge">双面长边</el-radio>
              <el-radio label="two-sided-short-edge">双面短边</el-radio>
            </el-radio-group>
          </el-form-item>
          
          <el-form-item label="打印质量">
            <el-select v-model="printOptions['print-quality']" placeholder="选择质量">
              <el-option label="草稿" value="3" />
              <el-option label="正常" value="4" />
              <el-option label="高质量" value="5" />
            </el-select>
          </el-form-item>
          
          <el-form-item label="颜色">
            <el-radio-group v-model="printOptions.color">
              <el-radio label="color">彩色</el-radio>
              <el-radio label="monochrome">黑白</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-form>
      </div>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="printDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="confirmPrint" :loading="printing">
            {{ printing ? '打印中...' : '确认打印' }}
          </el-button>
        </span>
      </template>
    </el-dialog>
    
    <!-- 打印机能力对话框 -->
    <el-dialog
      v-model="capabilitiesDialogVisible"
      title="打印机能力"
      width="600px"
    >
      <div v-if="selectedPrinter && printerCapabilities">
        <el-descriptions :column="1" border>
          <el-descriptions-item label="打印机名称">
            {{ selectedPrinter.name }}
          </el-descriptions-item>
          <el-descriptions-item label="主机地址">
            {{ selectedPrinter.host }}:{{ selectedPrinter.port }}
          </el-descriptions-item>
          <el-descriptions-item label="协议">
            {{ selectedPrinter.secure ? 'IPPS' : 'IPP' }}
          </el-descriptions-item>
          <el-descriptions-item label="URI">
            {{ selectedPrinter.uri }}
          </el-descriptions-item>
        </el-descriptions>
        
        <div v-if="printerCapabilities['printer-attributes-tag']" class="capabilities-details">
          <h4>支持的纸张尺寸</h4>
          <el-tag 
            v-for="media in printerCapabilities['printer-attributes-tag']['media-supported'] || []"
            :key="media"
            style="margin: 2px"
          >
            {{ media }}
          </el-tag>
          
          <h4>支持的功能</h4>
          <el-tag 
            v-for="feature in printerCapabilities['printer-attributes-tag']['operations-supported'] || []"
            :key="feature"
            type="info"
            style="margin: 2px"
          >
            {{ feature }}
          </el-tag>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'

export default {
  name: 'PrinterList',
  props: {
    printers: {
      type: Array,
      default: () => []
    },
    loading: {
      type: Boolean,
      default: false
    }
  },
  emits: ['refresh', 'print'],
  setup(props, { emit }) {
    const printDialogVisible = ref(false)
    const capabilitiesDialogVisible = ref(false)
    const selectedPrinter = ref(null)
    const printerCapabilities = ref(null)
    const printing = ref(false)
    
    const printOptions = reactive({
      copies: 1,
      media: 'iso_a4_210x297mm',
      sides: 'one-sided',
      'print-quality': '4',
      color: 'color'
    })
    
    const showPrintDialog = (printer) => {
      selectedPrinter.value = printer
      printDialogVisible.value = true
    }
    
    const showCapabilities = async (printer) => {
      selectedPrinter.value = printer
      capabilitiesDialogVisible.value = true
      
      try {
        const response = await fetch(`/agent/printers/${encodeURIComponent(printer.id)}/capabilities`)
        if (response.ok) {
          printerCapabilities.value = await response.json()
        } else {
          ElMessage.warning('无法获取打印机详细信息')
        }
      } catch (error) {
        ElMessage.error('获取打印机信息失败: ' + error.message)
      }
    }
    
    const confirmPrint = () => {
      if (!selectedPrinter.value) return
      
      printing.value = true
      
      // 触发打印事件
      emit('print', selectedPrinter.value.id, { ...printOptions })
      
      setTimeout(() => {
        printing.value = false
        printDialogVisible.value = false
      }, 1000)
    }
    
    return {
      printDialogVisible,
      capabilitiesDialogVisible,
      selectedPrinter,
      printerCapabilities,
      printOptions,
      printing,
      showPrintDialog,
      showCapabilities,
      confirmPrint
    }
  }
}
</script>

<style scoped>
.printer-list {
  padding: 10px 0;
}

.printer-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding: 0 10px;
}

.loading-state {
  padding: 20px;
}

.empty-state {
  padding: 40px 20px;
}

.printer-grid {
  display: grid;
  gap: 15px;
}

.printer-card {
  border: 1px solid #e4e7ed;
  transition: all 0.3s;
}

.printer-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.printer-info {
  display: flex;
  align-items: flex-start;
  gap: 15px;
  margin-bottom: 15px;
}

.printer-icon {
  color: #409eff;
  flex-shrink: 0;
}

.printer-details h4 {
  margin: 0 0 5px 0;
  color: #303133;
}

.printer-host {
  margin: 5px 0;
  color: #909399;
  font-size: 12px;
}

.printer-protocol {
  margin: 5px 0;
}

.printer-actions {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
}

.capabilities-details {
  margin-top: 20px;
}

.capabilities-details h4 {
  margin: 15px 0 10px 0;
  color: #303133;
  font-size: 14px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style> 