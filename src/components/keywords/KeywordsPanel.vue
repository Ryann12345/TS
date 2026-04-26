<template>
  <div class="flex-1 flex flex-col overflow-hidden">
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
      <template v-if="!hasKeywords">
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
              v-for="kw in keywords" 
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
</template>

<script setup>
import { computed } from 'vue'
import { usePaperStore } from '../../stores/paper'
import { PaperParser } from '../../utils/paperParser'
import { Hash, RefreshCw } from 'lucide-vue-next'

const paperStore = usePaperStore()

const keywords = computed(() => {
  if (!paperStore.currentPaper?.keywords) return []
  return paperStore.currentPaper.keywords
})

const hasKeywords = computed(() => {
  return keywords.value.length > 0
})

const topKeywords = computed(() => {
  return [...keywords.value].slice(0, 10)
})

const maxFreq = computed(() => {
  if (topKeywords.value.length === 0) return 1
  return Math.max(...topKeywords.value.map(kw => kw.frequency))
})

const icons = {
  Hash, RefreshCw
}

function regenerateKeywords() {
  if (!paperStore.currentPaper) return

  const keywords = PaperParser.extractKeywords(paperStore.currentPaper.rawText, 20)
  paperStore.updateKeywords(paperStore.currentPaper.id, keywords)

  const graph = PaperParser.generateKeywordGraph(keywords)
  paperStore.updateKeywordGraph(paperStore.currentPaper.id, graph)
}

function getKeywordColorClass(frequency) {
  if (frequency >= 10) return 'bg-accent/20 text-accent font-medium'
  if (frequency >= 5) return 'bg-secondary text-secondary'
  return 'bg-tertiary text-muted'
}

function getKeywordBarWidth(freq, max) {
  return (freq / max) * 100
}
</script>
