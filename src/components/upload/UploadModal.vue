<template>
  <Teleport to="body">
    <div 
      v-if="isOpen" 
      class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
      @click.self="closeModal"
    >
      <div class="card w-full max-w-2xl max-h-[85vh] flex flex-col">
        <div class="card-header">
          <h3 class="card-title text-lg flex items-center gap-2">
            <component :is="icons.Upload" class="w-5 h-5" />
            添加新论文
          </h3>
          <button class="btn-icon" @click="closeModal">
            <component :is="icons.X" class="w-5 h-5" />
          </button>
        </div>

        <div class="flex border-b px-4">
          <button 
            v-for="tab in uploadTabs" 
            :key="tab.key"
            class="px-4 py-3 text-sm font-medium border-b-2 transition-all"
            :class="{
              'text-accent border-accent': activeTab === tab.key,
              'text-secondary border-transparent hover:text-primary': activeTab !== tab.key
            }"
            @click="activeTab = tab.key"
          >
            <component :is="tab.icon" class="w-4 h-4 inline mr-1.5" />
            {{ tab.label }}
          </button>
        </div>

        <div class="card-body flex-1 overflow-y-auto">
          <div v-if="activeTab === 'sample'" class="space-y-4">
            <div class="p-4 bg-accent/5 rounded-lg border border-accent/20">
              <div class="flex items-center gap-3 mb-3">
                <div class="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center">
                  <component :is="icons.Sparkles" class="w-6 h-6 text-accent" />
                </div>
                <div>
                  <h4 class="font-medium text-primary">快速体验</h4>
                  <p class="text-sm text-muted">使用内置测试论文，体验完整功能流程</p>
                </div>
              </div>
              <div class="bg-primary rounded-lg p-4 border">
                <h5 class="font-medium text-primary mb-2">{{ samplePapers[0]?.title }}</h5>
                <p class="text-sm text-secondary line-clamp-3">
                  {{ samplePapers[0]?.content.substring(0, 200) }}...
                </p>
              </div>
              <button 
                class="btn btn-primary w-full mt-4"
                @click="loadSamplePaper"
              >
                <component :is="icons.Sparkles" class="w-4 h-4 mr-2" />
                加载测试论文
              </button>
            </div>
          </div>

          <div v-else-if="activeTab === 'file'" class="space-y-4">
            <div class="p-4">
              <div class="border-2 border-dashed border-tertiary rounded-xl p-8 text-center hover:border-accent hover:bg-accent/5 transition-all cursor-pointer"
                   @click="triggerFileInput"
                   @dragover.prevent="isDragOver = true"
                   @dragleave="isDragOver = false"
                   @drop.prevent="handleFileDrop"
                   :class="{ 'border-accent bg-accent/5': isDragOver }"
              >
                <input 
                  ref="fileInputRef"
                  type="file" 
                  class="hidden" 
                  accept=".txt,.md,.html,.pdf,.doc,.docx"
                  @change="handleFileUpload"
                />
                <component :is="icons.FileUp" class="w-12 h-12 text-muted mx-auto mb-3" />
                <h4 class="font-medium text-primary mb-1">点击选择文件或拖拽文件到此处</h4>
                <p class="text-sm text-muted">支持 .txt, .md, .html, .pdf, .doc 等格式</p>
              </div>

              <div v-if="selectedFile" class="mt-4 p-4 bg-secondary rounded-lg flex items-center gap-3">
                <component :is="icons.FileText" class="w-8 h-8 text-accent" />
                <div class="flex-1 min-w-0">
                  <p class="font-medium text-primary truncate">{{ selectedFile.name }}</p>
                  <p class="text-xs text-muted">{{ formatFileSize(selectedFile.size) }}</p>
                </div>
                <button class="btn-icon" @click="selectedFile = null">
                  <component :is="icons.X" class="w-4 h-4" />
                </button>
              </div>
            </div>

            <div class="divider flex items-center">
              <span class="text-xs text-muted px-2 bg-primary">或直接填写</span>
            </div>

            <div>
              <label class="block text-sm font-medium text-secondary mb-2">论文标题</label>
              <input 
                v-model="newPaperTitle" 
                type="text" 
                placeholder="请输入论文标题（可选）"
                class="w-full"
              />
            </div>
          </div>

          <div v-else-if="activeTab === 'paste'" class="space-y-4">
            <div class="p-4 bg-secondary/50 rounded-lg">
              <div class="flex items-center gap-3 mb-3">
                <component :is="icons.Edit3" class="w-5 h-5 text-accent" />
                <div>
                  <h4 class="font-medium text-primary">粘贴论文文本</h4>
                  <p class="text-sm text-muted">直接粘贴论文内容进行分析</p>
                </div>
              </div>
            </div>

            <div>
              <label class="block text-sm font-medium text-secondary mb-2">论文标题 <span class="text-muted">(可选)</span></label>
              <input 
                v-model="newPaperTitle" 
                type="text" 
                placeholder="例如：深度学习在图像识别中的应用研究"
                class="w-full"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-secondary mb-2">论文内容 <span class="text-danger">*</span></label>
              <textarea 
                v-model="newPaperContent" 
                placeholder="请粘贴或输入论文文本内容...&#10;&#10;提示：包含摘要、研究方法、实验结果、结论等章节的论文会获得更好的解析效果。"
                class="w-full min-h-[250px] resize-y"
                @paste="handlePaste"
              ></textarea>
              <p class="text-xs text-muted mt-1">{{ newPaperContent.length }} 字符</p>
            </div>
          </div>
        </div>

        <div class="card-footer p-4 border-t bg-secondary/50 flex justify-between items-center">
          <div class="text-sm text-muted">
            <template v-if="activeTab === 'sample'">
              点击按钮将自动解析并加载测试论文
            </template>
            <template v-else>
              <span v-if="newPaperContent.trim()" class="text-success">✓ 内容已准备好</span>
              <span v-else class="text-warning">请输入论文内容</span>
            </template>
          </div>
          <div class="flex gap-3">
            <button class="btn btn-secondary" @click="closeModal">
              取消
            </button>
            <button 
              v-if="activeTab !== 'sample'"
              class="btn btn-primary"
              @click="createNewPaper"
              :disabled="!newPaperContent.trim()"
            >
              <component :is="icons.Sparkles" class="w-4 h-4 mr-2" />
              开始分析
            </button>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { ref, watch, nextTick } from 'vue'
