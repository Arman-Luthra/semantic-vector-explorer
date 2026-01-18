"use client"

import { useState, useEffect, useRef, useMemo } from "react"
import { gsap } from "gsap"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ScatterChart, Scatter, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, LineChart, Line, AreaChart, Area } from 'recharts'
import { Send, Plus, X } from 'lucide-react'

interface ChatMessage {
  id: string
  type: 'user' | 'model' | 'processing'
  content: string
  isStreaming?: boolean
}

export default function Home() {
  const [hasEntered, setHasEntered] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [activeTab, setActiveTab] = useState("feature-analysis")
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([])
  const [inputValue, setInputValue] = useState("")
  const [isProcessing, setIsProcessing] = useState(false)
  const [isFeaturesLoading, setIsFeaturesLoading] = useState(false)
  const chatContainerRef = useRef<HTMLDivElement>(null)
  const messageRefs = useRef<Map<string, HTMLDivElement>>(new Map())
  const animatedMessages = useRef<Set<string>>(new Set())
  const streamingTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const streamingMessageRef = useRef<HTMLDivElement | null>(null)
  const [hoveredActivation, setHoveredActivation] = useState<{index: number, value: number, name: string} | null>(null)
  const [hoveredMatrixCell, setHoveredMatrixCell] = useState<{rowIdx: number, colIdx: number, rowWord: string, colWord: string, similarity: number} | null>(null)
  const sendButtonRef = useRef<HTMLDivElement>(null)
  const headerRef = useRef<HTMLElement>(null)
  const tabsListRef = useRef<HTMLDivElement>(null)
  const chatCardRef = useRef<HTMLDivElement>(null)
  const featureCardRef = useRef<HTMLDivElement>(null)
  const graphCardsRef = useRef<HTMLDivElement>(null)
  const vectorArithmeticCardsRef = useRef<HTMLDivElement>(null)
  const footerRef = useRef<HTMLElement>(null)

  const handleEnter = () => {
    setIsLoading(true)
    setTimeout(() => {
      setIsLoading(false)
      setHasEntered(true)
    }, 2000)
  }

  const handleSendMessage = () => {
    if (!inputValue.trim() || isProcessing) return

    if (sendButtonRef.current) {
      gsap.to(sendButtonRef.current, {
        scale: 0.9,
        duration: 0.1,
        yoyo: true,
        repeat: 1,
        ease: "power2.inOut"
      })
    }

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      type: 'user',
      content: inputValue.trim()
    }

    setChatMessages(prev => [...prev, userMessage])
    const currentInput = inputValue.trim().toLowerCase()
    setInputValue("")
    setIsProcessing(true)
    
    if (currentInput.includes("capital") && currentInput.includes("england")) {
      setIsFeaturesLoading(true)
    }

    setTimeout(() => {
      const processingMessageId = (Date.now() + 1).toString()
      const processingMessage: ChatMessage = {
        id: processingMessageId,
        type: 'processing',
        content: ''
      }
      setChatMessages(prev => [...prev, processingMessage])
      setIsProcessing(false)

      setTimeout(() => {
        let fullResponse = "I understand your question. Let me analyze the semantic vectors to provide an accurate response."
        
        if (currentInput.includes("capital") && currentInput.includes("england")) {
          fullResponse = "The capital of England is London"
          setTimeout(() => {
            setFeatureData(demoFeatureData.map(f => ({ ...f })))
            setIsFeaturesLoading(false)
          }, 500)
        }
        
        setChatMessages(prev => prev.map(m => 
          m.id === processingMessageId 
            ? { id: processingMessageId, type: 'model' as const, content: '', isStreaming: true }
            : m
        ))

        let currentIndex = 0
        const streamText = () => {
          if (currentIndex === 0) {
            requestAnimationFrame(() => {
              setTimeout(() => {
                const messageElement = document.querySelector(`[data-message-id="${processingMessageId}"]`) as HTMLElement
                if (messageElement) {
                  gsap.set(messageElement, { opacity: 0, y: 5 })
                  gsap.to(messageElement, { 
                    opacity: 1, 
                    y: 0, 
                    duration: 0.3, 
                    ease: "power2.out" 
                  })
                }
              }, 20)
            })
          }
          
          if (currentIndex < fullResponse.length) {
            setChatMessages(prev => prev.map(m => 
              m.id === processingMessageId 
                ? { id: processingMessageId, type: 'model' as const, content: fullResponse.slice(0, currentIndex + 1), isStreaming: true }
                : m
            ))
            currentIndex++
            streamingTimeoutRef.current = setTimeout(streamText, 30)
          } else {
            setChatMessages(prev => prev.map(m => 
              m.id === processingMessageId 
                ? { id: processingMessageId, type: 'model' as const, content: fullResponse, isStreaming: false }
                : m
            ))
          }
        }
        streamText()
      }, 1500)
    }, 450)
  }

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight
    }
  }, [chatMessages])

  useEffect(() => {
    return () => {
      if (streamingTimeoutRef.current) {
        clearTimeout(streamingTimeoutRef.current)
      }
    }
  }, [])

  useEffect(() => {
    const lastMessage = chatMessages[chatMessages.length - 1]
    if (lastMessage && !animatedMessages.current.has(lastMessage.id)) {
      const element = messageRefs.current.get(lastMessage.id)
      if (element) {
        animatedMessages.current.add(lastMessage.id)
        gsap.fromTo(element, 
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.4, ease: "power2.out" }
        )
      }
    }
  }, [chatMessages])

  useEffect(() => {
    if (hasEntered) {
      const elements = [
        headerRef.current,
        tabsListRef.current,
        chatCardRef.current,
        featureCardRef.current,
        graphCardsRef.current,
        vectorArithmeticCardsRef.current,
        footerRef.current
      ].filter(Boolean) as HTMLElement[]

      elements.forEach((el, index) => {
        gsap.set(el, { opacity: 0, y: 30 })
        gsap.to(el, {
          opacity: 1,
          y: 0,
          duration: 0.6,
          delay: index * 0.1,
          ease: "power2.out"
        })
      })
    }
  }, [hasEntered])

  useEffect(() => {
    if (hasEntered) {
      if (activeTab === 'feature-analysis') {
        const elements = [
          chatCardRef.current,
          featureCardRef.current,
          graphCardsRef.current
        ].filter(Boolean) as HTMLElement[]

        elements.forEach((el) => {
          gsap.set(el, { opacity: 0, y: 20 })
        })

        elements.forEach((el, index) => {
          gsap.to(el, { 
            opacity: 1, 
            y: 0, 
            duration: 0.5, 
            delay: index * 0.08,
            ease: "power2.out" 
          })
        })
      } else if (activeTab === 'vector-arithmetic') {
        const elements = [
          vectorArithmeticCardsRef.current
        ].filter(Boolean) as HTMLElement[]

        elements.forEach((el) => {
          gsap.set(el, { opacity: 0, y: 20 })
        })

        elements.forEach((el, index) => {
          gsap.to(el, { 
            opacity: 1, 
            y: 0, 
            duration: 0.5, 
            delay: index * 0.08,
            ease: "power2.out" 
          })
        })
      }
    }
  }, [activeTab, hasEntered])

  const demoFeatureData = [
    { id: 4521, name: "British", activation: 0.92, weight: 0.0, modified: false, layer: 12 },
    { id: 8192, name: "Europe", activation: 0.87, weight: 0.0, modified: false, layer: 14 },
    { id: 3344, name: "Isle", activation: 0.78, weight: 0.0, modified: false, layer: 11 },
    { id: 1256, name: "London", activation: 0.85, weight: 0.0, modified: false, layer: 13 },
    { id: 9871, name: "Iberia", activation: 0.45, weight: 0.0, modified: false, layer: 10 },
  ]

  const [featureData, setFeatureData] = useState<typeof demoFeatureData>([])
  
  interface VectorOperation {
    id: string
    value: string
    operator: '+' | '-'
  }
  
  const [vectorOperations, setVectorOperations] = useState<VectorOperation[]>([
    { id: '1', value: '', operator: '-' },
    { id: '2', value: '', operator: '+' },
  ])
  
  const [isVectorProcessing, setIsVectorProcessing] = useState(false)
  
  const demoVectorResults = [
    { rank: 1, word: "queen", sim: 0.923, dist: 0.077, freq: 12409 },
    { rank: 2, word: "monarch", sim: 0.871, dist: 0.129, freq: 3201 },
    { rank: 3, word: "princess", sim: 0.823, dist: 0.177, freq: 8142 },
    { rank: 4, word: "royal", sim: 0.779, dist: 0.221, freq: 15678 },
    { rank: 5, word: "empress", sim: 0.745, dist: 0.255, freq: 2156 },
    { rank: 6, word: "ruler", sim: 0.712, dist: 0.288, freq: 5432 },
    { rank: 7, word: "sovereign", sim: 0.689, dist: 0.311, freq: 1890 },
    { rank: 8, word: "crown", sim: 0.665, dist: 0.335, freq: 9876 },
    { rank: 9, word: "throne", sim: 0.642, dist: 0.358, freq: 4567 },
    { rank: 10, word: "regent", sim: 0.621, dist: 0.379, freq: 1234 },
    { rank: 11, word: "nobility", sim: 0.598, dist: 0.402, freq: 2345 },
    { rank: 12, word: "aristocrat", sim: 0.576, dist: 0.424, freq: 1234 },
    { rank: 13, word: "majesty", sim: 0.554, dist: 0.446, freq: 3456 },
    { rank: 14, word: "dynasty", sim: 0.532, dist: 0.468, freq: 2123 },
    { rank: 15, word: "kingdom", sim: 0.511, dist: 0.489, freq: 5678 },
  ]
  
  const [vectorResults, setVectorResults] = useState<typeof demoVectorResults>([])
  
  const addVectorOperation = () => {
    const newId = Date.now().toString()
    setVectorOperations([...vectorOperations, { id: newId, value: '', operator: '+' }])
  }
  
  const removeVectorOperation = (id: string) => {
    if (vectorOperations.length > 1) {
      setVectorOperations(vectorOperations.filter(op => op.id !== id))
    }
  }
  
  const updateVectorOperation = (id: string, field: 'value' | 'operator', newValue: string) => {
    setVectorOperations(vectorOperations.map(op => 
      op.id === id ? { ...op, [field]: newValue } : op
    ))
  }
  
  const toggleOperator = (id: string) => {
    setVectorOperations(vectorOperations.map(op => 
      op.id === id ? { ...op, operator: op.operator === '+' ? '-' : '+' } : op
    ))
  }
  
  const handleCompute = () => {
    const hasValues = vectorOperations.some(op => op.value.trim() !== '')
    if (!hasValues || isVectorProcessing) return
    
    setIsVectorProcessing(true)
    setVectorResults([])
    
    setTimeout(() => {
      setIsVectorProcessing(false)
      setVectorResults(demoVectorResults)
    }, 2000)
  }

  const updateFeatureWeight = (id: number, delta: number) => {
    setFeatureData(prev => prev.map(f => {
      if (f.id === id) {
        const newWeight = Math.max(-5, Math.min(5, f.weight + delta))
        return { ...f, weight: newWeight, modified: newWeight !== 0 }
      }
      return f
    }))
  }

  const handleResetFeatures = () => {
    setFeatureData(demoFeatureData.map(f => ({ ...f })))
  }

  const handleResubmit = () => {
    const lastUserMessage = [...chatMessages].reverse().find(m => m.type === 'user')
    if (!lastUserMessage) return

    const resubmitUserMessage: ChatMessage = {
      id: Date.now().toString(),
      type: 'user',
      content: lastUserMessage.content
    }

    setChatMessages(prev => [...prev, resubmitUserMessage])
    setIsProcessing(true)

    setTimeout(() => {
      const processingMessageId = (Date.now() + 1).toString()
      const processingMessage: ChatMessage = {
        id: processingMessageId,
        type: 'processing',
        content: ''
      }
      setChatMessages(prev => [...prev, processingMessage])
      setIsProcessing(false)

      setTimeout(() => {
        const iberiaFeature = featureData.find(f => f.name === "Iberia")
        const iberiaIncreased = iberiaFeature && iberiaFeature.weight > 0
        const isEnglandQuestion = lastUserMessage.content.toLowerCase().includes("capital") && lastUserMessage.content.toLowerCase().includes("england")
        
        let fullResponse = "Based on the modified feature activations, I can provide an updated response with different semantic emphasis."
        
        if (isEnglandQuestion && iberiaIncreased) {
          fullResponse = "The capital of England is near the Iberian Peninsula"
        } else if (isEnglandQuestion) {
          fullResponse = "The capital of England is London"
        }
        
        setChatMessages(prev => prev.map(m => 
          m.id === processingMessageId 
            ? { id: processingMessageId, type: 'model' as const, content: '', isStreaming: true }
            : m
        ))

        let currentIndex = 0
        const streamText = () => {
          if (currentIndex === 0) {
            requestAnimationFrame(() => {
              setTimeout(() => {
                const messageElement = document.querySelector(`[data-message-id="${processingMessageId}"]`) as HTMLElement
                if (messageElement) {
                  gsap.set(messageElement, { opacity: 0, y: 5 })
                  gsap.to(messageElement, { 
                    opacity: 1, 
                    y: 0, 
                    duration: 0.3, 
                    ease: "power2.out" 
                  })
                }
              }, 20)
            })
          }
          
          if (currentIndex < fullResponse.length) {
            setChatMessages(prev => prev.map(m => 
              m.id === processingMessageId 
                ? { id: processingMessageId, type: 'model' as const, content: fullResponse.slice(0, currentIndex + 1), isStreaming: true }
                : m
            ))
            currentIndex++
            streamingTimeoutRef.current = setTimeout(streamText, 30)
          } else {
            setChatMessages(prev => prev.map(m => 
              m.id === processingMessageId 
                ? { id: processingMessageId, type: 'model' as const, content: fullResponse, isStreaming: false }
                : m
            ))
          }
        }
        streamText()
      }, 1500)
    }, 450)
  }

  const topActivations = useMemo(() => featureData.length > 0 ? featureData.map((f) => ({
    name: f.name.slice(0, 10),
    value: f.activation,
  })) : [], [featureData])


  const layerActivations = Array.from({ length: 16 }, (_, i) => ({
    layer: i,
    value: Math.random() * 0.8 + 0.2,
  }))


  const scatterData = [
    { x: 0.2, y: 0.8, label: 'queen' }, { x: -0.3, y: 0.7, label: 'king' }, { x: -0.4, y: -0.6, label: 'man' },
    { x: 0.3, y: -0.7, label: 'woman' }, { x: 0.5, y: -0.5, label: 'royal' },
  ]

  if (isLoading) {
    return (
      <div className="dark min-h-screen bg-black text-zinc-100 flex items-center justify-center">
        <div className="text-center" style={{ fontFamily: 'Gerstner, sans-serif' }}>
          <div className="flex items-center justify-center mb-4">
            <div className="w-8 h-8 border-2 border-zinc-600 border-t-zinc-100 rounded-full animate-spin"></div>
          </div>
          <p className="text-sm text-zinc-400">Processing...</p>
        </div>
      </div>
    )
  }

  if (!hasEntered) {
    return (
      <div className="dark min-h-screen bg-black text-zinc-100 flex">
        <div className="w-1/2 flex items-center justify-center p-12">
          <video 
            src={`/prism-video.mp4?t=${Date.now()}`}
            autoPlay
            loop
            muted
            playsInline
            className="w-full h-full object-cover rounded-sm"
            key="prism-video"
          />
        </div>
        <div className="w-1/2 flex flex-col items-center justify-center p-12 relative">
          <div className="text-center" style={{ fontFamily: 'Gerstner, sans-serif' }}>
            <div className="flex items-center justify-center gap-3 mb-2">
              <img 
                src="/prism-icon.png" 
                alt="Prism Icon" 
                className="h-10 w-10"
                style={{ filter: 'brightness(0) invert(1)' }}
              />
              <h1 className="text-4xl font-medium">Prism</h1>
            </div>
            <p className="text-base text-zinc-400 mb-6">Semantic Vector Explorer</p>
            <button 
              onClick={handleEnter}
              className="text-zinc-100 underline underline-offset-4 hover:text-zinc-300 text-sm"
            >
              Enter
            </button>
          </div>
          <div className="absolute bottom-12 text-center" style={{ fontFamily: 'Gerstner, sans-serif' }}>
            <p className="text-xs text-zinc-500">Senior Capstone Project by Arman Luthra, Isaac Grannis, and Joseph Ansorg</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="dark min-h-screen bg-black text-zinc-100">
      <header ref={headerRef} className="border-b border-zinc-800 bg-zinc-950">
        <div className="container mx-auto px-6 py-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <img 
                src="/prism-icon.png" 
                alt="Prism Icon" 
                className="h-5 w-5"
                style={{ filter: 'brightness(0) invert(1)' }}
              />
            <div>
                <h1 className="text-base font-semibold tracking-wide">Prism</h1>
                <p className="text-xs text-zinc-500 mt-0.5">Semantic Vector Explorer</p>
              </div>
            </div>
            <div className="flex items-center gap-3 text-xs  text-zinc-400">
              <span>Gemma-2-2b</span>
              <span className="text-zinc-700">|</span>
              <span>16,384 Features</span>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList ref={tabsListRef} className="grid w-full grid-cols-2 bg-zinc-900 rounded-sm p-1">
            <TabsTrigger value="feature-analysis" className="text-sm rounded-sm data-[state=active]:bg-zinc-800">
              Feature Analysis
            </TabsTrigger>
            <TabsTrigger value="vector-arithmetic" className="text-sm rounded-sm data-[state=active]:bg-zinc-800">
              Vector Arithmetic
            </TabsTrigger>
          </TabsList>

          <TabsContent value="feature-analysis" className={activeTab !== 'feature-analysis' ? 'hidden' : ''}>
            <div className="grid grid-cols-4 gap-6" style={{ height: 'calc(100vh - 240px)' }}>
              {/* Chat - Full Height Left Side */}
              <Card ref={chatCardRef} className="col-span-2 flex flex-col">
                <CardHeader>
                  <CardTitle className="text-xs">Chat Interface</CardTitle>
                </CardHeader>
                <CardContent className="flex-1 flex flex-col">
                  <div ref={chatContainerRef} className="rounded-sm p-3 flex-1 overflow-y-auto bg-black space-y-3">
                    {chatMessages.map((message) => (
                      <div 
                        key={message.id}
                        ref={(el) => {
                          if (el) messageRefs.current.set(message.id, el)
                        }}
                        className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                      >
                        {message.type === 'processing' ? (
                          <div className="bg-zinc-900 rounded-sm px-3 py-2 max-w-[85%]">
                            <div className="text-[9px] text-zinc-500 mb-1">MODEL</div>
                            <div className="flex items-center gap-2">
                              <div className="w-2 h-2 bg-zinc-500 rounded-full animate-pulse"></div>
                              <div className="text-xs text-zinc-400">Processing...</div>
                            </div>
                          </div>
                        ) : (
                          <div className={`rounded-sm px-3 py-2 max-w-[85%] ${message.type === 'user' ? 'bg-zinc-800' : 'bg-zinc-900'}`}>
                            <div className="text-[9px] text-zinc-500 mb-1">{message.type === 'user' ? 'USER' : 'MODEL'}</div>
                            <div 
                              className="text-xs" 
                              data-message-id={message.id}
                              style={message.isStreaming && message.content === '' ? { opacity: 0 } : {}}
                            >
                              {message.content}
                              {message.isStreaming && <span className="inline-block w-0.5 h-3 bg-zinc-400 ml-0.5 animate-pulse"></span>}
                      </div>
                    </div>
                        )}
                      </div>
                    ))}
                  </div>
                  <div className="relative mt-2">
                    <Input 
                      value={inputValue}
                      onChange={(e) => setInputValue(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault()
                          handleSendMessage()
                        }
                      }}
                      className="bg-black rounded-l-sm rounded-r-full text-xs h-12 pr-10 border-0" 
                      placeholder="Ask..." 
                    />
                    <div ref={sendButtonRef} className="absolute right-1 top-1/2 -translate-y-1/2">
                      <Button 
                        onClick={handleSendMessage}
                        disabled={!inputValue.trim() || isProcessing}
                        className="bg-white text-black h-8 w-8 p-1.5 rounded-full hover:bg-zinc-200 disabled:pointer-events-none"
                      >
                        <Send size={14} />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Right side - Features and Graphs */}
              <div className="col-span-2 flex flex-col gap-6">
                {/* Feature Steering */}
                <Card ref={featureCardRef} className="flex flex-col h-[420px]">
                  <CardHeader>
                    <CardTitle className="text-xs">Feature Steering</CardTitle>
                  </CardHeader>
                  <CardContent className="flex-1 flex flex-col space-y-4 overflow-hidden">
                    <div className="space-y-2 flex-1 overflow-y-auto">
                      {isFeaturesLoading ? (
                        <div className="h-full flex items-center justify-center">
                          <div className="text-center">
                            <div className="flex items-center justify-center mb-3">
                              <div className="w-5 h-5 border-2 border-zinc-600 border-t-zinc-100 rounded-full animate-spin"></div>
                            </div>
                            <p className="text-[10px] text-zinc-500">Loading features...</p>
                          </div>
                        </div>
                      ) : featureData.length === 0 ? (
                        <div className="h-full flex items-center justify-center">
                          <p className="text-[10px] text-zinc-500">Features will appear after sending a message</p>
                        </div>
                      ) : (
                      featureData.map((f, index) => (
                        <div key={f.id} className={`flex items-center justify-between p-2.5 rounded-sm ${index < featureData.length / 2 ? 'bg-black' : 'bg-zinc-900'}`}>
                          <div className="flex-1 min-w-0 pr-3">
                            <div className="text-xs  truncate">{f.name}</div>
                            <div className="text-[9px] text-zinc-500 ">#{f.id} • L{f.layer}</div>
                          </div>
                          <div className="flex items-center gap-1 rounded-sm p-0.5">
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              className="h-7 w-7 p-0 text-xs rounded-sm"
                              onClick={() => updateFeatureWeight(f.id, -0.5)}
                            >
                              −
                            </Button>
                            <span className=" text-[10px] w-11 text-center">{f.weight > 0 ? '+' : ''}{f.weight.toFixed(1)}</span>
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              className="h-7 w-7 p-0 text-xs rounded-sm"
                              onClick={() => updateFeatureWeight(f.id, 0.5)}
                            >
                              +
                            </Button>
                          </div>
                        </div>
                      ))
                      )}
                    </div>
                    <div className="flex gap-2">
                      <Button 
                        onClick={handleResetFeatures}
                        variant="outline" 
                        className="flex-1 text-xs rounded-sm h-9 border-0"
                      >
                        Reset
                      </Button>
                      <Button 
                        onClick={handleResubmit}
                        className="flex-1 text-xs bg-white text-black rounded-sm h-9 hover:bg-zinc-200"
                      >
                        Resubmit
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* Two graphs */}
                <div ref={graphCardsRef} className="grid grid-cols-2 gap-6 h-[240px]">
                  <Card className="h-full overflow-hidden">
                    <CardHeader className="py-2">
                      <CardTitle className="text-xs">Top Activations</CardTitle>
                    </CardHeader>
                    <CardContent className="py-1">
                      <div className="w-full h-[160px] relative">
                        {isFeaturesLoading ? (
                          <div className="h-full flex items-center justify-center">
                            <div className="text-center">
                              <div className="flex items-center justify-center mb-2">
                                <div className="w-4 h-4 border-2 border-zinc-600 border-t-zinc-100 rounded-full animate-spin"></div>
                              </div>
                              <p className="text-[9px] text-zinc-500">Loading...</p>
                            </div>
                          </div>
                        ) : topActivations.length === 0 ? (
                          <div className="h-full flex items-center justify-center">
                            <p className="text-[9px] text-zinc-500">Send a message to see activations</p>
                          </div>
                        ) : (
                        <>
                        <svg width="100%" height="160" className="absolute inset-0">
                          <line x1="25" y1="150" x2="100%" y2="150" stroke="#27272a" strokeWidth="1" />
                          <line x1="25" y1="150" x2="25" y2="5" stroke="#27272a" strokeWidth="1" />
                          <text x="12" y="80" fill="#71717a" fontSize="7" textAnchor="middle" transform="rotate(-90 12 80)">
                            Activation
                          </text>
                          <text x="55%" y="155" fill="#71717a" fontSize="7" textAnchor="middle">
                            Feature
                          </text>
                        </svg>
                        <div className="w-full h-[140px] relative flex items-end justify-between px-6 pb-1">
                          {topActivations.map((entry, colIndex) => {
                            const dotSize = 2
                            const dotSpacing = 2.5
                            const isLeftHalf = colIndex < topActivations.length / 2
                            const maxValue = Math.max(...topActivations.map(e => e.value))
                            const opacity = entry.value / maxValue
                            const availableHeight = 140
                            const dotHeight = dotSize * 2
                            const maxDots = Math.floor((availableHeight + dotSpacing) / (dotHeight + dotSpacing))
                            const numDots = Math.round((entry.value / maxValue) * maxDots)
                            
                            return (
                              <div 
                                key={colIndex} 
                                className="flex flex-col items-center justify-end relative group"
                                style={{ width: '100%' }}
                                onMouseEnter={() => setHoveredActivation({ index: colIndex, value: entry.value, name: entry.name })}
                                onMouseLeave={() => setHoveredActivation(null)}
                              >
                                {Array.from({ length: numDots }, (_, dotIndex) => {
                                  const fillColor = isLeftHalf ? "#a1a1aa" : "#52525b"
                                  
                                  return (
                                    <div
                                      key={`dot-${colIndex}-${dotIndex}`}
                                      className="flex gap-0.5 items-center justify-center"
                                      style={{
                                        marginBottom: `${dotSpacing}px`
                                      }}
                                    >
                                      {Array.from({ length: 3 }, (_, widthIndex) => (
                                        <div
                                          key={`dot-${colIndex}-${dotIndex}-${widthIndex}`}
                                          className="rounded-full"
                                          style={{
                                            width: `${dotSize * 2}px`,
                                            height: `${dotSize * 2}px`,
                                            backgroundColor: fillColor,
                                            opacity: opacity
                                          }}
                                        />
                                      ))}
                                    </div>
                                  )
                                })}
                                {hoveredActivation?.index === colIndex && (
                                  <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-zinc-900 border border-zinc-800 px-2 py-1 rounded-sm text-[9px] whitespace-nowrap z-10">
                                    {hoveredActivation.name}: {hoveredActivation.value.toFixed(3)}
                                  </div>
                                )}
                              </div>
                            )
                          })}
                        </div>
                        </>
                        )}
                      </div>
                    </CardContent>
                  </Card>

                  <div className="rounded-sm overflow-hidden h-full">
                    <img 
                      src="/token-perplexity.png" 
                      alt="Token Perplexity" 
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>

                {/* Stats - under graphs */}
                <Card>
                  <CardContent className="py-2">
                    {isFeaturesLoading ? (
                      <div className="flex items-center justify-center text-xs text-zinc-500 py-1">
                        <div className="w-4 h-4 border-2 border-zinc-600 border-t-zinc-100 rounded-full animate-spin mr-2"></div>
                        Loading stats...
                      </div>
                    ) : featureData.length === 0 ? (
                      <div className="flex items-center justify-center text-xs text-zinc-500 py-1">
                        Stats will appear after processing
                      </div>
                    ) : (
                    <div className="flex items-center justify-between text-xs ">
                      <div className="flex items-center gap-2">
                        <span className="text-zinc-500">Modified:</span>
                        <span>{featureData.filter(f => f.modified).length}</span>
                      </div>
                      <div className="h-4 w-px bg-zinc-800"></div>
                      <div className="flex items-center gap-2">
                        <span className="text-zinc-500">Tokens:</span>
                        <span>128</span>
                      </div>
                      <div className="h-4 w-px bg-zinc-800"></div>
                      <div className="flex items-center gap-2">
                        <span className="text-zinc-500">Latency:</span>
                        <span>2.8s</span>
                      </div>
                      <div className="h-4 w-px bg-zinc-800"></div>
                      <div className="flex items-center gap-2">
                        <span className="text-zinc-500">GPU:</span>
                        <span>90%</span>
                      </div>
                    </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="vector-arithmetic" className={activeTab !== 'vector-arithmetic' ? 'hidden' : ''}>
            <div ref={vectorArithmeticCardsRef} className="grid grid-cols-4 gap-6" style={{ height: 'calc(100vh - 240px)' }}>
              {/* Left Side - Operation and Graphs */}
              <div className="col-span-1 flex flex-col gap-6">
                <Card className="flex flex-col">
                <CardHeader>
                  <CardTitle className="text-xs">Operation</CardTitle>
                </CardHeader>
                  <CardContent className="flex flex-col space-y-3">
                    <div className="space-y-2.5">
                      {vectorOperations.map((op, index) => (
                        <div key={op.id} className="flex items-center gap-2">
                          <div className="flex-1">
                            <Input 
                              value={op.value}
                              onChange={(e) => updateVectorOperation(op.id, 'value', e.target.value)}
                              placeholder="word"
                              className="bg-black rounded-sm text-xs h-8 border-0" 
                            />
                          </div>
                          <button
                            onClick={() => toggleOperator(op.id)}
                            className="text-[10px] text-zinc-600 hover:text-zinc-400 w-4 h-8 flex items-center justify-center"
                          >
                            {op.operator === '+' ? '+' : '−'}
                          </button>
                          {vectorOperations.length > 1 && (
                            <button
                              onClick={() => removeVectorOperation(op.id)}
                              className="text-zinc-600 hover:text-zinc-400 w-4 h-8 flex items-center justify-center"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          )}
                        </div>
                      ))}
                      <button
                        onClick={addVectorOperation}
                        className="flex items-center gap-1 text-[10px] text-zinc-500 hover:text-zinc-400 w-full justify-center py-1"
                      >
                        <Plus className="h-3 w-3" />
                        <span>Add</span>
                      </button>
                  </div>
                    <Button 
                      onClick={handleCompute}
                      disabled={isVectorProcessing || !vectorOperations.some(op => op.value.trim() !== '')}
                      className="w-full text-xs bg-white text-black rounded-sm h-9 hover:bg-zinc-200 disabled:opacity-50"
                    >
                      {isVectorProcessing ? 'Processing...' : 'Compute'}
                    </Button>
                </CardContent>
              </Card>

                <Card>
                <CardHeader>
                  <CardTitle className="text-xs">Semantic Dims</CardTitle>
                </CardHeader>
                <CardContent>
                  {vectorResults.length === 0 ? (
                    <div className="h-[200px] flex items-center justify-center">
                      <p className="text-[10px] text-zinc-500">Compute to see dimensions</p>
                    </div>
                  ) : (
                  <ResponsiveContainer width="100%" height={200}>
                    <RadarChart data={[
                      { dimension: 'Royal', value: 95 },
                      { dimension: 'Gender', value: 88 },
                      { dimension: 'Auth', value: 92 },
                      { dimension: 'Hist', value: 75 },
                      { dimension: 'Power', value: 85 },
                    ]} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
                      <PolarGrid stroke="#27272a" />
                      <PolarAngleAxis dataKey="dimension" tick={{ fontSize: 9, fill: '#71717a' }} />
                      <PolarRadiusAxis domain={[0, 100]} tick={{ fontSize: 8, fill: '#71717a' }} />
                      <Radar dataKey="value" stroke="#71717a" fill="#52525b" fillOpacity={0.5} />
                    </RadarChart>
                  </ResponsiveContainer>
                  )}
                </CardContent>
              </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-xs">Vector Space</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {vectorResults.length === 0 ? (
                      <div className="h-[200px] flex items-center justify-center">
                        <p className="text-[10px] text-zinc-500">Compute to see vectors</p>
                      </div>
                    ) : (
                    <ResponsiveContainer width="100%" height={200}>
                      <ScatterChart margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                        <XAxis dataKey="x" type="number" domain={[-1, 1]} tick={{ fontSize: 9, fill: '#71717a' }} />
                        <YAxis dataKey="y" type="number" domain={[-1, 1]} tick={{ fontSize: 9, fill: '#71717a' }} />
                        <Tooltip contentStyle={{ background: '#09090b', border: '1px solid #27272a', fontSize: '10px' }} />
                        <Scatter data={scatterData} fill="#71717a" />
                      </ScatterChart>
                    </ResponsiveContainer>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* Right Side - Results and Visualizations */}
              <div className="col-span-3 flex flex-col gap-6">
                {/* Results Table and Image */}
                <div className="grid grid-cols-2 gap-6 items-start">
                  <div className="flex flex-col gap-6">
                    <Card className="flex flex-col">
                      <CardHeader>
                        <CardTitle className="text-xs">Results</CardTitle>
                      </CardHeader>
                      <CardContent className="flex flex-col">
                        <div className="rounded-sm overflow-hidden h-[360px] overflow-y-auto">
                          {isVectorProcessing ? (
                            <div className="h-full flex items-center justify-center">
                              <div className="text-center">
                                <div className="flex items-center justify-center mb-3">
                                  <div className="w-5 h-5 border-2 border-zinc-600 border-t-zinc-100 rounded-full animate-spin"></div>
                                </div>
                                <p className="text-[10px] text-zinc-500">Computing vectors...</p>
                              </div>
                            </div>
                          ) : vectorResults.length === 0 ? (
                            <div className="h-full flex items-center justify-center">
                              <p className="text-[10px] text-zinc-500">Enter words and click Compute</p>
                            </div>
                          ) : (
                          <Table>
                            <TableHeader>
                              <TableRow className="border-0 hover:bg-transparent">
                                <TableHead className="text-[9px] h-7 py-1.5">Rank</TableHead>
                                <TableHead className="text-[9px] h-7 py-1.5">Word</TableHead>
                                <TableHead className="text-[9px] h-7 py-1.5">Similarity</TableHead>
                                <TableHead className="text-[9px] h-7 py-1.5">Distance</TableHead>
                                <TableHead className="text-[9px] h-7 py-1.5">Frequency</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {vectorResults.map((r) => (
                                <TableRow key={r.rank} className="border-0 hover:bg-zinc-900/50">
                                  <TableCell className="text-[10px] h-8 py-1.5">{r.rank}</TableCell>
                                  <TableCell className="text-[10px] h-8 py-1.5">{r.word}</TableCell>
                                  <TableCell className="text-[10px] h-8 py-1.5">{r.sim.toFixed(3)}</TableCell>
                                  <TableCell className="text-[10px] h-8 py-1.5 text-zinc-500">{r.dist.toFixed(3)}</TableCell>
                                  <TableCell className="text-[10px] h-8 py-1.5 text-zinc-500">{r.freq.toLocaleString()}</TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                          )}
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="flex flex-col">
                      <CardHeader>
                        <CardTitle className="text-xs">Similarity Matrix</CardTitle>
                      </CardHeader>
                      <CardContent className="py-3">
                        {vectorResults.length === 0 ? (
                          <div className="h-24 flex items-center justify-center">
                            <p className="text-[10px] text-zinc-500">Results will appear here</p>
                          </div>
                        ) : (
                        <div className="grid grid-cols-2 gap-6">
                          <div className="grid grid-cols-7 gap-1 max-w-fit relative">
                            {vectorResults.slice(0, 7).map((row, rowIdx) => (
                              vectorResults.slice(0, 7).map((col, colIdx) => {
                                let similarity = 0.0
                                if (rowIdx === colIdx) {
                                  similarity = 1.0
                                } else {
                                  const baseSim = Math.min(row.sim, col.sim)
                                  const diff = Math.abs(row.sim - col.sim)
                                  similarity = Math.max(0.4, baseSim - diff * 0.3)
                                }
                                const maxSimilarity = 1.0
                                const minSimilarity = 0.4
                                const normalizedSimilarity = (similarity - minSimilarity) / (maxSimilarity - minSimilarity)
                                const opacity = normalizedSimilarity
                                return (
                                  <div
                                    key={`cell-${rowIdx}-${colIdx}`}
                                    className="w-6 h-6 rounded-sm transition-opacity hover:opacity-80 relative"
                                    style={{ 
                                      backgroundColor: `rgba(113, 113, 122, ${opacity * 0.6})`
                                    }}
                                    onMouseEnter={() => setHoveredMatrixCell({ rowIdx, colIdx, rowWord: row.word, colWord: col.word, similarity })}
                                    onMouseLeave={() => setHoveredMatrixCell(null)}
                                  />
                                )
                              })
                            ))}
                            {hoveredMatrixCell && (
                              <div 
                                className="absolute -top-12 left-1/2 transform -translate-x-1/2 bg-zinc-900 border border-zinc-800 px-3 py-2 rounded-sm text-[9px] whitespace-nowrap z-20 pointer-events-none"
                                style={{
                                  left: `${(hoveredMatrixCell.colIdx + 0.5) * (24 + 4)}px`,
                                  top: `${(hoveredMatrixCell.rowIdx + 0.5) * (24 + 4) - 48}px`
                                }}
                              >
                                <div className="font-medium">{hoveredMatrixCell.rowWord} ↔ {hoveredMatrixCell.colWord}</div>
                                <div className="text-zinc-400 mt-0.5">Similarity: {hoveredMatrixCell.similarity.toFixed(2)}</div>
                              </div>
                            )}
                          </div>
                          <div className="flex flex-col justify-center">
                            <div className="text-[9px] text-zinc-400 leading-relaxed space-y-2">
                              <p>
                                The similarity matrix visualizes pairwise relationships between the top results. 
                                Each cell represents the cosine similarity between two words.
                              </p>
                              <p>
                                <span className="text-zinc-500">Darker cells</span> indicate higher similarity, 
                                while <span className="text-zinc-500">lighter cells</span> show lower similarity. 
                                The diagonal is always darkest (1.0) as each word is identical to itself.
                              </p>
                              <p>
                                Hover over any cell to see the exact similarity score between the two words.
                              </p>
                            </div>
                          </div>
                        </div>
                        )}
                      </CardContent>
                    </Card>
                  </div>

                  <div className="flex flex-col gap-6">
                    <div className="flex items-start justify-center">
                      <img 
                        src="/vector-addition.png" 
                        alt="Vector Addition" 
                        className="w-full object-contain rounded-sm"
                      />
                    </div>
                    <Card>
                      <CardContent className="py-2">
                        {vectorResults.length === 0 ? (
                          <div className="flex items-center justify-center text-xs text-zinc-500 py-1">
                            Stats will appear after computing
                          </div>
                        ) : (
                        <div className="flex items-center justify-between text-xs">
                          <div className="flex items-center gap-2">
                            <span className="text-zinc-500">Dims:</span>
                            <span>2,304</span>
                          </div>
                          <div className="h-4 w-px bg-zinc-800"></div>
                          <div className="flex items-center gap-2">
                            <span className="text-zinc-500">Vocab:</span>
                            <span>256K</span>
                          </div>
                          <div className="h-4 w-px bg-zinc-800"></div>
                          <div className="flex items-center gap-2">
                            <span className="text-zinc-500">Time:</span>
                            <span>87ms</span>
                          </div>
                        </div>
                        )}
                      </CardContent>
                    </Card>
                  </div>
                </div>

                <div className="text-sm text-zinc-400 leading-relaxed">
                  Vector arithmetic computes semantic relationships by adding and subtracting word embeddings. 
                  For example, "king - man + woman" finds words similar to "queen" by removing masculine 
                  and adding feminine concepts. Results are ranked by cosine similarity to the computed vector.
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </main>
      <footer ref={footerRef} className="bg-zinc-950">
        <div className="container mx-auto px-6 py-3">
          <p className="text-xs text-zinc-500 text-center" style={{ fontFamily: 'Gerstner, sans-serif' }}>
            Senior Capstone Project by Arman Luthra, Isaac Grannis, and Joseph Ansorg
          </p>
        </div>
      </footer>
    </div>
  )
}
