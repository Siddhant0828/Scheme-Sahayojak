"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Header } from "@/components/layout/header"
import { Footer } from "@/components/layout/footer"
import { useLanguage } from "@/components/providers/language-provider"
import { useToast } from "@/components/providers/toast-provider"
import { api } from "@/lib/api"
import {
  Plus,
  Edit,
  Trash2,
  Users,
  FileText,
  TrendingUp,
  CheckCircle,
  Search,
  Filter,
  ExternalLink,
  Play,
} from "lucide-react"
import Link from "next/link"

interface Scheme {
  _id: string
  id: number
  schemeNameEnglish: string
  schemeNameHindi?: string
  schemeType: string
  state: string
  description: string
  benefits: string
  minAge: number
  maxAge: number
  income: number
  familyMembers: number
  status: string
  applyLink: string
  howToApplyVideo?: string
  createdAt: string
  updatedAt: string
}

interface DashboardStats {
  totalSchemes: number
  activeSchemes: number
  totalApplications: number
  approvedApplications: number
}

export default function AdminDashboard() {
  const { t } = useLanguage()
  const { showToast } = useToast()
  const router = useRouter()
  const [schemes, setSchemes] = useState<Scheme[]>([])
  const [filteredSchemes, setFilteredSchemes] = useState<Scheme[]>([])
  const [stats, setStats] = useState<DashboardStats>({
    totalSchemes: 0,
    activeSchemes: 0,
    totalApplications: 0,
    approvedApplications: 0,
  })
  const [isLoading, setIsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterCategory, setFilterCategory] = useState("all")
  const [isDeleting, setIsDeleting] = useState<string | null>(null)

  useEffect(() => {
    // Check if admin is authenticated
    const adminToken = localStorage.getItem("adminToken")
    if (!adminToken) {
      router.push("/auth/login")
      return
    }

    fetchDashboardData()
  }, [router])

  useEffect(() => {
    filterSchemes()
  }, [schemes, searchTerm, filterCategory])

  const fetchDashboardData = async () => {
    setIsLoading(true)
    try {
      // Fetch schemes and stats in parallel
      const [schemesResponse, statsResponse] = await Promise.all([
        api.getSchemes({ limit: 100 }),
        api.getDashboardStats(),
      ])

      if (schemesResponse.success && Array.isArray(schemesResponse.data)) {
        setSchemes(schemesResponse.data)
        setFilteredSchemes(schemesResponse.data)
      } else {
        console.error("Invalid schemes data:", schemesResponse)
        setSchemes([])
        setFilteredSchemes([])
        showToast(schemesResponse.error || "Failed to fetch schemes", "error")
      }

      if (statsResponse.success && statsResponse.data) {
        setStats(statsResponse.data)
      } else {
        console.error("Invalid stats data:", statsResponse)
        showToast(statsResponse.error || "Failed to fetch dashboard stats", "error")
      }
    } catch (error) {
      console.error("Error fetching dashboard data:", error)
      setSchemes([])
      setFilteredSchemes([])
      showToast("Network error occurred", "error")
    } finally {
      setIsLoading(false)
    }
  }

  const filterSchemes = () => {
    // Ensure schemes is always an array
    const safeSchemes = Array.isArray(schemes) ? schemes : []

    const filtered = safeSchemes.filter((scheme) => {
      if (!scheme) return false

      const matchesSearch =
        !searchTerm ||
        (scheme.schemeNameEnglish && scheme.schemeNameEnglish.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (scheme.schemeType && scheme.schemeType.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (scheme.state && scheme.state.toLowerCase().includes(searchTerm.toLowerCase()))

      const matchesCategory =
        filterCategory === "all" ||
        (scheme.schemeType && scheme.schemeType.toLowerCase() === filterCategory.toLowerCase())

      return matchesSearch && matchesCategory
    })

    setFilteredSchemes(Array.isArray(filtered) ? filtered : [])
  }

  const handleDeleteScheme = async (schemeId: string) => {
    if (!confirm("Are you sure you want to delete this scheme?")) {
      return
    }

    setIsDeleting(schemeId)
    try {
      const response = await api.deleteScheme(schemeId)
      if (response.success) {
        showToast(t("admin.schemeDeleted"), "success")
        fetchDashboardData() // Refresh data
      } else {
        showToast(response.error || "Failed to delete scheme", "error")
      }
    } catch (error) {
      showToast("Network error occurred", "error")
    } finally {
      setIsDeleting(null)
    }
  }

  const categories = [
    "all",
    "Housing",
    "Agriculture",
    "Healthcare",
    "Education",
    "Employment",
    "Social Security",
    "Infrastructure",
  ]

  // Safe array operations
  const safeSchemes = Array.isArray(schemes) ? schemes : []
  const safeFilteredSchemes = Array.isArray(filteredSchemes) ? filteredSchemes : []

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
        <Header />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
              <p className="text-indigo-700">{t("common.loading")}</p>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8 animate-fade-in">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-3xl font-bold text-indigo-900 mb-2 gradient-text">{t("admin.dashboard")}</h1>
              <p className="text-indigo-700">Manage rural welfare schemes and monitor applications</p>
            </div>
            <Link
              href="/admin/schemes/create"
              className="btn-primary flex items-center space-x-2 mt-4 sm:mt-0 transform hover:scale-105 transition-all duration-300"
            >
              <Plus className="w-5 h-5" />
              <span>{t("admin.createScheme")}</span>
            </Link>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="card text-center hover-lift animate-slide-up">
            <div className="flex items-center justify-center w-12 h-12 bg-indigo-100 rounded-lg mx-auto mb-4">
              <FileText className="w-6 h-6 text-indigo-600" />
            </div>
            <div className="text-3xl font-bold text-indigo-900 mb-2">{stats.totalSchemes}</div>
            <div className="text-indigo-700">Total Schemes</div>
          </div>

          <div className="card text-center hover-lift animate-slide-up" style={{ animationDelay: "0.1s" }}>
            <div className="flex items-center justify-center w-12 h-12 bg-green-100 rounded-lg mx-auto mb-4">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
            <div className="text-3xl font-bold text-green-900 mb-2">{stats.activeSchemes}</div>
            <div className="text-green-700">Active Schemes</div>
          </div>

          <div className="card text-center hover-lift animate-slide-up" style={{ animationDelay: "0.2s" }}>
            <div className="flex items-center justify-center w-12 h-12 bg-purple-100 rounded-lg mx-auto mb-4">
              <Users className="w-6 h-6 text-purple-600" />
            </div>
            <div className="text-3xl font-bold text-purple-900 mb-2">{stats.totalApplications}</div>
            <div className="text-purple-700">Total Applications</div>
          </div>

          <div className="card text-center hover-lift animate-slide-up" style={{ animationDelay: "0.3s" }}>
            <div className="flex items-center justify-center w-12 h-12 bg-orange-100 rounded-lg mx-auto mb-4">
              <TrendingUp className="w-6 h-6 text-orange-600" />
            </div>
            <div className="text-3xl font-bold text-orange-900 mb-2">{stats.approvedApplications}</div>
            <div className="text-orange-700">Approved Applications</div>
          </div>
        </div>

        {/* Search and Filter */}
        <div className="card mb-8 animate-slide-up">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-indigo-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search schemes by name, type, or state..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-indigo-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-300 hover:border-indigo-300"
              />
            </div>
            <div className="lg:w-48 relative">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-indigo-400 w-5 h-5" />
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-indigo-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-300 hover:border-indigo-300"
              >
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category === "all" ? "All Categories" : category}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Results */}
        <div className="mb-4 flex items-center justify-between animate-fade-in">
          <p className="text-indigo-700">
            Showing {safeFilteredSchemes.length} of {safeSchemes.length} schemes
          </p>
        </div>

        {/* Schemes Table */}
        {safeFilteredSchemes.length === 0 ? (
          <div className="text-center py-12 animate-fade-in">
            <div className="w-24 h-24 bg-gradient-to-br from-indigo-100 to-purple-200 rounded-full flex items-center justify-center mx-auto mb-4 animate-float">
              <FileText className="w-12 h-12 text-indigo-400" />
            </div>
            <h3 className="text-lg font-medium text-indigo-900 mb-2 animate-slide-up">No schemes found</h3>
            <p className="text-indigo-700 animate-slide-up" style={{ animationDelay: "0.1s" }}>
              {safeSchemes.length === 0
                ? "Create your first scheme to get started"
                : "Try adjusting your search or filter criteria"}
            </p>
          </div>
        ) : (
          <div className="card overflow-hidden animate-slide-up">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-indigo-200">
                <thead className="bg-indigo-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-indigo-500 uppercase tracking-wider">
                      Scheme
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-indigo-500 uppercase tracking-wider">
                      Category
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-indigo-500 uppercase tracking-wider">
                      State
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-indigo-500 uppercase tracking-wider">
                      Income Limit
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-indigo-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-indigo-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-indigo-200">
                  {safeFilteredSchemes.map((scheme, index) => {
                    if (!scheme || !scheme._id) return null

                    return (
                      <tr
                        key={scheme._id}
                        className="hover:bg-indigo-50 transition-colors duration-200 animate-fade-in"
                        style={{ animationDelay: `${index * 0.05}s` }}
                      >
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div>
                            <div className="text-sm font-medium text-indigo-900">
                              {scheme.schemeNameEnglish || "Unnamed Scheme"}
                            </div>
                            <div className="text-sm text-indigo-500 line-clamp-1">
                              {scheme.description || "No description"}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="badge bg-indigo-100 text-indigo-800">
                            {scheme.schemeType || "Uncategorized"}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-indigo-700">
                          {scheme.state || "Unknown"}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-indigo-700">
                          ₹{typeof scheme.income === "number" ? scheme.income.toLocaleString() : "Not specified"}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span
                            className={`badge ${
                              scheme.status === "active" ? "badge-success" : "bg-red-100 text-red-800"
                            }`}
                          >
                            {scheme.status || "Unknown"}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <div className="flex items-center space-x-2">
                            {/* View Details */}
                            <Link
                              href={`/schemes/${scheme._id}`}
                              className="text-indigo-600 hover:text-indigo-900 transition-colors duration-200"
                              title="View Details"
                            >
                              <FileText className="w-4 h-4" />
                            </Link>

                            {/* How to Apply Video */}
                            {scheme.howToApplyVideo && (
                              <a
                                href={scheme.howToApplyVideo}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-red-600 hover:text-red-900 transition-colors duration-200"
                                title="How to Apply Video"
                              >
                                <Play className="w-4 h-4" />
                              </a>
                            )}

                            {/* Apply Link */}
                            {scheme.applyLink && (
                              <a
                                href={scheme.applyLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-green-600 hover:text-green-900 transition-colors duration-200"
                                title="Apply Now"
                              >
                                <ExternalLink className="w-4 h-4" />
                              </a>
                            )}

                            {/* Edit */}
                            <Link
                              href={`/admin/schemes/${scheme._id}/edit`}
                              className="text-blue-600 hover:text-blue-900 transition-colors duration-200"
                              title="Edit Scheme"
                            >
                              <Edit className="w-4 h-4" />
                            </Link>

                            {/* Delete */}
                            <button
                              onClick={() => handleDeleteScheme(scheme._id)}
                              disabled={isDeleting === scheme._id}
                              className="text-red-600 hover:text-red-900 transition-colors duration-200 disabled:opacity-50"
                              title="Delete Scheme"
                            >
                              {isDeleting === scheme._id ? (
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-red-600"></div>
                              ) : (
                                <Trash2 className="w-4 h-4" />
                              )}
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  )
}
