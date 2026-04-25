<template>
  <div class="main-content flex flex-col h-full overflow-hidden">
    <template v-if="!paperStore.currentPaper">
      <div class="empty-state h-full">
        <component :is="icons.FileText" class="w-20 h-20 text-muted mb-4" />
        <h3 class="text-xl font-semibold text-primary mb-2">开始您的论文精读</h3>
        <p class="text-secondary mb-8 max-w-md text-center">
          上传或粘贴论文文本，系统将自动解析为摘要、研究问题、方法、实验、结论和局限性六个部分，方便您进行深度学习和研究。
        </p>
        <button 
          class="btn btn-primary text-base px-8 py-3"
          @click="internalShowUploadModal = true"
        >
          <component :is="icons.Upload" class="w-5 h-5 mr-2" />
          上传论文
        </button>
      </div>
    </template>

    <template v-else>
      <div class="content-header bg-primary border-b p-4">
        <div class="flex items-center justify-between flex-wrap gap-3">
          <div class="flex items-center gap-3 flex-1 min-w-0">
            <input 
              v-model="paperTitle" 
              type="text" 
              class="text-lg font-semibold bg-transparent border-none focus:ring-0 p-0 text-primary w-full"
              @blur="updateTitle"
              @keyup.enter="updateTitle"
            />
            <button 
              class="btn-icon flex-shrink-0"
              @click="toggleFavorite"
              :title="isFavorited ? '取消收藏' : '收藏'"
            >
              <component 
                :is="isFavorited ? icons.Heart : icons.HeartOff" 
                class="w-5 h-5" 
                :class="isFavorited ? 'text-red-500' : 'text-muted'"
              />
            </button>
          </div>

          <div class="flex items-center gap-2">
            <div class="flex items-center gap-2 text-sm text-muted">
              <component :is="icons.BookOpen" class="w-4 h-4" />
              <span>阅读进度</span>
              <div class="w-24 h-2 bg-tertiary rounded-full overflow-hidden">
                <div 
                  class="h-full bg-accent transition-all"
                  :style="{ width: paperStore.currentPaper.readingProgress + '%' }"
                ></div>
              </div>
              <span>{{ Math.round(paperStore.currentPaper.readingProgress) }}%</span>
            </div>

            <button 
              class="btn btn-ghost"
              @click="internalShowUploadModal = true"
              title="新建论文"
            >
              <component :is="icons.Plus" class="w-4 h-4" />
            </button>
            <button 
              class="btn btn-ghost"
              @click="showRawText = !showRawText"
              :title="showRawText ? '显示解析结果' : '显示原文'"
            >
              <component :is="showRawText ? icons.EyeOff : icons.Eye" class="w-4 h-4" />
            </button>
            <button 
              class="btn btn-ghost"
              @click="confirmDelete"
              title="删除论文"
            >
              <component :is="icons.Trash2" class="w-4 h-4" />
            </button>
          </div>
        </div>

        <div class="section-tabs mt-4 flex gap-1 overflow-x-auto pb-1">
          <button 
            v-for="section in sections" 
            :key="section.key"
            class="px-4 py-2 text-sm font-medium rounded-md whitespace-nowrap transition-all"
            :class="{
              'bg-tertiary text-primary': activeSection === section.key,
              'text-secondary hover:text-primary hover:bg-secondary': activeSection !== section.key
            }"
            @click="selectSection(section.key)"
          >
            <component :is="section.icon" class="w-4 h-4 inline mr-1.5" />
            {{ section.label }}
          </button>
        </div>
      </div>

      <div class="content-body flex-1 overflow-y-auto p-4" @scroll="onScroll">
        <template v-if="showRawText">
          <div class="card">
            <div class="card-header">
              <span class="card-title flex items-center gap-2">
                <component :is="icons.FileText" class="w-5 h-5" />
                论文原文
              </span>
            </div>
            <div class="card-body">
              <pre class="whitespace-pre-wrap text-sm text-primary leading-relaxed font-sans">
                {{ paperStore.currentPaper.rawText }}
              </pre>
            </div>
          </div>
        </template>

        <template v-else>
          <div v-for="section in sections" :key="section.key" class="mb-8">
            <a :id="section.key" class="scroll-mt-4"></a>
            <div class="card">
              <div class="card-header">
                <div class="flex items-center gap-3">
                  <div class="w-10 h-10 rounded-lg flex items-center justify-center" :class="section.colorClass">
                    <component :is="section.icon" class="w-5 h-5" />
                  </div>
                  <div>
                    <h3 class="font-semibold text-lg">{{ section.label }}</h3>
                    <p class="text-sm text-muted">{{ section.description }}</p>
                  </div>
                </div>
                <div class="flex items-center gap-2">
                  <button 
                    v-if="paperStore.currentPaper.sections[section.key]?.trim()"
                    class="btn btn-ghost text-sm"
                    @click="generateCardForSection(section.key)"
                    title="生成知识卡片"
                  >
                    <component :is="icons.Layers" class="w-4 h-4 mr-1" />
                    生成卡片
                  </button>
                </div>
              </div>
              <div class="card-body">
                <template v-if="paperStore.currentPaper.sections[section.key]?.trim()">
                  <div class="prose prose-sm max-w-none">
                    <div 
                      class="text-sm text-primary leading-relaxed whitespace-pre-wrap"
                      v-html="formatContent(paperStore.currentPaper.sections[section.key])"
                    ></div>
                  </div>
                </template>
                <template v-else>
                  <div class="empty-state py-8">
                    <component :is="section.icon" class="w-12 h-12 text-muted mb-3" />
                    <p class="text-sm text-secondary">该部分暂无解析内容</p>
                    <p class="text-xs text-muted mt-1">论文原文可能未包含相关信息</p>
                  </div>
                </template>
              </div>
            </div>
          </div>
        </template>
      </div>
    </template>

    <Teleport to="body">
      <div 
        v-if="isModalOpen" 
        class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
        @click.self="isModalOpen = false"
      >
        <div class="card w-full max-w-2xl max-h-[85vh] flex flex-col">
          <div class="card-header">
            <h3 class="card-title text-lg flex items-center gap-2">
              <component :is="icons.Upload" class="w-5 h-5" />
              添加新论文
            </h3>
            <button class="btn-icon" @click="isModalOpen = false">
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
                     @click="triggerFileInput">
                  <input 
                    ref="fileInputRef"
                    type="file" 
                    class="hidden" 
                    accept=".txt,.md,.html,.pdf,.doc,.docx"
                    @change="handleFileUpload"
                  />
                  <component :is="icons.FileUp" class="w-12 h-12 text-muted mx-auto mb-3" />
                  <h4 class="font-medium text-primary mb-1">点击选择文件</h4>
                  <p class="text-sm text-muted">支持 .txt, .md, .html, .pdf, .doc 等格式</p>
                  <p class="text-xs text-muted mt-2">或将文件拖放到此区域</p>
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
              <button class="btn btn-secondary" @click="isModalOpen = false">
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
  </div>
