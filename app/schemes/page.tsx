"use client"

import { useState, useEffect } from "react"
import { Header } from "@/components/layout/header"
import { Footer } from "@/components/layout/footer"
import { ChatbotWidget } from "@/components/chat/chatbot-widget"
import { ScrollAnimation } from "@/components/ui/scroll-animation"
import { useLanguage } from "@/components/providers/language-provider"
import { useToast } from "@/components/providers/toast-provider"
import { api } from "@/lib/api"
import { Search, Filter, MapPin, Users, ExternalLink, Play, FileText, DollarSign, Home, Briefcase } from "lucide-react"
import Link from "next/link"

interface Scheme {
  _id: string
  schemeNameEnglish: string
  schemeNameHindi?: string
  schemeType: string
  state: string
  description: string
  benefits: string
  minAge: number
  maxAge: number
  requiredDocuments: string[]
  landOwned: number
  income: number
  familyMembers: number
  occupationRequired: boolean
  aadhaarRequired: boolean
  rationCardRequired: boolean
  passbookRequired: boolean
  applyLink: string
  howToApplyVideo?: string
}

interface FilterForm {
  age: number
  state: string
  income: number
  landOwned: number
  familyMembers: number
  hasAadhaar: boolean
  hasRationCard: boolean
  hasPassbook: boolean
  occupation: string
  gender: string
}

