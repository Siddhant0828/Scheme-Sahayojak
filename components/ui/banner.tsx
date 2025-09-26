"use client"

import { AlertCircle, X, Key } from "lucide-react"
import { useState } from "react"

export function DemoBanner() {
  const [isVisible, setIsVisible] = useState(true)
  const [showCredentials, setShowCredentials] = useState(false)

  if (!isVisible) return null

  return (
    <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-blue-200 px-4 py-3">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center">
            <AlertCircle className="w-5 h-5 text-blue-600 mr-2" />
            <p className="text-sm text-blue-800">
              <strong>🚀 Demo Mode:</strong> Full functionality with sample data. All CRUD operations work!
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowCredentials(!showCredentials)}
              className="text-blue-600 hover:text-blue-800 p-1 flex items-center text-sm font-medium"
            >
              <Key className="w-4 h-4 mr-1" />
              Demo Credentials
            </button>
            <button
              onClick={() => setIsVisible(false)}
              className="text-blue-600 hover:text-blue-800 p-1"
              aria-label="Close banner"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {showCredentials && (
          <div className="bg-white rounded-lg p-4 border border-blue-200 mt-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <h4 className="font-semibold text-blue-900 mb-2">👤 User Login:</h4>
                <p>
                  <strong>Email:</strong> user@example.com
                </p>
                <p>
                  <strong>Phone:</strong> 9876543210
                </p>
                <p>
                  <strong>Password:</strong> user123
                </p>
              </div>
              <div>
                <h4 className="font-semibold text-blue-900 mb-2">🔧 Admin Login:</h4>
                <p>
                  <strong>Username:</strong> admin
                </p>
                <p>
                  <strong>Email:</strong> admin@ruralwelfare.gov.in
                </p>
                <p>
                  <strong>Password:</strong> admin123
                </p>
              </div>
            </div>
            <div className="mt-3 pt-3 border-t border-blue-200">
              <p className="text-xs text-blue-700">
                <strong>💡 Features:</strong> Create/Edit/Delete schemes, Advanced AI chatbot, OTP: 123456, Admin
                Registration Code: ADMIN2024
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
