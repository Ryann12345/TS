<template>
  <div class="flex-1 flex flex-col overflow-hidden">
    <div class="p-3 border-b flex items-center justify-between">
      <span class="text-sm text-secondary">
        {{ knowledgeCards.length }} 张卡片
      </span>
      <button 
        class="btn btn-ghost text-xs"
        @click="generateAllCards"
      >
        <component :is="icons.Wand2" class="w-3 h-3 mr-1" />
        自动生成
      </button>
    </div>

    <div class="cards-container flex-1 overflow-y-auto p-3">
      <template v-if="knowledgeCards.length === 0">
        <div class="empty-state py-8">
          <component :is="icons.Layers" class="w-12 h-12 text-muted mb-3" />
          <p class="text-sm text-secondary">暂无知识卡片</p>
          <button 
            class="btn btn-outline text-sm mt-3"
            @click="generateAllCards"
          >
            自动生成卡片
          </button>
        </div>
      </template>

      <template v-else>
        <div 
          v-for="card in knowledgeCards" 
          :key="card.id"
          class="card mb-3 cursor-pointer transition-all hover:shadow-md"
          @click="showCardDetail(card)"
        >
          <div class="card-header py-2 px-3">
            <div class="flex items-center gap-2">
              <div class="w-8 h-8 rounded-md flex items-center justify-center" :class="getCardColorClass(card.color)">
                <component :is="getCardIcon(card.icon)" class="w-4 h-4" />
              </div>
              <div>
                <h4 class="text-sm font-medium">{{ card.title }}</h4>
                <p class="text-xs text-muted">{{ getSectionLabel(card.section) }}</p>
              </div>
            </div>
            <button 
              class="btn-icon p-1"
              @click.stop="deleteCard(card.id)"
            >
              <component :is="icons.X" class="w-3 h-3" />
            </button>
          </div>
          <div class="card-body py-2 px-3">
            <p class="text-xs text-secondary line-clamp-3">{{ card.content }}</p>
          </div>
        </div>
      </template>
    </div>

    <Teleport to="body">
      <div 
        v-if="selectedCard" 
        class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
        @click="selectedCard = null"
      >
        <div 
          class="card max-w-lg w-full max-h-[80vh] flex flex-col"
          @click.stop
        >
          <div class="card-header">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-lg flex items-center justify-center" :class="getCardColorClass(selectedCard.color)">
                <component :is="getCardIcon(selectedCard.icon)" class="w-5 h-5" />
              </div>
              <div>
                <h3 class="font-semibold">{{ selectedCard.title }}</h3>
                <p class="text-sm text-muted">{{ getSectionLabel(selectedCard.section) }}</p>
              </div>
            </div>
            <button class="btn-icon" @click="selectedCard = null">
              <component :is="icons.X" class="w-5 h-5" />
            </button>
          </div>
          <div class="card-body flex-1 overflow-y-auto">
            <p class="text-sm text-primary leading-relaxed whitespace-pre-wrap">
              {{ selectedCard.fullContent || selectedCard.content }}
            </p>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { usePaperStore } from '../../stores/paper'
import { PaperParser } from '../../utils/paperParser'
import {
  Layers, Wand2, X, FileText, HelpCircle,
  Cpu, TestTube, CheckCircle, AlertTriangle
} from 'lucide-vue-next'

const paperStore = usePaperStore()

const selectedCard = ref(null)

const knowledgeCards = computed(() => {
  if (!paperStore.currentPaper) return []
  return paperStore.currentPaper.knowledgeCards || []
})

const icons = {
  Layers, Wand2, X, FileText, HelpCircle,
  Cpu, TestTube, CheckCircle, AlertTriangle
}

function generateAllCards() {
  if (!paperStore.currentPaper) return

  const sections = ['abstract', 'researchQuestions', 'methods', 'experiments', 'conclusions', 'limitations']
  const existingSections = paperStore.currentPaper.knowledgeCards.map(c => c.section)

  for (const section of sections) {
    if (existingSections.includes(section)) continue
    
    const content = paperStore.currentPaper.sections[section]
    if (content && content.trim()) {
      const card = PaperParser.generateKnowledgeCard(section, content)
      paperStore.addKnowledgeCard(paperStore.currentPaper.id, card)
    }
  }
}

function showCardDetail(card) {
  selectedCard.value = card
}

function deleteCard(cardId) {
  if (!paperStore.currentPaper) return
  paperStore.deleteKnowledgeCard(paperStore.currentPaper.id, cardId)
}

function getCardIcon(iconName) {
  const iconMap = {
    FileText, HelpCircle, Cpu, TestTube, CheckCircle, AlertTriangle
  }
  return iconMap[iconName] || FileText
}

function getCardColorClass(color) {
  const colorMap = {
    accent: 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400',
    success: 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400',
    warning: 'bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400'
  }
  return colorMap[color] || colorMap.accent
}

function getSectionLabel(section) {
  const labels = {
    abstract: '摘要',
    researchQuestions: '研究问题',
    methods: '研究方法',
    experiments: '实验设计',
    conclusions: '研究结论',
    limitations: '研究局限性'
  }
  return labels[section] || section
}
</script>
