"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Brain, Search, ArrowLeft, FileText, Zap } from "lucide-react"
import { AuthGuard } from "@/components/auth-guard"
import { UserMenu } from "@/components/user-menu"
import { useUser } from "@/contexts/user-context"

interface SearchResult {
  content: string
  metadata: {
    originalName: string
    baseName: string
    chunkPath: string
    documentType: string
  }
  similarity: number
}

interface SearchResponse {
  query: string
  results: SearchResult[]
  totalDocuments: number
  uniqueDocuments: string[]
}

function SearchPageContent() {
  const { user } = useUser()
  const [query, setQuery] = useState("")
  const [results, setResults] = useState<SearchResponse | null>(null)
  const [isSearching, setIsSearching] = useState(false)
  const router = useRouter()

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!query.trim() || !user) return

    setIsSearching(true)

    try {
      const response = await fetch("/api/search", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          query: query.trim(),
          userId: user.username,
          k: 10,
        }),
      })

      if (!response.ok) {
        throw new Error("Search failed")
      }

      const searchResults = await response.json()
      setResults(searchResults)
    } catch (error) {
      console.error("Search error:", error)
      // Handle error - could show a toast or error message
    } finally {
      setIsSearching(false)
    }
  }

  const formatSimilarity = (similarity: number) => {
    return `${(similarity * 100).toFixed(1)}%`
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
                  StudyMate Search
                </h1>
              </div>
              <p className="text-gray-600">Search through your study materials, {user?.username}</p>
            </div>
            <div className="flex items-center space-x-2">
              <Button variant="outline" asChild>
                <Link href="/chat">Go to Chat</Link>
              </Button>
              <UserMenu />
            </div>
          </div>
        </div>

        {/* Search Form */}
        <Card className="border-0 shadow-lg mb-8">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Search className="h-6 w-6 text-blue-600" />
              <span>Semantic Search</span>
            </CardTitle>
            <CardDescription>
              Search for concepts, topics, or specific information across all your uploaded documents
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSearch} className="flex space-x-4">
              <Input
                type="text"
                placeholder="Ask a question or search for a topic..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="flex-1"
                disabled={isSearching}
              />
              <Button
                type="submit"
                disabled={isSearching || !query.trim()}
                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
              >
                {isSearching ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                ) : (
                  <Search className="h-4 w-4" />
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Search Results */}
        {results && (
          <div className="space-y-6">
            {/* Results Header */}
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-800">Search Results for "{results.query}"</h3>
              <div className="flex items-center space-x-4 text-sm text-gray-600">
                <span>{results.results.length} results</span>
                <span>{results.totalDocuments} total chunks</span>
                <span>{results.uniqueDocuments.length} documents</span>
              </div>
            </div>

            {/* Results List */}
            {results.results.length > 0 ? (
              <div className="space-y-4">
                {results.results.map((result, index) => (
                  <Card key={index} className="border-0 shadow-lg hover:shadow-xl transition-shadow">
                    <CardContent className="pt-6">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center space-x-2">
                          <FileText className="h-5 w-5 text-blue-600" />
                          <span className="font-medium text-gray-800">{result.metadata.originalName}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Zap className="h-4 w-4 text-green-600" />
                          <Badge variant="secondary">{formatSimilarity(result.similarity)} match</Badge>
                        </div>
                      </div>
                      <p className="text-gray-700 leading-relaxed">{result.content}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="border-0 shadow-lg">
                <CardContent className="pt-6 text-center">
                  <Search className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h4 className="text-lg font-medium text-gray-600 mb-2">No results found</h4>
                  <p className="text-gray-500">Try rephrasing your search or using different keywords</p>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {/* Getting Started */}
        {!results && (
          <Card className="border-0 shadow-lg bg-blue-50">
            <CardContent className="pt-6">
              <h4 className="font-medium text-blue-800 mb-3">Search Tips</h4>
              <ul className="text-sm text-blue-700 space-y-1">
                <li>• Ask questions like "What is machine learning?" or "How does photosynthesis work?"</li>
                <li>• Search for specific concepts, definitions, or topics</li>
                <li>• Use natural language - the search understands context and meaning</li>
                <li>• Results are ranked by semantic similarity to your query</li>
              </ul>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}

export default function SearchPage() {
  return (
    <AuthGuard>
      <SearchPageContent />
    </AuthGuard>
  )
}
