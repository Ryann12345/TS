<template>
  <div class="mb-8">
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
            v-if="hasContent"
            class="btn btn-ghost text-sm"
            @click="$emit('generate-card')"
            title="生成知识卡片"
          >
            <component :is="icons.Layers" class="w-4 h-4 mr-1" />
            生成卡片
          </button>
        </div>
      </div>
      <div class="card-body">
        <template v-if="hasContent">
          <div class="prose prose-sm max-w-none">
            <div 
              class="text-sm text-primary leading-relaxed"
              v-html="formattedContent"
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

<script setup>
import { computed } from 'vue'
import { Layers } from 'lucide-vue-next'

const props = defineProps({
  section: {
    type: Object,
    required: true
  },
  content: {
    type: String,
    default: ''
  }
})

defineEmits(['generate-card'])

const icons = {
  Layers
}

const hasContent = computed(() => {
  return props.content?.trim()
})

const formattedContent = computed(() => {
  if (!props.content) return ''

  let formatted = props.content
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/`([^`]+)`/g, '<code class="bg-tertiary px-1 rounded text-accent">$1</code>')
    .replace(/\n/g, '<br>')

  formatted = formatted.replace(
    /(Table|表)\s*\d+[\s\S]*?(?=<br><br>|<br>$|$)/gi,
    match => {
      const tableHtml = parseMarkdownTable(match)
      return `<div class="bg-secondary/50 p-3 rounded-lg my-2 overflow-x-auto text-sm">${tableHtml}</div>`
    }
  )

  formatted = formatted.replace(
    /\$\$([\s\S]*?)\$\$/g,
    '<div class="bg-secondary/50 p-3 rounded-lg my-2 text-center font-mono text-sm overflow-x-auto">$1</div>'
  )

  return formatted
})

function parseMarkdownTable(text) {
  const lines = text.split(/<br>|\n/).filter(line => line.trim())
  
  const tableLines = []
  let inTable = false
  
  for (const line of lines) {
    const trimmed = line.trim()
    if (trimmed.startsWith('|') && trimmed.endsWith('|')) {
      inTable = true
      tableLines.push(trimmed)
    } else if (inTable && trimmed.includes('|')) {
      tableLines.push(trimmed)
    }
  }

  if (tableLines.length < 2) {
    return text
  }

  const cells = tableLines[0].split('|').filter(c => c.trim() !== '')
  const separator = tableLines[1]
  const isSeparator = separator.includes('---') || separator.includes('===')
  
  if (!isSeparator) {
    return text
  }

  let html = '<table class="w-full border-collapse text-sm">\n'
  
  html += '<thead class="bg-tertiary">\n<tr>\n'
  for (const cell of cells) {
    html += `<th class="border px-3 py-2 text-left font-medium">${cell.trim()}</th>\n`
  }
  html += '</tr>\n</thead>\n'

  html += '<tbody>\n'
  for (let i = 2; i < tableLines.length; i++) {
    const rowCells = tableLines[i].split('|').filter(c => c.trim() !== '')
    if (rowCells.length === 0) continue
    
    html += '<tr>\n'
    for (const cell of rowCells) {
      html += `<td class="border px-3 py-2">${cell.trim()}</td>\n`
    }
    html += '</tr>\n'
  }
  html += '</tbody>\n</table>\n'

  return html
}
</script>
