<template>
  <div class="flex-1 flex flex-col overflow-hidden">
    <div class="chat-messages flex-1 overflow-y-auto p-3">
      <template v-if="!hasChatHistory">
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
          v-for="msg in chatHistory" 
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
</template>

<script setup>
import { ref, computed } from 'vue'
import { usePaperStore } from '../../stores/paper'
import { PaperParser } from '../../utils/paperParser'
import { Bot, Send } from 'lucide-vue-next'

const paperStore = usePaperStore()

const userInput = ref('')
const isThinking = ref(false)

const suggestedQuestions = [
  '这篇论文的研究问题是什么？',
  '本文采用了什么研究方法？',
  '论文的主要创新点是什么？',
  '实验结果如何？',
  '研究结论是什么？',
  '有哪些局限性？'
]

const chatHistory = computed(() => {
  if (!paperStore.currentPaper) return []
  return paperStore.currentPaper.chatHistory || []
})

const hasChatHistory = computed(() => {
  return chatHistory.value.length > 0
})

const icons = {
  Bot, Send
}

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

function formatTime(timestamp) {
  const date = new Date(timestamp)
  return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
}
</script>
