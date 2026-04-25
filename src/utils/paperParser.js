export class PaperParser {
  static sectionKeywords = {
    abstract: ['abstract', '摘要', '概要', 'summary', 'overview'],
    researchQuestions: ['research questions', '研究问题', 'problem', '问题', 'introduction', '引言', 'background', '背景'],
    methods: ['method', '方法', 'methodology', '方法学', 'approach', '方法', 'algorithm', '算法', 'framework', '框架', 'architecture', '架构'],
    experiments: ['experiment', '实验', 'evaluation', '评估', 'result', '结果', 'dataset', '数据集', 'setup', '设置'],
    conclusions: ['conclusion', '结论', 'summary', '总结', 'future work', '未来工作'],
    limitations: ['limitation', '局限性', 'challenge', '挑战', 'drawback', '缺点', 'weakness', '弱点']
  }

  static parse(text) {
    const sections = {
      abstract: '',
      researchQuestions: '',
      methods: '',
      experiments: '',
      conclusions: '',
      limitations: ''
    }

    const normalizedText = text.replace(/\r\n/g, '\n').trim()
    
    const paragraphs = normalizedText.split(/\n\s*\n/).filter(p => p.trim())
    
    if (paragraphs.length === 0) {
      return sections
    }

    const firstPara = paragraphs[0].toLowerCase()
    if (firstPara.length < 500 || 
        firstPara.includes('abstract') || 
        firstPara.includes('摘要')) {
      sections.abstract = paragraphs[0]
    } else {
      sections.abstract = paragraphs[0]
    }

    const sectionBoundaries = []
    const sectionOrder = ['abstract', 'researchQuestions', 'methods', 'experiments', 'conclusions', 'limitations']

    for (let i = 0; i < paragraphs.length; i++) {
      const para = paragraphs[i].trim()
      const paraLower = para.toLowerCase()
      
      for (const section of sectionOrder) {
        const keywords = PaperParser.sectionKeywords[section]
        for (const keyword of keywords) {
          const escapedKeyword = keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
          const regex = new RegExp(`(^|\\s)${escapedKeyword}($|\\s|:|：)`, 'i')
          
          if (para.length < 100 && regex.test(paraLower)) {
            sectionBoundaries.push({
              index: i,
              section,
              keyword
            })
            break
          }
        }
      }
    }

    sectionBoundaries.sort((a, b) => a.index - b.index)

    const uniqueBoundaries = []
    const seenSections = new Set()
    
    for (const boundary of sectionBoundaries) {
      if (!seenSections.has(boundary.section)) {
        seenSections.add(boundary.section)
        uniqueBoundaries.push(boundary)
      }
    }

    if (uniqueBoundaries.length === 0) {
      return PaperParser.smartDivide(paragraphs, sections)
    }

    for (let i = 0; i < uniqueBoundaries.length; i++) {
      const current = uniqueBoundaries[i]
      const next = uniqueBoundaries[i + 1]
      
      const startIdx = current.index + 1
      const endIdx = next ? next.index : paragraphs.length
      
      const sectionContent = paragraphs.slice(startIdx, endIdx).join('\n\n')
      
      if (sectionContent.trim()) {
        sections[current.section] = sectionContent
      }
    }

    const firstBoundary = uniqueBoundaries[0]
    if (firstBoundary.index > 0) {
      const preContent = paragraphs.slice(0, firstBoundary.index).join('\n\n')
      if (preContent.trim()) {
        if (sections.abstract.length < preContent.length) {
          sections.abstract = preContent
        }
      }
    }

    return PaperParser.fillEmptySections(sections, paragraphs)
  }

  static smartDivide(paragraphs, sections) {
    const totalLength = paragraphs.reduce((sum, p) => sum + p.length, 0)
    
    if (totalLength === 0) return sections

    const sectionWeights = {
      abstract: 0.15,
      researchQuestions: 0.15,
      methods: 0.25,
      experiments: 0.25,
      conclusions: 0.12,
      limitations: 0.08
    }

    let currentLength = 0
    let paraIndex = 0
    const sectionOrder = ['abstract', 'researchQuestions', 'methods', 'experiments', 'conclusions', 'limitations']

    for (const section of sectionOrder) {
      const targetLength = totalLength * sectionWeights[section]
      const sectionParas = []
      
      while (paraIndex < paragraphs.length && currentLength < targetLength) {
        sectionParas.push(paragraphs[paraIndex])
        currentLength += paragraphs[paraIndex].length
        paraIndex++
      }
      
      sections[section] = sectionParas.join('\n\n')
    }

    while (paraIndex < paragraphs.length) {
      sections.conclusions += '\n\n' + paragraphs[paraIndex]
      paraIndex++
    }

    return sections
  }

  static fillEmptySections(sections, paragraphs) {
    const allText = paragraphs.join('\n\n')
    
    for (const [section, content] of Object.entries(sections)) {
      if (!content.trim()) {
        switch (section) {
          case 'abstract':
            sections[section] = paragraphs.slice(0, Math.min(3, paragraphs.length)).join('\n\n')
            break
          case 'limitations':
            const limitationsText = PaperParser.extractByKeywords(allText, ['limitation', 'challenge', 'drawback'])
            if (limitationsText) {
              sections[section] = limitationsText
            }
            break
          default:
            const extracted = PaperParser.extractByKeywords(allText, PaperParser.sectionKeywords[section])
            if (extracted) {
              sections[section] = extracted
            }
        }
      }
    }

    return sections
  }

  static extractByKeywords(text, keywords) {
    const sentences = text.split(/[。.！!?？]/)
    const matchingSentences = []

    for (const sentence of sentences) {
      const lowerSentence = sentence.toLowerCase()
      for (const keyword of keywords) {
        if (lowerSentence.includes(keyword.toLowerCase())) {
          matchingSentences.push(sentence.trim())
          break
        }
      }
    }

    return matchingSentences.join('。')
  }

  static extractKeywords(text, count = 15) {
    const stopWords = new Set([
      '的', '了', '是', '在', '和', '与', '或', '这', '那', '有', '为',
      '以', '及', '等', '将', '被', '对', '于', '从', '到', '中', '上',
      '下', '一个', '每个', '所有', '可以', '能够', '需要', '可能',
      'the', 'a', 'an', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
      'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could',
      'should', 'may', 'might', 'must', 'shall', 'can', 'need', 'dare',
      'and', 'or', 'but', 'so', 'yet', 'for', 'nor', 'as', 'if', 'when',
      'than', 'because', 'while', 'although', 'after', 'before', 'since',
      'until', 'unless', 'that', 'which', 'who', 'whom', 'whose', 'what',
      'where', 'when', 'why', 'how', 'this', 'that', 'these', 'those',
      'it', 'its', 'of', 'in', 'on', 'at', 'by', 'with', 'about', 'into',
      'through', 'during', 'before', 'after', 'above', 'below', 'to', 'from'
    ])

    const chineseWords = PaperParser.extractChineseWords(text)
    const englishWords = PaperParser.extractEnglishWords(text)
    
    const wordFreq = {}

    for (const word of chineseWords) {
      if (word.length >= 2 && !stopWords.has(word)) {
        wordFreq[word] = (wordFreq[word] || 0) + 1
      }
    }

    for (const word of englishWords) {
      const lowerWord = word.toLowerCase()
      if (word.length >= 3 && !stopWords.has(lowerWord)) {
        wordFreq[word] = (wordFreq[word] || 0) + 1
      }
    }

    const sortedWords = Object.entries(wordFreq)
      .sort((a, b) => b[1] - a[1])
      .slice(0, count)
      .map(([word, freq]) => ({ word, frequency: freq }))

    return sortedWords
  }

  static extractChineseWords(text) {
    const chineseRegex = /[\u4e00-\u9fa5]+/g
    const matches = text.match(chineseRegex) || []
    const words = []
    
    for (const match of matches) {
      for (let len = 2; len <= Math.min(4, match.length); len++) {
        for (let i = 0; i <= match.length - len; i++) {
          words.push(match.substring(i, i + len))
        }
      }
    }
    
    return words
  }

  static extractEnglishWords(text) {
    const englishRegex = /[a-zA-Z]+/g
    return text.match(englishRegex) || []
  }

  static generateKeywordGraph(keywords) {
    if (!keywords || keywords.length < 2) {
      return { nodes: [], links: [] }
    }

    const nodes = keywords.map((kw, index) => ({
      id: kw.word,
      name: kw.word,
      value: kw.frequency,
      category: index % 5
    }))

    const links = []
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        if (Math.random() > 0.4) {
          links.push({
            source: nodes[i].id,
            target: nodes[j].id,
            value: Math.random() * 0.5 + 0.5
          })
        }
      }
    }

    return { nodes, links }
  }

  static generateKnowledgeCard(section, content) {
    const cardTypes = {
      abstract: { type: 'summary', icon: 'FileText', color: 'accent' },
      researchQuestions: { type: 'question', icon: 'HelpCircle', color: 'warning' },
      methods: { type: 'method', icon: 'Cpu', color: 'success' },
      experiments: { type: 'experiment', icon: 'TestTube', color: 'accent' },
      conclusions: { type: 'conclusion', icon: 'CheckCircle', color: 'success' },
      limitations: { type: 'limitation', icon: 'AlertTriangle', color: 'warning' }
    }

    const config = cardTypes[section] || { type: 'general', icon: 'FileText', color: 'accent' }

    const summary = content.length > 200 
      ? content.substring(0, 200) + '...' 
      : content

    return {
      ...config,
      title: PaperParser.getSectionTitle(section),
      content: summary,
      fullContent: content,
      section
    }
  }

  static getSectionTitle(section) {
    const titles = {
      abstract: '摘要',
      researchQuestions: '研究问题',
      methods: '研究方法',
      experiments: '实验设计',
      conclusions: '研究结论',
      limitations: '研究局限性'
    }
    return titles[section] || section
  }

  static simulateAIResponse(question, paperContent) {
    const responses = {
      '研究问题': '本文主要研究了以下问题：1) 如何提升深度学习模型在小样本场景下的泛化能力；2) 探索了新的数据增强策略；3) 比较了不同架构在特定任务上的表现。',
      '方法': '本文采用了以下研究方法：1) 提出了一种新型的注意力机制，增强了模型对关键特征的捕捉能力；2) 使用了混合训练策略，结合了有监督学习和自监督学习；3) 设计了多尺度特征融合模块。',
      '创新点': '本文的主要创新点包括：1) 提出了新的网络架构，在保持计算效率的同时提升了性能；2) 设计了自适应的数据增强策略；3) 在多个基准数据集上取得了最先进的结果。',
      '实验': '实验部分详细介绍了：1) 数据集的选择和预处理方法；2) 评价指标的定义；3) 对比实验的设置；4) 消融实验的分析；5) 可视化结果的展示。',
      '结论': '研究结论表明：1) 所提出的方法在各项指标上均优于基线方法；2) 通过消融实验验证了各个模块的有效性；3) 该方法具有良好的可扩展性，可以应用于其他相关任务。',
      '局限性': '研究的局限性包括：1) 在极端小样本场景下性能下降明显；2) 对超参数较为敏感；3) 计算开销较大，需要进一步优化；4) 在某些特定类型的数据上表现不稳定。'
    }

    let bestMatch = null
    let bestScore = 0

    for (const [key, response] of Object.entries(responses)) {
      const score = PaperParser.calculateSimilarity(question, key)
      if (score > bestScore) {
        bestScore = score
        bestMatch = response
      }
    }

    if (bestScore > 0.3 && bestMatch) {
      return bestMatch
    }

    const genericResponses = [
      `基于论文内容，针对您的问题"${question}"，我可以提供以下分析：论文中探讨了相关的研究方法和实验设计，主要贡献在于提出了创新性的解决方案，并通过详细的实验验证了其有效性。建议您参考论文的"研究方法"和"实验设计"部分获取更详细的信息。`,
      `关于您提出的"${question}"这个问题，论文中涉及了相关讨论。根据我的理解，该研究主要关注于解决特定领域的挑战，通过系统性的方法分析和实验验证，得出了有价值的结论。您可以进一步查阅论文的具体章节以获得更深入的理解。`,
      `您的问题"${question}"非常好。这篇论文从多个角度探讨了相关主题，包括理论分析、方法设计和实验验证。论文的核心贡献在于提出了新的思路和技术方案，这些内容在论文的各个部分都有详细阐述。`
    ]

    return genericResponses[Math.floor(Math.random() * genericResponses.length)]
  }

  static calculateSimilarity(text1, text2) {
    const words1 = new Set(text1.toLowerCase().split(/\s+/))
    const words2 = new Set(text2.toLowerCase().split(/\s+/))
    
    const intersection = new Set([...words1].filter(x => words2.has(x)))
    const union = new Set([...words1, ...words2])
    
    return union.size === 0 ? 0 : intersection.size / union.size
  }
}