</template>

<script setup>
import { ref, watch, computed, onMounted, nextTick } from 'vue'
import { usePaperStore } from '../stores/paper'
import { PaperParser } from '../utils/paperParser'
import { samplePapers } from '../data/samplePapers'
import {
  FileText, HelpCircle, Cpu, TestTube, CheckCircle, AlertTriangle,
  Upload, Plus, Eye, EyeOff, Trash2, BookOpen, Heart, HeartOff,
  X, Layers, Sparkles, FileUp, Edit3
} from 'lucide-vue-next'

const paperStore = usePaperStore()

const props = defineProps({
  showUploadModal: {
    type: Boolean,
    default: false
  },
  uploadMode: {
    type: String,
    default: 'all'
  }
})

const emit = defineEmits(['close-upload-modal'])

const isModalOpen = ref(false)
const showRawText = ref(false)
const activeSection = ref('abstract')
const newPaperTitle = ref('')
const newPaperContent = ref('')
const paperTitle = ref('')
const activeTab = ref('sample')
const fileInputRef = ref(null)
const selectedFile = ref(null)

const uploadTabs = [
  { key: 'sample', label: '测试论文', icon: Sparkles },
  { key: 'file', label: '上传文件', icon: FileUp },
  { key: 'paste', label: '粘贴文本', icon: Edit3 }
]

watch(() => props.showUploadModal, (val) => {
  if (val) {
    isModalOpen.value = true
    if (props.uploadMode === 'file') {
      activeTab.value = 'file'
    } else if (props.uploadMode === 'paste') {
      activeTab.value = 'paste'
    } else {
      activeTab.value = 'sample'
    }
  }
})

watch(isModalOpen, (val) => {
  if (!val) {
    emit('close-upload-modal')
  }
})

const sections = [
  { 
    key: 'abstract', 
    label: '摘要', 
    description: '论文的核心概要和研究目标',
    icon: FileText,
    colorClass: 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400'
  },
  { 
    key: 'researchQuestions', 
    label: '研究问题', 
    description: '论文要解决的核心问题和挑战',
    icon: HelpCircle,
    colorClass: 'bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400'
  },
  { 
    key: 'methods', 
    label: '研究方法', 
    description: '采用的技术路线和算法设计',
    icon: Cpu,
    colorClass: 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400'
  },
  { 
    key: 'experiments', 
    label: '实验设计', 
    description: '实验设置、数据集和评价指标',
    icon: TestTube,
    colorClass: 'bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400'
  },
  { 
    key: 'conclusions', 
    label: '研究结论', 
    description: '主要发现和研究贡献总结',
    icon: CheckCircle,
    colorClass: 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400'
  },
  { 
    key: 'limitations', 
    label: '研究局限性', 
    description: '方法的不足和未来改进方向',
    icon: AlertTriangle,
    colorClass: 'bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400'
  }
]

