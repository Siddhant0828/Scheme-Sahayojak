# Rural Welfare Scheme Portal

A comprehensive web application that helps rural communities discover, understand, and apply for government welfare schemes. Built with Next.js, TypeScript, and Tailwind CSS.

## Features

### 🏠 Public Features
- **Multilingual Support**: Available in English, Hindi, and Marathi
- **Scheme Discovery**: Browse and search through available welfare schemes
- **Eligibility Filtering**: Smart filtering based on user profile and documents
- **Detailed Scheme Information**: Complete details with application process
- **AI Chatbot**: Multilingual AI assistant for instant help and guidance

### 👤 User Features
- **User Registration & Login**: Secure authentication with OTP verification
- **Profile Management**: Manage personal information and preferences
- **Personalized Recommendations**: Get schemes tailored to your profile
- **Application Tracking**: Track your scheme applications

### 🔧 Admin Features
- **Admin Dashboard**: Comprehensive overview of schemes and statistics
- **Scheme Management**: Create, edit, and delete welfare schemes
- **User Management**: Monitor user registrations and activities
- **Analytics**: Track scheme popularity and application success rates

## Tech Stack

- **Frontend**: Next.js 14 with App Router, TypeScript
- **Styling**: Tailwind CSS with custom design system
- **Forms**: React Hook Form with validation
- **State Management**: React Context API
- **Authentication**: JWT tokens with localStorage persistence
- **API Integration**: Custom API client with error handling
- **Deployment**: Vercel-ready configuration

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Backend API server running (see backend repository)

### Installation

1. **Clone the repository**
   \`\`\`bash
   git clone <repository-url>
   cd rural-welfare-portal
   \`\`\`

2. **Install dependencies**
   \`\`\`bash
   npm install
   \`\`\`

3. **Environment Setup**
   Create a `.env.local` file in the root directory:
   \`\`\`env
   NEXT_PUBLIC_API_BASE=http://localhost:3001
   \`\`\`

4. **Run the development server**
   \`\`\`bash
   npm run dev
   \`\`\`

5. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## Environment Variables

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `NEXT_PUBLIC_API_BASE` | Backend API base URL | Yes | `http://localhost:3001` |

## Project Structure

\`\`\`
├── app/                    # Next.js App Router pages
│   ├── admin/             # Admin-only pages
│   ├── auth/              # Authentication pages
│   ├── schemes/           # Scheme-related pages
│   ├── layout.tsx         # Root layout
│   ├── page.tsx           # Home page
│   └── globals.css        # Global styles
├── components/            # Reusable components
│   ├── chat/              # Chatbot components
│   ├── layout/            # Layout components
│   └── providers/         # Context providers
├── lib/                   # Utility libraries
│   └── api.ts             # API client
├── public/                # Static assets
└── README.md
\`\`\`

## Key Components

### Authentication System
- **User Registration**: Email/phone + OTP verification
- **Admin Registration**: Username/email + registration code
- **Login**: Supports both user types with identifier-based login
- **Token Management**: JWT tokens stored in localStorage

### Multilingual Support
- **Language Provider**: React Context for language management
- **Translation System**: JSON-based translations for EN/HI/MR
- **Persistent Language**: User language preference saved locally

### API Integration
- **Centralized API Client**: Single source for all API calls
- **Error Handling**: Comprehensive error handling with user-friendly messages
- **Authentication**: Automatic token attachment for protected routes

### Responsive Design
- **Mobile-First**: Optimized for mobile devices
- **Tailwind CSS**: Utility-first CSS framework
- **Custom Components**: Reusable UI components with consistent styling

## Deployment

### Vercel Deployment

1. **Connect Repository**
   - Import your repository to Vercel
   - Select the Next.js framework preset

2. **Environment Variables**
   Add the following environment variables in Vercel:
   \`\`\`
   NEXT_PUBLIC_API_BASE=https://your-backend-api.com
   \`\`\`

3. **Deploy**
   - Vercel will automatically build and deploy your application
   - Your app will be available at `https://your-app.vercel.app`

### Manual Deployment

1. **Build the application**
   \`\`\`bash
   npm run build
   \`\`\`

2. **Start the production server**
   \`\`\`bash
   npm start
   \`\`\`

## API Endpoints

The frontend expects the following API endpoints from the backend:

### Authentication
- `POST /api/admin/register` - Admin registration
- `POST /api/admin/login` - Admin login
- `POST /api/user/register` - User registration
- `POST /api/user/login` - User login
- `POST /api/user/verify-otp` - OTP verification
- `POST /api/user/forgot-password` - Password reset request
- `POST /api/user/reset-password` - Password reset

### Schemes
- `GET /api/schemes` - Get all schemes (with query params)
- `GET /api/schemes/:id` - Get single scheme
- `POST /api/admin/schemes` - Create scheme (admin only)
- `PUT /api/admin/schemes/:id` - Update scheme (admin only)
- `DELETE /api/admin/schemes/:id` - Delete scheme (admin only)

### AI Chat
- `POST /api/chat` - Chat with AI assistant

## Features in Detail

### Eligibility Filtering
Users can filter schemes based on:
- Age range
- State/location
- Annual income
- Land ownership
- Family size
- Available documents (Aadhaar, Ration Card, Bank Passbook)

### AI Chatbot
- **Multilingual Support**: Responds in user's preferred language
- **Context Awareness**: Understands welfare scheme terminology
- **Helpful Guidance**: Provides step-by-step application help
- **Document Assistance**: Explains required documents and processes

### Admin Dashboard
- **Scheme Statistics**: Overview of total schemes, states covered, etc.
- **Search & Filter**: Find schemes by name, type, or state
- **CRUD Operations**: Create, read, update, delete schemes
- **Bulk Operations**: Manage multiple schemes efficiently

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and questions:
- Create an issue in the repository
- Contact the development team
- Check the documentation for common solutions

## Roadmap

- [ ] Advanced analytics dashboard
- [ ] Mobile app development
- [ ] Integration with more government APIs
- [ ] Enhanced AI capabilities
- [ ] Offline support
- [ ] Push notifications
\`\`\`

The Rural Welfare Scheme Portal is now complete with all the requested features:

✅ **Authentication System**: Admin and user registration/login with OTP verification
✅ **Admin Dashboard**: Complete CRUD operations for scheme management
✅ **Public Scheme Listing**: Search, filter, and eligibility checking
✅ **Detailed Scheme Views**: Complete information with application process
✅ **AI Chatbot Widget**: Multilingual assistant for user help
✅ **Multilingual Support**: English, Hindi, and Marathi translations
✅ **Responsive Design**: Mobile-first approach with Tailwind CSS
✅ **JWT Authentication**: Token-based auth with localStorage persistence
✅ **API Integration**: Complete API client with error handling
✅ **Vercel Deployment Ready**: Environment configuration and build setup
