"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { useForm, useFieldArray } from "react-hook-form"
import { Header } from "@/components/layout/header"
import { Footer } from "@/components/layout/footer"
import { useLanguage } from "@/components/providers/language-provider"
import { useToast } from "@/components/providers/toast-provider"
import { api } from "@/lib/api"
import { ArrowLeft, Plus, Trash2, Loader2, Save } from "lucide-react"
import Link from "next/link"

interface SchemeForm {
  schemeNameEnglish: string
  schemeNameHindi: string
  schemeType: string
  state: string
  description: string
  benefits: string
  minAge: number
  maxAge: number
  requiredDocuments: { value: string }[]
  landOwned: number
  income: number
  familyMembers: number
  occupationRequired: boolean
  aadhaarRequired: boolean
  rationCardRequired: boolean
  passbookRequired: boolean
  applyLink: string
  howToApplyVideo: string
}

export default function EditSchemePage() {
  const { t } = useLanguage()
  const { showToast } = useToast()
  const params = useParams()
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
    reset,
  } = useForm<SchemeForm>({
    defaultValues: {
      requiredDocuments: [{ value: "" }],
      occupationRequired: false,
      aadhaarRequired: false,
      rationCardRequired: false,
      passbookRequired: false,
    },
  })

  const { fields, append, remove } = useFieldArray({
    control,
    name: "requiredDocuments",
  })

  useEffect(() => {
    // Check if admin is authenticated
    const adminToken = localStorage.getItem("adminToken")
    if (!adminToken) {
      router.push("/auth/login")
      return
    }

    if (params.id) {
      fetchScheme(params.id as string)
    }
  }, [params.id, router])

  const fetchScheme = async (id: string) => {
    setIsLoading(true)
    try {
      const response = await api.getScheme(id)
      if (response.success && response.data) {
        const scheme = response.data

        // Transform the data to match form structure
        const formData = {
          schemeNameEnglish: scheme.schemeNameEnglish || "",
          schemeNameHindi: scheme.schemeNameHindi || "",
          schemeType: scheme.schemeType || "",
          state: scheme.state || "",
          description: scheme.description || "",
          benefits: scheme.benefits || "",
          minAge: scheme.minAge || 0,
          maxAge: scheme.maxAge || 100,
          landOwned: scheme.landOwned || 0,
          income: scheme.income || 0,
          familyMembers: scheme.familyMembers || 1,
          occupationRequired: scheme.occupationRequired || false,
          aadhaarRequired: scheme.aadhaarRequired || false,
          rationCardRequired: scheme.rationCardRequired || false,
          passbookRequired: scheme.passbookRequired || false,
          applyLink: scheme.applyLink || "",
          howToApplyVideo: scheme.howToApplyVideo || "",
          requiredDocuments:
            scheme.requiredDocuments?.length > 0
              ? scheme.requiredDocuments.map((doc: string) => ({ value: doc }))
              : [{ value: "" }],
        }

        reset(formData)
      } else {
        showToast(response.error || "Scheme not found", "error")
        router.push("/admin/dashboard")
      }
    } catch (error) {
      showToast("Network error occurred", "error")
      router.push("/admin/dashboard")
    } finally {
      setIsLoading(false)
    }
  }

  const onSubmit = async (data: SchemeForm) => {
    setIsSaving(true)

    try {
      // Process the form data
      const schemeData = {
        ...data,
        requiredDocuments: data.requiredDocuments.map((doc) => doc.value.trim()).filter((doc) => doc !== ""),
        minAge: Number(data.minAge),
        maxAge: Number(data.maxAge),
        landOwned: Number(data.landOwned),
        income: Number(data.income),
        familyMembers: Number(data.familyMembers),
      }

      const response = await api.updateScheme(params.id as string, schemeData)

      if (response.success) {
        showToast(t("admin.schemeUpdated"), "success")
        router.push("/admin/dashboard")
      } else {
        showToast(response.error || "Failed to update scheme", "error")
      }
    } catch (error) {
      showToast("Network error occurred", "error")
    } finally {
      setIsSaving(false)
    }
  }

  const indianStates = [
    "Andhra Pradesh",
    "Arunachal Pradesh",
    "Assam",
    "Bihar",
    "Chhattisgarh",
    "Goa",
    "Gujarat",
    "Haryana",
    "Himachal Pradesh",
    "Jharkhand",
    "Karnataka",
    "Kerala",
    "Madhya Pradesh",
    "Maharashtra",
    "Manipur",
    "Meghalaya",
    "Mizoram",
    "Nagaland",
    "Odisha",
    "Punjab",
    "Rajasthan",
    "Sikkim",
    "Tamil Nadu",
    "Telangana",
    "Tripura",
    "Uttar Pradesh",
    "Uttarakhand",
    "West Bengal",
    "Delhi",
    "Jammu and Kashmir",
    "Ladakh",
    "Puducherry",
    "Chandigarh",
    "Dadra and Nagar Haveli and Daman and Diu",
    "Lakshadweep",
    "Andaman and Nicobar Islands",
    "All India",
  ]

  const schemeTypes = [
    "Agriculture",
    "Education",
    "Healthcare",
    "Housing",
    "Employment",
    "Social Security",
    "Women Empowerment",
    "Child Welfare",
    "Senior Citizens",
    "Disability Support",
    "Financial Assistance",
    "Skill Development",
  ]

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
              <p className="text-gray-600">{t("common.loading")}</p>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <div className="mb-6">
          <Link
            href="/admin/dashboard"
            className="inline-flex items-center text-indigo-600 hover:text-indigo-500 transition-colors duration-200"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Back to Dashboard
          </Link>
        </div>

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{t("admin.editScheme")}</h1>
          <p className="text-gray-600">Update the scheme details below</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          {/* Basic Information */}
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Basic Information</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="form-label">Scheme Name (English) *</label>
                <input
                  type="text"
                  {...register("schemeNameEnglish", {
                    required: "Scheme name in English is required",
                  })}
                  className="form-input"
                  placeholder="Enter scheme name in English"
                />
                {errors.schemeNameEnglish && <p className="form-error">{errors.schemeNameEnglish.message}</p>}
              </div>

              <div>
                <label className="form-label">Scheme Name (Hindi)</label>
                <input
                  type="text"
                  {...register("schemeNameHindi")}
                  className="form-input"
                  placeholder="योजना का नाम हिंदी में"
                />
              </div>

              <div>
                <label className="form-label">Scheme Type *</label>
                <select
                  {...register("schemeType", {
                    required: "Scheme type is required",
                  })}
                  className="form-input"
                >
                  <option value="">Select scheme type</option>
                  {schemeTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
                {errors.schemeType && <p className="form-error">{errors.schemeType.message}</p>}
              </div>

              <div>
                <label className="form-label">State *</label>
                <select
                  {...register("state", {
                    required: "State is required",
                  })}
                  className="form-input"
                >
                  <option value="">Select state</option>
                  {indianStates.map((state) => (
                    <option key={state} value={state}>
                      {state}
                    </option>
                  ))}
                </select>
                {errors.state && <p className="form-error">{errors.state.message}</p>}
              </div>
            </div>

            <div className="mt-6">
              <label className="form-label">Description *</label>
              <textarea
                {...register("description", {
                  required: "Description is required",
                })}
                rows={4}
                className="form-input"
                placeholder="Describe the scheme and its purpose"
              />
              {errors.description && <p className="form-error">{errors.description.message}</p>}
            </div>

            <div className="mt-6">
              <label className="form-label">Benefits *</label>
              <textarea
                {...register("benefits", {
                  required: "Benefits are required",
                })}
                rows={4}
                className="form-input"
                placeholder="List the benefits provided by this scheme"
              />
              {errors.benefits && <p className="form-error">{errors.benefits.message}</p>}
            </div>
          </div>

          {/* Eligibility Criteria */}
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Eligibility Criteria</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="form-label">Minimum Age *</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  {...register("minAge", {
                    required: "Minimum age is required",
                    min: { value: 0, message: "Age cannot be negative" },
                    max: { value: 100, message: "Age cannot exceed 100" },
                  })}
                  className="form-input"
                  placeholder="0"
                />
                {errors.minAge && <p className="form-error">{errors.minAge.message}</p>}
              </div>

              <div>
                <label className="form-label">Maximum Age *</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  {...register("maxAge", {
                    required: "Maximum age is required",
                    min: { value: 0, message: "Age cannot be negative" },
                    max: { value: 100, message: "Age cannot exceed 100" },
                  })}
                  className="form-input"
                  placeholder="100"
                />
                {errors.maxAge && <p className="form-error">{errors.maxAge.message}</p>}
              </div>

              <div>
                <label className="form-label">Maximum Annual Income (₹) *</label>
                <select
                  {...register("income", {
                    required: "Maximum income is required",
                  })}
                  className="form-input"
                >
                  <option value="">Select income range</option>
                  <option value={50000}>Up to ₹50,000</option>
                  <option value={100000}>Up to ₹1,00,000</option>
                  <option value={150000}>Up to ₹1,50,000</option>
                  <option value={200000}>Up to ₹2,00,000</option>
                  <option value={250000}>Up to ₹2,50,000</option>
                  <option value={300000}>Up to ₹3,00,000</option>
                  <option value={400000}>Up to ₹4,00,000</option>
                  <option value={500000}>Up to ₹5,00,000</option>
                  <option value={750000}>Up to ₹7,50,000</option>
                  <option value={1000000}>Up to ₹10,00,000</option>
                  <option value={9999999}>No income limit</option>
                </select>
                {errors.income && <p className="form-error">{errors.income.message}</p>}
              </div>

              <div>
                <label className="form-label">Maximum Land Owned (acres)</label>
                <input
                  type="number"
                  min="0"
                  step="0.1"
                  {...register("landOwned", {
                    min: { value: 0, message: "Land cannot be negative" },
                  })}
                  className="form-input"
                  placeholder="5"
                />
                {errors.landOwned && <p className="form-error">{errors.landOwned.message}</p>}
              </div>

              <div>
                <label className="form-label">Maximum Family Members *</label>
                <input
                  type="number"
                  min="1"
                  {...register("familyMembers", {
                    required: "Maximum family members is required",
                    min: { value: 1, message: "Family must have at least 1 member" },
                  })}
                  className="form-input"
                  placeholder="6"
                />
                {errors.familyMembers && <p className="form-error">{errors.familyMembers.message}</p>}
              </div>
            </div>

            {/* Document Requirements */}
            <div className="mt-6">
              <label className="form-label">Required Documents</label>
              <div className="space-y-4">
                <div className="flex flex-wrap gap-4">
                  <label className="flex items-center">
                    <input type="checkbox" {...register("aadhaarRequired")} className="mr-2" />
                    <span className="text-sm">Aadhaar Card Required</span>
                  </label>
                  <label className="flex items-center">
                    <input type="checkbox" {...register("rationCardRequired")} className="mr-2" />
                    <span className="text-sm">Ration Card Required</span>
                  </label>
                  <label className="flex items-center">
                    <input type="checkbox" {...register("passbookRequired")} className="mr-2" />
                    <span className="text-sm">Bank Passbook Required</span>
                  </label>
                  <label className="flex items-center">
                    <input type="checkbox" {...register("occupationRequired")} className="mr-2" />
                    <span className="text-sm">Occupation Certificate Required</span>
                  </label>
                </div>

                {/* Additional Documents */}
                <div>
                  <label className="form-label">Additional Required Documents</label>
                  {fields.map((field, index) => (
                    <div key={field.id} className="flex items-center space-x-2 mb-2">
                      <input
                        {...register(`requiredDocuments.${index}.value`)}
                        className="form-input"
                        placeholder="Enter document name"
                      />
                      {fields.length > 1 && (
                        <button
                          type="button"
                          onClick={() => remove(index)}
                          className="p-2 text-red-600 hover:text-red-800"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => append({ value: "" })}
                    className="btn-secondary flex items-center mt-2"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add Document
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Application Information */}
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Application Information</h2>

            <div className="space-y-6">
              <div>
                <label className="form-label">Application Link *</label>
                <input
                  type="url"
                  {...register("applyLink", {
                    required: "Application link is required",
                    pattern: {
                      value: /^https?:\/\/.+/,
                      message: "Please enter a valid URL",
                    },
                  })}
                  className="form-input"
                  placeholder="https://example.gov.in/apply"
                />
                {errors.applyLink && <p className="form-error">{errors.applyLink.message}</p>}
              </div>

              <div>
                <label className="form-label">How to Apply Video (YouTube URL)</label>
                <input
                  type="url"
                  {...register("howToApplyVideo", {
                    pattern: {
                      value: /^https?:\/\/(www\.)?(youtube\.com|youtu\.be)\/.+/,
                      message: "Please enter a valid YouTube URL",
                    },
                  })}
                  className="form-input"
                  placeholder="https://youtube.com/watch?v=..."
                />
                {errors.howToApplyVideo && <p className="form-error">{errors.howToApplyVideo.message}</p>}
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex justify-end space-x-4">
            <Link href="/admin/dashboard" className="btn-secondary">
              {t("common.cancel")}
            </Link>
            <button type="submit" disabled={isSaving} className="btn-primary flex items-center">
              {isSaving ? (
                <>
                  <Loader2 className="animate-spin -ml-1 mr-3 h-5 w-5" />
                  Updating...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Update Scheme
                </>
              )}
            </button>
          </div>
        </form>
      </main>

      <Footer />
    </div>
  )
}
