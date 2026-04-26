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
          @click="$emit('open-upload-modal')"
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
              @click="$emit('open-upload-modal')"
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
          <SectionContent 
            v-for="section in sections" 
            :key="section.key"
            :section="section"
            :content="paperStore.currentPaper.sections[section.key]"
            @generate-card="generateCardForSection(section.key)"
          />
        </template>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { usePaperStore } from '../../stores/paper'
import {
  FileText, HelpCircle, Cpu, TestTube, CheckCircle, AlertTriangle,
  Upload, Plus, Eye, EyeOff, Trash2, BookOpen, Heart, HeartOff
} from 'lucide-vue-next'
import SectionContent from './SectionContent.vue'

const paperStore = usePaperStore()

defineEmits(['open-upload-modal'])

const showRawText = ref(false)
const activeSection = ref('abstract')
const paperTitle = ref('')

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
  Upload, Plus, Eye, EyeOff, Trash2, BookOpen, Heart, HeartOff
}

onMounted(() => {
  if (paperStore.currentPaper) {
    paperTitle.value = paperStore.currentPaper.title
  }
})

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

function generateCardForSection(sectionKey) {
  if (!paperStore.currentPaper) return

  const content = paperStore.currentPaper.sections[sectionKey]
  if (!content?.trim()) return

  const existingCard = paperStore.currentPaper.knowledgeCards.find(c => c.section === sectionKey)
  if (existingCard) {
    return
  }

  const card = generateKnowledgeCard(sectionKey, content)
  paperStore.addKnowledgeCard(paperStore.currentPaper.id, card)
}

function generateKnowledgeCard(section, content) {
  const cardTypes = {
    abstract: { type: 'summary', icon: 'FileText', color: 'accent' },
    researchQuestions: { type: 'question', icon: 'HelpCircle', color: 'warning' },
    methods: { type: 'method', icon: 'Cpu', color: 'success' },
    experiments: { type: 'experiment', icon: 'TestTube', color: 'accent' },
    conclusions: { type: 'conclusion', icon: 'CheckCircle', color: 'success' },
    limitations: { type: 'limitation', icon: 'AlertTriangle', color: 'warning' }
  }

  const config = cardTypes[section] || { type: 'general', icon: 'FileText', color: 'accent' }

  const summary = content.length > 200 
    ? content.substring(0, 200) + '...' 
    : content

  const titles = {
    abstract: '摘要',
    researchQuestions: '研究问题',
    methods: '研究方法',
    experiments: '实验设计',
    conclusions: '研究结论',
    limitations: '研究局限性'
  }

  return {
    ...config,
    title: titles[section] || section,
    content: summary,
    fullContent: content,
    section
  }
}
</script>