export default function SchemesPage() {
  const { t, language } = useLanguage()
  const { showToast } = useToast()
  const [schemes, setSchemes] = useState<Scheme[]>([])
  const [filteredSchemes, setFilteredSchemes] = useState<Scheme[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showFilter, setShowFilter] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [filters, setFilters] = useState<Partial<FilterForm>>({})

  useEffect(() => {
    fetchSchemes()
  }, [])

  useEffect(() => {
    filterSchemes()
  }, [schemes, searchTerm, filters])

  const fetchSchemes = async () => {
    setIsLoading(true)
    try {
      const response = await api.getSchemes()
      if (response.success && response.data && Array.isArray(response.data)) {
        setSchemes(response.data)
        setFilteredSchemes(response.data)
      } else {
        console.warn("Invalid schemes data received:", response)
        setSchemes([])
        setFilteredSchemes([])
        showToast(response.error || "Failed to fetch schemes", "error")
      }
    } catch (error) {
      console.error("Error fetching schemes:", error)
      setSchemes([])
      setFilteredSchemes([])
      showToast("Network error occurred", "error")
    } finally {
      setIsLoading(false)
    }
  }

  const filterSchemes = () => {
    // Ensure schemes is always an array
    if (!Array.isArray(schemes)) {
      setFilteredSchemes([])
      return
    }

    let filtered = [...schemes]

    // Search filter
    if (searchTerm && searchTerm.trim()) {
      filtered = filtered.filter(
        (scheme) =>
          scheme?.schemeNameEnglish?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          scheme?.schemeType?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          scheme?.state?.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    }

    // Enhanced eligibility filters
    if (filters.age && typeof filters.age === "number") {
      filtered = filtered.filter(
        (scheme) =>
          scheme &&
          typeof scheme.minAge === "number" &&
          typeof scheme.maxAge === "number" &&
          filters.age! >= scheme.minAge &&
          filters.age! <= scheme.maxAge,
      )
    }

    if (filters.state && filters.state.trim()) {
      filtered = filtered.filter(
        (scheme) =>
          scheme?.state?.toLowerCase().includes(filters.state!.toLowerCase()) ||
          scheme?.state?.toLowerCase() === "all india",
      )
    }

    if (filters.income && typeof filters.income === "number") {
      filtered = filtered.filter(
        (scheme) => scheme && typeof scheme.income === "number" && filters.income! <= scheme.income,
      )
    }

    if (filters.landOwned !== undefined && typeof filters.landOwned === "number") {
      filtered = filtered.filter(
        (scheme) => scheme && typeof scheme.landOwned === "number" && filters.landOwned! <= scheme.landOwned,
      )
    }

    if (filters.familyMembers && typeof filters.familyMembers === "number") {
      filtered = filtered.filter(
        (scheme) =>
          scheme && typeof scheme.familyMembers === "number" && filters.familyMembers! <= scheme.familyMembers,
      )
    }

    // Document filters
    if (filters.hasAadhaar === false) {
      filtered = filtered.filter((scheme) => scheme && !scheme.aadhaarRequired)
    }

    if (filters.hasRationCard === false) {
      filtered = filtered.filter((scheme) => scheme && !scheme.rationCardRequired)
    }

    if (filters.hasPassbook === false) {
      filtered = filtered.filter((scheme) => scheme && !scheme.passbookRequired)
    }

    // Occupation filter
    if (filters.occupation === "no" || filters.occupation === "unemployed") {
      filtered = filtered.filter((scheme) => scheme && !scheme.occupationRequired)
    }

    // Ensure filtered is always an array
    setFilteredSchemes(Array.isArray(filtered) ? filtered : [])
  }

  const handleFilterChange = (key: keyof FilterForm, value: any) => {
    setFilters((prev) => ({ ...prev, [key]: value }))
  }

  const clearFilters = () => {
    setFilters({})
    setSearchTerm("")
  }

  const checkEligibility = (scheme: Scheme): boolean => {
    if (!scheme || (!filters.age && !filters.income && !filters.landOwned && !filters.familyMembers)) {
      return true // No filters applied or invalid scheme
    }

    let eligible = true

    if (
      filters.age &&
      typeof filters.age === "number" &&
      typeof scheme.minAge === "number" &&
      typeof scheme.maxAge === "number"
    ) {
      if (filters.age < scheme.minAge || filters.age > scheme.maxAge) {
        eligible = false
      }
    }

    if (filters.income && typeof filters.income === "number" && typeof scheme.income === "number") {
      if (filters.income > scheme.income) {
        eligible = false
      }
    }

    if (
      filters.landOwned !== undefined &&
      typeof filters.landOwned === "number" &&
      typeof scheme.landOwned === "number"
    ) {
      if (filters.landOwned > scheme.landOwned) {
        eligible = false
      }
    }

    if (
      filters.familyMembers &&
      typeof filters.familyMembers === "number" &&
      typeof scheme.familyMembers === "number"
    ) {
      if (filters.familyMembers > scheme.familyMembers) {
        eligible = false
      }
    }

    return eligible
  }

  const getSchemeDisplayName = (scheme: Scheme) => {
    if (!scheme) return "Unknown Scheme"
    if (language === "hi" && scheme.schemeNameHindi) {
      return scheme.schemeNameHindi
    }
    return scheme.schemeNameEnglish || "Unknown Scheme"
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background transition-colors duration-300">
        <Header />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="loading-spinner mx-auto mb-4"></div>
              <p className="text-muted-foreground">{t("common.loading")}</p>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background transition-colors duration-300">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <ScrollAnimation animation="reveal" delay={200}>
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-4 gradient-text">{t("schemes.title")}</h1>
            <p className="text-muted-foreground">Discover government welfare schemes that you may be eligible for</p>
          </div>
        </ScrollAnimation>

        {/* Search and Filter Bar */}
        <ScrollAnimation animation="slide-in-bottom" delay={400}>
          <div className="card mb-8">
            <div className="flex flex-col lg:flex-row gap-4">
              {/* Search */}
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search schemes by name, type, or state..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="form-input w-full pl-10 pr-4"
                />
              </div>

              {/* Filter Toggle */}
              <button onClick={() => setShowFilter(!showFilter)} className="btn-secondary flex items-center space-x-2">
                <Filter className="w-5 h-5" />
                <span>{t("schemes.eligibilityFilter")}</span>
              </button>

              {/* Clear Filters */}
              {(Object.keys(filters).length > 0 || searchTerm) && (
                <button onClick={clearFilters} className="btn-secondary">
                  Clear All
                </button>
              )}
            </div>

            {/* Enhanced Filter Form */}
            {showFilter && (
              <ScrollAnimation animation="reveal-up" delay={200}>
                <div className="mt-6 pt-6 border-t border-border">
                  <h3 className="text-lg font-semibold text-foreground mb-4">{t("schemes.eligibilityFilter")}</h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {/* Personal Info */}
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">{t("form.age")}</label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={filters.age || ""}
                        onChange={(e) => handleFilterChange("age", Number.parseInt(e.target.value) || undefined)}
                        className="form-input"
                        placeholder="Enter your age"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">Gender</label>
                      <select
                        value={filters.gender || ""}
                        onChange={(e) => handleFilterChange("gender", e.target.value)}
                        className="form-input"
                      >
                        <option value="">Select gender</option>
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                        <option value="other">Other</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">{t("form.state")}</label>
                      <select
                        value={filters.state || ""}
                        onChange={(e) => handleFilterChange("state", e.target.value)}
                        className="form-input"
                      >
                        <option value="">Select your state</option>
                        <option value="Andhra Pradesh">Andhra Pradesh</option>
                        <option value="Arunachal Pradesh">Arunachal Pradesh</option>
                        <option value="Assam">Assam</option>
                        <option value="Bihar">Bihar</option>
                        <option value="Chhattisgarh">Chhattisgarh</option>
                        <option value="Goa">Goa</option>
                        <option value="Gujarat">Gujarat</option>
                        <option value="Haryana">Haryana</option>
                        <option value="Himachal Pradesh">Himachal Pradesh</option>
                        <option value="Jharkhand">Jharkhand</option>
                        <option value="Karnataka">Karnataka</option>
                        <option value="Kerala">Kerala</option>
                        <option value="Madhya Pradesh">Madhya Pradesh</option>
                        <option value="Maharashtra">Maharashtra</option>
                        <option value="Manipur">Manipur</option>
                        <option value="Meghalaya">Meghalaya</option>
                        <option value="Mizoram">Mizoram</option>
                        <option value="Nagaland">Nagaland</option>
                        <option value="Odisha">Odisha</option>
                        <option value="Punjab">Punjab</option>
                        <option value="Rajasthan">Rajasthan</option>
                        <option value="Sikkim">Sikkim</option>
                        <option value="Tamil Nadu">Tamil Nadu</option>
                        <option value="Telangana">Telangana</option>
                        <option value="Tripura">Tripura</option>
                        <option value="Uttar Pradesh">Uttar Pradesh</option>
                        <option value="Uttarakhand">Uttarakhand</option>
                        <option value="West Bengal">West Bengal</option>
                        <option value="Delhi">Delhi</option>
                        <option value="Jammu and Kashmir">Jammu and Kashmir</option>
                        <option value="Ladakh">Ladakh</option>
                        <option value="Puducherry">Puducherry</option>
                        <option value="Chandigarh">Chandigarh</option>
                        <option value="Dadra and Nagar Haveli and Daman and Diu">
                          Dadra and Nagar Haveli and Daman and Diu
                        </option>
                        <option value="Lakshadweep">Lakshadweep</option>
                        <option value="Andaman and Nicobar Islands">Andaman and Nicobar Islands</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">{t("form.income")} (Annual)</label>
                      <select
                        value={filters.income || ""}
                        onChange={(e) => handleFilterChange("income", Number.parseInt(e.target.value) || undefined)}
                        className="form-input"
                      >
                        <option value="">Select your income range</option>
                        <option value={50000}>Up to ₹50,000</option>
                        <option value={100000}>Up to ₹1,00,000</option>
                        <option value={150000}>Up to ₹1,50,000</option>
                        <option value={200000}>Up to ₹2,00,000</option>
                        <option value={250000}>Up to ₹2,50,000</option>
                        <option value={300000}>Up to ₹3,00,000</option>
                        <option value={400000}>Up to ₹4,00,000</option>
                        <option value={500000}>Up to ₹5,00,000</option>
                        <option value={600000}>Up to ₹6,00,000</option>
                        <option value={700000}>Up to ₹7,00,000</option>
                        <option value={800000}>Up to ₹8,00,000</option>
                        <option value={1000000}>Up to ₹10,00,000</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">
                        {t("form.landOwned")} (acres)
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="0.1"
                        value={filters.landOwned || ""}
                        onChange={(e) => handleFilterChange("landOwned", Number.parseFloat(e.target.value) || undefined)}
                        className="form-input"
                        placeholder="Land in acres"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">{t("form.familyMembers")}</label>
                      <input
                        type="number"
                        min="1"
                        value={filters.familyMembers || ""}
                        onChange={(e) => handleFilterChange("familyMembers", Number.parseInt(e.target.value) || undefined)}
                        className="form-input"
                        placeholder="Number of family members"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">Occupation Status</label>
                      <select
                        value={filters.occupation || ""}
                        onChange={(e) => handleFilterChange("occupation", e.target.value)}
                        className="form-input"
                      >
                        <option value="">Select occupation status</option>
                        <option value="farmer">Farmer</option>
                        <option value="laborer">Daily Wage Laborer</option>
                        <option value="self-employed">Self Employed</option>
                        <option value="government">Government Employee</option>
                        <option value="private">Private Employee</option>
                        <option value="unemployed">Unemployed</option>
                        <option value="student">Student</option>
                        <option value="retired">Retired</option>
                      </select>
                    </div>

                    {/* Documents */}
                    <div className="col-span-full">
                      <label className="block text-sm font-medium text-foreground mb-2">
                        {t("form.documents")} You Have
                      </label>
                      <div className="flex flex-wrap gap-4">
                        <label className="flex items-center">
                          <input
                            type="checkbox"
                            checked={filters.hasAadhaar !== false}
                            onChange={(e) => handleFilterChange("hasAadhaar", e.target.checked)}
                            className="mr-2"
                          />
                          <span className="text-sm text-muted-foreground">{t("form.aadhaar")}</span>
                        </label>
                        <label className="flex items-center">
                          <input
                            type="checkbox"
                            checked={filters.hasRationCard !== false}
                            onChange={(e) => handleFilterChange("hasRationCard", e.target.checked)}
                            className="mr-2"
                          />
                          <span className="text-sm text-muted-foreground">{t("form.rationCard")}</span>
                        </label>
                        <label className="flex items-center">
                          <input
                            type="checkbox"
                            checked={filters.hasPassbook !== false}
                            onChange={(e) => handleFilterChange("hasPassbook", e.target.checked)}
                            className="mr-2"
                          />
                          <span className="text-sm text-muted-foreground">{t("form.passbook")}</span>
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              </ScrollAnimation>
            )}
          </div>
        </ScrollAnimation>

        {/* Results */}
        <ScrollAnimation animation="reveal-up" delay={600}>
          <div className="mb-4 flex items-center justify-between">
            <p className="text-muted-foreground">
              Showing {Array.isArray(filteredSchemes) ? filteredSchemes.length : 0} of{" "}
              {Array.isArray(schemes) ? schemes.length : 0} schemes
            </p>
          </div>
        </ScrollAnimation>

        {/* Schemes Grid */}
        {!Array.isArray(filteredSchemes) || filteredSchemes.length === 0 ? (
          <ScrollAnimation animation="bounce" delay={800}>
            <div className="text-center py-12">
              <div className="w-24 h-24 bg-gradient-to-br from-primary/10 to-purple-200 rounded-full flex items-center justify-center mx-auto mb-4 animate-float">
                <Search className="w-12 h-12 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-medium text-foreground mb-2">{t("schemes.noSchemes")}</h3>
              <p className="text-muted-foreground">
                Try adjusting your search criteria or filters
              </p>
            </div>
          </ScrollAnimation>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredSchemes.map((scheme, index) => {
              if (!scheme || !scheme._id) return null

              const isEligible = checkEligibility(scheme)

              return (
                <ScrollAnimation 
                  key={scheme._id}
                  animation="stagger" 
                  delay={index * 100}
                  className="scheme-card card hover-lift ripple"
                >
                  {/* Eligibility Badge */}
                  {Object.keys(filters).length > 0 && (
                    <div className="mb-4">
                      <span
                        className={`badge transition-all duration-300 transform hover:scale-110 ${
                          isEligible ? "badge-success" : "badge-error"
                        }`}
                      >
                        {isEligible ? t("schemes.eligible") : t("schemes.notEligible")}
                      </span>
                    </div>
                  )}

                  {/* Scheme Header */}
                  <div className="mb-4">
                    <h3 className="text-xl font-semibold text-foreground mb-2 gradient-text">
                      {getSchemeDisplayName(scheme)}
                    </h3>
                    <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                      <span className="flex items-center transition-colors duration-200 hover:text-primary">
                        <MapPin className="w-4 h-4 mr-1" />
                        {scheme.state || "Unknown State"}
                      </span>
                      <span className="badge bg-primary/10 text-primary hover:bg-primary/20">
                        {scheme.schemeType || "Unknown Type"}
                      </span>
                    </div>
                  </div>

                  {/* Description */}
                  <p className="text-muted-foreground mb-4 line-clamp-3 transition-colors duration-200 hover:text-foreground">
                    {scheme.description || "No description available"}
                  </p>

                  {/* Eligibility Criteria */}
                  <div className="mb-4 space-y-2">
                    <div className="flex items-center text-sm text-muted-foreground transition-all duration-200 hover:text-primary hover:translate-x-1">
                      <Users className="w-4 h-4 mr-2" />
                      <span>
                        Age: {scheme.minAge || 0}-{scheme.maxAge || 100} years
                      </span>
                    </div>
                    <div className="flex items-center text-sm text-muted-foreground transition-all duration-200 hover:text-primary hover:translate-x-1">
                      <DollarSign className="w-4 h-4 mr-2" />
                      <span>
                        Max Income: ₹
                        {typeof scheme.income === "number" ? scheme.income.toLocaleString() : "Not specified"}
                      </span>
                    </div>
                    {scheme.landOwned && scheme.landOwned > 0 && (
                      <div className="flex items-center text-sm text-muted-foreground transition-all duration-200 hover:text-primary hover:translate-x-1">
                        <Home className="w-4 h-4 mr-2" />
                        <span>Max Land: {scheme.landOwned} acres</span>
                      </div>
                    )}
                    {scheme.occupationRequired && (
                      <div className="flex items-center text-sm text-muted-foreground transition-all duration-200 hover:text-primary hover:translate-x-1">
                        <Briefcase className="w-4 h-4 mr-2" />
                        <span>Occupation Required</span>
                      </div>
                    )}
                  </div>

                  {/* Required Documents */}
                  <div className="mb-4">
                    <h4 className="text-sm font-medium text-foreground mb-2">{t("schemes.requiredDocs")}:</h4>
                    <div className="flex flex-wrap gap-2">
                      {scheme.aadhaarRequired && (
                        <span className="badge bg-primary/10 text-primary hover:bg-primary/20">
                          {t("form.aadhaar")}
                        </span>
                      )}
                      {scheme.rationCardRequired && (
                        <span className="badge bg-primary/10 text-primary hover:bg-primary/20">
                          {t("form.rationCard")}
                        </span>
                      )}
                      {scheme.passbookRequired && (
                        <span className="badge bg-primary/10 text-primary hover:bg-primary/20">
                          {t("form.passbook")}
                        </span>
                      )}
                      {Array.isArray(scheme.requiredDocuments) &&
                        scheme.requiredDocuments.slice(0, 2).map((doc, docIndex) => (
                          <span key={docIndex} className="badge bg-primary/10 text-primary hover:bg-primary/20">
                            {doc}
                          </span>
                        ))}
                      {Array.isArray(scheme.requiredDocuments) && scheme.requiredDocuments.length > 2 && (
                        <span className="badge bg-primary/10 text-primary hover:bg-primary/20">
                          +{scheme.requiredDocuments.length - 2} more
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col sm:flex-row gap-3">
                    <Link href={`/schemes/${scheme._id}`} className="flex-1 btn-secondary text-center ripple">
                      <FileText className="w-4 h-4 mr-2 inline" />
                      View Details
                    </Link>

                    {/* How to Apply Video */}
                    {scheme.howToApplyVideo && (
                      <a
                        href={scheme.howToApplyVideo}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-all duration-300 text-center flex items-center justify-center ripple"
                      >
                        <Play className="w-4 h-4 mr-2" />
                        How to Apply
                      </a>
                    )}

                    {/* Apply Now Button */}
                    <a
                      href={scheme.applyLink || "#"}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 btn-primary text-center flex items-center justify-center ripple"
                    >
                      <ExternalLink className="w-4 h-4 mr-2" />
                      {t("schemes.applyNow")}
                    </a>
                  </div>
                </ScrollAnimation>
              )
            })}
          </div>
        )}
      </main>

      <Footer />
      <ChatbotWidget />
    </div>
  )
}