import { usePaperStore } from '../../stores/paper'
import { PaperParser } from '../../utils/paperParser'
import { samplePapers } from '../../data/samplePapers'
import {
  Upload, X, Sparkles, FileUp, Edit3, FileText
} from 'lucide-vue-next'

const paperStore = usePaperStore()

const props = defineProps({
  show: {
    type: Boolean,
    default: false
  },
  initialMode: {
    type: String,
    default: 'all'
  }
})

const emit = defineEmits(['close', 'paper-created'])

const isOpen = ref(false)
const activeTab = ref('sample')
const fileInputRef = ref(null)
const selectedFile = ref(null)
const isDragOver = ref(false)
const newPaperTitle = ref('')
const newPaperContent = ref('')

const uploadTabs = [
  { key: 'sample', label: '测试论文', icon: Sparkles },
  { key: 'file', label: '上传文件', icon: FileUp },
  { key: 'paste', label: '粘贴文本', icon: Edit3 }
]

const icons = {
  Upload, X, Sparkles, FileUp, Edit3, FileText
}

watch([() => props.show, () => props.initialMode], ([newShow, newMode]) => {
  console.log('UploadModal watch triggered, show:', newShow, 'mode:', newMode)
  if (newShow) {
    isOpen.value = true
    if (newMode === 'file') {
      activeTab.value = 'file'
    } else if (newMode === 'paste') {
      activeTab.value = 'paste'
    } else {
      activeTab.value = 'sample'
    }
  }
}, { immediate: true })

watch(isOpen, (val) => {
  if (!val) {
    emit('close')
    resetForm()
  }
})

function resetForm() {
  newPaperTitle.value = ''
  newPaperContent.value = ''
  selectedFile.value = null
  isDragOver.value = false
}

function closeModal() {
  isOpen.value = false
}

function triggerFileInput() {
  if (fileInputRef.value) {
    fileInputRef.value.click()
  }
}

function formatFileSize(bytes) {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

function handleFileUpload(event) {
  const file = event.target.files[0]
  if (!file) return

  processFile(file)
}

function handleFileDrop(event) {
  isDragOver.value = false
  const file = event.dataTransfer.files[0]
  if (file) {
    processFile(file)
  }
}

function handlePaste(event) {
  const pastedText = event.clipboardData.getData('text')
  if (pastedText) {
    nextTick(() => {
      newPaperContent.value = pastedText
    })
  }
}

function processFile(file) {
  selectedFile.value = file

  const reader = new FileReader()
  reader.onload = (e) => {
    newPaperContent.value = e.target.result
    if (!newPaperTitle.value.trim()) {
      newPaperTitle.value = file.name.replace(/\.(txt|md|html|pdf|doc|docx)$/, '')
    }
  }
  
  try {
    reader.readAsText(file)
  } catch (error) {
    console.error('文件读取失败:', error)
    alert('文件读取失败，请尝试使用粘贴文本功能')
  }
}

async function loadSamplePaper() {
  const sample = samplePapers[0]
  newPaperTitle.value = sample.title
  newPaperContent.value = sample.content
  
  await createNewPaper()
}

async function createNewPaper() {
  if (!newPaperContent.value.trim()) return

  console.log('createNewPaper: 开始创建论文, 标题:', newPaperTitle.value)
  console.log('createNewPaper: 内容长度:', newPaperContent.value.length)

  isOpen.value = false
  selectedFile.value = null

  const paper = paperStore.createPaper(
    newPaperContent.value,
    newPaperTitle.value.trim() || '未命名论文'
  )

  console.log('createNewPaper: 创建论文成功, ID:', paper.id)

  const sections = PaperParser.parse(newPaperContent.value)
  console.log('createNewPaper: 解析章节完成', Object.keys(sections))
  paperStore.updatePaperSections(paper.id, sections)

  const keywords = PaperParser.extractKeywords(newPaperContent.value, 20)
  console.log('createNewPaper: 提取关键词完成, 数量:', keywords.length)
  paperStore.updateKeywords(paper.id, keywords)

  const graph = PaperParser.generateKeywordGraph(keywords)
  paperStore.updateKeywordGraph(paper.id, graph)

  const generatedCards = generateKnowledgeCardsFromSections(sections)
  console.log('createNewPaper: 生成知识卡片, 数量:', generatedCards.length)
  
  for (const card of generatedCards) {
    paperStore.addKnowledgeCard(paper.id, card)
  }

  resetForm()

  await nextTick()
  emit('paper-created', paper)
}

function generateKnowledgeCardsFromSections(sections) {
  const cards = []
  const sectionKeys = ['abstract', 'researchQuestions', 'methods', 'experiments', 'conclusions', 'limitations']
  
  for (const key of sectionKeys) {
    const content = sections[key]
    if (content && content.trim()) {
      const card = PaperParser.generateKnowledgeCard(key, content)
      cards.push(card)
    }
  }
  
  return cards
}
</script>
