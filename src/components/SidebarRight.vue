<template>
  <div class="sidebar-right border-l bg-primary flex flex-col h-full" :class="{ 'w-80': !isCollapsed, 'w-16': isCollapsed }">
    <div class="sidebar-header p-3 border-b flex items-center justify-between">
      <template v-if="!isCollapsed">
        <div class="flex gap-1">
          <button 
            class="px-3 py-1.5 text-sm font-medium rounded-md transition-all"
            :class="activePanel === 'chat' ? 'bg-tertiary text-primary' : 'text-secondary hover:text-primary'"
            @click="activePanel = 'chat'"
          >
            AI 助手
          </button>
          <button 
            class="px-3 py-1.5 text-sm font-medium rounded-md transition-all"
            :class="activePanel === 'cards' ? 'bg-tertiary text-primary' : 'text-secondary hover:text-primary'"
            @click="activePanel = 'cards'"
          >
            知识卡片
          </button>
          <button 
            class="px-3 py-1.5 text-sm font-medium rounded-md transition-all"
            :class="activePanel === 'graph' ? 'bg-tertiary text-primary' : 'text-secondary hover:text-primary'"
            @click="activePanel = 'graph'"
          >
            关键词
          </button>
        </div>
      </template>
      <button class="btn-icon" @click="$emit('toggle-collapse')">
        <component :is="isCollapsed ? icons.ChevronLeft : icons.ChevronRight" class="w-4 h-4" />
      </button>
    </div>

    <template v-if="!isCollapsed">
      <div v-if="!paperStore.currentPaper" class="flex-1 flex items-center justify-center">
        <div class="empty-state text-center px-6">
          <component :is="icons.MessageSquare" class="w-16 h-16 text-muted mb-4" />
          <p class="text-secondary">请先选择一篇论文</p>
          <p class="text-xs text-muted mt-1">选择论文后即可使用 AI 助手和知识卡片功能</p>
        </div>
      </div>

      <div v-else class="flex-1 flex flex-col overflow-hidden">
        <AIAssistant v-if="activePanel === 'chat'" />
        <KnowledgeCards v-else-if="activePanel === 'cards'" />
        <KeywordsPanel v-else-if="activePanel === 'graph'" />
      </div>
    </template>

    <template v-else>
      <div class="flex-1 flex flex-col items-center gap-2 p-2">
        <button 
          class="btn-icon w-10 h-10 rounded-lg"
          @click="activePanel = 'chat'; $emit('toggle-collapse')"
          title="AI 助手"
        >
          <component :is="icons.MessageSquare" class="w-5 h-5" />
        </button>
        <button 
          class="btn-icon w-10 h-10 rounded-lg"
          @click="activePanel = 'cards'; $emit('toggle-collapse')"
          title="知识卡片"
        >
          <component :is="icons.Layers" class="w-5 h-5" />
        </button>
        <button 
          class="btn-icon w-10 h-10 rounded-lg"
          @click="activePanel = 'graph'; $emit('toggle-collapse')"
          title="关键词"
        >
          <component :is="icons.Hash" class="w-5 h-5" />
        </button>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { usePaperStore } from '../stores/paper'
import {
  ChevronLeft, ChevronRight, MessageSquare, Layers, Hash
} from 'lucide-vue-next'
import AIAssistant from './assistant/AIAssistant.vue'
import KnowledgeCards from './cards/KnowledgeCards.vue'
import KeywordsPanel from './keywords/KeywordsPanel.vue'

const emit = defineEmits(['toggle-collapse'])

const props = defineProps({
  isCollapsed: {
    type: Boolean,
    default: false
  }
})

const paperStore = usePaperStore()
const activePanel = ref('chat')

const icons = {
  ChevronLeft, ChevronRight, MessageSquare, Layers, Hash
}
</script>
