import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import { v4 as uuidv4 } from 'uuid'

const STORAGE_KEY_PAPERS = 'ai-paper-reader-papers'
const STORAGE_KEY_HISTORY = 'ai-paper-reader-history'
const STORAGE_KEY_FAVORITES = 'ai-paper-reader-favorites'
const STORAGE_KEY_SETTINGS = 'ai-paper-reader-settings'
const STORAGE_KEY_CURRENT_PAPER = 'ai-paper-reader-current-paper'

function loadFromStorage(key) {
  try {
    const data = localStorage.getItem(key)
    return data ? JSON.parse(data) : null
  } catch (e) {
    console.error('Failed to load from storage:', e)
    return null
  }
}

function saveToStorage(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data))
  } catch (e) {
    console.error('Failed to save to storage:', e)
  }
}

export const usePaperStore = defineStore('paper', () => {
  const papers = ref(loadFromStorage(STORAGE_KEY_PAPERS) || [])
  const currentPaperId = ref(loadFromStorage(STORAGE_KEY_CURRENT_PAPER) || null)
  const history = ref(loadFromStorage(STORAGE_KEY_HISTORY) || [])
  const favorites = ref(loadFromStorage(STORAGE_KEY_FAVORITES) || [])
  const settings = ref(loadFromStorage(STORAGE_KEY_SETTINGS) || {
    theme: 'light',
    fontSize: 'medium',
    autoSave: true
  })

  const currentPaper = computed(() => {
    return papers.value.find(p => p.id === currentPaperId.value) || null
  })

  const favoritePapers = computed(() => {
    return papers.value.filter(p => favorites.value.includes(p.id))
  })

  watch(papers, (val) => saveToStorage(STORAGE_KEY_PAPERS, val), { deep: true })
  watch(currentPaperId, (val) => saveToStorage(STORAGE_KEY_CURRENT_PAPER, val))
  watch(history, (val) => saveToStorage(STORAGE_KEY_HISTORY, val), { deep: true })
  watch(favorites, (val) => saveToStorage(STORAGE_KEY_FAVORITES, val), { deep: true })
  watch(settings, (val) => saveToStorage(STORAGE_KEY_SETTINGS, val), { deep: true })

  function createPaper(text, title = '未命名论文') {
    const paper = {
      id: uuidv4(),
      title: title,
      rawText: text,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      sections: {
        abstract: '',
        researchQuestions: '',
        methods: '',
        experiments: '',
        conclusions: '',
        limitations: ''
      },
      readingProgress: 0,
      knowledgeCards: [],
      chatHistory: [],
      keywords: [],
      keywordGraph: null
    }

    papers.value.unshift(paper)
    currentPaperId.value = paper.id
    addToHistory(paper.id)
    
    return paper
  }

  function updatePaper(paperId, updates) {
    const index = papers.value.findIndex(p => p.id === paperId)
    if (index !== -1) {
      papers.value[index] = {
        ...papers.value[index],
        ...updates,
        updatedAt: Date.now()
      }
    }
  }

  function deletePaper(paperId) {
    papers.value = papers.value.filter(p => p.id !== paperId)
    history.value = history.value.filter(h => h.paperId !== paperId)
    removeFromFavorites(paperId)
    
    if (currentPaperId.value === paperId) {
      currentPaperId.value = papers.value.length > 0 ? papers.value[0].id : null
    }
  }

  function setCurrentPaper(paperId) {
    currentPaperId.value = paperId
    addToHistory(paperId)
  }

  function addToHistory(paperId) {
    const existing = history.value.findIndex(h => h.paperId === paperId)
    const historyItem = {
      paperId,
      accessedAt: Date.now()
    }
    
    if (existing !== -1) {
      history.value[existing] = historyItem
    } else {
      history.value.unshift(historyItem)
      if (history.value.length > 50) {
        history.value = history.value.slice(0, 50)
      }
    }
  }

  function addToFavorites(paperId) {
    if (!favorites.value.includes(paperId)) {
      favorites.value.push(paperId)
    }
  }

  function removeFromFavorites(paperId) {
    favorites.value = favorites.value.filter(id => id !== paperId)
  }

  function toggleFavorite(paperId) {
    if (favorites.value.includes(paperId)) {
      removeFromFavorites(paperId)
      return false
    } else {
      addToFavorites(paperId)
      return true
    }
  }

  function updateReadingProgress(paperId, progress) {
    const index = papers.value.findIndex(p => p.id === paperId)
    if (index !== -1) {
      papers.value[index].readingProgress = Math.max(0, Math.min(100, progress))
      papers.value[index].updatedAt = Date.now()
    }
  }

  function addChatMessage(paperId, message) {
    const index = papers.value.findIndex(p => p.id === paperId)
    if (index !== -1) {
      const chatMessage = {
        id: uuidv4(),
        ...message,
        timestamp: Date.now()
      }
      papers.value[index].chatHistory.push(chatMessage)
      papers.value[index].updatedAt = Date.now()
    }
  }

  function addKnowledgeCard(paperId, card) {
    const index = papers.value.findIndex(p => p.id === paperId)
    if (index !== -1) {
      const knowledgeCard = {
        id: uuidv4(),
        ...card,
        createdAt: Date.now()
      }
      papers.value[index].knowledgeCards.push(knowledgeCard)
      papers.value[index].updatedAt = Date.now()
      return knowledgeCard
    }
    return null
  }

  function deleteKnowledgeCard(paperId, cardId) {
    const index = papers.value.findIndex(p => p.id === paperId)
    if (index !== -1) {
      papers.value[index].knowledgeCards = papers.value[index].knowledgeCards.filter(
        c => c.id !== cardId
      )
    }
  }

  function updateKeywords(paperId, keywords) {
    const index = papers.value.findIndex(p => p.id === paperId)
    if (index !== -1) {
      papers.value[index].keywords = keywords
      papers.value[index].updatedAt = Date.now()
    }
  }

  function updateKeywordGraph(paperId, graph) {
    const index = papers.value.findIndex(p => p.id === paperId)
    if (index !== -1) {
      papers.value[index].keywordGraph = graph
      papers.value[index].updatedAt = Date.now()
    }
  }

  function setTheme(theme) {
    settings.value.theme = theme
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }

  function getHistoryPapers() {
    return history.value
      .map(h => {
        const paper = papers.value.find(p => p.id === h.paperId)
        return paper ? { ...paper, accessedAt: h.accessedAt } : null
      })
      .filter(Boolean)
  }

  function updatePaperSections(paperId, sections) {
    const index = papers.value.findIndex(p => p.id === paperId)
    if (index !== -1) {
      papers.value[index].sections = {
        ...papers.value[index].sections,
        ...sections
      }
      papers.value[index].updatedAt = Date.now()
    }
  }

  if (settings.value.theme === 'dark') {
    document.documentElement.classList.add('dark')
  }

  return {
    papers,
    currentPaperId,
    currentPaper,
    history,
    favorites,
    settings,
    favoritePapers,
    createPaper,
    updatePaper,
    deletePaper,
    setCurrentPaper,
    addToFavorites,
    removeFromFavorites,
    toggleFavorite,
    updateReadingProgress,
    addChatMessage,
    addKnowledgeCard,
    deleteKnowledgeCard,
    updateKeywords,
    updateKeywordGraph,
    setTheme,
    getHistoryPapers,
    updatePaperSections
  }
})
