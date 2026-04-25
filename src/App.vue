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
        @new-paper="showUploadModal = true"
      />

      <div class="main-area flex-1 flex flex-col overflow-hidden">
        <PaperContent :show-upload-modal="showUploadModal" @close-upload-modal="showUploadModal = false" />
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
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import AppHeader from './components/AppHeader.vue'
import SidebarLeft from './components/SidebarLeft.vue'
import SidebarRight from './components/SidebarRight.vue'
import PaperContent from './components/PaperContent.vue'

const isMobile = ref(false)
const isLeftCollapsed = ref(false)
const isRightCollapsed = ref(false)
const leftSidebarOpen = ref(false)
const rightSidebarOpen = ref(false)
const showUploadModal = ref(false)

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
