"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useState, useEffect } from "react"
import { Menu, X, Globe, LogOut } from "lucide-react"
import { useLanguage } from "@/components/providers/language-provider"
import { ThemeToggle } from "@/components/ui/theme-toggle"

export function Header() {
  const { language, setLanguage, t } = useLanguage()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [userType, setUserType] = useState<"admin" | "user" | null>(null)
  const pathname = usePathname()
  const router = useRouter()

  useEffect(() => {
    const adminToken = localStorage.getItem("adminToken")
    const userToken = localStorage.getItem("userToken")

    if (adminToken) {
      setIsAuthenticated(true)
      setUserType("admin")
    } else if (userToken) {
      setIsAuthenticated(true)
      setUserType("user")
    } else {
      setIsAuthenticated(false)
      setUserType(null)
    }
  }, [pathname])

  const handleLogout = () => {
    localStorage.removeItem("adminToken")
    localStorage.removeItem("userToken")
    setIsAuthenticated(false)
    setUserType(null)
    router.push("/")
  }

  const languages = [
    { code: "en", name: "English" },
    { code: "hi", name: "हिंदी" },
    { code: "mr", name: "मराठी" },
  ]

  return (
    <header className="bg-background border-b border-border shadow-lg sticky top-0 z-40 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-sm">RW</span>
            </div>
            <span className="font-bold text-xl text-foreground hidden sm:block">{t("home.title")}</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            <Link
              href="/"
              className={`text-sm font-medium transition-colors duration-200 ${
                pathname === "/" ? "text-primary" : "text-muted-foreground hover:text-primary"
              }`}
            >
              {t("nav.home")}
            </Link>
            <Link
              href="/schemes"
              className={`text-sm font-medium transition-colors duration-200 ${
                pathname === "/schemes" ? "text-primary" : "text-muted-foreground hover:text-primary"
              }`}
            >
              {t("nav.schemes")}
            </Link>

            {isAuthenticated ? (
              <>
                {userType === "admin" && (
                  <Link
                    href="/admin/dashboard"
                    className={`text-sm font-medium transition-colors duration-200 ${
                      pathname.startsWith("/admin") ? "text-primary" : "text-muted-foreground hover:text-primary"
                    }`}
                  >
                    {t("nav.dashboard")}
                  </Link>
                )}
                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-1 text-sm font-medium text-muted-foreground hover:text-primary transition-colors duration-200"
                >
                  <LogOut size={16} />
                  <span>{t("nav.logout")}</span>
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/auth/login"
                  className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors duration-200"
                >
                  {t("nav.login")}
                </Link>
                <Link href="/auth/register" className="btn-primary text-sm">
                  {t("nav.register")}
                </Link>
              </>
            )}
          </nav>

          {/* Language Switcher, Theme Toggle & Mobile Menu */}
          <div className="flex items-center space-x-4">
            {/* Theme Toggle */}
            <ThemeToggle />

            {/* Language Switcher */}
            <div className="relative">
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as "en" | "hi" | "mr")}
                className="appearance-none bg-background border border-border rounded-lg px-3 py-1 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-colors duration-200"
              >
                {languages.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.name}
                  </option>
                ))}
              </select>
              <Globe className="absolute right-2 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
            </div>

            {/* Mobile menu button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden p-2 rounded-lg text-muted-foreground hover:bg-muted transition-colors duration-200"
            >
              {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden py-4 border-t border-border">
            <div className="flex flex-col space-y-4">
              <Link
                href="/"
                className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors duration-200"
                onClick={() => setIsMenuOpen(false)}
              >
                {t("nav.home")}
              </Link>
              <Link
                href="/schemes"
                className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors duration-200"
                onClick={() => setIsMenuOpen(false)}
              >
                {t("nav.schemes")}
              </Link>

              {isAuthenticated ? (
                <>
                  {userType === "admin" && (
                    <Link
                      href="/admin/dashboard"
                      className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors duration-200"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      {t("nav.dashboard")}
                    </Link>
                  )}
                  <button
                    onClick={() => {
                      handleLogout()
                      setIsMenuOpen(false)
                    }}
                    className="flex items-center space-x-1 text-sm font-medium text-muted-foreground hover:text-primary transition-colors duration-200 text-left"
                  >
                    <LogOut size={16} />
                    <span>{t("nav.logout")}</span>
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/auth/login"
                    className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors duration-200"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {t("nav.login")}
                  </Link>
                  <Link
                    href="/auth/register"
                    className="btn-primary text-sm inline-block text-center"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {t("nav.register")}
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  )
}
