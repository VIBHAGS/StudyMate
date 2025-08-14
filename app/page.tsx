import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { BookOpen, Brain, Search, MessageSquare, Upload, Zap } from "lucide-react"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Brain className="h-8 w-8 text-blue-600" />
              <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                StudyMate
              </h1>
            </div>
            <nav className="hidden md:flex items-center space-x-6">
              <Link href="#features" className="text-gray-600 hover:text-blue-600 transition-colors">
                Features
              </Link>
              <Link href="#how-it-works" className="text-gray-600 hover:text-blue-600 transition-colors">
                How It Works
              </Link>
              <Button asChild>
                <Link href="/login">Get Started</Link>
              </Button>
            </nav>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto text-center max-w-4xl">
          <h2 className="text-5xl font-bold mb-6 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent">
            AI-Powered PDF-Based Q&A System for Students
          </h2>
          <p className="text-xl text-gray-600 mb-8 leading-relaxed">
            Transform your study materials into an intelligent conversation. Upload textbooks, lecture notes, and
            research papers, then ask natural-language questions to get contextual answers instantly.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              size="lg"
              asChild
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
            >
              <Link href="/login">Start Learning</Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="/demo">Try Demo</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-16 px-4 bg-white/50">
        <div className="container mx-auto max-w-6xl">
          <h3 className="text-3xl font-bold text-center mb-12 text-gray-800">Powerful Features for Academic Success</h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow">
              <CardHeader>
                <MessageSquare className="h-12 w-12 text-blue-600 mb-4" />
                <CardTitle>Conversational Q&A</CardTitle>
                <CardDescription>
                  Ask natural-language questions and receive contextual answers grounded in your study materials
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow">
              <CardHeader>
                <Upload className="h-12 w-12 text-indigo-600 mb-4" />
                <CardTitle>Smart Text Extraction</CardTitle>
                <CardDescription>
                  Efficiently extracts and processes content from PDFs, DOCX, and TXT files with high accuracy
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow">
              <CardHeader>
                <Search className="h-12 w-12 text-purple-600 mb-4" />
                <CardTitle>Semantic Search</CardTitle>
                <CardDescription>
                  Advanced FAISS-powered search finds the most relevant content using AI embeddings
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow">
              <CardHeader>
                <Brain className="h-12 w-12 text-blue-600 mb-4" />
                <CardTitle>IBM Watsonx AI</CardTitle>
                <CardDescription>
                  Powered by Mixtral-8x7B-Instruct model for intelligent, informative answer generation
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow">
              <CardHeader>
                <BookOpen className="h-12 w-12 text-indigo-600 mb-4" />
                <CardTitle>Multi-Document Support</CardTitle>
                <CardDescription>
                  Upload multiple study materials and query across your entire knowledge base seamlessly
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow">
              <CardHeader>
                <Zap className="h-12 w-12 text-purple-600 mb-4" />
                <CardTitle>Instant Results</CardTitle>
                <CardDescription>
                  Get immediate, well-referenced answers with source citations for academic integrity
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-16 px-4">
        <div className="container mx-auto max-w-4xl">
          <h3 className="text-3xl font-bold text-center mb-12 text-gray-800">How StudyMate Works</h3>
          <div className="space-y-8">
            <div className="flex items-start space-x-6">
              <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full flex items-center justify-center text-white font-bold text-lg">
                1
              </div>
              <div>
                <h4 className="text-xl font-semibold mb-2">Upload Your Study Materials</h4>
                <p className="text-gray-600">
                  Upload PDFs, DOCX files, or text documents containing your textbooks, lecture notes, research papers,
                  or any academic content you want to study.
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-6">
              <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-lg">
                2
              </div>
              <div>
                <h4 className="text-xl font-semibold mb-2">AI Processing & Indexing</h4>
                <p className="text-gray-600">
                  Our AI extracts text, creates intelligent chunks, and builds a searchable knowledge base using
                  advanced embedding techniques for optimal retrieval.
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-6">
              <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-r from-purple-600 to-blue-600 rounded-full flex items-center justify-center text-white font-bold text-lg">
                3
              </div>
              <div>
                <h4 className="text-xl font-semibold mb-2">Ask Questions & Get Answers</h4>
                <p className="text-gray-600">
                  Simply ask questions in natural language. StudyMate finds relevant information and provides
                  comprehensive answers with proper source citations.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 px-4 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600">
        <div className="container mx-auto text-center max-w-3xl">
          <h3 className="text-3xl font-bold text-white mb-6">Ready to Transform Your Study Experience?</h3>
          <p className="text-xl text-blue-100 mb-8">
            Join thousands of students who are already studying smarter with AI-powered assistance.
          </p>
          <Button size="lg" variant="secondary" asChild className="bg-white text-blue-600 hover:bg-gray-100">
            <Link href="/login">Get Started Free</Link>
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 bg-gray-900 text-gray-300">
        <div className="container mx-auto text-center">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <Brain className="h-6 w-6 text-blue-400" />
            <span className="text-lg font-semibold">StudyMate</span>
          </div>
          <p className="text-sm">Powered by IBM Watsonx AI • Built for Academic Excellence</p>
        </div>
      </footer>
    </div>
  )
}
