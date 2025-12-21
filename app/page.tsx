"use client"

import { useEffect, useState } from "react"

export default function Home() {
  const [userInfo, setUserInfo] = useState<any>(null)
  const [theme, setTheme] = useState<"light" | "dark">("light")
  const [platform, setPlatform] = useState<string>("Unknown")
  const [version, setVersion] = useState<string>("Unknown")

  // Helper function to safely get Telegram WebApp
  const getTelegramWebApp = () => {
    if (typeof window !== "undefined") {
      return window.Telegram?.WebApp
    }
    return null
  }

  useEffect(() => {
    const tg = getTelegramWebApp()
    if (tg) {
      tg.ready()
      tg.expand()
      
      // Get user info
      if (tg.initDataUnsafe?.user) {
        setUserInfo(tg.initDataUnsafe.user)
      }
      
      // Get theme
      setTheme(tg.colorScheme || "light")
      
      // Get platform and version
      setPlatform(tg.platform || "Unknown")
      setVersion(tg.version || "Unknown")
      
      // Set up main button
      tg.MainButton.setText("Get Started")
      tg.MainButton.onClick(() => {
        tg.showAlert("Welcome to Elvis Mini App! 🎉")
      })
      tg.MainButton.show()
      
      // Set up back button
      tg.BackButton.onClick(() => {
        tg.close()
      })
      tg.BackButton.show()
    }
  }, [])

  const handleSendData = () => {
    const tg = getTelegramWebApp()
    if (tg) {
      tg.sendData("Hello from Elvis Mini App!")
      tg.showAlert("Data sent successfully! ✅")
    }
  }

  const handleShowAlert = () => {
    const tg = getTelegramWebApp()
    tg?.showAlert("This is a test alert from your mini app!")
  }

  const handleShowConfirm = () => {
    const tg = getTelegramWebApp()
    tg?.showConfirm("Do you want to proceed?", (confirmed) => {
      if (confirmed) {
        tg?.showAlert("You confirmed! 👍")
      } else {
        tg?.showAlert("You cancelled! 👋")
      }
    })
  }

  const handleCloseApp = () => {
    const tg = getTelegramWebApp()
    tg?.close()
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 p-4 sm:p-6 md:p-8">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Header Section */}
        <div className="text-center space-y-3 pt-8 pb-4">
          <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 dark:text-white">
            Elvis Mini App 🚀
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-300">
            Running inside Telegram
          </p>
        </div>

        {/* User Info Card */}
        {userInfo && (
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
              👤 User Information
            </h2>
            <div className="space-y-2 text-gray-700 dark:text-gray-300">
              <p>
                <span className="font-medium">Name:</span> {userInfo.first_name}{" "}
                {userInfo.last_name || ""}
              </p>
              {userInfo.username && (
                <p>
                  <span className="font-medium">Username:</span> @{userInfo.username}
                </p>
              )}
              <p>
                <span className="font-medium">User ID:</span> {userInfo.id}
              </p>
              {userInfo.is_premium && (
                <p className="text-yellow-600 dark:text-yellow-400">
                  ⭐ Premium User
                </p>
              )}
            </div>
          </div>
        )}

        {/* Actions Card */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
            🎯 Actions
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              onClick={handleSendData}
              className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-xl transition-colors duration-200 shadow-md hover:shadow-lg active:scale-95"
            >
              📤 Send Data
            </button>
            <button
              onClick={handleShowAlert}
              className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-medium rounded-xl transition-colors duration-200 shadow-md hover:shadow-lg active:scale-95"
            >
              🔔 Show Alert
            </button>
            <button
              onClick={handleShowConfirm}
              className="px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white font-medium rounded-xl transition-colors duration-200 shadow-md hover:shadow-lg active:scale-95"
            >
              ❓ Show Confirm
            </button>
            <button
              onClick={handleCloseApp}
              className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-medium rounded-xl transition-colors duration-200 shadow-md hover:shadow-lg active:scale-95"
            >
              ❌ Close App
            </button>
          </div>
        </div>

        {/* Info Card */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
            ℹ️ App Information
          </h2>
          <div className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
            <p>
              <span className="font-medium">Theme:</span> {theme === "light" ? "☀️ Light" : "🌙 Dark"}
            </p>
            <p>
              <span className="font-medium">Platform:</span> {platform}
            </p>
            <p>
              <span className="font-medium">Version:</span> {version}
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center text-sm text-gray-500 dark:text-gray-400 pt-4">
          <p>Built with Next.js & Telegram WebApp</p>
        </div>
      </div>
    </main>
  )
}