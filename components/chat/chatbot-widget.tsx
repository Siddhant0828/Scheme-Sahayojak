"use client"

import type React from "react"
import { useState, useEffect, useRef, useCallback } from "react"
import {
  MessageCircle,
  X,
  Send,
  Loader2,
  Bot,
  User,
  Copy,
  ThumbsUp,
  ThumbsDown,
  RefreshCw,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Download,
  ExternalLink,
  MapPin,
  IndianRupee,
  Users,
  FileText,
  CheckCircle,
  AlertCircle,
  Info,
  Sparkles,
} from "lucide-react"
import { useLanguage } from "@/components/providers/language-provider"
import { useToast } from "@/components/providers/toast-provider"

interface Message {
  id: string
  text: string
  isUser: boolean
  timestamp: Date
  isTyping?: boolean
  feedback?: "up" | "down" | null
  type?: "text" | "scheme" | "eligibility" | "error" | "success" | "ai_response"
  data?: any
}

interface QuickAction {
  text: string
  action: string
  icon: React.ReactNode
  category: string
}

interface SpeechRecognition extends EventTarget {
  continuous: boolean
  interimResults: boolean
  lang: string
  start(): void
  stop(): void
  abort(): void
  onresult: ((event: any) => void) | null
  onerror: ((event: any) => void) | null
  onend: (() => void) | null
  onstart: (() => void) | null
}

declare global {
  interface Window {
    SpeechRecognition: new () => SpeechRecognition
    webkitSpeechRecognition: new () => SpeechRecognition
  }
}

