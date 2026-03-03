import React, { useState, useEffect, useMemo } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, Area, AreaChart
} from 'recharts'
import { loadCSV, formatNumber, formatCurrency } from '../utils/dataLoader'
import './Dashboard.css'

const COLORS = ['#667eea', '#764ba2', '#f093fb', '#4facfe', '#00f2fe', '#43e97b', '#fa709a']

const AssortmentMixDashboard = () => {
  const [recommendations, setRecommendations] = useState([])
  const [forecasts, setForecasts] = useState([])
  const [sales, setSales] = useState([])
  const [clusters, setClusters] = useState([])
  const [storeClusters, setStoreClusters] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedStore, setSelectedStore] = useState('all')
  const [selectedCluster, setSelectedCluster] = useState('all')

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true)
        const [recs, fore, sal, clust, storeClust] = await Promise.all([
          loadCSV('/backend/Assortment mix/model_recommendation.csv'),
          loadCSV('/backend/Assortment mix/model_forecast.csv'),
          loadCSV('/backend/Assortment mix/agg_store_weekly_sales.csv'),
          loadCSV('/backend/Assortment mix/model_cluster_summary.csv'),
          loadCSV('/backend/Assortment mix/store_cluster_assignments.csv')
        ])
        setRecommendations(recs)
        setForecasts(fore)
        setSales(sal)
        setClusters(clust)
        setStoreClusters(storeClust)
      } catch (error) {
        console.error('Error loading data:', error)
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [])

  const filteredRecommendations = useMemo(() => {
    let filtered = recommendations
    if (selectedStore !== 'all') {
      filtered = filtered.filter(r => r.store_id === selectedStore)
    }
    if (selectedCluster !== 'all') {
      const storesInCluster = storeClusters
        .filter(sc => sc.cluster_id === selectedCluster)
        .map(sc => sc.store_id)
      filtered = filtered.filter(r => storesInCluster.includes(r.store_id))
    }
    return filtered
  }, [recommendations, selectedStore, selectedCluster, storeClusters])

  const actionStats = useMemo(() => {
    const stats = { ADD: 0, RETAIN: 0, REMOVE: 0 }
    filteredRecommendations.forEach(r => {
      if (r.action && stats[r.action] !== undefined) {
        stats[r.action]++
      }
    })
    return Object.entries(stats).map(([name, value]) => ({ name, value }))
  }, [filteredRecommendations])

  const confidenceDistribution = useMemo(() => {
    const ranges = [
      { name: '0.9-1.0', min: 0.9, max: 1.0, count: 0 },
      { name: '0.8-0.9', min: 0.8, max: 0.9, count: 0 },
      { name: '0.7-0.8', min: 0.7, max: 0.8, count: 0 },
      { name: '0.6-0.7', min: 0.6, max: 0.7, count: 0 },
      { name: '<0.6', min: 0, max: 0.6, count: 0 }
    ]
    filteredRecommendations.forEach(r => {
      const conf = parseFloat(r.confidence) || 0
      ranges.forEach(range => {
        if (conf >= range.min && conf < range.max) {
          range.count++
        }
      })
    })
    return ranges.map(r => ({ name: r.name, value: r.count }))
  }, [filteredRecommendations])

  const topStoresByRecommendations = useMemo(() => {
    const storeCounts = {}
    filteredRecommendations.forEach(r => {
      if (r.store_id) {
        storeCounts[r.store_id] = (storeCounts[r.store_id] || 0) + 1
      }
    })
    return Object.entries(storeCounts)
      .map(([store_id, count]) => ({ store_id, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10)
  }, [filteredRecommendations])

  const forecastTrend = useMemo(() => {
    const weeklyData = {}
    forecasts.forEach(f => {
      const week = f.week_start_date
      if (week) {
        if (!weeklyData[week]) {
          weeklyData[week] = { week, total: 0, count: 0 }
        }
        weeklyData[week].total += parseFloat(f.forecast_qty) || 0
        weeklyData[week].count++
      }
    })
    return Object.values(weeklyData)
      .map(d => ({ week: d.week, forecast: d.total }))
      .sort((a, b) => a.week.localeCompare(b.week))
      .slice(-12)
  }, [forecasts])

  const clusterDistribution = useMemo(() => {
    return clusters.map(c => ({
      name: c.cluster_name || `Cluster ${c.cluster_id}`,
      stores: parseInt(c.store_count) || 0,
      population: Math.round(parseFloat(c.avg_population) || 0)
    }))
  }, [clusters])

  const salesByWeek = useMemo(() => {
    const weeklySales = {}
    sales.forEach(s => {
      const week = s.week_start_date
      if (week) {
        if (!weeklySales[week]) {
          weeklySales[week] = { week, sales: 0 }
        }
        weeklySales[week].sales += parseFloat(s.sales_value) || 0
      }
    })
    return Object.values(weeklySales)
      .sort((a, b) => a.week.localeCompare(b.week))
      .slice(-12)
  }, [sales])

  const uniqueStores = useMemo(() => {
    const stores = new Set()
    recommendations.forEach(r => {
      if (r.store_id) stores.add(r.store_id)
    })
    return Array.from(stores).sort()
  }, [recommendations])

  const totalRecommendations = filteredRecommendations.length
  const addCount = actionStats.find(s => s.name === 'ADD')?.value || 0
  const retainCount = actionStats.find(s => s.name === 'RETAIN')?.value || 0
  const avgConfidence = filteredRecommendations.length > 0
    ? filteredRecommendations.reduce((sum, r) => sum + (parseFloat(r.confidence) || 0), 0) / filteredRecommendations.length
    : 0

  if (loading) {
    return <div className="loading">Loading Assortment Mix data...</div>
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h2>Assortment Mix Optimization</h2>
        <div className="filters">
          <select
            value={selectedStore}
            onChange={(e) => setSelectedStore(e.target.value)}
            className="filter-select"
          >
            <option value="all">All Stores</option>
            {uniqueStores.map(store => (
              <option key={store} value={store}>{store}</option>
            ))}
          </select>
          <select
            value={selectedCluster}
            onChange={(e) => setSelectedCluster(e.target.value)}
            className="filter-select"
          >
            <option value="all">All Clusters</option>
            {clusters.map(c => (
              <option key={c.cluster_id} value={c.cluster_id}>
                {c.cluster_name || `Cluster ${c.cluster_id}`}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Total Recommendations</div>
          <div className="stat-value">{formatNumber(totalRecommendations)}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Add Recommendations</div>
          <div className="stat-value">{formatNumber(addCount)}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Retain Recommendations</div>
          <div className="stat-value">{formatNumber(retainCount)}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Avg Confidence</div>
          <div className="stat-value">{(avgConfidence * 100).toFixed(1)}%</div>
        </div>
      </div>

      <div className="charts-grid">
        <div className="chart-card">
          <h3>Recommendation Actions Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={actionStats}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {actionStats.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <h3>Confidence Score Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={confidenceDistribution}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#667eea" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <h3>Top Stores by Recommendations</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={topStoresByRecommendations} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" />
              <YAxis dataKey="store_id" type="category" width={80} />
              <Tooltip />
              <Bar dataKey="count" fill="#764ba2" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <h3>Store Clusters Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={clusterDistribution}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
              <YAxis />
              <Tooltip />
              <Bar dataKey="stores" fill="#4facfe" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card full-width">
          <h3>Sales Trend (Last 12 Weeks)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={salesByWeek}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="week" />
              <YAxis />
              <Tooltip formatter={(value) => formatCurrency(value)} />
              <Line type="monotone" dataKey="sales" stroke="#43e97b" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="data-table-card">
        <h3>Recent Recommendations</h3>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Store ID</th>
                <th>SKU</th>
                <th>Action</th>
                <th>Recommended Qty</th>
                <th>Confidence</th>
                <th>On Hand</th>
                <th>Safety Stock</th>
              </tr>
            </thead>
            <tbody>
              {filteredRecommendations.slice(0, 20).map((rec, idx) => (
                <tr key={idx}>
                  <td>{rec.store_id}</td>
                  <td>{rec.sku}</td>
                  <td>
                    <span className={`badge badge-${rec.action?.toLowerCase()}`}>
                      {rec.action}
                    </span>
                  </td>
                  <td>{formatNumber(rec.recommended_qty)}</td>
                  <td>{(parseFloat(rec.confidence) * 100).toFixed(1)}%</td>
                  <td>{formatNumber(rec.on_hand)}</td>
                  <td>{formatNumber(rec.safety_stock)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default AssortmentMixDashboard

