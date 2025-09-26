"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import {
  ArrowLeft,
  Calendar,
  Users,
  MapPin,
  FileText,
  DollarSign,
  Clock,
  CheckCircle,
  XCircle,
  ExternalLink,
  Play,
} from "lucide-react"
import { api } from "@/lib/api"
import { useLanguage } from "@/components/providers/language-provider"
import { useToast } from "@/components/providers/toast-provider"

interface Scheme {
  _id: string
  schemeNameEnglish: string
  schemeNameHindi: string
  schemeType: string
  state: string
  description: string
  benefits: string
  minAge?: number
  maxAge?: number
  requiredDocuments?: string[]
  landOwned?: number
  income?: number
  familyMembers?: number
  occupationRequired?: boolean
  aadhaarRequired?: boolean
  rationCardRequired?: boolean
  passbookRequired?: boolean
  applyLink?: string
  howToApplyVideo?: string
  createdAt: string
  updatedAt: string
}

export default function SchemeDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { language, t } = useLanguage()
  const { showToast } = useToast()
  const [scheme, setScheme] = useState<Scheme | null>(null)
  const [loading, setLoading] = useState(true)
  const [showEligibilityModal, setShowEligibilityModal] = useState(false)
  const [userAge, setUserAge] = useState("")
  const [userIncome, setUserIncome] = useState("")
  const [userFamilySize, setUserFamilySize] = useState("")
  const [eligibilityResult, setEligibilityResult] = useState<{
    eligible: boolean
    reasons: string[]
  } | null>(null)

  useEffect(() => {
    fetchScheme()
  }, [params.id])

  const fetchScheme = async () => {
    try {
      setLoading(true)
      const response = await api.getScheme(params.id as string)
      if (response.success) {
        setScheme(response.data)
      } else {
        showToast(response.error || "Failed to fetch scheme details", "error")
      }
    } catch (error) {
      showToast("Error fetching scheme details", "error")
    } finally {
      setLoading(false)
    }
  }

  const checkEligibility = () => {
    if (!scheme || !userAge || !userIncome || !userFamilySize) {
      showToast("Please fill all fields", "error")
      return
    }

    const age = Number.parseInt(userAge)
    const income = Number.parseInt(userIncome)
    const familySize = Number.parseInt(userFamilySize)

    const reasons: string[] = []
    let eligible = true

    // Check age eligibility
    const minAge = scheme.minAge || 0
    const maxAge = scheme.maxAge || 100
    if (age < minAge || age > maxAge) {
      eligible = false
      reasons.push(`Age must be between ${minAge} and ${maxAge} years`)
    }

    // Check income eligibility
    if (scheme.income && income > scheme.income) {
      eligible = false
      reasons.push(`Annual income must be less than ₹${scheme.income.toLocaleString()}`)
    }

    // Check family size eligibility
    if (scheme.familyMembers && familySize > scheme.familyMembers) {
      eligible = false
      reasons.push(`Family size must be ${scheme.familyMembers} or less`)
    }

    if (eligible) {
      reasons.push("You meet all the basic eligibility criteria!")
    }

    setEligibilityResult({ eligible, reasons })
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-indigo-600">Loading scheme details...</p>
        </div>
      </div>
    )
  }

  if (!scheme) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <XCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-indigo-900 mb-2">Scheme Not Found</h1>
          <p className="text-indigo-600 mb-4">The requested scheme could not be found.</p>
          <button
            onClick={() => router.back()}
            className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
          >
            Go Back
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => router.back()}
            className="flex items-center text-indigo-600 hover:text-indigo-800 mb-4 transition-colors"
          >
            <ArrowLeft className="h-5 w-5 mr-2" />
            Back to Schemes
          </button>

          <div className="bg-white rounded-xl shadow-lg border border-indigo-100 p-8">
            <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-4">
                  <span className="bg-indigo-100 text-indigo-800 px-3 py-1 rounded-full text-sm font-medium">
                    {scheme.schemeType}
                  </span>
                  <span className="bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-sm font-medium">
                    {scheme.state}
                  </span>
                </div>

                <h1 className="text-3xl font-bold text-indigo-900 mb-2">
                  {language === "hi" ? scheme.schemeNameHindi : scheme.schemeNameEnglish}
                </h1>

                <p className="text-indigo-700 text-lg leading-relaxed">{scheme.description}</p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={() => setShowEligibilityModal(true)}
                  className="bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 transition-all duration-300 transform hover:scale-105 font-medium"
                >
                  Check Eligibility
                </button>

                {scheme.applyLink && (
                  <a
                    href={scheme.applyLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-all duration-300 transform hover:scale-105 font-medium flex items-center justify-center"
                  >
                    Apply Now
                    <ExternalLink className="h-4 w-4 ml-2" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Benefits */}
            <div className="bg-white rounded-xl shadow-lg border border-indigo-100 p-6">
              <h2 className="text-2xl font-bold text-indigo-900 mb-4 flex items-center">
                <DollarSign className="h-6 w-6 mr-3 text-green-600" />
                Benefits
              </h2>
              <p className="text-indigo-700 leading-relaxed">{scheme.benefits}</p>
            </div>

            {/* Required Documents */}
            {scheme.requiredDocuments && scheme.requiredDocuments.length > 0 && (
              <div className="bg-white rounded-xl shadow-lg border border-indigo-100 p-6">
                <h2 className="text-2xl font-bold text-indigo-900 mb-4 flex items-center">
                  <FileText className="h-6 w-6 mr-3 text-blue-600" />
                  Required Documents
                </h2>
                <div className="grid sm:grid-cols-2 gap-3">
                  {scheme.requiredDocuments.map((doc, index) => (
                    <div key={index} className="bg-indigo-50 border border-indigo-100 rounded-lg p-3 flex items-center">
                      <FileText className="h-4 w-4 text-indigo-600 mr-2 flex-shrink-0" />
                      <span className="text-indigo-800 text-sm">{doc}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* How to Apply Video */}
            {scheme.howToApplyVideo && (
              <div className="bg-white rounded-xl shadow-lg border border-indigo-100 p-6">
                <h2 className="text-2xl font-bold text-indigo-900 mb-4 flex items-center">
                  <Play className="h-6 w-6 mr-3 text-red-600" />
                  How to Apply Video
                </h2>
                <a
                  href={scheme.howToApplyVideo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700 transition-all duration-300 transform hover:scale-105"
                >
                  <Play className="h-4 w-4 mr-2" />
                  Watch Tutorial
                </a>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Eligibility Criteria */}
            <div className="bg-white rounded-xl shadow-lg border border-indigo-100 p-6">
              <h3 className="text-xl font-bold text-indigo-900 mb-4">Eligibility Criteria</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-indigo-700 flex items-center">
                    <Calendar className="h-4 w-4 mr-2" />
                    Age Range
                  </span>
                  <span className="font-medium text-indigo-900">
                    {scheme.minAge || 0} - {scheme.maxAge || 100} years
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-indigo-700 flex items-center">
                    <DollarSign className="h-4 w-4 mr-2" />
                    Max Income
                  </span>
                  <span className="font-medium text-indigo-900">
                    {scheme.income ? `₹${scheme.income.toLocaleString()}` : "Not specified"}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-indigo-700 flex items-center">
                    <Users className="h-4 w-4 mr-2" />
                    Family Size
                  </span>
                  <span className="font-medium text-indigo-900">{scheme.familyMembers || "Any"}</span>
                </div>
              </div>
            </div>

            {/* Document Requirements */}
            <div className="bg-white rounded-xl shadow-lg border border-indigo-100 p-6">
              <h3 className="text-xl font-bold text-indigo-900 mb-4">Document Requirements</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-indigo-700">Aadhaar Card</span>
                  {scheme.aadhaarRequired ? (
                    <CheckCircle className="h-5 w-5 text-green-600" />
                  ) : (
                    <XCircle className="h-5 w-5 text-red-500" />
                  )}
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-indigo-700">Ration Card</span>
                  {scheme.rationCardRequired ? (
                    <CheckCircle className="h-5 w-5 text-green-600" />
                  ) : (
                    <XCircle className="h-5 w-5 text-red-500" />
                  )}
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-indigo-700">Bank Passbook</span>
                  {scheme.passbookRequired ? (
                    <CheckCircle className="h-5 w-5 text-green-600" />
                  ) : (
                    <XCircle className="h-5 w-5 text-red-500" />
                  )}
                </div>
              </div>
            </div>

            {/* Scheme Info */}
            <div className="bg-white rounded-xl shadow-lg border border-indigo-100 p-6">
              <h3 className="text-xl font-bold text-indigo-900 mb-4">Scheme Information</h3>
              <div className="space-y-3 text-sm">
                <div className="flex items-center text-indigo-600">
                  <Clock className="h-4 w-4 mr-2" />
                  Created: {new Date(scheme.createdAt).toLocaleDateString()}
                </div>
                <div className="flex items-center text-indigo-600">
                  <Clock className="h-4 w-4 mr-2" />
                  Updated: {new Date(scheme.updatedAt).toLocaleDateString()}
                </div>
                <div className="flex items-center text-indigo-600">
                  <MapPin className="h-4 w-4 mr-2" />
                  State: {scheme.state}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Eligibility Check Modal */}
      {showEligibilityModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
            <h3 className="text-xl font-bold text-indigo-900 mb-4">Check Your Eligibility</h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-indigo-700 mb-1">Your Age</label>
                <input
                  type="number"
                  value={userAge}
                  onChange={(e) => setUserAge(e.target.value)}
                  className="w-full px-3 py-2 border border-indigo-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="Enter your age"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-indigo-700 mb-1">Annual Income (₹)</label>
                <input
                  type="number"
                  value={userIncome}
                  onChange={(e) => setUserIncome(e.target.value)}
                  className="w-full px-3 py-2 border border-indigo-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="Enter annual income"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-indigo-700 mb-1">Family Size</label>
                <input
                  type="number"
                  value={userFamilySize}
                  onChange={(e) => setUserFamilySize(e.target.value)}
                  className="w-full px-3 py-2 border border-indigo-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="Number of family members"
                />
              </div>
            </div>

            {eligibilityResult && (
              <div
                className={`mt-4 p-4 rounded-lg ${
                  eligibilityResult.eligible ? "bg-green-50 border border-green-200" : "bg-red-50 border border-red-200"
                }`}
              >
                <div className="flex items-center mb-2">
                  {eligibilityResult.eligible ? (
                    <CheckCircle className="h-5 w-5 text-green-600 mr-2" />
                  ) : (
                    <XCircle className="h-5 w-5 text-red-600 mr-2" />
                  )}
                  <span className={`font-medium ${eligibilityResult.eligible ? "text-green-800" : "text-red-800"}`}>
                    {eligibilityResult.eligible ? "Eligible!" : "Not Eligible"}
                  </span>
                </div>
                <ul className="text-sm space-y-1">
                  {eligibilityResult.reasons.map((reason, index) => (
                    <li key={index} className={eligibilityResult.eligible ? "text-green-700" : "text-red-700"}>
                      • {reason}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="flex gap-3 mt-6">
              <button
                onClick={checkEligibility}
                className="flex-1 bg-indigo-600 text-white py-2 px-4 rounded-lg hover:bg-indigo-700 transition-colors"
              >
                Check Eligibility
              </button>
              <button
                onClick={() => {
                  setShowEligibilityModal(false)
                  setEligibilityResult(null)
                  setUserAge("")
                  setUserIncome("")
                  setUserFamilySize("")
                }}
                className="flex-1 bg-white text-indigo-600 py-2 px-4 rounded-lg border border-indigo-200 hover:bg-indigo-50 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
