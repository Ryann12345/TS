<template>
  <div class="main-content flex flex-col h-full overflow-hidden">
    <ReadingArea 
      @open-upload-modal="showUploadModal = true"
    />
    
    <UploadModal 
      :show="showUploadModal"
      :initial-mode="uploadMode"
      @close="showUploadModal = false"
      @paper-created="onPaperCreated"
    />
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import ReadingArea from './reading/ReadingArea.vue'
import UploadModal from './upload/UploadModal.vue'

const props = defineProps({
  showUploadModal: {
    type: Boolean,
    default: false
  },
  uploadMode: {
    type: String,
    default: 'all'
  }
})

const emit = defineEmits(['close-upload-modal'])

const showUploadModal = ref(false)
const uploadMode = ref('all')

watch(() => props.showUploadModal, (val) => {
  showUploadModal.value = val
  uploadMode.value = props.uploadMode
})

watch(showUploadModal, (val) => {
  if (!val) {
    emit('close-upload-modal')
  }
})

function onPaperCreated(paper) {
  console.log('Paper created:', paper)
}
</script>
