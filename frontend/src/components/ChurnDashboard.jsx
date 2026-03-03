import React, { useState, useEffect, useMemo } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, Area, AreaChart, ScatterChart, Scatter
} from 'recharts'
import { loadCSV, formatNumber, formatCurrency, formatPercent } from '../utils/dataLoader'
import './Dashboard.css'

const COLORS = ['#ff6b6b', '#ffa500', '#4ecdc4', '#95e1d3', '#f38181']

const ChurnDashboard = () => {
  const [churnData, setChurnData] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedRegion, setSelectedRegion] = useState('all')
  const [selectedRiskBand, setSelectedRiskBand] = useState('all')

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true)
        const data = await loadCSV('/backend/churn/fmcg_dashboard_data_3months_weekly.csv')
        setChurnData(data)
      } catch (error) {
        console.error('Error loading churn data:', error)
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [])

  const filteredData = useMemo(() => {
    let filtered = churnData
    if (selectedRegion !== 'all') {
      filtered = filtered.filter(d => d.region === selectedRegion)
    }
    if (selectedRiskBand !== 'all') {
      filtered = filtered.filter(d => d.risk_band === selectedRiskBand)
    }
    return filtered
  }, [churnData, selectedRegion, selectedRiskBand])

  const riskBandDistribution = useMemo(() => {
    const bands = {}
    filteredData.forEach(d => {
      const band = d.risk_band || 'Unknown'
      bands[band] = (bands[band] || 0) + 1
    })
    return Object.entries(bands).map(([name, value]) => ({ name, value }))
  }, [filteredData])

  const churnScoreDistribution = useMemo(() => {
    const ranges = [
      { name: '0.0-0.1', min: 0, max: 0.1, count: 0 },
      { name: '0.1-0.2', min: 0.1, max: 0.2, count: 0 },
      { name: '0.2-0.3', min: 0.2, max: 0.3, count: 0 },
      { name: '0.3-0.4', min: 0.3, max: 0.4, count: 0 },
      { name: '0.4+', min: 0.4, max: 1, count: 0 }
    ]
    filteredData.forEach(d => {
      const score = parseFloat(d.churn_score) || 0
      ranges.forEach(range => {
        if (score >= range.min && score < range.max) {
          range.count++
        }
      })
    })
    return ranges.map(r => ({ name: r.name, value: r.count }))
  }, [filteredData])

  const topRootCauses = useMemo(() => {
    const causes = {}
    filteredData.forEach(d => {
      const cause = d.root_cause || 'Unknown'
      causes[cause] = (causes[cause] || 0) + 1
    })
    return Object.entries(causes)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 10)
  }, [filteredData])

  const regionStats = useMemo(() => {
    const regions = {}
    filteredData.forEach(d => {
      const region = d.region || 'Unknown'
      if (!regions[region]) {
        regions[region] = {
          region,
          totalStores: new Set(),
          totalRevenue: 0,
          avgChurnScore: 0,
          highRiskCount: 0,
          totalCount: 0
        }
      }
      regions[region].totalStores.add(d.store_id)
      regions[region].totalRevenue += parseFloat(d.sku_sales) || 0
      regions[region].avgChurnScore += parseFloat(d.churn_score) || 0
      if (d.risk_band === 'High') {
        regions[region].highRiskCount++
      }
      regions[region].totalCount++
    })
    return Object.values(regions).map(r => ({
      region: r.region,
      stores: r.totalStores.size,
      revenue: r.totalRevenue,
      avgChurnScore: r.totalCount > 0 ? r.avgChurnScore / r.totalCount : 0,
      highRiskPct: r.totalCount > 0 ? (r.highRiskCount / r.totalCount) * 100 : 0
    }))
  }, [filteredData])

  const weeklyChurnTrend = useMemo(() => {
    const weekly = {}
    filteredData.forEach(d => {
      const week = d.week_start_date
      if (week) {
        if (!weekly[week]) {
          weekly[week] = { week, avgChurn: 0, count: 0, revenue: 0 }
        }
        weekly[week].avgChurn += parseFloat(d.churn_score) || 0
        weekly[week].revenue += parseFloat(d.sku_sales) || 0
        weekly[week].count++
      }
    })
    return Object.values(weekly)
      .map(w => ({
        week: w.week,
        avgChurn: w.count > 0 ? w.avgChurn / w.count : 0,
        revenue: w.revenue
      }))
      .sort((a, b) => a.week.localeCompare(b.week))
      .slice(-12)
  }, [filteredData])

  const segmentDistribution = useMemo(() => {
    const segments = {}
    filteredData.forEach(d => {
      const segment = d.segment || 'Unknown'
      segments[segment] = (segments[segment] || 0) + 1
    })
    return Object.entries(segments).map(([name, value]) => ({ name, value }))
  }, [filteredData])

  const metricsByRiskBand = useMemo(() => {
    const bands = {}
    filteredData.forEach(d => {
      const band = d.risk_band || 'Unknown'
      if (!bands[band]) {
        bands[band] = {
          band,
          count: 0,
          totalRevenue: 0,
          totalRevenueLost: 0,
          avgChurnScore: 0,
          avgValueDrop: 0,
          avgFreqDrop: 0
        }
      }
      bands[band].count++
      bands[band].totalRevenue += parseFloat(d.sku_sales) || 0
      bands[band].totalRevenueLost += parseFloat(d.revenue_lost) || 0
      bands[band].avgChurnScore += parseFloat(d.churn_score) || 0
      bands[band].avgValueDrop += parseFloat(d.value_drop_pct) || 0
      bands[band].avgFreqDrop += parseFloat(d.freq_drop_pct) || 0
    })
    return Object.values(bands).map(b => ({
      band: b.band,
      count: b.count,
      revenue: b.totalRevenue,
      revenueLost: b.totalRevenueLost,
      avgChurnScore: b.count > 0 ? b.avgChurnScore / b.count : 0,
      avgValueDrop: b.count > 0 ? b.avgValueDrop / b.count : 0,
      avgFreqDrop: b.count > 0 ? b.avgFreqDrop / b.count : 0
    }))
  }, [filteredData])

  const totalStores = new Set(filteredData.map(d => d.store_id)).size
  const totalRevenue = filteredData.reduce((sum, d) => sum + (parseFloat(d.sku_sales) || 0), 0)
  const totalRevenueLost = filteredData.reduce((sum, d) => sum + (parseFloat(d.revenue_lost) || 0), 0)
  const avgChurnScore = filteredData.length > 0
    ? filteredData.reduce((sum, d) => sum + (parseFloat(d.churn_score) || 0), 0) / filteredData.length
    : 0
  const highRiskCount = filteredData.filter(d => d.risk_band === 'High').length

  const uniqueRegions = useMemo(() => {
    const regions = new Set()
    churnData.forEach(d => {
      if (d.region) regions.add(d.region)
    })
    return Array.from(regions).sort()
  }, [churnData])

  if (loading) {
    return <div className="loading">Loading Churn Prediction data...</div>
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h2>Churn Prediction & Risk Analysis</h2>
        <div className="filters">
          <select
            value={selectedRegion}
            onChange={(e) => setSelectedRegion(e.target.value)}
            className="filter-select"
          >
            <option value="all">All Regions</option>
            {uniqueRegions.map(region => (
              <option key={region} value={region}>{region}</option>
            ))}
          </select>
          <select
            value={selectedRiskBand}
            onChange={(e) => setSelectedRiskBand(e.target.value)}
            className="filter-select"
          >
            <option value="all">All Risk Bands</option>
            <option value="Low">Low Risk</option>
            <option value="Medium">Medium Risk</option>
            <option value="High">High Risk</option>
          </select>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Total Stores</div>
          <div className="stat-value">{formatNumber(totalStores)}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Revenue</div>
          <div className="stat-value">{formatCurrency(totalRevenue)}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Revenue at Risk</div>
          <div className="stat-value">{formatCurrency(totalRevenueLost)}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Avg Churn Score</div>
          <div className="stat-value">{(avgChurnScore * 100).toFixed(2)}%</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">High Risk Stores</div>
          <div className="stat-value">{formatNumber(highRiskCount)}</div>
        </div>
      </div>

      <div className="charts-grid">
        <div className="chart-card">
          <h3>Risk Band Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={riskBandDistribution}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {riskBandDistribution.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <h3>Churn Score Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={churnScoreDistribution}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#ff6b6b" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <h3>Top Root Causes</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={topRootCauses} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" />
              <YAxis dataKey="name" type="category" width={150} />
              <Tooltip />
              <Bar dataKey="value" fill="#ffa500" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <h3>Store Segments</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={segmentDistribution}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#4ecdc4" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card full-width">
          <h3>Weekly Churn Trend</h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={weeklyChurnTrend}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="week" />
              <YAxis yAxisId="left" />
              <YAxis yAxisId="right" orientation="right" />
              <Tooltip />
              <Area yAxisId="left" type="monotone" dataKey="avgChurn" stroke="#ff6b6b" fill="#ff6b6b" fillOpacity={0.6} />
              <Line yAxisId="right" type="monotone" dataKey="revenue" stroke="#4ecdc4" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card full-width">
          <h3>Region Statistics</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={regionStats}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="region" />
              <YAxis yAxisId="left" />
              <YAxis yAxisId="right" orientation="right" />
              <Tooltip />
              <Bar yAxisId="left" dataKey="stores" fill="#667eea" />
              <Bar yAxisId="right" dataKey="highRiskPct" fill="#ff6b6b" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card full-width">
          <h3>Metrics by Risk Band</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={metricsByRiskBand}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="band" />
              <YAxis yAxisId="left" />
              <YAxis yAxisId="right" orientation="right" />
              <Tooltip />
              <Legend />
              <Bar yAxisId="left" dataKey="revenue" fill="#4ecdc4" name="Revenue" />
              <Bar yAxisId="left" dataKey="revenueLost" fill="#ff6b6b" name="Revenue Lost" />
              <Bar yAxisId="right" dataKey="avgChurnScore" fill="#ffa500" name="Avg Churn Score" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="data-table-card">
        <h3>High Risk Stores</h3>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Store ID</th>
                <th>Store Name</th>
                <th>Region</th>
                <th>Churn Score</th>
                <th>Risk Band</th>
                <th>Root Cause</th>
                <th>Revenue Lost</th>
                <th>Value Drop %</th>
                <th>Freq Drop %</th>
              </tr>
            </thead>
            <tbody>
              {filteredData
                .filter(d => d.risk_band === 'High')
                .slice(0, 20)
                .map((d, idx) => (
                  <tr key={idx}>
                    <td>{d.store_id}</td>
                    <td>{d.store_name}</td>
                    <td>{d.region}</td>
                    <td>{(parseFloat(d.churn_score) * 100).toFixed(2)}%</td>
                    <td>
                      <span className={`badge badge-${d.risk_band?.toLowerCase()}`}>
                        {d.risk_band}
                      </span>
                    </td>
                    <td>{d.root_cause}</td>
                    <td>{formatCurrency(d.revenue_lost)}</td>
                    <td>{formatPercent(d.value_drop_pct)}</td>
                    <td>{formatPercent(d.freq_drop_pct)}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default ChurnDashboard

