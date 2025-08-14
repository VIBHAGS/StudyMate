import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Brain, ArrowLeft, MessageSquare, BookOpen } from "lucide-react"

export default function DemoPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <div className="mb-8">
          <Button variant="ghost" asChild className="text-gray-600 hover:text-blue-600 mb-4">
            <Link href="/">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Home
            </Link>
          </Button>

          <div className="text-center">
            <div className="flex justify-center mb-4">
              <Brain className="h-12 w-12 text-blue-600" />
            </div>
            <h1 className="text-3xl font-bold mb-4 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              StudyMate Demo
            </h1>
            <p className="text-gray-600 text-lg">Experience the power of AI-driven academic assistance</p>
          </div>
        </div>

        {/* Demo Content */}
        <div className="grid md:grid-cols-2 gap-8 mb-8">
          <Card className="border-0 shadow-lg">
            <CardHeader>
              <BookOpen className="h-8 w-8 text-blue-600 mb-2" />
              <CardTitle>Sample Document Analysis</CardTitle>
              <CardDescription>See how StudyMate processes and understands academic content</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="bg-gray-50 p-4 rounded-lg mb-4">
                <p className="text-sm text-gray-600 font-mono">
                  "Machine learning is a subset of artificial intelligence that focuses on algorithms that can learn and
                  make decisions from data..."
                </p>
              </div>
              <p className="text-sm text-gray-600">
                StudyMate extracts key concepts, creates searchable chunks, and builds contextual understanding.
              </p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg">
            <CardHeader>
              <MessageSquare className="h-8 w-8 text-purple-600 mb-2" />
              <CardTitle>Interactive Q&A</CardTitle>
              <CardDescription>Ask questions and get intelligent, contextual answers</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="bg-blue-50 p-3 rounded-lg">
                  <p className="text-sm font-medium text-blue-800">
                    Q: "What is the difference between supervised and unsupervised learning?"
                  </p>
                </div>
                <div className="bg-gray-50 p-3 rounded-lg">
                  <p className="text-sm text-gray-700">
                    A: "Supervised learning uses labeled data to train models, while unsupervised learning finds
                    patterns in unlabeled data..."
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* CTA */}
        <div className="text-center">
          <Card className="border-0 shadow-lg bg-gradient-to-r from-blue-600 to-purple-600 text-white">
            <CardContent className="pt-6">
              <h3 className="text-xl font-bold mb-4">Ready to Try StudyMate?</h3>
              <p className="mb-6 text-blue-100">Upload your own study materials and start asking questions</p>
              <Button size="lg" variant="secondary" asChild className="bg-white text-blue-600 hover:bg-gray-100">
                <Link href="/login">Get Started Now</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