const isFavorited = computed(() => {
  if (!paperStore.currentPaper) return false
  return paperStore.favorites.includes(paperStore.currentPaper.id)
})

const icons = {
  FileText, HelpCircle, Cpu, TestTube, CheckCircle, AlertTriangle,
  Upload, Plus, Eye, EyeOff, Trash2, BookOpen, Heart, HeartOff,
  X, Layers, Sparkles, FileUp, Edit3
}

onMounted(() => {
  if (paperStore.currentPaper) {
    paperTitle.value = paperStore.currentPaper.title
  }
})

function openUploadModal(mode = 'sample') {
  activeTab.value = mode
  isModalOpen.value = true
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

function selectSection(sectionKey) {
  activeSection.value = sectionKey
  const element = document.getElementById(sectionKey)
  if (element) {
    element.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}

function onScroll(event) {
  const element = event.target
  const scrollTop = element.scrollTop
  const scrollHeight = element.scrollHeight - element.clientHeight
  
  if (scrollHeight > 0) {
    const progress = (scrollTop / scrollHeight) * 100
    if (paperStore.currentPaper) {
      paperStore.updateReadingProgress(paperStore.currentPaper.id, progress)
    }
  }
}

function updateTitle() {
  if (paperStore.currentPaper && paperTitle.value.trim()) {
    paperStore.updatePaper(paperStore.currentPaper.id, { title: paperTitle.value.trim() })
  }
}

function toggleFavorite() {
  if (paperStore.currentPaper) {
    paperStore.toggleFavorite(paperStore.currentPaper.id)
  }
}

function confirmDelete() {
  if (paperStore.currentPaper && confirm('确定要删除这篇论文吗？此操作不可撤销。')) {
    paperStore.deletePaper(paperStore.currentPaper.id)
  }
}

function useSamplePaper() {
  const sample = samplePapers[0]
  newPaperTitle.value = sample.title
  newPaperContent.value = sample.content
}

function handleFileUpload(event) {
  const file = event.target.files[0]
  if (!file) return

  selectedFile.value = file

  const reader = new FileReader()
  reader.onload = (e) => {
    newPaperContent.value = e.target.result
    if (!newPaperTitle.value.trim()) {
      newPaperTitle.value = file.name.replace(/\.(txt|md|html|pdf|doc|docx)$/, '')
    }
  }
  reader.readAsText(file)
}

async function loadSamplePaper() {
  const sample = samplePapers[0]
  newPaperTitle.value = sample.title
  newPaperContent.value = sample.content
  
  await createNewPaper()
}

async function createNewPaper() {
  if (!newPaperContent.value.trim()) return

  isModalOpen.value = false
  selectedFile.value = null

  const paper = paperStore.createPaper(
    newPaperContent.value,
    newPaperTitle.value.trim() || '未命名论文'
  )

  paperTitle.value = paper.title

  const sections = PaperParser.parse(newPaperContent.value)
  paperStore.updatePaperSections(paper.id, sections)

  const keywords = PaperParser.extractKeywords(newPaperContent.value, 20)
  paperStore.updateKeywords(paper.id, keywords)

  const graph = PaperParser.generateKeywordGraph(keywords)
  paperStore.updateKeywordGraph(paper.id, graph)

  newPaperTitle.value = ''
  newPaperContent.value = ''

  await nextTick()
  showRawText.value = false
}

function generateCardForSection(sectionKey) {
  if (!paperStore.currentPaper) return

  const content = paperStore.currentPaper.sections[sectionKey]
  if (!content?.trim()) return

  const existingCard = paperStore.currentPaper.knowledgeCards.find(c => c.section === sectionKey)
  if (existingCard) {
    return
  }

  const card = PaperParser.generateKnowledgeCard(sectionKey, content)
  paperStore.addKnowledgeCard(paperStore.currentPaper.id, card)
}

function formatContent(content) {
  if (!content) return ''

  let formatted = content
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/`([^`]+)`/g, '<code class="bg-tertiary px-1 rounded text-accent">$1</code>')
    .replace(/\n/g, '<br>')

  formatted = formatted.replace(
    /(Table|表)\s*\d+[\s\S]*?(?=<br><br>|<br>$|$)/gi,
    match => `<div class="bg-secondary/50 p-3 rounded-lg my-2 overflow-x-auto text-sm">${match}</div>`
  )

  formatted = formatted.replace(
    /\$\$([\s\S]*?)\$\$/g,
    '<div class="bg-secondary/50 p-3 rounded-lg my-2 text-center font-mono text-sm overflow-x-auto">$1</div>'
  )

  return formatted
}
</script>
