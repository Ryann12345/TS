<template>
  <header class="app-header bg-primary border-b px-4 py-2 flex items-center justify-between z-40">
    <div class="flex items-center gap-4">
      <button 
        v-if="isMobile"
        class="btn-icon md:hidden"
        @click="$emit('toggle-left-sidebar')"
      >
        <component :is="icons.Menu" class="w-5 h-5" />
      </button>
      
      <div class="flex items-center gap-2">
        <div class="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center">
          <component :is="icons.BookOpen" class="w-5 h-5 text-white" />
        </div>
        <div class="hidden sm:block">
          <h1 class="text-lg font-bold text-primary">AI 论文精读平台</h1>
          <p class="text-xs text-muted">PaperReader AI</p>
        </div>
      </div>
    </div>

    <div class="flex items-center gap-2">
      <div class="hidden md:flex items-center gap-2 text-sm text-muted">
        <component :is="icons.FileText" class="w-4 h-4" />
        <span>{{ paperStore.papers.length }} 篇论文</span>
        <span class="mx-1">•</span>
        <component :is="icons.Heart" class="w-4 h-4" />
        <span>{{ paperStore.favorites.length }} 收藏</span>
      </div>

      <div class="flex items-center gap-1 bg-secondary rounded-lg p-1">
        <button 
          class="btn-icon rounded-md"
          :class="paperStore.settings.theme === 'light' ? 'bg-primary shadow-sm' : ''"
          @click="setTheme('light')"
          title="浅色模式"
        >
          <component :is="icons.Sun" class="w-4 h-4" />
        </button>
        <button 
          class="btn-icon rounded-md"
          :class="paperStore.settings.theme === 'dark' ? 'bg-primary shadow-sm' : ''"
          @click="setTheme('dark')"
          title="深色模式"
        >
          <component :is="icons.Moon" class="w-4 h-4" />
        </button>
      </div>

      <button 
        v-if="isMobile"
        class="btn-icon md:hidden"
        @click="$emit('toggle-right-sidebar')"
      >
        <component :is="icons.MessageSquare" class="w-5 h-5" />
      </button>
    </div>
  </header>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { usePaperStore } from '../stores/paper'
import {
  BookOpen, Sun, Moon, Menu, MessageSquare, FileText, Heart
} from 'lucide-vue-next'

const emit = defineEmits(['toggle-left-sidebar', 'toggle-right-sidebar'])

const icons = {
  BookOpen, Sun, Moon, Menu, MessageSquare, FileText, Heart
}

const paperStore = usePaperStore()
const isMobile = ref(false)

function checkMobile() {
  isMobile.value = window.innerWidth < 768
}

function setTheme(theme) {
  paperStore.setTheme(theme)
}

onMounted(() => {
  checkMobile()
  window.addEventListener('resize', checkMobile)
})

onUnmounted(() => {
  window.removeEventListener('resize', checkMobile)
})
</script>
