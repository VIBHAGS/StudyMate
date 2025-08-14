"use client"

import type React from "react"

import { useState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import {
  Brain,
  Send,
  ArrowLeft,
  FileText,
  ChevronDown,
  ChevronUp,
  MessageSquare,
  Upload,
  Search,
  User,
  Bot,
} from "lucide-react"
import { AuthGuard } from "@/components/auth-guard"
import { UserMenu } from "@/components/user-menu"
import { useUser } from "@/contexts/user-context"

interface Message {
  id: string
  role: "user" | "assistant"
  content: string
  timestamp: Date
  sources?: Array<{
    content: string
    metadata: {
      originalName: string
      baseName: string
    }
    similarity: number
  }>
}

function ChatPageContent() {
  const { user } = useUser()
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [expandedSources, setExpandedSources] = useState<{ [key: string]: boolean }>({})
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const router = useRouter()

  useEffect(() => {
    if (user) {
      // Load existing messages from localStorage
      const storedMessages = localStorage.getItem(`studymate_messages_${user.username}`)
      if (storedMessages) {
        try {
          const parsed = JSON.parse(storedMessages)
          setMessages(parsed.map((msg: any) => ({ ...msg, timestamp: new Date(msg.timestamp) })))
        } catch (error) {
          console.error("Error loading messages:", error)
        }
      }
    }
  }, [user])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  useEffect(() => {
    // Save messages to localStorage whenever they change
    if (user && messages.length > 0) {
      localStorage.setItem(`studymate_messages_${user.username}`, JSON.stringify(messages))
    }
  }, [messages, user])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || !user || isLoading) return

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: input.trim(),
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInput("")
    setIsLoading(true)

    try {
      // First, search for relevant documents
      const searchResponse = await fetch("/api/search", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          query: userMessage.content,
          userId: user.username,
          k: 5,
        }),
      })

      if (!searchResponse.ok) {
        throw new Error("Search failed")
      }

      const searchResults = await searchResponse.json()

      // Generate response using the chat API
      const chatResponse = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          query: userMessage.content,
          userId: user.username,
          searchResults: searchResults.results,
        }),
      })

      if (!chatResponse.ok) {
        throw new Error("Chat API failed")
      }

      const chatResult = await chatResponse.json()

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: chatResult.answer,
        timestamp: new Date(),
        sources: searchResults.results.slice(0, 3), // Show top 3 sources
      }

      setMessages((prev) => [...prev, assistantMessage])
    } catch (error) {
      console.error("Chat error:", error)

      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: "I apologize, but I encountered an error while processing your question. Please try again.",
        timestamp: new Date(),
      }

      setMessages((prev) => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  const toggleSources = (messageId: string) => {
    setExpandedSources((prev) => ({
      ...prev,
      [messageId]: !prev[messageId],
    }))
  }

  const clearChat = () => {
    setMessages([])
    if (user) {
      localStorage.removeItem(`studymate_messages_${user.username}`)
    }
  }

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <div className="mb-8">
          <Button variant="ghost" asChild className="text-gray-600 hover:text-blue-600 mb-4">
            <Link href="/upload">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Upload
            </Link>
          </Button>

          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center space-x-2 mb-2">
                <Brain className="h-8 w-8 text-blue-600" />
                <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  StudyMate Chat
                </h1>
              </div>
              <p className="text-gray-600">Ask questions about your study materials, {user?.username}</p>
            </div>
            <div className="flex items-center space-x-2">
              <Button variant="outline" asChild>
                <Link href="/search">
                  <Search className="h-4 w-4 mr-2" />
                  Search
                </Link>
              </Button>
              <Button variant="outline" asChild>
                <Link href="/upload">
                  <Upload className="h-4 w-4 mr-2" />
                  Upload
                </Link>
              </Button>
              {messages.length > 0 && (
                <Button variant="outline" onClick={clearChat}>
                  Clear Chat
                </Button>
              )}
              <UserMenu />
            </div>
          </div>
        </div>

        {/* Chat Container */}
        <Card className="border-0 shadow-lg h-[600px] flex flex-col">
          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {messages.length === 0 ? (
              <div className="text-center py-12">
                <MessageSquare className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-600 mb-2">Start a conversation</h3>
                <p className="text-gray-500 mb-6">Ask questions about your uploaded study materials</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl mx-auto">
                  <Button
                    variant="outline"
                    onClick={() => setInput("What are the main topics covered in my documents?")}
                    className="text-left justify-start h-auto p-4"
                  >
                    <div>
                      <div className="font-medium">Explore Topics</div>
                      <div className="text-sm text-gray-500">What are the main topics covered?</div>
                    </div>
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setInput("Can you summarize the key concepts?")}
                    className="text-left justify-start h-auto p-4"
                  >
                    <div>
                      <div className="font-medium">Get Summary</div>
                      <div className="text-sm text-gray-500">Summarize key concepts</div>
                    </div>
                  </Button>
                </div>
              </div>
            ) : (
              messages.map((message) => (
                <div key={message.id} className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[80%] ${message.role === "user" ? "order-2" : "order-1"}`}>
                    <div className="flex items-center space-x-2 mb-2">
                      {message.role === "user" ? (
                        <User className="h-5 w-5 text-blue-600" />
                      ) : (
                        <Bot className="h-5 w-5 text-purple-600" />
                      )}
                      <span className="text-sm font-medium text-gray-700">
                        {message.role === "user" ? "You" : "StudyMate"}
                      </span>
                      <span className="text-xs text-gray-500">{formatTime(message.timestamp)}</span>
                    </div>
                    <div
                      className={`rounded-lg p-4 ${
                        message.role === "user"
                          ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white"
                          : "bg-white border shadow-sm"
                      }`}
                    >
                      <p className="leading-relaxed">{message.content}</p>
                    </div>

                    {/* Sources */}
                    {message.sources && message.sources.length > 0 && (
                      <div className="mt-3">
                        <Collapsible open={expandedSources[message.id]} onOpenChange={() => toggleSources(message.id)}>
                          <CollapsibleTrigger asChild>
                            <Button variant="ghost" size="sm" className="text-gray-600 hover:text-blue-600">
                              <FileText className="h-4 w-4 mr-2" />
                              View Sources ({message.sources.length})
                              {expandedSources[message.id] ? (
                                <ChevronUp className="h-4 w-4 ml-2" />
                              ) : (
                                <ChevronDown className="h-4 w-4 ml-2" />
                              )}
                            </Button>
                          </CollapsibleTrigger>
                          <CollapsibleContent className="mt-2 space-y-2">
                            {message.sources.map((source, index) => (
                              <Card key={index} className="border border-gray-200">
                                <CardContent className="p-4">
                                  <div className="flex items-center justify-between mb-2">
                                    <span className="text-sm font-medium text-gray-800">
                                      {source.metadata.originalName}
                                    </span>
                                    <Badge variant="secondary">{(source.similarity * 100).toFixed(1)}% match</Badge>
                                  </div>
                                  <p className="text-sm text-gray-600 leading-relaxed">
                                    {source.content.length > 200
                                      ? `${source.content.substring(0, 200)}...`
                                      : source.content}
                                  </p>
                                </CardContent>
                              </Card>
                            ))}
                          </CollapsibleContent>
                        </Collapsible>
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}

            {/* Loading indicator */}
            {isLoading && (
              <div className="flex justify-start">
                <div className="max-w-[80%]">
                  <div className="flex items-center space-x-2 mb-2">
                    <Bot className="h-5 w-5 text-purple-600" />
                    <span className="text-sm font-medium text-gray-700">StudyMate</span>
                  </div>
                  <div className="bg-white border shadow-sm rounded-lg p-4">
                    <div className="flex items-center space-x-2">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-purple-600"></div>
                      <span className="text-gray-600">Thinking...</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="border-t p-4">
            <form onSubmit={handleSubmit} className="flex space-x-4">
              <Input
                type="text"
                placeholder="Ask a question about your study materials..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="flex-1"
                disabled={isLoading}
              />
              <Button
                type="submit"
                disabled={isLoading || !input.trim()}
                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
              >
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </div>
        </Card>

        {/* Tips */}
        <Card className="border-0 shadow-lg bg-blue-50 mt-6">
          <CardContent className="pt-6">
            <h4 className="font-medium text-blue-800 mb-3">Chat Tips</h4>
            <ul className="text-sm text-blue-700 space-y-1">
              <li>• Ask specific questions about concepts, definitions, or topics</li>
              <li>• Request summaries, explanations, or comparisons</li>
              <li>• Use natural language - StudyMate understands context</li>
              <li>• Check the sources to see which documents informed each answer</li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default function ChatPage() {
  return (
    <AuthGuard>
      <ChatPageContent />
    </AuthGuard>
  )
}