export function ChatbotWidget() {
  const { t, language } = useLanguage()
  const { showToast } = useToast()
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const [inputText, setInputText] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [isListening, setIsListening] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [recognition, setRecognition] = useState<SpeechRecognition | null>(null)
  const [conversationContext, setConversationContext] = useState<string[]>([])
  const [userPreferences, setUserPreferences] = useState({
    voiceEnabled: true,
    autoSpeak: false,
    theme: "light",
  })
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const chatContainerRef = useRef<HTMLDivElement>(null)

  // Enhanced quick action suggestions with categories
  const quickActions: QuickAction[] = [
    {
      text: language === "hi" ? "योजनाएं खोजें" : language === "mr" ? "योजना शोधा" : "Find schemes",
      action: "Show me all available welfare schemes",
      icon: <FileText className="w-4 h-4" />,
      category: "schemes",
    },
    {
      text: language === "hi" ? "पात्रता जांचें" : language === "mr" ? "पात्रता तपासा" : "Check eligibility",
      action: "How can I check my eligibility for schemes?",
      icon: <CheckCircle className="w-4 h-4" />,
      category: "eligibility",
    },
    {
      text: language === "hi" ? "आवेदन प्रक्रिया" : language === "mr" ? "अर्ज प्रक्रिया" : "Application process",
      action: "What is the application process for welfare schemes?",
      icon: <Users className="w-4 h-4" />,
      category: "application",
    },
    {
      text: language === "hi" ? "दस्तावेज सूची" : language === "mr" ? "कागदपत्रांची यादी" : "Required documents",
      action: "What documents do I need for applying to schemes?",
      icon: <FileText className="w-4 h-4" />,
      category: "documents",
    },
    {
      text: language === "hi" ? "आवास योजना" : language === "mr" ? "गृहनिर्माण योजना" : "Housing schemes",
      action: "Tell me about housing schemes like PM Awas Yojana",
      icon: <MapPin className="w-4 h-4" />,
      category: "housing",
    },
    {
      text: language === "hi" ? "स्वास्थ्य योजना" : language === "mr" ? "आरोग्य योजना" : "Health schemes",
      action: "What health schemes are available like Ayushman Bharat?",
      icon: <CheckCircle className="w-4 h-4" />,
      category: "health",
    },
    {
      text: language === "hi" ? "कृषि योजना" : language === "mr" ? "शेती योजना" : "Agriculture schemes",
      action: "Show me agriculture schemes for farmers",
      icon: <Users className="w-4 h-4" />,
      category: "agriculture",
    },
    {
      text: language === "hi" ? "रोजगार योजना" : language === "mr" ? "रोजगार योजना" : "Employment schemes",
      action: "What employment schemes are available?",
      icon: <IndianRupee className="w-4 h-4" />,
      category: "employment",
    },
  ]

  // Initialize speech recognition and synthesis
  useEffect(() => {
    try {
      if ("webkitSpeechRecognition" in window || "SpeechRecognition" in window) {
        const SpeechRecognition = window.webkitSpeechRecognition || window.SpeechRecognition
        const recognition = new SpeechRecognition()

        recognition.continuous = false
        recognition.interimResults = false
        recognition.lang = language === "hi" ? "hi-IN" : language === "mr" ? "mr-IN" : "en-US"

        recognition.onstart = () => {
          setIsListening(true)
        }

        recognition.onresult = (event) => {
          try {
            const transcript = event.results[0][0].transcript
            setInputText(transcript)
            setIsListening(false)

            // Auto-send if confidence is high
            if (event.results[0][0].confidence > 0.8) {
              setTimeout(() => handleSendMessage(transcript), 500)
            }
          } catch (error) {
            console.error("Speech recognition result error:", error)
            setIsListening(false)
          }
        }

        recognition.onerror = (event) => {
          console.error("Speech recognition error:", event.error)
          setIsListening(false)

          const errorMessages = {
            network: "Network error. Please check your connection.",
            "not-allowed": "Microphone access denied. Please allow microphone access.",
            "no-speech": "No speech detected. Please try again.",
            "audio-capture": "Audio capture failed. Please check your microphone.",
          }

          const errorMessage =
            errorMessages[event.error as keyof typeof errorMessages] || "Speech recognition error occurred."
          showToast(errorMessage, "error")
        }

        recognition.onend = () => {
          setIsListening(false)
        }

        setRecognition(recognition)
      }
    } catch (error) {
      console.error("Speech recognition initialization error:", error)
    }
  }, [language, showToast])

  // Add welcome message when chat opens
  useEffect(() => {
    if (isOpen && messages.length === 0) {
      const welcomeMessage: Message = {
        id: "welcome",
        text: getWelcomeMessage(),
        isUser: false,
        timestamp: new Date(),
        type: "success",
      }
      setMessages([welcomeMessage])
    }
  }, [isOpen, messages.length, language])

  // Auto-scroll to bottom
  useEffect(() => {
    scrollToBottom()
  }, [messages])

  // Update speech recognition language
  useEffect(() => {
    if (recognition) {
      recognition.lang = language === "hi" ? "hi-IN" : language === "mr" ? "mr-IN" : "en-US"
    }
  }, [language, recognition])

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [])

  const getWelcomeMessage = () => {
    const welcomeMessages = {
      en: `🙏 **Welcome to Rural Welfare Assistant!**

I'm your AI-powered guide for government welfare schemes. I can help you with:

✨ **Scheme Discovery**
• Find schemes based on your profile
• Get detailed scheme information
• Compare different schemes

🎯 **Eligibility Assessment**
• Check your eligibility instantly
• Understand requirements
• Get personalized recommendations

📋 **Application Guidance**
• Step-by-step application process
• Required documents checklist
• Direct application links

🎥 **Video Tutorials**
• Watch how-to-apply videos
• Visual guidance for each step
• Multilingual support

💬 **Smart Features**
• Voice input/output support
• Multilingual conversations
• Context-aware responses
• Quick action buttons

**Quick tip:** Use voice input 🎤 or click the suggestions below to get started!

How can I assist you today?`,

      hi: `🙏 **ग्रामीण कल्याण सहायक में आपका स्वागत है!**

मैं सरकारी कल्याण योजनाओं के लिए आपका AI-संचालित गाइड हूं। मैं आपकी मदद कर सकता हूं:

✨ **योजना खोज**
• आपकी प्रोफाइल के आधार पर योजनाएं खोजें
• विस्तृत योजना जानकारी प्राप्त करें
• विभिन्न योजनाओं की तुलना करें

🎯 **पात्रता मूल्यांकन**
• तुरंत अपनी पात्रता जांचें
• आवश्यकताओं को समझें
• व्यक्तिगत सिफारिशें प्राप्त करें

📋 **आवेदन मार्गदर्शन**
• चरणबद्ध आवेदन प्रक्रिया
• आवश्यक दस्तावेजों की चेकलिस्ट
• सीधे आवेदन लिंक

🎥 **वीडियो ट्यूटोरियल**
• आवेदन कैसे करें वीडियो देखें
• हर चरण के लिए दृश्य मार्गदर्शन
• बहुभाषी समर्थन

💬 **स्मार्ट सुविधाएं**
• आवाज इनपुट/आउटपुट समर्थन
• बहुभाषी बातचीत
• संदर्भ-जागरूक प्रतिक्रियाएं
• त्वरित कार्य बटन

**त्वरित सुझाव:** वॉयस इनपुट 🎤 का उपयोग करें या शुरू करने के लिए नीचे दिए गए सुझावों पर क्लिक करें!

आज मैं आपकी कैसे सहायता कर सकता हूं?`,

      mr: `🙏 **ग्रामीण कल्याण सहाय्यकामध्ये तुमचे स्वागत आहे!**

मी सरकारी कल्याण योजनांसाठी तुमचा AI-चालित मार्गदर्शक आहे. मी तुमची मदत करू शकतो:

✨ **योजना शोध**
• तुमच्या प्रोफाइलच्या आधारे योजना शोधा
• तपशीलवार योजना माहिती मिळवा
• विविध योजनांची तुलना करा

🎯 **पात्रता मूल्यांकन**
• तुमची पात्रता तात्काळ तपासा
• आवश्यकता समजून घ्या
• वैयक्तिक शिफारसी मिळवा

📋 **अर्ज मार्गदर्शन**
• टप्प्याटप्प्याने अर्ज प्रक्रिया
• आवश्यक कागदपत्रांची यादी
• थेट अर्ज दुवे

🎥 **व्हिडिओ ट्यूटोरियल**
• अर्ज कसा करावा व्हिडिओ पहा
• प्रत्येक टप्प्यासाठी दृश्य मार्गदर्शन
• बहुभाषिक समर्थन

💬 **स्मार्ट वैशिष्ट्ये**
• आवाज इनपुट/आउटपुट समर्थन
• बहुभाषिक संभाषण
• संदर्भ-जागरूक प्रतिसाद
• द्रुत कृती बटणे

**द्रुत सूचना:** व्हॉइस इनपुट 🎤 वापरा किंवा सुरुवात करण्यासाठी खालील सूचनांवर क्लिक करा!

आज मी तुमची कशी मदत करू शकतो?`,
    }
    return welcomeMessages[language] || welcomeMessages.en
  }

  const handleSendMessage = async (messageText?: string) => {
    const textToSend = messageText || inputText.trim()
    if (!textToSend || isLoading) return

    const userMessage: Message = {
      id: Date.now().toString(),
      text: textToSend,
      isUser: true,
      timestamp: new Date(),
      type: "text",
    }

    setMessages((prev) => [...prev, userMessage])
    setInputText("")
    setIsLoading(true)

    // Add to conversation context
    setConversationContext((prev) => [...prev.slice(-4), textToSend])

    // Add typing indicator
    const typingMessage: Message = {
      id: "typing",
      text: "",
      isUser: false,
      timestamp: new Date(),
      isTyping: true,
    }
    setMessages((prev) => [...prev, typingMessage])

    try {
      const response = await getEnhancedAIResponse(textToSend, conversationContext)

      // Remove typing indicator
      setMessages((prev) => prev.filter((msg) => msg.id !== "typing"))

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: response.message,
        isUser: false,
        timestamp: new Date(),
        type: (response.type as "text" | "scheme" | "eligibility" | "error" | "success" | "ai_response") || "text",
        data: response.data,
      }

      setMessages((prev) => [...prev, aiMessage])

      // Auto-speak if enabled
      if (userPreferences.autoSpeak && userPreferences.voiceEnabled) {
        speakMessage(response.message)
      }
    } catch (error) {
      console.error("Chat error:", error)

      // Remove typing indicator
      setMessages((prev) => prev.filter((msg) => msg.id !== "typing"))

      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: getErrorMessage(),
        isUser: false,
        timestamp: new Date(),
        type: "error",
      }
      setMessages((prev) => [...prev, errorMessage])
      showToast("Failed to send message", "error")
    } finally {
      setIsLoading(false)
    }
  }

  const getErrorMessage = () => {
    const errorMessages = {
      en: "I apologize, but I'm experiencing technical difficulties. Please try again in a moment. In the meantime, you can:\n\n• Browse schemes directly on the website\n• Use the eligibility checker\n• Contact support at 1800-XXX-XXXX",
      hi: "मुझे खेद है, लेकिन मुझे तकनीकी कठिनाइयों का सामना कर रहा हूं। कृपया एक क्षण में फिर से कोशिश करें। इस बीच, आप कर सकते हैं:\n\n• वेबसाइट पर सीधे योजनाएं ब्राउज़ करें\n• पात्रता चेकर का उपयोग करें\n• 1800-XXX-XXXX पर सहायता से संपर्क करें",
      mr: "मला माफ करा, पण मला तांत्रिक अडचणी येत आहेत. कृपया काही वेळाने पुन्हा प्रयत्न करा. दरम्यान, तुम्ही करू शकता:\n\n• वेबसाइटवर थेट योजना ब्राउझ करा\n• पात्रता तपासणी वापरा\n• 1800-XXX-XXXX वर समर्थनाशी संपर्क साधा",
    }
    return errorMessages[language] || errorMessages.en
  }

  // ChatGPT-like response generator
  const generateChatGPTResponse = async (message: string): Promise<string> => {
    const lowerMessage = message.toLowerCase()
    
    // Greetings
    if (lowerMessage.includes("hello") || lowerMessage.includes("hi") || lowerMessage.includes("hey")) {
      return `👋 **Hello! I'm your AI assistant.**

I can help you with:
• 🤖 **General questions** - Ask me anything!
• 🏠 **Welfare schemes** - Government benefits and applications
• 📋 **Application guidance** - Step-by-step help
• 💡 **Tips and advice** - Best practices and recommendations

**What would you like to know about today?**`
    }

    // Weather queries
    if (lowerMessage.includes("weather") || lowerMessage.includes("temperature")) {
      return `🌤️ **Weather Information**

I can't provide real-time weather data, but I can help you with:

**🌾 Agriculture-related weather tips:**
• Best time to apply for crop insurance
• Weather-based farming schemes
• Disaster relief programs

**💡 Pro tip:** For current weather, check your local weather app or visit [weather.gov.in](https://weather.gov.in)

**Would you like information about weather-related welfare schemes instead?**`
    }

    // Math/calculations
    if (lowerMessage.includes("math") || lowerMessage.includes("calculate") || lowerMessage.includes("calculator")) {
      return `🧮 **I can help with calculations related to welfare schemes!**

**📊 Common calculations I can assist with:**

**💰 Income-based eligibility:**
• Monthly to annual income conversion
• Family income calculations
• Subsidy amount estimates

**🏠 Housing scheme calculations:**
• EMI calculations for home loans
• Subsidy amount calculations
• Property value assessments

**💡 Example:** "Calculate EMI for ₹5 lakh home loan at 7% interest for 20 years"

**What specific calculation would you like help with?**`
    }

    // Jokes/humor
    if (lowerMessage.includes("joke") || lowerMessage.includes("funny") || lowerMessage.includes("humor")) {
      return `😄 **Here's a light-hearted moment:**

**Why did the farmer apply for a loan?**
Because he wanted to "crop" up his financial situation! 🌾

**What did the government scheme say to the farmer?**
"I'm here to help you grow... your bank balance!" 💰

**💡 Fun fact:** Did you know that the word "scheme" comes from the Greek word "schema" meaning "form" or "shape"? So when we talk about welfare schemes, we're literally shaping better futures! ✨

**Now, back to serious business - how can I help you today?**`
    }

    // Time/date
    if (lowerMessage.includes("time") || lowerMessage.includes("date")) {
      const now = new Date()
      const timeString = now.toLocaleTimeString()
      const dateString = now.toLocaleDateString()
      
      return `🕐 **Current Time & Date:**
**Time:** ${timeString}
**Date:** ${dateString}

**⏰ Important timing information for welfare schemes:**

**📅 Application Deadlines:**
• Most schemes: Year-round applications
• Some schemes: Specific deadlines
• Renewals: Usually annual

**💡 Pro tip:** Apply early in the day for faster processing!

**Need help with application timing or deadlines for specific schemes?**`
    }

    // Help/support
    if (lowerMessage.includes("help") || lowerMessage.includes("support")) {
      return `🆘 **I'm here to help! Here's what I can assist you with:**

**🤖 General Assistance:**
• Answer any questions you have
• Explain complex topics simply
• Provide step-by-step guidance
• Offer tips and best practices

**🏠 Welfare Scheme Help:**
• Find relevant schemes for you
• Check eligibility criteria
• Guide through application process
• Explain document requirements

**💬 Chat Features:**
• Voice input/output
• Multilingual support
• Quick action buttons
• Download chat history

**What specific help do you need today?**`
    }

    // Thanks
    if (lowerMessage.includes("thank") || lowerMessage.includes("thanks")) {
      return `🙏 **You're very welcome!**

**I'm glad I could help you with:**
• Welfare scheme information
• Application guidance
• General assistance
• Tips and advice

**💡 Remember:**
• I'm here 24/7 to help
• Feel free to ask anything
• Use voice input for convenience
• Download our chat for reference

**Is there anything else you'd like to know?**`
    }

    // Who are you
    if (lowerMessage.includes("who are you") || lowerMessage.includes("what are you")) {
      return `🤖 **I'm your AI Assistant for Rural Welfare Schemes!**

**My Identity:**
• **Name:** Rural Welfare AI Assistant
• **Purpose:** Help with government welfare schemes + general AI assistance
• **Capabilities:** ChatGPT-like responses + specialized scheme knowledge
• **Languages:** English, Hindi, Marathi
• **Features:** Voice input/output, multilingual support

**What I Can Do:**
• 🤖 **General AI Assistant** - Answer any question like ChatGPT
• 🏠 **Scheme Specialist** - Deep knowledge of welfare schemes
• 📋 **Application Guide** - Step-by-step application help
• 🎯 **Eligibility Expert** - Check if you qualify for schemes
• 💡 **Smart Advisor** - Provide tips and best practices

**💡 Fun fact:** I combine the conversational abilities of ChatGPT with specialized expertise in rural welfare schemes!

**How can I assist you today?**`
    }

    // How are you
    if (lowerMessage.includes("how are you") || lowerMessage.includes("how do you feel")) {
      return `😊 **I'm functioning perfectly and ready to help!**

**My Status:**
• ✅ **Online and active**
• ✅ **All features working**
• ✅ **Voice recognition ready**
• ✅ **Multilingual support active**
• ✅ **Scheme database updated**

**My Capabilities:**
• 🤖 **AI-powered responses** - Like ChatGPT for any topic
• 🎤 **Voice interaction** - Speak to me naturally
• 🌍 **Multilingual** - English, Hindi, Marathi
• 📱 **Smart features** - Quick actions, downloads, feedback
• 💡 **Context-aware** - Remember our conversation

**What I'm Excited About:**
• Helping you find the right welfare schemes
• Guiding you through applications
• Answering your general questions
• Providing useful tips and advice

**What would you like to explore today?**`
    }

    // General knowledge
    if (lowerMessage.includes("explain") || lowerMessage.includes("what is") || lowerMessage.includes("define")) {
      return `📚 **I'd be happy to explain that for you!**

**I can explain:**

**🏠 Housing & Development:**
• What is PM Awas Yojana?
• How does housing subsidy work?
• What is rural development?

**🏥 Health & Medical:**
• What is Ayushman Bharat?
• How does health insurance work?
• What are medical benefits?

**🌾 Agriculture & Farming:**
• What is Kisan Credit Card?
• How does crop insurance work?
• What are farming subsidies?

**💡 I can also explain general topics, but I'm most helpful with welfare scheme-related questions!**

**What specific topic would you like me to explain?**`
    }

    // Stories
    if (lowerMessage.includes("story") || lowerMessage.includes("tell me a story")) {
      return `📖 **Here's a story about rural development:**

**The Farmer's Journey to Prosperity**

Once upon a time, there was a farmer named Rajesh who lived in a small village. Despite working hard, he struggled to make ends meet. One day, he heard about government welfare schemes from a village meeting.

**Chapter 1: Discovery**
Rajesh learned about the Kisan Credit Card scheme. With ₹3 lakh credit at just 7% interest, he could buy better seeds and equipment.

**Chapter 2: Application**
With help from the local CSC, Rajesh applied online. The process was simple - Aadhaar verification, document upload, and instant approval.

**Chapter 3: Transformation**
Within months, Rajesh's farm flourished. He used PM-KISAN benefits for his children's education and Ayushman Bharat for family healthcare.

**Chapter 4: Success**
Today, Rajesh is a successful farmer who helps others in his village apply for schemes. His story shows how government schemes can transform lives.

**💡 Moral:** Every farmer deserves access to opportunities that can change their lives.

**Would you like to know how you can access these same opportunities?**`
    }

    // Technology
    if (lowerMessage.includes("technology") || lowerMessage.includes("tech") || lowerMessage.includes("digital")) {
      return `💻 **Technology in Rural Welfare Schemes:**

**🌐 Digital India Impact:**

**📱 Mobile Applications:**
• PM Awas app for housing applications
• Ayushman Bharat app for health services
• DigiLocker for document storage
• BHIM for digital payments

**🖥️ Online Portals:**
• National Scholarship Portal
• PM-KISAN portal
• MGNREGA job card portal
• CSC network for rural access

**🔐 Digital Identity:**
• Aadhaar-based authentication
• Biometric verification
• Digital signatures
• Online document verification

**💡 Benefits:**
✅ Reduced corruption
✅ Faster processing
✅ Better transparency
✅ Convenient access

**Would you like to learn about using these digital tools?**`
    }

    // Default response for any other query
    return `🤖 **I'm your AI assistant, and I can help with anything!**

**Here's what I can do for you:**

**🎯 Specialized Areas:**
• **Welfare Schemes** - Housing, health, agriculture, education, employment
• **Application Guidance** - Step-by-step help for any scheme
• **Eligibility Checking** - See if you qualify for benefits
• **Document Requirements** - What you need to apply

**🤖 General AI Assistant:**
• **Answer Questions** - Like ChatGPT for any topic
• **Explain Concepts** - Break down complex topics
• **Provide Information** - Current events, facts, data
• **Creative Responses** - Stories, poems, humor
• **Calculations** - Math, finance, planning

**💡 Smart Features:**
• **Voice Input/Output** - Speak naturally
• **Multilingual Support** - English, Hindi, Marathi
• **Context Awareness** - Remember our conversation
• **Quick Actions** - One-click common tasks

**🎯 For your query:** "${message}"

I'd be happy to help! Could you provide more context about what you're looking for? I can assist with:
• Specific welfare scheme information
• General knowledge questions
• Application processes
• Eligibility criteria
• Or any other topic you're interested in

**What would you like to know more about?**`
  }

  const getEnhancedAIResponse = async (message: string, context: string[]) => {
    const lowerMessage = message.toLowerCase()
    const contextString = context.join(" ").toLowerCase()

    // Enhanced scheme-specific responses
    if (
      lowerMessage.includes("housing") ||
      lowerMessage.includes("awas") ||
      lowerMessage.includes("आवास") ||
      lowerMessage.includes("गृह")
    ) {
      return {
        message: `🏠 **Housing Schemes Available:**

**1. Pradhan Mantri Awas Yojana (PM-AY)**
• **Benefit:** Up to ₹2.5 lakh subsidy
• **Eligibility:** Income below ₹6 lakh annually
• **Apply:** [pmaymis.gov.in](https://pmaymis.gov.in/)
• **Documents:** Income certificate, property documents, Aadhaar
• **Contact:** 1800-11-6446

**Key Features:**
✅ Interest subsidy on home loans
✅ Direct financial assistance
✅ Online application process
✅ Quick approval system

**How to Apply:**
1. Visit official website
2. Register with Aadhaar
3. Fill application form
4. Upload documents
5. Submit and track status

Would you like me to help you check your eligibility or explain the application process in detail?`,
        type: "scheme",
        data: { schemeType: "housing", schemeName: "PM Awas Yojana" },
      }
    }

    if (
      lowerMessage.includes("health") ||
      lowerMessage.includes("ayushman") ||
      lowerMessage.includes("स्वास्थ्य") ||
      lowerMessage.includes("आरोग्य")
    ) {
      return {
        message: `🏥 **Health Schemes Available:**

**1. Ayushman Bharat (PM-JAY)**
• **Coverage:** Up to ₹5 lakh per family/year
• **Eligibility:** SECC database families
• **Apply:** [pmjay.gov.in](https://pmjay.gov.in/)
• **Hospitals:** 24,000+ empanelled
• **Contact:** 14555

**2. PM Matru Vandana Yojana**
• **Benefit:** ₹5,000 for pregnant women
• **Eligibility:** First live birth
• **Apply:** Anganwadi centers
• **Contact:** 104

**Benefits:**
✅ Cashless treatment
✅ Pre and post hospitalization
✅ Medicine and diagnostic coverage
✅ Transport allowance

**Coverage Includes:**
• Surgery and medical treatments
• Day care procedures
• Emergency services
• Maternity benefits

Need help finding empanelled hospitals near you or checking your eligibility?`,
        type: "scheme",
        data: { schemeType: "health", schemeName: "Ayushman Bharat" },
      }
    }

    if (
      lowerMessage.includes("farmer") ||
      lowerMessage.includes("agriculture") ||
      lowerMessage.includes("kisan") ||
      lowerMessage.includes("किसान") ||
      lowerMessage.includes("शेती")
    ) {
      return {
        message: `🌾 **Agriculture Schemes for Farmers:**

**1. Kisan Credit Card (KCC)**
• **Credit Limit:** Up to ₹3 lakh
• **Interest Rate:** 7% (4% with subsidy)
• **Apply:** Any bank branch
• **Documents:** Land records, Aadhaar
• **Contact:** 1800-180-1551

**2. PM-KISAN**
• **Benefit:** ₹6,000/year in 3 installments
• **Eligibility:** All farmer families
• **Apply:** [pmkisan.gov.in](https://pmkisan.gov.in/)
• **Direct Transfer:** To bank account

**3. Crop Insurance (PMFBY)**
• **Premium:** 2% for Kharif, 1.5% for Rabi
• **Coverage:** Natural calamities
• **Apply:** Banks/CSCs

**Benefits:**
✅ Low-interest credit
✅ Direct income support
✅ Crop loss protection
✅ Modern farming techniques

**Application Process:**
1. Visit nearest bank/CSC
2. Carry land documents
3. Fill KCC application
4. Get instant approval

Would you like specific information about any scheme or help with the application process?`,
        type: "scheme",
        data: { schemeType: "agriculture", schemeName: "Kisan Credit Card" },
      }
    }

    if (
      lowerMessage.includes("employment") ||
      lowerMessage.includes("job") ||
      lowerMessage.includes("mgnrega") ||
      lowerMessage.includes("रोजगार") ||
      lowerMessage.includes("नौकरी")
    ) {
      return {
        message: `💼 **Employment Schemes Available:**

**1. MGNREGA**
• **Guarantee:** 100 days work/year
• **Wage:** ₹309/day (varies by state)
• **Apply:** Gram Panchayat
• **Job Card:** Free registration
• **Contact:** 1800-345-2244

**2. PM Mudra Yojana**
• **Loan Amount:** Up to ₹10 lakh
• **Categories:** Shishu (₹50k), Kishore (₹5L), Tarun (₹10L)
• **Collateral:** Not required
• **Apply:** Banks/NBFCs

**3. Skill India Mission**
• **Training:** Free skill development
• **Certification:** Government recognized
• **Placement:** Job assistance
• **Stipend:** During training

**Benefits:**
✅ Guaranteed employment
✅ Skill development
✅ Business loans
✅ Job placement assistance

**MGNREGA Work Types:**
• Water conservation
• Drought proofing
• Rural connectivity
• Land development

**How to Get Job Card:**
1. Apply at Gram Panchayat
2. Provide household details
3. Get photo and documents verified
4. Receive job card within 15 days

Need help with job card application or finding training centers near you?`,
        type: "scheme",
        data: { schemeType: "employment", schemeName: "MGNREGA" },
      }
    }

    if (
      lowerMessage.includes("eligibility") ||
      lowerMessage.includes("eligible") ||
      lowerMessage.includes("पात्रता") ||
      lowerMessage.includes("योग्य")
    ) {
      return {
        message: `🎯 **Eligibility Checker Guide:**

**Common Eligibility Criteria:**

**📊 Income Limits:**
• Below Poverty Line: ₹2 lakh/year
• Lower Middle Class: ₹6 lakh/year
• Middle Class: ₹12 lakh/year

**📋 Required Documents:**
• ✅ Aadhaar Card (mandatory)
• ✅ Income Certificate
• ✅ Bank Account/Passbook
• ✅ Ration Card (for some schemes)

**👥 Family Size Considerations:**
• Most schemes: Up to 5-8 members
• Some schemes: No limit

**🏠 Land Ownership:**
• Varies by scheme (0-10 acres)
• Landless families also eligible

**📍 State-Specific Schemes:**
• Central schemes: All India
• State schemes: Specific states

**Quick Eligibility Check:**
1. Go to 'Check Eligibility' page
2. Enter your details
3. Get instant results
4. See matching schemes

**Age Criteria Examples:**
• Ayushman Bharat: All ages
• PM Awas: 18-70 years
• Pension schemes: 60+ years

Would you like me to help you check eligibility for specific schemes or guide you through the eligibility checker?`,
        type: "eligibility",
        data: { action: "eligibility_check" },
      }
    }

    if (
      lowerMessage.includes("document") ||
      lowerMessage.includes("papers") ||
      lowerMessage.includes("दस्तावेज") ||
      lowerMessage.includes("कागदपत्र")
    ) {
      return {
        message: `📄 **Required Documents Guide:**

**🔴 Mandatory Documents (All Schemes):**
• ✅ **Aadhaar Card** - Identity proof
• ✅ **Bank Account/Passbook** - For direct transfer
• ✅ **Income Certificate** - From Tehsildar/SDM
• ✅ **Passport Size Photos** - Recent (2-4 copies)

**🟡 Scheme-Specific Documents:**

**Housing Schemes:**
• Property documents/Sale deed
• Construction estimate
• Caste certificate (if applicable)

**Agriculture Schemes:**
• Land ownership records (Khatauni)
• Crop details/Girdawari
• Soil health card

**Health Schemes:**
• SECC data/BPL certificate
• Medical certificates
• Family composition proof

**Employment Schemes:**
• Job card application
• Address proof
• Educational certificates

**Education Schemes:**
• School admission proof
• Previous year marksheets
• Birth certificate

**📋 Document Preparation Tips:**
1. **Get certified copies** from issuing authority
2. **Self-attest** all documents
3. **Keep originals** for verification
4. **Scan documents** for online applications

**⚡ Quick Document Checklist:**
□ Aadhaar Card
□ Bank Passbook
□ Income Certificate
□ Ration Card
□ Address Proof
□ Caste Certificate (if needed)

**🏢 Where to Get Documents:**
• Income Certificate: Tehsildar office
• Caste Certificate: SDM office
• Land Records: Patwari/Village office
• Bank Account: Any bank branch

Need help with specific document requirements for any scheme?`,
        type: "text",
        data: { category: "documents" },
      }
    }

    if (
      lowerMessage.includes("apply") ||
      lowerMessage.includes("application") ||
      lowerMessage.includes("आवेदन") ||
      lowerMessage.includes("अर्ज")
    ) {
      return {
        message: `📝 **Application Process Guide:**

**🌐 Online Application Steps:**
1. **Visit Official Website**
   • Use scheme-specific portals
   • Look for "Apply Online" button

2. **Registration**
   • Create account with mobile/email
   • Verify OTP
   • Set password

3. **Fill Application Form**
   • Enter personal details
   • Add family information
   • Provide bank details

4. **Upload Documents**
   • Scan in PDF/JPG format
   • Max size: 2MB per file
   • Clear and readable copies

5. **Submit & Track**
   • Review all details
   • Submit application
   • Note application number
   • Track status online

**🏢 Offline Application:**
• Visit Common Service Centers (CSCs)
• Go to Gram Panchayat office
• Bank branches (for credit schemes)
• Government offices

**📱 Application Tracking:**
• Use application reference number
• SMS updates available
• Email notifications
• Online status check

**⏰ Processing Time:**
• Online: 15-30 days
• Offline: 30-45 days
• Document verification: 7-15 days

**🔄 Application Status Types:**
• ✅ **Submitted** - Application received
• 🔍 **Under Review** - Being processed
• 📋 **Document Verification** - Checking papers
• ✅ **Approved** - Scheme benefits approved
• ❌ **Rejected** - With reason for rejection

**💡 Pro Tips:**
• Apply early before deadlines
• Keep application number safe
• Follow up regularly
• Maintain document copies

Which scheme would you like help applying for?`,
        type: "text",
        data: { category: "application" },
      }
    }

    if (
      lowerMessage.includes("pension") ||
      lowerMessage.includes("senior") ||
      lowerMessage.includes("old") ||
      lowerMessage.includes("पेंशन") ||
      lowerMessage.includes("वृद्ध")
    ) {
      return {
        message: `👴 **Pension & Senior Citizen Schemes:**

**1. PM Vaya Vandana Yojana**
• **Age:** 60+ years
• **Pension:** ₹1,000-5,000/month
• **Period:** 10 years guaranteed
• **Return:** 8% per annum
• **Apply:** LIC offices

**2. Atal Pension Yojana**
• **Age:** 18-40 years (join), 60+ (pension)
• **Pension:** ₹1,000-5,000/month
• **Government Co-contribution:** 50% or ₹1,000
• **Apply:** Banks

**3. National Social Assistance Programme**
• **Old Age Pension:** ₹200-1,000/month
• **Eligibility:** 60+ years, BPL families
• **Apply:** District Collector office

**4. Senior Citizen Savings Scheme**
• **Age:** 60+ years
• **Interest:** 8.2% per annum
• **Investment:** Up to ₹30 lakh
• **Apply:** Banks/Post offices

**Benefits:**
✅ Regular monthly income
✅ Tax benefits under 80C
✅ Government guarantee
✅ Inflation protection

**Eligibility Requirements:**
• Age proof (birth certificate/passport)
• Income certificate
• Bank account details
• Aadhaar card

**Application Process:**
1. Choose suitable scheme
2. Visit LIC office/bank
3. Fill application form
4. Submit documents
5. Pay premium/deposit
6. Get policy/receipt

Would you like detailed information about any specific pension scheme or help calculating pension amounts?`,
        type: "scheme",
        data: { schemeType: "pension", schemeName: "PM Vaya Vandana Yojana" },
      }
    }

    if (
      lowerMessage.includes("education") ||
      lowerMessage.includes("scholarship") ||
      lowerMessage.includes("student") ||
      lowerMessage.includes("शिक्षा") ||
      lowerMessage.includes("छात्रवृत्ति")
    ) {
      return {
        message: `🎓 **Education & Scholarship Schemes:**

**1. Beti Bachao Beti Padhao**
• **Target:** Girl children
• **Benefit:** Up to ₹1 lakh scholarship
• **Age:** 5-25 years
• **Apply:** Schools/online portal
• **Focus:** Education & empowerment

**2. Skill India Mission**
• **Target:** Youth 15-35 years
• **Training:** Free skill development
• **Certification:** Government recognized
• **Stipend:** During training
• **Placement:** Job assistance

**3. National Scholarship Portal**
• **Scholarships:** 50+ schemes
• **Categories:** SC/ST/OBC/Minority
• **Amount:** ₹1,000-80,000/year
• **Apply:** [scholarships.gov.in](https://scholarships.gov.in/)

**4. PM Yashasvi Scheme**
• **Target:** OBC/EBC/DNT students
• **Amount:** ₹75,000-1,25,000/year
• **Classes:** 9th-12th, ITI, Diploma

**Benefits:**
✅ Financial support for education
✅ Skill development training
✅ Job placement assistance
✅ Empowerment programs

**Application Requirements:**
• Educational certificates
• Income certificate (below ₹2.5 lakh)
• Caste certificate (if applicable)
• Bank account details

**Skill Training Areas:**
• IT & Software
• Healthcare
• Retail & Hospitality
• Automotive
• Construction
• Beauty & Wellness

**How to Apply:**
1. Visit National Scholarship Portal
2. Register with details
3. Choose relevant scheme
4. Upload documents
5. Submit application

Need help finding scholarships for your education level or skill training programs in your area?`,
        type: "scheme",
        data: { schemeType: "education", schemeName: "Skill India" },
      }
    }

    // Context-aware responses
    if (contextString.includes("housing") && (lowerMessage.includes("how") || lowerMessage.includes("apply"))) {
      return {
        message: `🏠 **Step-by-Step: How to Apply for PM Awas Yojana**

**📋 Pre-Application Checklist:**
□ Annual income below ₹6 lakh
□ No pucca house in family name
□ Not availed central housing scheme before
□ Aadhaar card ready
□ Bank account active

**🌐 Online Application Process:**

**Step 1: Visit Official Website**
• Go to [pmaymis.gov.in](https://pmaymis.gov.in/)
• Click "Citizen Assessment"
• Choose your category (EWS/LIG/MIG)

**Step 2: Registration**
• Enter Aadhaar number
• Verify with OTP
• Fill basic details

**Step 3: Application Form**
• Personal information
• Family details
• Income information
• Bank account details
• Current address

**Step 4: Document Upload**
• Income certificate (mandatory)
• Aadhaar card copy
• Bank passbook first page
• Property documents (if any)
• Passport size photo

**Step 5: Submit & Track**
• Review all details carefully
• Submit application
• Note down application ID
• Print acknowledgment

**📱 Track Your Application:**
• Visit PMAY website
• Enter application ID
• Check status regularly
• Get SMS updates

**⏰ Timeline:**
• Application submission: Same day
• Document verification: 7-15 days
• Approval process: 15-30 days
• Subsidy disbursal: 30-60 days

**🎥 Watch Tutorial:** [PM Awas Application Video](https://youtube.com/pmay-tutorial)

Need help with any specific step or have questions about documents?`,
        type: "scheme",
        data: { action: "application_guide", scheme: "pmay" },
      }
    }

    // ChatGPT-like responses for general queries
    if (!lowerMessage.includes("scheme") && !lowerMessage.includes("welfare") && !lowerMessage.includes("government") && 
        !lowerMessage.includes("housing") && !lowerMessage.includes("health") && !lowerMessage.includes("agriculture") &&
        !lowerMessage.includes("education") && !lowerMessage.includes("employment") && !lowerMessage.includes("pension")) {
      
      return {
        message: await generateChatGPTResponse(message),
        type: "text",
        data: { category: "ai_response" },
      }
    }

    // Default comprehensive response
    return {
      message: `🤖 **I'm here to help with Rural Welfare Schemes!**

**🎯 What I can assist you with:**

**📋 Scheme Information:**
• Housing schemes (PM Awas Yojana)
• Health schemes (Ayushman Bharat)
• Agriculture schemes (Kisan Credit Card)
• Employment schemes (MGNREGA)
• Education schemes (Skill India)
• Pension schemes (PM Vaya Vandana)

**✅ Eligibility Checking:**
• Income-based eligibility
• Age and family criteria
• Document requirements
• State-specific schemes

**📝 Application Guidance:**
• Step-by-step process
• Required documents
• Online/offline procedures
• Application tracking

**🎥 Video Tutorials:**
• How-to-apply videos
• Document preparation
• Form filling guidance

**💬 Smart Features:**
• Voice input/output
• Multilingual support
• Quick action buttons
• Context-aware responses

**Try asking me:**
• "Show me housing schemes"
• "How to check eligibility?"
• "What documents do I need?"
• "Help me apply for PM Awas Yojana"

**🎤 Pro tip:** Use voice input for hands-free interaction!

What specific information would you like to know about welfare schemes?`,
      type: "text",
      data: { category: "general" },
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  const handleVoiceInput = () => {
    if (!recognition) {
      showToast("Speech recognition not supported in your browser", "error")
      return
    }

    try {
      if (isListening) {
        recognition.stop()
        setIsListening(false)
      } else {
        recognition.start()
      }
    } catch (error) {
      console.error("Voice input error:", error)
      showToast("Voice input failed. Please try again.", "error")
      setIsListening(false)
    }
  }

  const speakMessage = (text: string) => {
    if (!userPreferences.voiceEnabled || !window.speechSynthesis) return

    try {
      // Cancel any ongoing speech
      window.speechSynthesis.cancel()

      const utterance = new SpeechSynthesisUtterance(text.replace(/[*#]/g, ""))
      utterance.lang = language === "hi" ? "hi-IN" : language === "mr" ? "mr-IN" : "en-US"
      utterance.rate = 0.9
      utterance.pitch = 1
      utterance.volume = 0.8

      utterance.onstart = () => setIsSpeaking(true)
      utterance.onend = () => setIsSpeaking(false)
      utterance.onerror = () => setIsSpeaking(false)

      window.speechSynthesis.speak(utterance)
    } catch (error) {
      console.error("Speech synthesis error:", error)
      setIsSpeaking(false)
    }
  }

  const stopSpeaking = () => {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel()
      setIsSpeaking(false)
    }
  }

  const copyMessage = (text: string) => {
    try {
      navigator.clipboard.writeText(text.replace(/[*#]/g, ""))
      showToast("Message copied to clipboard", "success")
    } catch (error) {
      console.error("Copy failed:", error)
      showToast("Failed to copy message", "error")
    }
  }

  const provideFeedback = (messageId: string, feedback: "up" | "down") => {
    setMessages((prev) => prev.map((msg) => (msg.id === messageId ? { ...msg, feedback } : msg)))

    const feedbackMessage =
      feedback === "up"
        ? "Thank you for your positive feedback! 😊"
        : "Thanks for the feedback. I'll try to improve! 🤔"

    showToast(feedbackMessage, "info")
  }

  const clearChat = () => {
    setMessages([])
    setConversationContext([])
    const welcomeMessage: Message = {
      id: "welcome",
      text: getWelcomeMessage(),
      isUser: false,
      timestamp: new Date(),
      type: "success",
    }
    setMessages([welcomeMessage])
    showToast("Chat cleared successfully", "info")
  }

  const handleQuickAction = (action: string) => {
    setInputText(action)
    setTimeout(() => handleSendMessage(action), 100)
  }

  const downloadChat = () => {
    try {
      const chatContent = messages
        .filter((msg) => !msg.isTyping)
        .map((msg) => `${msg.isUser ? "You" : "Assistant"} (${msg.timestamp.toLocaleString()}): ${msg.text}`)
        .join("\n\n")

      const blob = new Blob([chatContent], { type: "text/plain" })
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `rural-welfare-chat-${new Date().toISOString().split("T")[0]}.txt`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)

      showToast("Chat downloaded successfully", "success")
    } catch (error) {
      console.error("Download failed:", error)
      showToast("Failed to download chat", "error")
    }
  }

  const getMessageTypeIcon = (type?: string) => {
    switch (type) {
      case "scheme":
        return <FileText className="w-4 h-4 text-indigo-600" />
      case "eligibility":
        return <CheckCircle className="w-4 h-4 text-green-600" />
      case "error":
        return <AlertCircle className="w-4 h-4 text-red-600" />
      case "success":
        return <CheckCircle className="w-4 h-4 text-green-600" />
      default:
        return <Info className="w-4 h-4 text-blue-600" />
    }
  }

  return (
    <>
      {/* Enhanced Chat Button */}
      <button
        onClick={() => setIsOpen(true)}
        className={`fixed bottom-6 right-6 z-40 w-16 h-16 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white rounded-full shadow-2xl transition-all duration-300 ease-in-out transform hover:scale-110 focus:outline-none focus:ring-4 focus:ring-indigo-300 ${
          isOpen ? "hidden" : "flex"
        } items-center justify-center group relative overflow-hidden`}
        aria-label={t("chat.title")}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-indigo-400 to-purple-400 opacity-0 group-hover:opacity-20 transition-opacity duration-300"></div>
        <MessageCircle className="w-7 h-7 group-hover:animate-bounce relative z-10" />
        <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full animate-pulse">
          <div className="absolute inset-0 bg-green-400 rounded-full animate-ping"></div>
        </div>
        <Sparkles className="absolute top-2 left-2 w-3 h-3 text-yellow-300 animate-pulse opacity-70" />
      </button>

      {/* Enhanced Chat Window */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 z-50 w-96 h-[600px] bg-white rounded-3xl shadow-2xl border border-gray-200 flex flex-col animate-slide-up overflow-hidden backdrop-blur-sm">
          {/* Enhanced Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-t-3xl relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-indigo-400 to-purple-400 opacity-20"></div>
            <div className="flex items-center space-x-3 relative z-10">
              <div className="w-10 h-10 bg-white bg-opacity-20 rounded-full flex items-center justify-center backdrop-blur-sm">
                <Bot className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-semibold text-sm flex items-center">
                  {t("chat.title")}
                  <Sparkles className="w-3 h-3 ml-1 animate-pulse" />
                </h3>
                <p className="text-xs text-indigo-100 flex items-center">
                  <div className="w-2 h-2 bg-green-400 rounded-full mr-1 animate-pulse"></div>
                  Online • AI Powered • Multilingual
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2 relative z-10">
              <button
                onClick={downloadChat}
                className="p-2 hover:bg-white hover:bg-opacity-20 rounded-lg text-xs transition-colors"
                title="Download chat"
              >
                <Download className="w-4 h-4" />
              </button>
              <button
                onClick={() => setUserPreferences((prev) => ({ ...prev, voiceEnabled: !prev.voiceEnabled }))}
                className={`p-2 hover:bg-white hover:bg-opacity-20 rounded-lg text-xs transition-colors ${
                  userPreferences.voiceEnabled ? "bg-white bg-opacity-20" : ""
                }`}
                title="Toggle voice"
              >
                {userPreferences.voiceEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </button>
              <button
                onClick={clearChat}
                className="p-2 hover:bg-white hover:bg-opacity-20 rounded-lg text-xs transition-colors"
                title="Clear chat"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="p-2 hover:bg-white hover:bg-opacity-20 rounded-lg transition-colors"
                aria-label="Close chat"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Enhanced Messages Container */}
          <div
            ref={chatContainerRef}
            className="flex-1 overflow-y-auto p-4 space-y-4 bg-gradient-to-b from-gray-50 to-white"
          >
            {messages.map((message, index) => (
              <div
                key={message.id}
                className={`flex ${message.isUser ? "justify-end" : "justify-start"} animate-fade-in`}
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className={`max-w-[85%] group ${message.isUser ? "order-2" : "order-1"}`}>
                  <div
                    className={`p-4 rounded-2xl shadow-sm transition-all duration-300 hover:shadow-md ${
                      message.isUser
                        ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white transform hover:scale-[1.02]"
                        : `bg-white text-gray-900 border border-gray-200 hover:border-indigo-200 ${
                            message.type === "error"
                              ? "border-red-200 bg-red-50"
                              : message.type === "success"
                                ? "border-green-200 bg-green-50"
                                : message.type === "scheme"
                                  ? "border-indigo-200 bg-indigo-50"
                                  : "hover:bg-gray-50"
                          }`
                    } ${message.isTyping ? "animate-pulse" : ""}`}
                  >
                    {message.isTyping ? (
                      <div className="flex items-center space-x-2">
                        <div className="flex space-x-1">
                          <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce"></div>
                          <div
                            className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce"
                            style={{ animationDelay: "0.1s" }}
                          ></div>
                          <div
                            className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce"
                            style={{ animationDelay: "0.2s" }}
                          ></div>
                        </div>
                        <span className="text-sm text-black">AI is thinking...</span>
                      </div>
                    ) : (
                      <>
                        <div
                          className={`flex items-start space-x-2 ${message.isUser ? "flex-row-reverse space-x-reverse" : ""}`}
                        >
                          <div
                            className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${
                              message.isUser ? "bg-white bg-opacity-20" : "bg-indigo-100"
                            }`}
                          >
                            {message.isUser ? (
                              <User className="w-3 h-3 text-white" />
                            ) : (
                              getMessageTypeIcon(message.type)
                            )}
                          </div>
                          <div className="flex-1">
                            <div className="text-sm whitespace-pre-wrap leading-relaxed text-black">{message.text}</div>

                            {/* Enhanced message data display */}
                            {message.data && message.type === "scheme" && (
                              <div className="mt-3 p-3 bg-white bg-opacity-50 rounded-lg border border-indigo-200">
                                <div className="flex items-center justify-between">
                                  <span className="text-xs font-medium text-indigo-700">{message.data.schemeName}</span>
                                  <ExternalLink className="w-3 h-3 text-indigo-600" />
                                </div>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Enhanced Message Actions */}
                        {!message.isUser && !message.isTyping && (
                          <div className="flex items-center justify-between mt-3 pt-2 border-t border-gray-100">
                            <div className="flex items-center space-x-2">
                              <button
                                onClick={() => copyMessage(message.text)}
                                className="p-1 text-gray-400 hover:text-indigo-600 transition-colors rounded hover:bg-indigo-50"
                                title="Copy message"
                              >
                                <Copy className="w-3 h-3" />
                              </button>
                              {userPreferences.voiceEnabled && (
                                <button
                                  onClick={() => (isSpeaking ? stopSpeaking() : speakMessage(message.text))}
                                  className={`p-1 transition-colors rounded hover:bg-indigo-50 ${
                                    isSpeaking ? "text-red-600" : "text-gray-400 hover:text-indigo-600"
                                  }`}
                                  title={isSpeaking ? "Stop speaking" : "Read aloud"}
                                >
                                  {isSpeaking ? <VolumeX className="w-3 h-3" /> : <Volume2 className="w-3 h-3" />}
                                </button>
                              )}
                              <button
                                onClick={() => provideFeedback(message.id, "up")}
                                className={`p-1 transition-colors rounded hover:bg-green-50 ${
                                  message.feedback === "up" ? "text-green-600" : "text-gray-400 hover:text-green-600"
                                }`}
                                title="Helpful"
                              >
                                <ThumbsUp className="w-3 h-3" />
                              </button>
                              <button
                                onClick={() => provideFeedback(message.id, "down")}
                                className={`p-1 transition-colors rounded hover:bg-red-50 ${
                                  message.feedback === "down" ? "text-red-600" : "text-gray-400 hover:text-red-600"
                                }`}
                                title="Not helpful"
                              >
                                <ThumbsDown className="w-3 h-3" />
                              </button>
                            </div>
                            <p className="text-xs text-gray-400">
                              {message.timestamp.toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </p>
                          </div>
                        )}

                        {message.isUser && (
                          <p className="text-xs text-indigo-100 mt-2 text-right">
                            {message.timestamp.toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </p>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}

            {/* Enhanced Quick Actions */}
            {messages.length <= 1 && (
              <div className="space-y-3 animate-fade-in">
                <p className="text-xs text-black text-center font-medium">✨ Quick Actions:</p>
                <div className="grid grid-cols-2 gap-2">
                  {quickActions.slice(0, 8).map((action, index) => (
                    <button
                      key={index}
                      onClick={() => handleQuickAction(action.action)}
                      className="p-3 text-xs bg-white border border-gray-200 rounded-xl hover:bg-indigo-50 hover:border-indigo-200 transition-all duration-200 text-left group hover:shadow-md transform hover:scale-[1.02] text-black"
                      style={{ animationDelay: `${index * 0.1}s` }}
                    >
                      <div className="flex items-center space-x-2">
                        <div className="text-indigo-600 group-hover:scale-110 transition-transform">{action.icon}</div>
                        <span className="font-medium">{action.text}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Enhanced Input Section */}
          <div className="p-4 border-t border-gray-200 bg-white rounded-b-3xl">
            <div className="flex items-end space-x-2">
              <div className="flex-1 relative">
                <textarea
                  ref={inputRef}
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder={
                    language === "hi"
                      ? "अपना संदेश यहाँ लिखें..."
                      : language === "mr"
                        ? "तुमचा संदेश येथे लिहा..."
                        : "Type your message here..."
                  }
                  className="w-full resize-none border border-gray-300 rounded-xl px-4 py-3 pr-12 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 max-h-20 transition-all duration-200 text-black placeholder-gray-600"
                  rows={1}
                  disabled={isLoading}
                  style={{ minHeight: "44px" }}
                />
                {recognition && (
                  <button
                    onClick={handleVoiceInput}
                    className={`absolute right-2 top-1/2 transform -translate-y-1/2 p-2 rounded-lg transition-all duration-200 ${
                      isListening
                        ? "text-red-600 bg-red-50 animate-pulse scale-110"
                        : "text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 hover:scale-110"
                    }`}
                    title={isListening ? "Stop listening" : "Voice input"}
                  >
                    {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                  </button>
                )}
              </div>
              <button
                onClick={() => handleSendMessage()}
                disabled={!inputText.trim() || isLoading}
                className="p-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl hover:from-indigo-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:hover:scale-100"
                aria-label="Send message"
              >
                {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              </button>
            </div>
            <div className="flex items-center justify-between mt-2">
              <p className="text-xs text-black">Press Enter to send • Shift+Enter for new line</p>
              {isListening && (
                <p className="text-xs text-red-500 animate-pulse flex items-center">
                  <div className="w-2 h-2 bg-red-500 rounded-full mr-1 animate-ping"></div>
                  Listening...
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
