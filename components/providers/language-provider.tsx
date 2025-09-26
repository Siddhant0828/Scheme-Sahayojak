"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect } from "react"

type Language = "en" | "hi" | "mr"

interface LanguageContextType {
  language: Language
  setLanguage: (lang: Language) => void
  t: (key: string) => string
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined)

const translations = {
  en: {
    // Navigation
    "nav.home": "Home",
    "nav.schemes": "Schemes",
    "nav.login": "Login",
    "nav.register": "Register",
    "nav.dashboard": "Dashboard",
    "nav.logout": "Logout",

    // Common
    "common.loading": "Loading...",
    "common.submit": "Submit",
    "common.cancel": "Cancel",
    "common.save": "Save",
    "common.delete": "Delete",
    "common.edit": "Edit",
    "common.search": "Search",
    "common.filter": "Filter",
    "common.apply": "Apply",
    "common.close": "Close",

    // Auth
    "auth.login": "Login",
    "auth.register": "Register",
    "auth.email": "Email",
    "auth.password": "Password",
    "auth.confirmPassword": "Confirm Password",
    "auth.fullName": "Full Name",
    "auth.username": "Username",
    "auth.phone": "Phone Number",
    "auth.registrationCode": "Registration Code",
    "auth.forgotPassword": "Forgot Password?",
    "auth.loginSuccess": "Login successful!",
    "auth.registerSuccess": "Registration successful!",
    "auth.invalidCredentials": "Invalid credentials",
    "auth.otpSent": "OTP sent to your email",
    "auth.verifyOtp": "Verify OTP",
    "auth.otp": "OTP",

    // Home
    "home.title": "Rural Welfare Scheme Portal",
    "home.subtitle": "Find government schemes you are eligible for",
    "home.mission":
      "Our mission is to connect rural communities with government welfare schemes and make the application process simple and accessible.",
    "home.findSchemes": "Find Eligible Schemes",
    "home.chatHelp": "Get Help from AI Assistant",

    // Schemes
    "schemes.title": "Available Schemes",
    "schemes.eligibilityFilter": "Check Your Eligibility",
    "schemes.noSchemes": "No schemes found matching your criteria",
    "schemes.benefits": "Benefits",
    "schemes.requiredDocs": "Required Documents",
    "schemes.howToApply": "How to Apply",
    "schemes.applyNow": "Apply Now",
    "schemes.eligible": "You are eligible for this scheme",
    "schemes.notEligible": "You may not be eligible for this scheme",

    // Admin
    "admin.dashboard": "Admin Dashboard",
    "admin.createScheme": "Create New Scheme",
    "admin.editScheme": "Edit Scheme",
    "admin.deleteScheme": "Delete Scheme",
    "admin.schemeCreated": "Scheme created successfully",
    "admin.schemeUpdated": "Scheme updated successfully",
    "admin.schemeDeleted": "Scheme deleted successfully",

    // Form fields
    "form.name": "Name",
    "form.village": "Village",
    "form.district": "District",
    "form.taluka": "Taluka",
    "form.state": "State",
    "form.age": "Age",
    "form.gender": "Gender",
    "form.income": "Annual Income",
    "form.landOwned": "Land Owned (acres)",
    "form.familyMembers": "Family Members",
    "form.occupation": "Occupation",
    "form.documents": "Documents",
    "form.aadhaar": "Aadhaar Card",
    "form.rationCard": "Ration Card",
    "form.passbook": "Bank Passbook",

    // Chat
    "chat.title": "AI Assistant",
    "chat.placeholder": "Ask me about welfare schemes...",
    "chat.send": "Send",
    "chat.thinking": "Thinking...",
  },
  hi: {
    // Navigation
    "nav.home": "होम",
    "nav.schemes": "योजनाएं",
    "nav.login": "लॉगिन",
    "nav.register": "पंजीकरण",
    "nav.dashboard": "डैशबोर्ड",
    "nav.logout": "लॉगआउट",

    // Common
    "common.loading": "लोड हो रहा है...",
    "common.submit": "जमा करें",
    "common.cancel": "रद्द करें",
    "common.save": "सेव करें",
    "common.delete": "हटाएं",
    "common.edit": "संपादित करें",
    "common.search": "खोजें",
    "common.filter": "फिल्टर",
    "common.apply": "आवेदन करें",
    "common.close": "बंद करें",

    // Auth
    "auth.login": "लॉगिन",
    "auth.register": "पंजीकरण",
    "auth.email": "ईमेल",
    "auth.password": "पासवर्ड",
    "auth.confirmPassword": "पासवर्ड की पुष्टि करें",
    "auth.fullName": "पूरा नाम",
    "auth.username": "उपयोगकर्ता नाम",
    "auth.phone": "फोन नंबर",
    "auth.registrationCode": "पंजीकरण कोड",
    "auth.forgotPassword": "पासवर्ड भूल गए?",
    "auth.loginSuccess": "लॉगिन सफल!",
    "auth.registerSuccess": "पंजीकरण सफल!",
    "auth.invalidCredentials": "गलत क्रेडेंशियल",
    "auth.otpSent": "आपके ईमेल पर OTP भेजा गया",
    "auth.verifyOtp": "OTP सत्यापित करें",
    "auth.otp": "OTP",

    // Home
    "home.title": "ग्रामीण कल्याण योजना पोर्टल",
    "home.subtitle": "आपके लिए उपयुक्त सरकारी योजनाएं खोजें",
    "home.mission": "हमारा मिशन ग्रामीण समुदायों को सरकारी कल्याण योजनाओं से जोड़ना और आवेदन प्रक्रिया को सरल और सुलभ बनाना है।",
    "home.findSchemes": "योग्य योजनाएं खोजें",
    "home.chatHelp": "AI सहायक से मदद लें",

    // Schemes
    "schemes.title": "उपलब्ध योजनाएं",
    "schemes.eligibilityFilter": "अपनी पात्रता जांचें",
    "schemes.noSchemes": "आपके मानदंडों से मेल खाने वाली कोई योजना नहीं मिली",
    "schemes.benefits": "लाभ",
    "schemes.requiredDocs": "आवश्यक दस्तावेज",
    "schemes.howToApply": "आवेदन कैसे करें",
    "schemes.applyNow": "अभी आवेदन करें",
    "schemes.eligible": "आप इस योजना के लिए पात्र हैं",
    "schemes.notEligible": "आप इस योजना के लिए पात्र नहीं हो सकते",

    // Admin
    "admin.dashboard": "एडमिन डैशबोर्ड",
    "admin.createScheme": "नई योजना बनाएं",
    "admin.editScheme": "योजना संपादित करें",
    "admin.deleteScheme": "योजना हटाएं",
    "admin.schemeCreated": "योजना सफलतापूर्वक बनाई गई",
    "admin.schemeUpdated": "योजना सफलतापूर्वक अपडेट की गई",
    "admin.schemeDeleted": "योजना सफलतापूर्वक हटाई गई",

    // Form fields
    "form.name": "नाम",
    "form.village": "गांव",
    "form.district": "जिला",
    "form.taluka": "तालुका",
    "form.state": "राज्य",
    "form.age": "उम्र",
    "form.gender": "लिंग",
    "form.income": "वार्षिक आय",
    "form.landOwned": "भूमि स्वामित्व (एकड़)",
    "form.familyMembers": "परिवार के सदस्य",
    "form.occupation": "व्यवसाय",
    "form.documents": "दस्तावेज",
    "form.aadhaar": "आधार कार्ड",
    "form.rationCard": "राशन कार्ड",
    "form.passbook": "बैंक पासबुक",

    // Chat
    "chat.title": "AI सहायक",
    "chat.placeholder": "कल्याण योजनाओं के बारे में पूछें...",
    "chat.send": "भेजें",
    "chat.thinking": "सोच रहा है...",
  },
  mr: {
    // Navigation
    "nav.home": "मुख्यपृष्ठ",
    "nav.schemes": "योजना",
    "nav.login": "लॉगिन",
    "nav.register": "नोंदणी",
    "nav.dashboard": "डॅशबोर्ड",
    "nav.logout": "लॉगआउट",

    // Common
    "common.loading": "लोड होत आहे...",
    "common.submit": "सबमिट करा",
    "common.cancel": "रद्द करा",
    "common.save": "सेव्ह करा",
    "common.delete": "हटवा",
    "common.edit": "संपादित करा",
    "common.search": "शोधा",
    "common.filter": "फिल्टर",
    "common.apply": "अर्ज करा",
    "common.close": "बंद करा",

    // Auth
    "auth.login": "लॉगिन",
    "auth.register": "नोंदणी",
    "auth.email": "ईमेल",
    "auth.password": "पासवर्ड",
    "auth.confirmPassword": "पासवर्डची पुष्टी करा",
    "auth.fullName": "पूर्ण नाव",
    "auth.username": "वापरकर्ता नाव",
    "auth.phone": "फोन नंबर",
    "auth.registrationCode": "नोंदणी कोड",
    "auth.forgotPassword": "पासवर्ड विसरलात?",
    "auth.loginSuccess": "लॉगिन यशस्वी!",
    "auth.registerSuccess": "नोंदणी यशस्वी!",
    "auth.invalidCredentials": "चुकीची माहिती",
    "auth.otpSent": "तुमच्या ईमेलवर OTP पाठवला",
    "auth.verifyOtp": "OTP सत्यापित करा",
    "auth.otp": "OTP",

    // Home
    "home.title": "ग्रामीण कल्याण योजना पोर्टल",
    "home.subtitle": "तुमच्यासाठी योग्य सरकारी योजना शोधा",
    "home.mission": "आमचे ध्येय ग्रामीण समुदायांना सरकारी कल्याण योजनांशी जोडणे आणि अर्ज प्रक्रिया सोपी आणि सुलभ बनवणे आहे.",
    "home.findSchemes": "पात्र योजना शोधा",
    "home.chatHelp": "AI सहाय्यकाकडून मदत घ्या",

    // Schemes
    "schemes.title": "उपलब्ध योजना",
    "schemes.eligibilityFilter": "तुमची पात्रता तपासा",
    "schemes.noSchemes": "तुमच्या निकषांशी जुळणारी कोणतीही योजना सापडली नाही",
    "schemes.benefits": "फायदे",
    "schemes.requiredDocs": "आवश्यक कागदपत्रे",
    "schemes.howToApply": "अर्ज कसा करावा",
    "schemes.applyNow": "आता अर्ज करा",
    "schemes.eligible": "तुम्ही या योजनेसाठी पात्र आहात",
    "schemes.notEligible": "तुम्ही या योजनेसाठी पात्र नसू शकता",

    // Admin
    "admin.dashboard": "अॅडमिन डॅशबोर्ड",
    "admin.createScheme": "नवीन योजना तयार करा",
    "admin.editScheme": "योजना संपादित करा",
    "admin.deleteScheme": "योजना हटवा",
    "admin.schemeCreated": "योजना यशस्वीरित्या तयार केली",
    "admin.schemeUpdated": "योजना यशस्वीरित्या अपडेट केली",
    "admin.schemeDeleted": "योजना यशस्वीरित्या हटवली",

    // Form fields
    "form.name": "नाव",
    "form.village": "गाव",
    "form.district": "जिल्हा",
    "form.taluka": "तालुका",
    "form.state": "राज्य",
    "form.age": "वय",
    "form.gender": "लिंग",
    "form.income": "वार्षिक उत्पन्न",
    "form.landOwned": "जमीन मालकी (एकर)",
    "form.familyMembers": "कुटुंब सदस्य",
    "form.occupation": "व्यवसाय",
    "form.documents": "कागदपत्रे",
    "form.aadhaar": "आधार कार्ड",
    "form.rationCard": "रेशन कार्ड",
    "form.passbook": "बँक पासबुक",

    // Chat
    "chat.title": "AI सहाय्यक",
    "chat.placeholder": "कल्याण योजनांबद्दल विचारा...",
    "chat.send": "पाठवा",
    "chat.thinking": "विचार करत आहे...",
  },
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Language>("en")

  useEffect(() => {
    const savedLanguage = localStorage.getItem("language") as Language
    if (savedLanguage && ["en", "hi", "mr"].includes(savedLanguage)) {
      setLanguage(savedLanguage)
    }
  }, [])

  const handleSetLanguage = (lang: Language) => {
    setLanguage(lang)
    localStorage.setItem("language", lang)
  }

  const t = (key: string): string => {
    return translations[language][key as keyof (typeof translations)[typeof language]] || key
  }

  return (
    <LanguageContext.Provider value={{ language, setLanguage: handleSetLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (context === undefined) {
    throw new Error("useLanguage must be used within a LanguageProvider")
  }
  return context
}
