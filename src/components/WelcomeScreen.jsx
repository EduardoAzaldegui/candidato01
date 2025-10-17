"use client"

import { useEffect, useState } from "react"
import { Button, Spin } from "antd"
import { ArrowRight } from "lucide-react"
import { api } from "../services/api"
import "./WelcomeScreen.css"

export default function WelcomeScreen({ onContinue }) {
  const [info, setInfo] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.getAppInfo().then((data) => {
      setInfo(data)
      setLoading(false)
    })
  }, [])

  if (loading) {
    return (
      <div className="welcome-container">
        <Spin size="large" />
      </div>
    )
  }

  return (
    <div className="welcome-container">
      <div className="welcome-card">
        <div className="welcome-header">
          <div className="header-top">
            <h1 className="header-title">e-Commerce Gapsi</h1>
            <div className="header-menu">⋮</div>
          </div>
        </div>

        <div className="welcome-content">
          <div className="logo-container">
            <div className="logo-circle">
              <img src={"public/assets/gapsi-logo.png"} alt="Gapsi Logo" className="logo-image" />
            </div>
          </div>

          <h2 className="welcome-message">Bienvenido {info?.candidateName || "Candidato"}</h2>

          <Button
            type="primary"
            size="large"
            onClick={onContinue}
            className="continue-button"
            icon={<ArrowRight size={20} />}
          >
            Continuar
          </Button>

          <p className="version-text">versión {info?.version || "v1.0.0"}</p>
        </div>
      </div>
    </div>
  )
}
