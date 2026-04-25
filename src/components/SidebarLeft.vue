<template>
  <div class="sidebar-left border-r bg-primary flex flex-col h-full" :class="{ 'w-64': !isCollapsed, 'w-16': isCollapsed }">
    <div class="sidebar-header p-3 border-b flex items-center justify-between">
      <template v-if="!isCollapsed">
        <h2 class="font-semibold text-primary flex items-center gap-2">
          <component :is="icons.FileText" class="w-5 h-5 text-accent" />
          论文列表
        </h2>
      </template>
      <button class="btn-icon" @click="$emit('toggle-collapse')">
        <component :is="isCollapsed ? icons.ChevronRight : icons.ChevronLeft" class="w-4 h-4" />
      </button>
    </div>

    <template v-if="!isCollapsed">
      <div class="sidebar-tabs flex border-b">
        <button 
          class="flex-1 px-3 py-2 text-sm font-medium transition-all"
          :class="activeTab === 'papers' ? 'text-accent border-b-2 border-accent' : 'text-secondary hover:text-primary'"
          @click="activeTab = 'papers'"
        >
          全部论文
        </button>
        <button 
          class="flex-1 px-3 py-2 text-sm font-medium transition-all"
          :class="activeTab === 'favorites' ? 'text-accent border-b-2 border-accent' : 'text-secondary hover:text-primary'"
          @click="activeTab = 'favorites'"
        >
          收藏夹
        </button>
        <button 
          class="flex-1 px-3 py-2 text-sm font-medium transition-all"
          :class="activeTab === 'history' ? 'text-accent border-b-2 border-accent' : 'text-secondary hover:text-primary'"
          @click="activeTab = 'history'"
        >
          历史记录
        </button>
      </div>

      <div class="sidebar-search p-3">
        <div class="relative">
          <component :is="icons.Search" class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
          <input 
            v-model="searchQuery" 
            type="text" 
            placeholder="搜索论文..." 
            class="w-full pl-9 pr-3 py-2 text-sm bg-secondary border rounded-md"
          />
        </div>
      </div>

      <div class="paper-list flex-1 overflow-y-auto p-2">
        <template v-if="displayPapers.length === 0">
          <div class="empty-state py-8">
            <component :is="icons.Inbox" class="w-12 h-12 text-muted mb-2" />
            <p class="text-sm text-muted">暂无论文</p>
            <p class="text-xs text-muted mt-1">开始上传或粘贴论文吧</p>
          </div>
        </template>

        <template v-else>
          <div 
            v-for="paper in displayPapers" 
            :key="paper.id"
            class="paper-item p-3 rounded-md cursor-pointer transition-all mb-2"
            :class="{ 
              'bg-tertiary': paperStore.currentPaperId === paper.id,
              'hover:bg-secondary': paperStore.currentPaperId !== paper.id 
            }"
            @click="selectPaper(paper.id)"
          >
            <div class="flex items-start justify-between mb-1">
              <h3 class="text-sm font-medium text-primary line-clamp-2 flex-1 pr-2">
                {{ paper.title }}
              </h3>
              <button 
                class="btn-icon p-1 flex-shrink-0"
                @click.stop="toggleFavorite(paper.id)"
              >
                <component 
                  :is="paperStore.favorites.includes(paper.id) ? icons.Heart : icons.HeartOff" 
                  class="w-4 h-4" 
                  :class="paperStore.favorites.includes(paper.id) ? 'text-red-500' : 'text-muted'"
                />
              </button>
            </div>
            
            <div class="flex items-center gap-2 text-xs text-muted">
              <span class="flex items-center gap-1">
                <component :is="icons.Clock" class="w-3 h-3" />
                {{ formatDate(paper.updatedAt || paper.createdAt) }}
              </span>
              
              <template v-if="paper.readingProgress > 0">
                <span class="badge badge-accent">
                  {{ Math.round(paper.readingProgress) }}%
                </span>
              </template>
            </div>

            <div v-if="paper.readingProgress > 0" class="progress-bar mt-2">
              <div class="progress-bar-fill" :style="{ width: paper.readingProgress + '%' }"></div>
            </div>
          </div>
        </template>
      </div>

      <div class="sidebar-footer p-3 border-t space-y-2">
        <button 
          class="btn btn-primary w-full"
          @click="$emit('load-sample')"
        >
          <component :is="icons.Sparkles" class="w-4 h-4 mr-2" />
          加载测试论文
        </button>
        
        <div class="grid grid-cols-2 gap-2">
          <button 
            class="btn btn-secondary w-full text-sm"
            @click="$emit('upload-file')"
          >
            <component :is="icons.FileUp" class="w-4 h-4 mr-1" />
            上传文件
          </button>
          <button 
            class="btn btn-secondary w-full text-sm"
            @click="$emit('paste-text')"
          >
            <component :is="icons.Edit3" class="w-4 h-4 mr-1" />
            粘贴文本
          </button>
        </div>
      </div>
    </template>

    <template v-else>
      <div class="flex-1 flex flex-col items-center gap-2 p-2">
        <button 
          class="btn-icon w-10 h-10 rounded-lg"
          @click="$emit('load-sample')"
          title="加载测试论文"
        >
          <component :is="icons.Sparkles" class="w-5 h-5" />
        </button>
        <button 
          class="btn-icon w-10 h-10 rounded-lg"
          @click="$emit('upload-file')"
          title="上传文件"
        >
          <component :is="icons.FileUp" class="w-5 h-5" />
        </button>
        <button 
          class="btn-icon w-10 h-10 rounded-lg"
          @click="$emit('paste-text')"
          title="粘贴文本"
        >
          <component :is="icons.Edit3" class="w-5 h-5" />
        </button>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { usePaperStore } from '../stores/paper'
import {
  FileText, ChevronLeft, ChevronRight, Search, Inbox,
  Heart, HeartOff, Clock, Plus, FileUp, Edit3, Sparkles
} from 'lucide-vue-next'

const emit = defineEmits(['toggle-collapse', 'new-paper', 'upload-file', 'paste-text', 'load-sample'])

const props = defineProps({
  isCollapsed: {
    type: Boolean,
    default: false
  }
})

const icons = {
  FileText, ChevronLeft, ChevronRight, Search, Inbox,
  Heart, HeartOff, Clock, Plus, FileUp, Edit3, Sparkles
}

const paperStore = usePaperStore()
const activeTab = ref('papers')
const searchQuery = ref('')

const displayPapers = computed(() => {
  let papers = []
  
  switch (activeTab.value) {
    case 'papers':
      papers = [...paperStore.papers]
      break
    case 'favorites':
      papers = paperStore.favoritePapers
      break
    case 'history':
      papers = paperStore.getHistoryPapers()
      break
  }

  if (searchQuery.value.trim()) {
    const query = searchQuery.value.toLowerCase()
    papers = papers.filter(p => 
      p.title.toLowerCase().includes(query) ||
      p.rawText.toLowerCase().includes(query)
    )
  }

  return papers
})

function selectPaper(paperId) {
  paperStore.setCurrentPaper(paperId)
}

function toggleFavorite(paperId) {
  paperStore.toggleFavorite(paperId)
}

function formatDate(timestamp) {
  const date = new Date(timestamp)
  const now = new Date()
  const diffMs = now - date
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMins / 60)
  const diffDays = Math.floor(diffHours / 24)

  if (diffMins < 1) return '刚刚'
  if (diffMins < 60) return `${diffMins}分钟前`
  if (diffHours < 24) return `${diffHours}小时前`
  if (diffDays < 7) return `${diffDays}天前`
  
  return date.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' })
}
</script>
