"use client"

import { useState } from "react"
import { ConfigProvider } from "antd"
import esES from "antd/locale/es_ES"
import WelcomeScreen from "./components/WelcomeScreen"
import Dashboard from "./components/Dashboard"

export default function App() {
  const [showDashboard, setShowDashboard] = useState(false)

  const handleLogout = () => {
    setShowDashboard(false)
  }

  return (
    <ConfigProvider locale={esES}>
      {!showDashboard ? (
        <WelcomeScreen onContinue={() => setShowDashboard(true)} />
      ) : (
        <Dashboard onLogout={handleLogout} />
      )}
    </ConfigProvider>
  )
}
