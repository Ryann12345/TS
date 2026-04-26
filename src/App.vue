<template>
  <div class="app-container flex flex-col h-full w-full">
    <AppHeader 
      @toggle-left-sidebar="leftSidebarOpen = !leftSidebarOpen"
      @toggle-right-sidebar="rightSidebarOpen = !rightSidebarOpen"
    />

    <div class="app-main flex-1 flex overflow-hidden">
      <div 
        v-if="isMobile && leftSidebarOpen"
        class="sidebar-overlay visible"
        @click="leftSidebarOpen = false"
      ></div>
      
      <SidebarLeft 
        class="sidebar-left"
        :class="{ 'open': isMobile && leftSidebarOpen }"
        :is-collapsed="isLeftCollapsed"
        @toggle-collapse="isLeftCollapsed = !isLeftCollapsed"
        @new-paper="openUploadModal('all')"
        @load-sample="createSamplePaper"
        @upload-file="openUploadModal('file')"
        @paste-text="openUploadModal('paste')"
      />

      <div class="main-area flex-1 flex flex-col overflow-hidden">
        <PaperContent 
          @open-upload-modal="openUploadModal('all')"
        />
      </div>

      <div 
        v-if="isMobile && rightSidebarOpen"
        class="sidebar-overlay visible"
        @click="rightSidebarOpen = false"
      ></div>

      <SidebarRight 
        class="sidebar-right"
        :class="{ 'open': isMobile && rightSidebarOpen }"
        :is-collapsed="isRightCollapsed"
        @toggle-collapse="isRightCollapsed = !isRightCollapsed"
      />
    </div>

    <UploadModal 
      :show="showUploadModal"
      :initial-mode="uploadMode"
      @close="closeUploadModal"
      @paper-created="onPaperCreated"
    />
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, nextTick } from 'vue'
import { usePaperStore } from './stores/paper'
import { PaperParser } from './utils/paperParser'
import { samplePapers } from './data/samplePapers'
import AppHeader from './components/AppHeader.vue'
import SidebarLeft from './components/SidebarLeft.vue'
import SidebarRight from './components/SidebarRight.vue'
import PaperContent from './components/PaperContent.vue'
import UploadModal from './components/upload/UploadModal.vue'

const paperStore = usePaperStore()

const isMobile = ref(false)
const isLeftCollapsed = ref(false)
const isRightCollapsed = ref(false)
const leftSidebarOpen = ref(false)
const rightSidebarOpen = ref(false)
const showUploadModal = ref(false)
const uploadMode = ref('sample')

function openUploadModal(mode = 'sample') {
  console.log('openUploadModal called with mode:', mode)
  uploadMode.value = mode
  if (showUploadModal.value) {
    showUploadModal.value = false
    nextTick(() => {
      showUploadModal.value = true
    })
  } else {
    showUploadModal.value = true
  }
}

function closeUploadModal() {
  showUploadModal.value = false
}

function onPaperCreated(paper) {
  console.log('Paper created:', paper)
}

function createSamplePaper() {
  const sample = samplePapers[0]
  
  const paper = paperStore.createPaper(sample.content, sample.title)
  
  const sections = PaperParser.parse(sample.content)
  paperStore.updatePaperSections(paper.id, sections)
  
  const keywords = PaperParser.extractKeywords(sample.content, 20)
  paperStore.updateKeywords(paper.id, keywords)
  
  const graph = PaperParser.generateKeywordGraph(keywords)
  paperStore.updateKeywordGraph(paper.id, graph)

  const sectionKeys = ['abstract', 'researchQuestions', 'methods', 'experiments', 'conclusions', 'limitations']
  for (const key of sectionKeys) {
    const content = sections[key]
    if (content && content.trim()) {
      const card = PaperParser.generateKnowledgeCard(key, content)
      paperStore.addKnowledgeCard(paper.id, card)
    }
  }
  
  return paper
}

function checkMobile() {
  isMobile.value = window.innerWidth < 1024
  if (!isMobile.value) {
    leftSidebarOpen.value = false
    rightSidebarOpen.value = false
  }
}

onMounted(() => {
  checkMobile()
  window.addEventListener('resize', checkMobile)
})

onUnmounted(() => {
  window.removeEventListener('resize', checkMobile)
})
</script>
