"use client"

import Link from "next/link"
import { Header } from "@/components/layout/header"
import { Footer } from "@/components/layout/footer"
import { ChatbotWidget } from "@/components/chat/chatbot-widget"
import { ScrollAnimation } from "@/components/ui/scroll-animation"
import { useLanguage } from "@/components/providers/language-provider"
import { Search, MessageCircle, Users, FileText, Shield, Zap } from "lucide-react"

export default function HomePage() {
  const { t } = useLanguage()

  const features = [
    {
      icon: Search,
      title: "Smart Eligibility Check",
      description: "Find schemes you qualify for based on your profile and documents.",
    },
    {
      icon: MessageCircle,
      title: "AI Assistant",
      description: "Get instant help and guidance from our multilingual AI chatbot.",
    },
    {
      icon: Users,
      title: "Community Support",
      description: "Connect with others and share experiences about welfare schemes.",
    },
    {
      icon: FileText,
      title: "Document Guidance",
      description: "Step-by-step help with required documents and application process.",
    },
    {
      icon: Shield,
      title: "Secure & Private",
      description: "Your personal information is protected with enterprise-grade security.",
    },
    {
      icon: Zap,
      title: "Real-time Updates",
      description: "Get notified about new schemes and application deadlines.",
    },
  ]

  return (
    <div className="min-h-screen bg-background transition-colors duration-300 animate-page-enter">
      <Header />

      <main>
        {/* Hero Section */}
        <section className="bg-gradient-to-br from-primary-600 via-primary-700 to-purple-800 text-primary-foreground relative overflow-hidden">
          {/* Animated Background Elements */}
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute top-20 left-10 w-20 h-20 bg-white/10 rounded-full animate-hero-float"></div>
            <div className="absolute top-40 right-20 w-16 h-16 bg-white/10 rounded-full animate-hero-float" style={{ animationDelay: '1s' }}></div>
            <div className="absolute bottom-20 left-1/4 w-12 h-12 bg-white/10 rounded-full animate-hero-float" style={{ animationDelay: '2s' }}></div>
            <div className="absolute bottom-40 right-1/3 w-24 h-24 bg-white/10 rounded-full animate-hero-float" style={{ animationDelay: '0.5s' }}></div>
          </div>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 relative z-10">
            <div className="text-center">
              <ScrollAnimation animation="reveal" delay={200}>
                <h1 className="text-4xl md:text-6xl font-bold mb-6">
                  {t("home.title")}
                </h1>
              </ScrollAnimation>
              
              <ScrollAnimation animation="reveal-up" delay={400}>
                <p className="text-xl md:text-2xl mb-8 text-primary-100 max-w-3xl mx-auto">
                  {t("home.subtitle")}
                </p>
              </ScrollAnimation>
              
              <ScrollAnimation animation="reveal-up" delay={600}>
                <p className="text-lg mb-12 text-primary-200 max-w-4xl mx-auto">
                  {t("home.mission")}
                </p>
              </ScrollAnimation>

              <ScrollAnimation animation="reveal-up" delay={800}>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Link
                    href="/schemes"
                    className="bg-background text-primary font-semibold py-4 px-8 rounded-2xl shadow-lg hover:bg-muted transition-all duration-200 ease-in-out transform hover:scale-105 animate-button-pulse"
                  >
                    {t("home.findSchemes")}
                  </Link>
                  <Link
                    href="/auth/register"
                    className="bg-amber-500 text-white font-semibold py-4 px-8 rounded-2xl shadow-lg hover:bg-amber-600 transition-all duration-200 ease-in-out transform hover:scale-105 animate-button-pulse"
                    style={{ animationDelay: '0.2s' }}
                  >
                    {t("nav.register")}
                  </Link>
                </div>
              </ScrollAnimation>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <ScrollAnimation animation="reveal" delay={200}>
              <div className="text-center mb-16">
                <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                  How We Help You
                </h2>
                <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                  Our platform makes it easy to discover, understand, and apply for government welfare schemes.
                </p>
              </div>
            </ScrollAnimation>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {features.map((feature, index) => (
                <ScrollAnimation 
                  key={index}
                  animation="stagger" 
                  delay={index * 100}
                  className="card hover:shadow-2xl transform hover:scale-105 transition-all duration-300 animate-card-float"
                >
                  <div className="flex items-center mb-4">
                    <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mr-4 animate-hero-glow">
                      <feature.icon className="w-6 h-6 text-primary" />
                    </div>
                    <h3 className="text-xl font-semibold text-foreground">{feature.title}</h3>
                  </div>
                  <p className="text-muted-foreground">{feature.description}</p>
                </ScrollAnimation>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="bg-muted/50 py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <ScrollAnimation animation="reveal" delay={200}>
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                Ready to Get Started?
              </h2>
            </ScrollAnimation>
            
            <ScrollAnimation animation="reveal-up" delay={400}>
              <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
                Join thousands of people who have already found and applied for welfare schemes through our platform.
              </p>
            </ScrollAnimation>

            <ScrollAnimation animation="reveal-up" delay={600}>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/schemes" className="btn-primary text-lg animate-button-glow">
                  {t("home.findSchemes")}
                </Link>
                <Link href="/auth/register" className="btn-secondary text-lg animate-button-pulse" style={{ animationDelay: '0.2s' }}>
                  {t("nav.register")}
                </Link>
              </div>
            </ScrollAnimation>
          </div>
        </section>

        {/* Stats Section */}
        <section className="py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center">
              {[
                { number: "500+", label: "Active Schemes" },
                { number: "50K+", label: "Registered Users" },
                { number: "28", label: "States Covered" },
                { number: "95%", label: "Success Rate" }
              ].map((stat, index) => (
                <ScrollAnimation 
                  key={index}
                  animation="bounce" 
                  delay={index * 200}
                  className="card"
                >
                  <ScrollAnimation animation="reveal" delay={index * 200 + 300}>
                    <div className="text-4xl font-bold text-primary mb-2">
                      {stat.number}
                    </div>
                  </ScrollAnimation>
                  <ScrollAnimation animation="reveal-up" delay={index * 200 + 500}>
                    <div className="text-muted-foreground">
                      {stat.label}
                    </div>
                  </ScrollAnimation>
                </ScrollAnimation>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
      <ChatbotWidget />
    </div>
  )
}
