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
        <div v-if="activePanel === 'chat'" class="flex-1 flex flex-col overflow-hidden">
          <div class="chat-messages flex-1 overflow-y-auto p-3">
            <template v-if="paperStore.currentPaper.chatHistory.length === 0">
              <div class="welcome-message p-4 text-center">
                <component :is="icons.Bot" class="w-12 h-12 text-accent mx-auto mb-3" />
                <h4 class="font-medium text-primary mb-2">AI 论文助手</h4>
                <p class="text-sm text-secondary mb-4">
                  我可以帮您分析这篇论文。试着问我一些问题，比如：
                </p>
                <div class="flex flex-wrap gap-2 justify-center">
                  <button 
                    v-for="q in suggestedQuestions" 
                    :key="q"
                    class="px-3 py-1.5 text-xs bg-secondary rounded-full text-secondary hover:bg-tertiary hover:text-primary transition-all"
                    @click="askQuestion(q)"
                  >
                    {{ q }}
                  </button>
                </div>
              </div>
            </template>

            <template v-else>
              <div 
                v-for="msg in paperStore.currentPaper.chatHistory" 
                :key="msg.id"
                class="chat-message mb-4 flex"
                :class="msg.role === 'user' ? 'justify-end' : 'justify-start'"
              >
                <div 
                  class="message-content max-w-[85%] rounded-lg p-3"
                  :class="msg.role === 'user' ? 'bg-accent text-white rounded-tr-none' : 'bg-secondary text-primary rounded-tl-none'"
                >
                  <p class="text-sm leading-relaxed whitespace-pre-wrap">{{ msg.content }}</p>
                  <p class="text-xs opacity-60 mt-1">
                    {{ formatTime(msg.timestamp) }}
                  </p>
                </div>
              </div>
            </template>

            <div v-if="isThinking" class="chat-message flex justify-start mb-4">
              <div class="message-content bg-secondary text-primary rounded-lg rounded-tl-none p-3">
                <div class="flex items-center gap-2">
                  <div class="flex gap-1">
                    <span class="w-2 h-2 bg-accent rounded-full animate-pulse"></span>
                    <span class="w-2 h-2 bg-accent rounded-full animate-pulse" style="animation-delay: 0.2s"></span>
                    <span class="w-2 h-2 bg-accent rounded-full animate-pulse" style="animation-delay: 0.4s"></span>
                  </div>
                  <span class="text-sm text-secondary">AI 正在思考...</span>
                </div>
              </div>
            </div>
          </div>

          <div class="chat-input p-3 border-t bg-primary">
            <div class="flex gap-2">
              <input 
                v-model="userInput" 
                type="text" 
                placeholder="输入您的问题..."
                class="flex-1 text-sm"
                @keyup.enter="sendMessage"
                :disabled="isThinking"
              />
              <button 
                class="btn btn-primary px-4"
                @click="sendMessage"
                :disabled="!userInput.trim() || isThinking"
              >
                <component :is="icons.Send" class="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        <div v-if="activePanel === 'cards'" class="flex-1 flex flex-col overflow-hidden">
          <div class="p-3 border-b flex items-center justify-between">
            <span class="text-sm text-secondary">
              {{ paperStore.currentPaper.knowledgeCards.length }} 张卡片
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
            <template v-if="paperStore.currentPaper.knowledgeCards.length === 0">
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
                v-for="card in paperStore.currentPaper.knowledgeCards" 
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
        </div>

        <div v-if="activePanel === 'graph'" class="flex-1 flex flex-col overflow-hidden">
          <div class="p-3 border-b">
            <div class="flex items-center justify-between mb-2">
              <span class="text-sm text-secondary">关键词共现网络</span>
              <button 
                class="btn btn-ghost text-xs"
                @click="regenerateKeywords"
              >
                <component :is="icons.RefreshCw" class="w-3 h-3 mr-1" />
                刷新
              </button>
            </div>
          </div>

          <div class="flex-1 overflow-y-auto p-3">
            <template v-if="!paperStore.currentPaper.keywords || paperStore.currentPaper.keywords.length === 0">
              <div class="empty-state py-8">
                <component :is="icons.Hash" class="w-12 h-12 text-muted mb-3" />
                <p class="text-sm text-secondary">暂无关键词</p>
                <button 
                  class="btn btn-outline text-sm mt-3"
                  @click="regenerateKeywords"
                >
                  提取关键词
                </button>
              </div>
            </template>

            <template v-else>
              <div class="mb-4">
                <h5 class="text-xs font-medium text-secondary mb-2">关键词列表</h5>
                <div class="flex flex-wrap gap-1.5">
                  <span 
                    v-for="kw in paperStore.currentPaper.keywords" 
                    :key="kw.word"
                    class="inline-flex items-center px-2.5 py-1 rounded-full text-xs"
                    :class="getKeywordColorClass(kw.frequency)"
                  >
                    {{ kw.word }}
                    <span class="ml-1 opacity-60">({{ kw.frequency }})</span>
                  </span>
                </div>
              </div>

              <div class="keyword-visualization">
                <h5 class="text-xs font-medium text-secondary mb-2">词频分布</h5>
                <div class="space-y-2">
                  <div 
                    v-for="(kw, index) in topKeywords" 
                    :key="kw.word"
                    class="flex items-center gap-2"
                  >
                    <span class="text-xs text-muted w-16 truncate">{{ kw.word }}</span>
                    <div class="flex-1 h-5 bg-tertiary rounded overflow-hidden">
                      <div 
                        class="h-full bg-gradient-to-r from-accent to-accent/70 rounded transition-all duration-500"
                        :style="{ width: getKeywordBarWidth(kw.frequency, maxFreq) + '%' }"
                      ></div>
                    </div>
                    <span class="text-xs text-muted w-8 text-right">{{ kw.frequency }}</span>
                  </div>
                </div>
              </div>
            </template>
          </div>
        </div>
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
import { usePaperStore } from '../stores/paper'
import { PaperParser } from '../utils/paperParser'
import {
  ChevronLeft, ChevronRight, MessageSquare, Bot, Send,
  Layers, Wand2, X, Hash, RefreshCw, FileText, HelpCircle,
  Cpu, TestTube, CheckCircle, AlertTriangle
} from 'lucide-vue-next'

