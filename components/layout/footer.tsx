"use client"

import Link from "next/link"
import { useLanguage } from "@/components/providers/language-provider"

export function Footer() {
  const { t } = useLanguage()

  return (
    <footer className="bg-card text-card-foreground border-t border-border transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Logo and Description */}
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center space-x-2 mb-4">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <span className="text-primary-foreground font-bold text-sm">RW</span>
              </div>
              <span className="font-bold text-xl">{t("home.title")}</span>
            </div>
            <p className="text-muted-foreground mb-4 max-w-md">{t("home.mission")}</p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold text-lg mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li>
                <Link href="/" className="text-muted-foreground hover:text-foreground transition-colors duration-200">
                  {t("nav.home")}
                </Link>
              </li>
              <li>
                <Link href="/schemes" className="text-muted-foreground hover:text-foreground transition-colors duration-200">
                  {t("nav.schemes")}
                </Link>
              </li>
              <li>
                <Link href="/auth/login" className="text-muted-foreground hover:text-foreground transition-colors duration-200">
                  {t("nav.login")}
                </Link>
              </li>
              <li>
                <Link href="/auth/register" className="text-muted-foreground hover:text-foreground transition-colors duration-200">
                  {t("nav.register")}
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="font-semibold text-lg mb-4">Contact</h3>
            <div className="text-muted-foreground space-y-2">
              <p>Email: support@ruralwelfare.gov.in</p>
              <p>Phone: 1800-XXX-XXXX</p>
              <p>Helpline: Available 24/7</p>
            </div>
          </div>
        </div>

        <div className="border-t border-border mt-8 pt-8 text-center text-muted-foreground">
          <p>&copy; 2024 Rural Welfare Scheme Portal. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}
