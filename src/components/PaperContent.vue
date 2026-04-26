<template>
  <div class="main-content flex flex-col h-full overflow-hidden">
    <ReadingArea 
      @open-upload-modal="$emit('open-upload-modal')"
    />
  </div>
</template>

<script setup>
import ReadingArea from './reading/ReadingArea.vue'

defineEmits(['open-upload-modal'])
</script>
