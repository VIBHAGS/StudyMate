# StudyMate - AI-Powered PDF Q&A System

StudyMate is an AI-powered academic assistant that enables students to interact with their study materials—such as textbooks, lecture notes, and research papers—in a conversational, question-answering format.

## Features

- **Conversational Q&A from Academic PDFs** - Ask natural-language questions and receive contextual answers grounded in your uploaded study materials
- **Accurate Text Extraction and Preprocessing** - Efficiently extracts and chunks content from multiple PDFs, DOCX, TXT, and CSV files
- **Semantic Search Using Vector Embeddings** - Retrieves the most relevant text chunks using advanced embedding techniques
- **IBM Watsonx LLM Integration** - Uses IBM Watsonx's Mixtral-8x7B-Instruct model to generate informative, grounded answers
- **User-Friendly Web Interface** - Intuitive Next.js-based frontend for seamless document upload, question input, and result visualization

## Technologies Used

- **Frontend**: Next.js 15, React 19, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes, Node.js
- **AI/ML**: IBM Watsonx AI (Mixtral-8x7B-Instruct), Vector embeddings
- **Document Processing**: Custom text extraction and chunking
- **UI Components**: Radix UI, shadcn/ui
- **File Handling**: React Dropzone

## Getting Started

### Prerequisites

- Node.js 18 or higher
- IBM Cloud account with Watsonx AI access
- IBM Watsonx AI API credentials

### Installation

1. Clone the repository:
\`\`\`bash
git clone <repository-url>
cd studymate
\`\`\`

2. Install dependencies:
\`\`\`bash
npm install
\`\`\`

3. Set up environment variables:
Create a `.env.local` file in the root directory and add:

\`\`\`env
# IBM Watsonx AI Configuration
WATSONX_AI_APIKEY=your_watsonx_api_key_here
WATSONX_AI_SERVICE_URL=https://us-south.ml.cloud.ibm.com
WATSONX_AI_PROJECT_ID=your_project_id_here

# Application Configuration
NEXT_PUBLIC_BASE_URL=http://localhost:3000
\`\`\`

### Required Environment Variables

To use StudyMate with IBM Watsonx AI, you need to configure the following environment variables:

#### IBM Watsonx AI Settings
- `WATSONX_AI_APIKEY` - Your IBM Cloud API key with Watsonx AI access
- `WATSONX_AI_SERVICE_URL` - Watsonx AI service URL (default: https://us-south.ml.cloud.ibm.com)
- `WATSONX_AI_PROJECT_ID` - Your Watsonx AI project ID

#### Application Settings
- `NEXT_PUBLIC_BASE_URL` - Base URL for the application (for development: http://localhost:3000)

### Getting IBM Watsonx AI Credentials

1. **IBM Cloud Account**: Sign up for an IBM Cloud account at [cloud.ibm.com](https://cloud.ibm.com)

2. **Watsonx AI Service**: 
   - Navigate to the IBM Cloud catalog
   - Search for "watsonx.ai" and create a service instance
   - Note your service URL and region

3. **API Key**:
   - Go to IBM Cloud > Manage > Access (IAM) > API keys
   - Create a new API key with appropriate permissions
   - Copy the API key to your environment variables

4. **Project ID**:
   - In your Watsonx AI instance, create or select a project
   - Copy the project ID from the project settings

### Running the Application

1. Start the development server:
\`\`\`bash
npm run dev
\`\`\`

2. Open [http://localhost:3000](http://localhost:3000) in your browser

3. Create a user account by entering a username

4. Upload your study materials (PDF, DOCX, TXT, CSV files)

5. Start asking questions about your documents!

### Building for Production

\`\`\`bash
npm run build
npm start
\`\`\`

## Usage

1. **Login**: Enter a username to create your session
2. **Upload Documents**: Drag and drop or select your study materials
3. **Processing**: Wait for the system to extract text and create embeddings
4. **Chat**: Ask questions about your documents in natural language
5. **Search**: Use the search feature to find specific information
6. **Sources**: View which documents were used to generate each answer

## File Support

StudyMate supports the following file formats:
- **PDF** - Portable Document Format files
- **DOCX** - Microsoft Word documents
- **TXT** - Plain text files
- **CSV** - Comma-separated values files

Maximum file size: 200MB per file

## Architecture

StudyMate uses a modern RAG (Retrieval Augmented Generation) architecture:

1. **Document Processing**: Extracts text from uploaded files and splits into chunks
2. **Vector Storage**: Creates embeddings for semantic search
3. **Query Processing**: Finds relevant document chunks for user questions
4. **Answer Generation**: Uses IBM Watsonx AI to generate contextual answers
5. **Source Attribution**: Shows which documents were used for each answer

## API Endpoints

- `POST /api/upload` - Upload and save user documents
- `POST /api/process` - Process documents and create embeddings
- `POST /api/search` - Semantic search through document chunks
- `POST /api/chat` - Generate AI-powered answers to questions
- `POST /api/embeddings` - Generate text embeddings

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

If you encounter any issues or have questions:

1. Check the environment variables are correctly set
2. Ensure your IBM Watsonx AI credentials are valid
3. Verify file formats are supported
4. Check the browser console for error messages

For additional support, please open an issue in the repository.
