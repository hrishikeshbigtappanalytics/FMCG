import React, { useState, useEffect, useMemo } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  LineChart, Line, Area, AreaChart, ComposedChart
} from 'recharts'
import { loadCSV, formatNumber } from '../utils/dataLoader'
import './Dashboard.css'

const COLORS = ['#667eea', '#764ba2', '#f093fb', '#4facfe', '#00f2fe', '#43e97b']

const DemandForecastDashboard = () => {
  const [forecastData, setForecastData] = useState([])
  const [actualVsPred, setActualVsPred] = useState([])
  const [productInfo, setProductInfo] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedCity, setSelectedCity] = useState('all')
  const [selectedBrand, setSelectedBrand] = useState('all')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [selectedChannel, setSelectedChannel] = useState('all')

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true)
        const [forecast, actual, products] = await Promise.all([
          loadCSV('/backend/demand forecast/forecast_next_7_days_daily_granular (2).csv'),
          loadCSV('/backend/demand forecast/actual_vs_pred_daily_granular (2).csv'),
          loadCSV('/backend/demand forecast/product_info.csv')
        ])
        setForecastData(forecast)
        setActualVsPred(actual)
        setProductInfo(products)
      } catch (error) {
        console.error('Error loading forecast data:', error)
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [])

  const filteredForecast = useMemo(() => {
    let filtered = forecastData
    if (selectedCity !== 'all') {
      filtered = filtered.filter(f => f.city === selectedCity)
    }
    if (selectedBrand !== 'all') {
      filtered = filtered.filter(f => f.brand === selectedBrand)
    }
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(f => f.category === selectedCategory)
    }
    if (selectedChannel !== 'all') {
      filtered = filtered.filter(f => f.channel === selectedChannel)
    }
    return filtered
  }, [forecastData, selectedCity, selectedBrand, selectedCategory, selectedChannel])

  const filteredActual = useMemo(() => {
    let filtered = actualVsPred
    if (selectedCity !== 'all') {
      filtered = filtered.filter(f => f.city === selectedCity)
    }
    if (selectedBrand !== 'all') {
      filtered = filtered.filter(f => f.brand === selectedBrand)
    }
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(f => f.category === selectedCategory)
    }
    if (selectedChannel !== 'all') {
      filtered = filtered.filter(f => f.channel === selectedChannel)
    }
    return filtered
  }, [actualVsPred, selectedCity, selectedBrand, selectedCategory, selectedChannel])

  const forecastByDate = useMemo(() => {
    const byDate = {}
    filteredForecast.forEach(f => {
      const date = f.date
      if (date) {
        if (!byDate[date]) {
          byDate[date] = { date, total: 0, count: 0 }
        }
        byDate[date].total += parseFloat(f.forecast_qty) || 0
        byDate[date].count++
      }
    })
    return Object.values(byDate)
      .map(d => ({ date: d.date, forecast: d.total }))
      .sort((a, b) => a.date.localeCompare(b.date))
  }, [filteredForecast])

  const forecastByBrand = useMemo(() => {
    const byBrand = {}
    filteredForecast.forEach(f => {
      const brand = f.brand || 'Unknown'
      if (!byBrand[brand]) {
        byBrand[brand] = { brand, total: 0, count: 0 }
      }
      byBrand[brand].total += parseFloat(f.forecast_qty) || 0
      byBrand[brand].count++
    })
    return Object.values(byBrand)
      .map(b => ({ brand: b.brand, forecast: b.total }))
      .sort((a, b) => b.forecast - a.forecast)
  }, [filteredForecast])

  const forecastByCategory = useMemo(() => {
    const byCategory = {}
    filteredForecast.forEach(f => {
      const category = f.category || 'Unknown'
      if (!byCategory[category]) {
        byCategory[category] = { category, total: 0, count: 0 }
      }
      byCategory[category].total += parseFloat(f.forecast_qty) || 0
      byCategory[category].count++
    })
    return Object.values(byCategory)
      .map(c => ({ category: c.category, forecast: c.total }))
      .sort((a, b) => b.forecast - a.forecast)
  }, [filteredForecast])

  const forecastByCity = useMemo(() => {
    const byCity = {}
    filteredForecast.forEach(f => {
      const city = f.city || 'Unknown'
      if (!byCity[city]) {
        byCity[city] = { city, total: 0, count: 0 }
      }
      byCity[city].total += parseFloat(f.forecast_qty) || 0
      byCity[city].count++
    })
    return Object.values(byCity)
      .map(c => ({ city: c.city, forecast: c.total }))
      .sort((a, b) => b.forecast - a.forecast)
  }, [filteredForecast])

  const actualVsPredicted = useMemo(() => {
    const byDate = {}
    filteredActual.forEach(f => {
      const date = f.date
      if (date) {
        if (!byDate[date]) {
          byDate[date] = { date, actual: 0, predicted: 0, count: 0 }
        }
        byDate[date].actual += parseFloat(f.actual_qty) || 0
        byDate[date].predicted += parseFloat(f.predicted_qty) || 0
        byDate[date].count++
      }
    })
    return Object.values(byDate)
      .map(d => ({
        date: d.date,
        actual: d.actual,
        predicted: d.predicted,
        error: Math.abs(d.actual - d.predicted)
      }))
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-30)
  }, [filteredActual])

  const forecastBySKU = useMemo(() => {
    const bySKU = {}
    filteredForecast.forEach(f => {
      const sku = f.sku_id || 'Unknown'
      if (!bySKU[sku]) {
        bySKU[sku] = { sku, total: 0, count: 0, brand: f.brand, category: f.category }
      }
      bySKU[sku].total += parseFloat(f.forecast_qty) || 0
      bySKU[sku].count++
    })
    return Object.values(bySKU)
      .map(s => ({ sku: s.sku, forecast: s.total, brand: s.brand, category: s.category }))
      .sort((a, b) => b.forecast - a.forecast)
      .slice(0, 15)
  }, [filteredForecast])

  const modelAccuracy = useMemo(() => {
    if (filteredActual.length === 0) return { mape: 0, mae: 0, rmse: 0 }
    let totalError = 0
    let totalActual = 0
    let sumSquaredError = 0
    let count = 0

    filteredActual.forEach(f => {
      const actual = parseFloat(f.actual_qty) || 0
      const predicted = parseFloat(f.predicted_qty) || 0
      if (actual > 0) {
        totalError += Math.abs(actual - predicted)
        totalActual += actual
        sumSquaredError += Math.pow(actual - predicted, 2)
        count++
      }
    })

    const mape = count > 0 && totalActual > 0 ? (totalError / totalActual) * 100 : 0
    const mae = count > 0 ? totalError / count : 0
    const rmse = count > 0 ? Math.sqrt(sumSquaredError / count) : 0

    return { mape, mae, rmse }
  }, [filteredActual])

  const totalForecast = filteredForecast.reduce((sum, f) => sum + (parseFloat(f.forecast_qty) || 0), 0)
  const avgForecast = filteredForecast.length > 0
    ? totalForecast / filteredForecast.length
    : 0

  const uniqueCities = useMemo(() => {
    const cities = new Set()
    forecastData.forEach(f => {
      if (f.city) cities.add(f.city)
    })
    return Array.from(cities).sort()
  }, [forecastData])

  const uniqueBrands = useMemo(() => {
    const brands = new Set()
    forecastData.forEach(f => {
      if (f.brand) brands.add(f.brand)
    })
    return Array.from(brands).sort()
  }, [forecastData])

  const uniqueCategories = useMemo(() => {
    const categories = new Set()
    forecastData.forEach(f => {
      if (f.category) categories.add(f.category)
    })
    return Array.from(categories).sort()
  }, [forecastData])

  const uniqueChannels = ['QCOM', 'MT', 'GT']

  if (loading) {
    return <div className="loading">Loading Demand Forecast data...</div>
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h2>Demand Forecast Analysis</h2>
        <div className="filters">
          <select
            value={selectedCity}
            onChange={(e) => setSelectedCity(e.target.value)}
            className="filter-select"
          >
            <option value="all">All Cities</option>
            {uniqueCities.map(city => (
              <option key={city} value={city}>{city}</option>
            ))}
          </select>
          <select
            value={selectedBrand}
            onChange={(e) => setSelectedBrand(e.target.value)}
            className="filter-select"
          >
            <option value="all">All Brands</option>
            {uniqueBrands.map(brand => (
              <option key={brand} value={brand}>{brand}</option>
            ))}
          </select>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="filter-select"
          >
            <option value="all">All Categories</option>
            {uniqueCategories.map(category => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>
          <select
            value={selectedChannel}
            onChange={(e) => setSelectedChannel(e.target.value)}
            className="filter-select"
          >
            <option value="all">All Channels</option>
            {uniqueChannels.map(channel => (
              <option key={channel} value={channel}>{channel}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Total Forecast (7 Days)</div>
          <div className="stat-value">{formatNumber(Math.round(totalForecast))}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Avg Daily Forecast</div>
          <div className="stat-value">{formatNumber(Math.round(avgForecast))}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Model MAPE</div>
          <div className="stat-value">{modelAccuracy.mape.toFixed(2)}%</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Model MAE</div>
          <div className="stat-value">{formatNumber(modelAccuracy.mae.toFixed(2))}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Model RMSE</div>
          <div className="stat-value">{formatNumber(modelAccuracy.rmse.toFixed(2))}</div>
        </div>
      </div>

      <div className="charts-grid">
        <div className="chart-card full-width">
          <h3>Actual vs Predicted Trend</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={actualVsPredicted}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="actual" stroke="#43e97b" strokeWidth={2} name="Actual" />
              <Line type="monotone" dataKey="predicted" stroke="#667eea" strokeWidth={2} name="Predicted" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card full-width">
          <h3>7-Day Forecast Trend</h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={forecastByDate}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Area type="monotone" dataKey="forecast" stroke="#667eea" fill="#667eea" fillOpacity={0.6} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card full-width">
          <h3>Actual vs Predicted (Model Validation)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <ComposedChart data={actualVsPredicted}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis yAxisId="left" />
              <YAxis yAxisId="right" orientation="right" />
              <Tooltip />
              <Legend />
              <Bar yAxisId="left" dataKey="actual" fill="#43e97b" name="Actual" />
              <Bar yAxisId="left" dataKey="predicted" fill="#667eea" name="Predicted" />
              <Line yAxisId="right" type="monotone" dataKey="error" stroke="#ff6b6b" strokeWidth={2} name="Error" />
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <h3>Forecast by Brand</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={forecastByBrand}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="brand" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="forecast" fill="#764ba2" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <h3>Forecast by Category</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={forecastByCategory}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="category" angle={-45} textAnchor="end" height={100} />
              <YAxis />
              <Tooltip />
              <Bar dataKey="forecast" fill="#4facfe" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <h3>Forecast by City</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={forecastByCity}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="city" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="forecast" fill="#00f2fe" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <h3>Top 15 SKUs by Forecast</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={forecastBySKU} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" />
              <YAxis dataKey="sku" type="category" width={100} />
              <Tooltip />
              <Bar dataKey="forecast" fill="#f093fb" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="data-table-card">
        <h3>7-Day Forecast Details</h3>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>SKU ID</th>
                <th>City</th>
                <th>Brand</th>
                <th>Category</th>
                <th>Sub Category</th>
                <th>Node Cluster</th>
                <th>Forecast Qty</th>
              </tr>
            </thead>
            <tbody>
              {filteredForecast.slice(0, 30).map((f, idx) => (
                <tr key={idx}>
                  <td>{f.date}</td>
                  <td>{f.sku_id}</td>
                  <td>{f.city}</td>
                  <td>{f.brand}</td>
                  <td>{f.category}</td>
                  <td>{f.sub_category || '-'}</td>
                  <td>{f.node_cluster || '-'}</td>
                  <td>{formatNumber(parseFloat(f.forecast_qty) || 0)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default DemandForecastDashboard

