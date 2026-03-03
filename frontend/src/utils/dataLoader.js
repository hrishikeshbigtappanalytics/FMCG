import Papa from 'papaparse'

export const loadCSV = async (path) => {
  try {
    const response = await fetch(path)
    const text = await response.text()
    return new Promise((resolve, reject) => {
      Papa.parse(text, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          resolve(results.data)
        },
        error: (error) => {
          reject(error)
        }
      })
    })
  } catch (error) {
    console.error(`Error loading CSV from ${path}:`, error)
    return []
  }
}

export const formatNumber = (num) => {
  if (num === null || num === undefined) return '0'
  return new Intl.NumberFormat('en-US').format(Number(num))
}

export const formatCurrency = (num) => {
  if (num === null || num === undefined) return '₹0'
  return `₹${formatNumber(num)}`
}

export const formatPercent = (num) => {
  if (num === null || num === undefined) return '0%'
  return `${(Number(num) * 100).toFixed(1)}%`
}