const emit = defineEmits(['toggle-collapse'])

const props = defineProps({
  isCollapsed: {
    type: Boolean,
    default: false
  }
})

const icons = {
  ChevronLeft, ChevronRight, MessageSquare, Bot, Send,
  Layers, Wand2, X, Hash, RefreshCw, FileText, HelpCircle,
  Cpu, TestTube, CheckCircle, AlertTriangle
}

const paperStore = usePaperStore()
const activePanel = ref('chat')
const userInput = ref('')
const isThinking = ref(false)
const selectedCard = ref(null)

const suggestedQuestions = [
  '这篇论文的研究问题是什么？',
  '本文采用了什么研究方法？',
  '论文的主要创新点是什么？',
  '实验结果如何？',
  '研究结论是什么？',
  '有哪些局限性？'
]

const topKeywords = computed(() => {
  if (!paperStore.currentPaper?.keywords) return []
  return [...paperStore.currentPaper.keywords].slice(0, 10)
})

const maxFreq = computed(() => {
  if (topKeywords.value.length === 0) return 1
  return Math.max(...topKeywords.value.map(kw => kw.frequency))
})

function askQuestion(question) {
  userInput.value = question
  sendMessage()
}

async function sendMessage() {
  if (!userInput.value.trim() || isThinking.value || !paperStore.currentPaper) return

  const question = userInput.value.trim()
  userInput.value = ''

  paperStore.addChatMessage(paperStore.currentPaper.id, {
    role: 'user',
    content: question
  })

  isThinking.value = true

  await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 1000))

  const response = PaperParser.simulateAIResponse(question, paperStore.currentPaper.rawText)

  paperStore.addChatMessage(paperStore.currentPaper.id, {
    role: 'assistant',
    content: response
  })

  isThinking.value = false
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

function regenerateKeywords() {
  if (!paperStore.currentPaper) return

  const keywords = PaperParser.extractKeywords(paperStore.currentPaper.rawText, 20)
  paperStore.updateKeywords(paperStore.currentPaper.id, keywords)

  const graph = PaperParser.generateKeywordGraph(keywords)
  paperStore.updateKeywordGraph(paperStore.currentPaper.id, graph)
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

function getKeywordColorClass(frequency) {
  if (frequency >= 10) return 'bg-accent/20 text-accent font-medium'
  if (frequency >= 5) return 'bg-secondary text-secondary'
  return 'bg-tertiary text-muted'
}

function getKeywordBarWidth(freq, max) {
  return (freq / max) * 100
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

function formatTime(timestamp) {
  const date = new Date(timestamp)
  return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
}
</script>
