import React, { useState } from 'react'
import AssortmentMixDashboard from './components/AssortmentMixDashboard'
import ChurnDashboard from './components/ChurnDashboard'
import DemandForecastDashboard from './components/DemandForecastDashboard'
import './App.css'

function App() {
  const [activeSection, setActiveSection] = useState('assortment')

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-content">
          <h1 className="app-title">FMCG Analytics Platform</h1>
          <nav className="nav-tabs">
            <button
              className={`nav-tab ${activeSection === 'assortment' ? 'active' : ''}`}
              onClick={() => setActiveSection('assortment')}
            >
              Assortment Mix
            </button>
            <button
              className={`nav-tab ${activeSection === 'churn' ? 'active' : ''}`}
              onClick={() => setActiveSection('churn')}
            >
              Churn Prediction
            </button>
            <button
              className={`nav-tab ${activeSection === 'forecast' ? 'active' : ''}`}
              onClick={() => setActiveSection('forecast')}
            >
              Demand Forecast
            </button>
          </nav>
        </div>
      </header>

      <main className="app-main">
        {activeSection === 'assortment' && <AssortmentMixDashboard />}
        {activeSection === 'churn' && <ChurnDashboard />}
        {activeSection === 'forecast' && <DemandForecastDashboard />}
      </main>
    </div>
  )
}

export default App

