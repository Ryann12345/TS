<template>
  <div class="bg-secondary/50 p-3 rounded-lg my-2 overflow-x-auto text-sm">
    <table class="w-full border-collapse">
      <thead class="bg-tertiary">
        <tr>
          <th 
            v-for="(header, index) in headers" 
            :key="index"
            class="border px-3 py-2 text-left font-medium"
          >
            {{ header }}
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(row, rowIndex) in rows" :key="rowIndex">
          <td 
            v-for="(cell, cellIndex) in row" 
            :key="cellIndex"
            class="border px-3 py-2"
          >
            {{ cell }}
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  markdownText: {
    type: String,
    required: true
  }
})

const tableData = computed(() => {
  const lines = props.markdownText.split(/<br>|\n/).filter(line => line.trim())
  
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
    return { headers: [], rows: [] }
  }

  const separator = tableLines[1]
  const isSeparator = separator.includes('---') || separator.includes('===')
  
  if (!isSeparator) {
    return { headers: [], rows: [] }
  }

  const headers = tableLines[0].split('|').filter(c => c.trim() !== '').map(c => c.trim())
  const rows = []

  for (let i = 2; i < tableLines.length; i++) {
    const rowCells = tableLines[i].split('|').filter(c => c.trim() !== '').map(c => c.trim())
    if (rowCells.length > 0) {
      rows.push(rowCells)
    }
  }

  return { headers, rows }
})

const headers = computed(() => tableData.value.headers)
const rows = computed(() => tableData.value.rows)
</script>
