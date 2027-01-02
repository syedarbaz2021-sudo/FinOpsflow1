
import { useState, useEffect } from 'react'
import Sidebar from './components/Sidebar'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts'
import './App.css'




const PIE_COLORS = ['#2563eb', '#16a34a', '#f59e0b', '#9333ea']

function App() {
  // STATES
  const [activePage, setActivePage] = useState('Dashboard')
  // DATA QUALITY
const [dataQuality, setDataQuality] = useState(null)
const [dataQualityLoading, setDataQualityLoading] = useState(false)
const [dataQualityError, setDataQualityError] = useState('')
  // ANALYTICS REPORT DOWNLOADS
const [reportLoading, setReportLoading] = useState('')
const [reportError, setReportError] = useState('')

const downloadAnalyticsReport = async (reportType) => {
  setReportLoading(reportType)
  setReportError('')

  try {
    const response = await fetch(
      `http://127.0.0.1:8000/api/reports/${reportType}.csv`
    )

    if (!response.ok) {
      throw new Error('Unable to download report.')
    }

    const blob = await response.blob()
    const url = window.URL.createObjectURL(blob)

    const link = document.createElement('a')
    link.href = url
    link.download = `FinOpsFlow_${reportType}_Report.csv`

    document.body.appendChild(link)
    link.click()
    link.remove()

    window.URL.revokeObjectURL(url)
  } catch (error) {
    setReportError(error.message)
  } finally {
    setReportLoading('')
  }
}
 const [optimizationData, setOptimizationData] = useState(null)
const [optimizationError, setOptimizationError] = useState('')
// CLOUD COST FORECASTING
const [forecastData, setForecastData] = useState(null)
const [forecastError, setForecastError] = useState('')
const [forecastLoading, setForecastLoading] = useState(false)
    const [severityFilter, setSeverityFilter] = useState('All')
const [anomalyProviderFilter, setAnomalyProviderFilter] = useState('All')
const [anomalyServiceFilter, setAnomalyServiceFilter] = useState('All')
  const [provider, setProvider] = useState('All')
  const [search, setSearch] = useState('')
  const [uploadedData, setUploadedData] = useState([])
  const [currentDataPage, setCurrentDataPage] = useState(1)
  const [fileName, setFileName] = useState('')
  const [uploadError, setUploadError] = useState('')
const [, setDashboardData] = useState(null)
const [apiLoading, setApiLoading] = useState(false)
  const [apiError, setApiError] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [showDateMenu, setShowDateMenu] = useState(false)
  const [selectedDateRange, setSelectedDateRange] = useState('All Time')
  const applyDateRange = (days) => {
  if (days === null) {
    setStartDate('')
    setEndDate('')
    setSelectedDateRange('All Time')
    setShowDateMenu(false)
    return
  }

  const today = new Date()
  const end = new Date(today)
  const start = new Date(today)

  start.setDate(today.getDate() - (days - 1))

  const formatDate = (date) => {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
  }

  setStartDate(formatDate(start))
  setEndDate(formatDate(end))
  setSelectedDateRange(`Last ${days} Days`)
  setShowDateMenu(false)
}
  const [anomalies, setAnomalies] = useState([])
  // DBT ANALYTICS STATES
const [providerAnalytics, setProviderAnalytics] = useState([])
const [departmentAnalytics, setDepartmentAnalytics] = useState([])
const [departmentActiveUsers, setDepartmentActiveUsers] = useState([])
const [dbtAnomalies, setDbtAnomalies] = useState([])

const [cloudInsights, setCloudInsights] = useState(null)

// CLOUD BUDGET MONITORING
const [budgetMonth, setBudgetMonth] = useState('2026-11')
const [budgetData, setBudgetData] = useState(null)
const [budgetInput, setBudgetInput] = useState('300000')
const [budgetLoading, setBudgetLoading] = useState(false)
const [budgetSaving, setBudgetSaving] = useState(false)
const [budgetSaveMessage, setBudgetSaveMessage] = useState('')
const [budgetError, setBudgetError] = useState('')

// FETCH MONTHLY CLOUD BUDGET SUMMARY
useEffect(() => {
  const fetchBudgetSummary = async () => {
    setBudgetLoading(true)
    setBudgetError('')

    try {
      const response = await fetch(
        `http://127.0.0.1:8000/api/budgets/${budgetMonth}/summary`
      )

      if (!response.ok) {
        throw new Error('Unable to load budget summary')
      }

      const data = await response.json()

      setBudgetData(data)
      setBudgetInput(String(data.budget_amount))
    } catch (error) {
      setBudgetError(error.message)
      setBudgetData(null)
    } finally {
      setBudgetLoading(false)
    }
  }

  fetchBudgetSummary()
}, [budgetMonth])

// FOCUS EXPLORER STATES
const [focusRecords, setFocusRecords] = useState([])
const [focusProvider, setFocusProvider] = useState('All')
const [focusService, setFocusService] = useState('All')
const [focusSearch, setFocusSearch] = useState('')
const [focusLoading, setFocusLoading] = useState(true)
const [focusError, setFocusError] = useState('')
const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
// DATA MANAGEMENT PAGINATION
const recordsPerPage = 10
const totalDataPages = Math.ceil(uploadedData.length / recordsPerPage)

const startDataIndex = (currentDataPage - 1) * recordsPerPage
const currentDataRecords = uploadedData.slice(
  startDataIndex,
  startDataIndex + recordsPerPage
)
 // FETCH STORED DASHBOARD BILLING DATA
useEffect(() => {
  Promise.all([
    fetch('http://127.0.0.1:8000/api/billing'),
    fetch('http://127.0.0.1:8000/api/anomalies'),
    fetch('http://127.0.0.1:8000/api/dashboard'),
  ])
    .then(async ([billingResponse, anomalyResponse, dashboardResponse]) => {
      if (!billingResponse.ok || !anomalyResponse.ok || !dashboardResponse.ok) {
        throw new Error('Failed to load dashboard data')
      }

      const [billingData, anomalyData, dashboardData] = await Promise.all([
        billingResponse.json(),
        anomalyResponse.json(),
        dashboardResponse.json(),
      ])

      setUploadedData(Array.isArray(billingData) ? billingData : [])
      setAnomalies(
        Array.isArray(anomalyData.anomalies) ? anomalyData.anomalies : []
      )
      setDashboardData(dashboardData)
    })
    .catch((error) => {
      console.error('Dashboard loading error:', error)
      setApiError(error.message)
    })
    .finally(() => {
      setApiLoading(false)
    })
}, [])

// FETCH DBT ANALYTICS DATA
useEffect(() => {
  Promise.all([
    fetch('http://127.0.0.1:8000/api/analytics/providers'),
    fetch('http://127.0.0.1:8000/api/analytics/departments'),
    fetch('http://127.0.0.1:8000/api/analytics/anomalies'),
    fetch('http://127.0.0.1:8000/api/analytics/insights'),
    fetch('http://127.0.0.1:8000/api/analytics/active-users'),
  ])
    .then(async ([
      providerResponse,
      departmentResponse,
      anomalyResponse,
      insightsResponse,
      activeUsersResponse
    ]) => {
      if (
        !providerResponse.ok ||
        !departmentResponse.ok ||
        !anomalyResponse.ok ||
        !insightsResponse.ok ||
        !activeUsersResponse.ok
      ) {
        throw new Error('Failed to fetch dbt analytics data')
      }

      const [
        providers,
        departments,
        anomalyData,
        insightsData,
        activeUsersData
      ] = await Promise.all([
        providerResponse.json(),
        departmentResponse.json(),
        anomalyResponse.json(),
        insightsResponse.json(),
        activeUsersResponse.json(),
      ])

      setProviderAnalytics(providers)
      setDepartmentAnalytics(departments)
      setDbtAnomalies(anomalyData)
      setCloudInsights(insightsData)
      setDepartmentActiveUsers(
        Array.isArray(activeUsersData.department_active_users)
          ? activeUsersData.department_active_users
          : []
      )
    })
    .catch((error) => {
      console.error('DBT analytics error:', error)
    })
}, [])

// FETCH BILLING DATA QUALITY
useEffect(() => {
  const loadDataQuality = async () => {
    setDataQualityLoading(true)
    setDataQualityError('')

    try {
      const response = await fetch(
        'http://127.0.0.1:8000/api/analytics/data-quality'
      )

      if (!response.ok) {
        throw new Error('Failed to load billing data quality')
      }

      const data = await response.json()
      setDataQuality(data)
    } catch (error) {
      console.error('Data quality error:', error)
      setDataQualityError(error.message)
    } finally {
      setDataQualityLoading(false)
    }
  }

  loadDataQuality()
}, [])


// FETCH COST OPTIMIZATION RECOMMENDATIONS
useEffect(() => {
  fetch('http://127.0.0.1:8000/api/analytics/optimization-recommendations')
    .then(async (response) => {
      if (!response.ok) {
        throw new Error('Failed to load optimization recommendations')
      }

      return response.json()
    })
    .then((data) => {
      setOptimizationData(data)
    })
    .catch((error) => {
      console.error('Optimization recommendations error:', error)
      setOptimizationError(error.message)
    })
}, [])


// CLOUD COST FORECASTING API
useEffect(() => {
  const loadForecast = async () => {
    setForecastLoading(true)
    setForecastError('')

    try {
      const response = await fetch(
        'http://127.0.0.1:8000/api/analytics/forecast?budget_month=2026-11'
      )

      if (!response.ok) {
        throw new Error('Failed to load cloud cost forecast')
      }

      const data = await response.json()
      setForecastData(data)
    } catch (error) {
      console.error('Cloud forecast error:', error)
      setForecastError(error.message)
    } finally {
      setForecastLoading(false)
    }
  }

  loadForecast()
}, [])


// FETCH STORED FOCUS BILLING RECORDS
useEffect(() => {
  fetch('http://127.0.0.1:8000/api/billing/focus')
    .then((response) => {
      if (!response.ok) {
        throw new Error('Failed to fetch FOCUS records')
      }
      return response.json()
    })
    .then((data) => {
      const records = Array.isArray(data.data) ? data.data : []
      setFocusRecords(records)
      setFocusError('')
    })
    .catch((error) => {
      setFocusError(error.message)
      setFocusRecords([])
    })
    .finally(() => {
      setFocusLoading(false)
    })
}, [])
  // PAGE DESCRIPTIONS
  const pageDescriptions = {
    Dashboard: 'Monitor your cloud spending and business performance.',
    'Cloud Costs': 'Explore and compare your cloud provider expenses.',
    'Unit Economics': 'Understand the cost of serving each user.',
    'Cost Allocation': 'Track how cloud spending is distributed.',
    'Analytics Reports': 'Download provider, department, and cost anomaly reports.',
    'Data Quality': 'Monitor billing data completeness, accuracy, and reliability.',
    Anomalies: 'Identify unusual changes in cloud spending.',
    'Data Management': 'Import and manage your cloud billing datasets.',
    'FOCUS Explorer': 'Explore standardized, normalized cloud billing records.',
  }


// USE UPLOADED DATA WHEN AVAILABLE
const sourceBilling = uploadedData.map((row, index) => ({
  id: index + 1,
  date: (() => {
    const rawDate = row.Date || row.date || ''

    if (/^\d{2}-\d{2}-\d{4}$/.test(rawDate)) {
      const [day, month, year] = rawDate.split('-')
      return `${year}-${month}-${day}`
    }

    return rawDate
  })(),
  provider: row.Provider || row.provider || 'Unknown',
  service: row.Service || row.service || 'Unknown',
  resource: row.Resource || row.resource || 'Unknown',
  amount: Number(row.Cost ?? row.cost ?? row.amount ?? 0),
  activeUsers: Number(
    row.ActiveUsers ?? row.activeUsers ?? row.active_users ?? 0
  ),
  apiRequests: Number(
    row.APIRequests ?? row.apiRequests ?? row.api_requests ?? 0
  ),
  department: row.Department || row.department || 'Unassigned',
  project: row.Project || row.project || 'Unassigned',
}))

// FILTER BILLING DATA BY DATE
const dateFilteredBilling = sourceBilling.filter((item) => {
  const afterStart = !startDate || item.date >= startDate
  const beforeEnd = !endDate || item.date <= endDate
  return afterStart && beforeEnd
})

// FILTER BILLING DATA BY PROVIDER AND SEARCH
const filteredBilling = dateFilteredBilling.filter((item) => {
  const matchesProvider =
    provider === 'All' || item.provider === provider

  const matchesSearch =
    item.service.toLowerCase().includes(search.toLowerCase()) ||
    item.resource.toLowerCase().includes(search.toLowerCase())

  return matchesProvider && matchesSearch
})


    // PROVIDER CHART DATA - SORTED BY HIGHEST SPENDING
  const filteredProviderChartData = Object.values(
    dateFilteredBilling.reduce((result, item) => {
      const name = item.provider || 'Unknown'
      if (!result[name]) result[name] = { provider: name, cost: 0 }
      result[name].cost += Number(item.amount || 0)
      return result
    }, {})
  ).sort((a, b) => b.cost - a.cost)

  const providerPieData = filteredProviderChartData.map((item) => ({
    name: item.provider,
    value: item.cost,
  }))

  // SERVICE CHART DATA
  const filteredServiceChartData = Object.values(
    dateFilteredBilling.reduce((result, item) => {
      const name = item.service || 'Unknown'
      if (!result[name]) result[name] = { service: name, cost: 0 }
      result[name].cost += Number(item.amount || 0)
      return result
    }, {})
  ).sort((a, b) => b.cost - a.cost)

  // DAILY SPENDING TREND
  const filteredDailyTrend = Object.values(
    dateFilteredBilling.reduce((result, item) => {
      const date = item.date
      if (!date) return result

      if (!result[date]) {
        result[date] = { date, cost: 0 }
      }

      result[date].cost += Number(item.amount || 0)
      return result
    }, {})
  ).sort((a, b) => a.date.localeCompare(b.date))

  // DAILY BUSINESS METRICS
  // Use one business-metric record per date to avoid counting
  // repeated daily metrics multiple times.
  const dailyBusinessMetrics = Object.values(
    dateFilteredBilling.reduce((result, item) => {
      if (!item.date) return result

      if (!result[item.date]) {
        result[item.date] = {
          date: item.date,
          activeUsers: Number(item.activeUsers || 0),
          apiRequests: Number(item.apiRequests || 0),
        }
      }

      return result
    }, {})
  ).sort((a, b) => a.date.localeCompare(b.date))

  // TOTAL API REQUESTS IN SELECTED DATE RANGE
  const totalApiRequests = dailyBusinessMetrics.reduce(
    (total, item) => total + item.apiRequests,
    0
  )

  // AVERAGE DAILY ACTIVE USERS

const activeDepartments = [
  ...new Set(
    dateFilteredBilling.map((item) => item.department || 'Unassigned')
  ),
]

const averageDailyActiveUsers = departmentActiveUsers
  .filter((item) => activeDepartments.includes(item.department))
  .reduce(
    (total, item) => total + Number(item.active_users || 0),
    0
  )


  // COMBINE DAILY COST AND BUSINESS METRICS
  const dailyUnitEconomics = filteredDailyTrend.map((trend) => {
    const metrics = dailyBusinessMetrics.find(
      (item) => item.date === trend.date
    )

    return {
      ...trend,
      activeUsers: metrics?.activeUsers || 0,
      apiRequests: metrics?.apiRequests || 0,
    }
  })

  // DATE-FILTERED TOTAL CLOUD COST
  const filteredTotalCost = dateFilteredBilling.reduce(
    (total, item) => total + Number(item.amount || 0),
    0
  )

  // ACTIVE PROVIDERS
  const filteredActiveProviders = new Set(
    dateFilteredBilling.map((item) => item.provider)
  ).size

  // COST PER USER
const filteredCostPerUser =
  averageDailyActiveUsers > 0
    ? Number((filteredTotalCost / averageDailyActiveUsers).toFixed(2))
    : 0

  // TOTAL FILTERED COST FOR CLOUD COSTS PAGE
  const totalCost = filteredBilling.reduce(
    (total, item) => total + Number(item.amount || 0),
    0
  )

  // UNIT ECONOMICS
const totalInfrastructureCost = filteredTotalCost

const costPerUser =
  averageDailyActiveUsers > 0
    ? totalInfrastructureCost / averageDailyActiveUsers
    : 0

const costPerRequest =
  totalApiRequests > 0
    ? totalInfrastructureCost / totalApiRequests
    : 0

  // COST ALLOCATION (DEMO PERCENTAGES)
const allocationData = Object.values(
  dateFilteredBilling.reduce((result, item) => {
    const department = item.department || 'Unassigned'

    if (!result[department]) {
      result[department] = {
        department,
        amount: 0,
        cost: 0,
        percentage: 0,
      }
    }

    result[department].amount += Number(item.amount || 0)

    return result
  }, {})
)
  .map((item) => ({
    ...item,
    cost: Number(item.amount.toFixed(2)),
    percentage: filteredTotalCost > 0
      ? Number(((item.amount / filteredTotalCost) * 100).toFixed(1))
      : 0,
  }))
  .sort((a, b) => b.amount - a.amount)

const largestCostCenter = allocationData[0] || {
  department: 'N/A',
  amount: 0,
  cost: 0,
  percentage: 0,
}

const totalAllocatedCost = allocationData.reduce(
  (total, item) => total + item.amount,
  0
)

  // ANOMALY DETECTION


// SERVICE-WISE ANOMALY DETECTION

const serviceGroups = sourceBilling.reduce((groups, item) => {
  const service = item.service || 'Unknown'

  if (!groups[service]) {
    groups[service] = []
  }

  groups[service].push(item)

  return groups
}, {})

const serviceBaselines = {}

Object.entries(serviceGroups).forEach(([service, records]) => {
  const costs = records
    .map((item) => Number(item.amount || 0))
    .filter((amount) => amount > 0)
    .sort((a, b) => a - b)

  const middle = Math.floor(costs.length / 2)

  const median =
    costs.length === 0
      ? 0
      : costs.length % 2 === 0
        ? (costs[middle - 1] + costs[middle]) / 2
        : costs[middle]

  serviceBaselines[service] = median
})

// FIRST: DETECT ANOMALIES AND CALCULATE THEIR SEVERITY

// SECOND: APPLY THE SELECTED ANOMALY FILTERS
const filteredAnomalies = anomalies.filter((item) => {
  const matchesSeverity =
    severityFilter === 'All' || item.severity === severityFilter
  const matchesProvider =
    anomalyProviderFilter === 'All' ||
    item.provider === anomalyProviderFilter
  const matchesService =
    anomalyServiceFilter === 'All' ||
    item.service === anomalyServiceFilter

  return matchesSeverity && matchesProvider && matchesService
})

// FOCUS EXPLORER FILTERING
const filteredFocusRecords = focusRecords.filter((record) => {
  const matchesProvider =
    focusProvider === 'All' ||
    record.provider_name === focusProvider

  const matchesService =
    focusService === 'All' ||
    record.service_name === focusService

  const searchText = focusSearch.toLowerCase()

  const matchesSearch =
    String(record.resource_name || '').toLowerCase().includes(searchText) ||
    String(record.provider_name || '').toLowerCase().includes(searchText) ||
    String(record.service_name || '').toLowerCase().includes(searchText)

  return matchesProvider && matchesService && matchesSearch
})

const focusTotalCost = filteredFocusRecords.reduce(
  (total, record) => total + Number(record.billed_cost || 0),
  0
)

const focusProviders = [
  ...new Set(focusRecords.map((record) => record.provider_name).filter(Boolean)),
]

const focusServices = [
  ...new Set(focusRecords.map((record) => record.service_name).filter(Boolean)),
]


const totalPotentialSavings = filteredAnomalies.reduce(
  (total, item) => total + Number(item.potentialSavings || 0),
  0
)
const anomalyChartData = filteredAnomalies.map((item) => ({
  service: item.service,
  expectedCost: item.expectedCost,
  actualCost: item.amount,
}))
const getServiceRecommendation = (service) => {
  const recommendations = {
    Compute:
      'Check for idle virtual machines, oversized instances, and unnecessary running workloads. Consider rightsizing or scheduling instances.',

    'Object Storage':
      'Review storage growth, remove unused files, check retention policies, and consider moving infrequently accessed data to cheaper storage tiers.',

    'Managed Database':
      'Check database instance size, query performance, storage growth, and backup retention. Consider rightsizing the database.',

    'API Gateway':
      'Investigate sudden increases in API requests, review traffic patterns, and check for repeated or unnecessary API calls.',

    Analytics:
      'Review large data-processing jobs, query frequency, and unused analytics workloads. Optimize queries and schedule jobs efficiently.',
  }

  return recommendations[service] ||
    'Review resource usage, investigate recent configuration changes, and identify opportunities to reduce cloud spending.'
}
const projectAllocationData = Object.values(
  dateFilteredBilling.reduce((result, item) => {
    const project = item.project || 'Unassigned'

    if (!result[project]) {
      result[project] = {
        project,
        amount: 0,
        percentage: 0,
      }
    }

    result[project].amount += Number(item.amount || 0)

    return result
  }, {})
)

const totalProjectCost = projectAllocationData.reduce(
  (total, item) => total + item.amount,
  0
)

const sortedProjectAllocation = projectAllocationData
  .map((item) => ({
    ...item,
    percentage: totalProjectCost > 0
      ? Number(((item.amount / totalProjectCost) * 100).toFixed(1))
      : 0,
  }))
  .sort((a, b) => b.amount - a.amount)
  // CURRENCY FORMATTER
  const formatCurrency = (amount) =>
    '₹' + Number(amount || 0).toLocaleString('en-IN')
// EXPORT FILTERED FOCUS RECORDS AS CSV
const exportFocusCSV = () => {
  if (filteredFocusRecords.length === 0) return

  const headers = [
    'Provider',
    'Service',
    'Resource',
    'Billed Cost',
    'Currency',
    'Charge Period Start',
    'Charge Period End',
    'Department',
    'Project',
  ]

  const rows = filteredFocusRecords.map((record) => [
    record.provider_name,
    record.service_name,
    record.resource_name,
    record.billed_cost,
    record.billing_currency,
    record.charge_period_start,
    record.charge_period_end,
    record.department,
    record.project,
  ])

  const csvContent = [
    headers,
    ...rows,
  ]
    .map((row) =>
      row.map((value) =>
        `"${String(value ?? '').replace(/"/g, '""')}"`
      ).join(',')
    )
    .join('\n')

  const blob = new Blob([csvContent], {
    type: 'text/csv;charset=utf-8;',
  })

  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')

  link.href = url
  link.download = 'FinOpsFlow_FOCUS_Records.csv'
  link.click()

  URL.revokeObjectURL(url)
}
  // CSV UPLOAD HANDLER

const handleFileUpload = (event) => {
  const file = event.target.files?.[0]

  setUploadError('')
  setApiError('')

  if (!file) return

  if (!file.name.toLowerCase().endsWith('.csv')) {
    setUploadError('Please select a CSV file.')
    event.target.value = ''
    return
  }

  const reader = new FileReader()

  reader.onload = async (e) => {
    try {
      const csvText = String(e.target.result || '')
        .replace(/^\uFEFF/, '')
        .trim()

      if (!csvText) {
        throw new Error('The CSV file is empty.')
      }

      // Parse CSV while respecting commas and escaped quotes inside quoted cells.
      const parseCSV = (input) => {
        const parsedRows = []
        let row = []
        let value = ''
        let insideQuotes = false

        for (let i = 0; i < input.length; i++) {
          const char = input[i]
          const nextChar = input[i + 1]

          if (char === '"' && insideQuotes && nextChar === '"') {
            value += '"'
            i++
          } else if (char === '"') {
            insideQuotes = !insideQuotes
          } else if (char === ',' && !insideQuotes) {
            row.push(value.trim())
            value = ''
          } else if ((char === '\n' || char === '\r') && !insideQuotes) {
            if (char === '\r' && nextChar === '\n') i++
            row.push(value.trim())
            if (row.some((cell) => cell !== '')) parsedRows.push(row)
            row = []
            value = ''
          } else {
            value += char
          }
        }

        row.push(value.trim())
        if (row.some((cell) => cell !== '')) parsedRows.push(row)
        return parsedRows
      }

      const parsed = parseCSV(csvText)
      console.log('CSV headers detected:', parsed[0])
console.log(
  'Normalized headers:',
  parsed[0].map(header =>
    header.trim().toLowerCase().replace(/[^a-z0-9]/g, '')
  )
)
      if (parsed.length < 2) {
        throw new Error('The CSV file has no data rows.')
      }

      const headers = parsed[0].map((header) => header.trim())
      const rows = parsed.slice(1).map((values) => {
        const record = {}
        headers.forEach((header, index) => {
          record[header] = values[index] ?? ''
        })
        return record
      })

      const normalizedHeaders = headers.map((header) =>
        header.toLowerCase().replace(/[^a-z0-9]/g, '')
      )
      const hasHeader = (...names) =>
        names.some((name) => normalizedHeaders.includes(name))

      const isFocusCSV =
        hasHeader('billedcost') &&
        hasHeader('chargeperiodstart') &&
        hasHeader('provider') &&
        hasHeader('service') &&
        hasHeader('resource')

      const isOriginalCSV =
        hasHeader('cost') &&
        hasHeader('date') &&
        hasHeader('provider') &&
        hasHeader('service') &&
        hasHeader('resource')

      if (!isFocusCSV && !isOriginalCSV) {
        throw new Error(
          'Unsupported CSV headers. Include Date and Cost for the original format, or Billed Cost and Charge Period Start for the FOCUS format.'
        )
      }

      const getValue = (record, ...possibleNames) => {
        const key = Object.keys(record).find((existingKey) =>
          possibleNames.includes(
            existingKey.toLowerCase().replace(/[^a-z0-9]/g, '')
          )
        )
        return key ? record[key] : ''
      }

      // Convert either accepted CSV layout into the backend's billing input.
      // The backend normalizer creates and stores the separate FOCUS records.
      const billingRows = rows.map((record, index) => {
        const rawDate = isFocusCSV
          ? getValue(record, 'chargeperiodstart')
          : getValue(record, 'date')
        const rawCost = isFocusCSV
          ? getValue(record, 'billedcost')
          : getValue(record, 'cost')
        const parsedCost = Number(String(rawCost).replace(/[,₹\s]/g, ''))
        const date = String(rawDate || '').trim().slice(0, 10)

        if (!date) {
          throw new Error(`Date is missing in CSV row ${index + 2}.`)
        }
       const validDate =
  /^\d{4}-\d{2}-\d{2}$/.test(date) &&
  (() => {
    const parsedDate = new Date(`${date}T00:00:00Z`)
    return parsedDate.toISOString().slice(0, 10) === date
  })()

if (!validDate) {
  throw new Error(
    `Invalid date in CSV row ${index + 2}: ${rawDate}. Use YYYY-MM-DD format.`
  )
}

        const provider = getValue(record, 'provider').trim()
const service = getValue(record, 'service').trim()
const resource = getValue(record, 'resource').trim()

if (!provider || !service || !resource) {
  throw new Error(
    `Missing required Provider, Service, or Resource in CSV row ${index + 2}.`
  )
}

const activeUsers = Number(
  getValue(record, 'activeusers', 'activeuser') || 0
)

const apiRequests = Number(
  getValue(record, 'apirequests', 'apirequest') || 0
)

if (
  !Number.isInteger(activeUsers) ||
  activeUsers < 0 ||
  !Number.isInteger(apiRequests) ||
  apiRequests < 0
) {
  throw new Error(
    `Invalid ActiveUsers or APIRequests value in CSV row ${index + 2}. Use non-negative whole numbers.`
  )
}

return {
  Date: date,
  Provider: provider,
  Service: service,
  Resource: resource,
  Cost: parsedCost,
  ActiveUsers: activeUsers,
  APIRequests: apiRequests,
  Department: getValue(record, 'department') || 'Unassigned',
  Project: getValue(record, 'project') || 'Unassigned',
}
      })

      if (billingRows.length === 0) {
        throw new Error('The CSV file has no valid data rows.')
      }
      // Detect duplicate billing records before upload.
const seenRecords = new Set()
const duplicateRows = []

billingRows.forEach((record, index) => {
  const duplicateKey = [
    record.Date,
    record.Provider.trim().toLowerCase(),
    record.Service.trim().toLowerCase(),
    record.Resource.trim().toLowerCase(),
    record.Cost,
    record.Department.trim().toLowerCase(),
    record.Project.trim().toLowerCase(),
  ].join('|')

  if (seenRecords.has(duplicateKey)) {
    duplicateRows.push(index + 2)
  } else {
    seenRecords.add(duplicateKey)
  }
})

if (duplicateRows.length > 0) {
  throw new Error(
    `Duplicate billing records detected in CSV rows: ${duplicateRows.join(', ')}. Remove duplicate rows and upload again.`
  )
}

      // Upload first; only update the UI after the backend confirms success.
      const response = await fetch(
        'http://127.0.0.1:8000/api/dashboard/upload',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(billingRows),
        }
      )

      const result = await response.json()
      if (!response.ok) {
        throw new Error(result.detail || 'Backend rejected the CSV upload.')
      }

      setUploadedData(billingRows)
      localStorage.setItem(
        'finopsflow_billing_data',
        JSON.stringify(billingRows)
      )
      setFileName(file.name)
      setUploadError('')
      setApiError('')

      // Refresh dashboard, billing, anomalies and stored FOCUS records.
   const [
  dashboardResponse,
  billingResponse,
  anomalyResponse,
  focusResponse,
  providerAnalyticsResponse,
  departmentAnalyticsResponse,
  dbtAnomaliesResponse,
  cloudInsightsResponse
] =
       await Promise.all([
  fetch('http://127.0.0.1:8000/api/dashboard'),
  fetch('http://127.0.0.1:8000/api/billing'),
  fetch('http://127.0.0.1:8000/api/anomalies'),
  fetch('http://127.0.0.1:8000/api/billing/focus'),
  fetch('http://127.0.0.1:8000/api/analytics/providers'),
  fetch('http://127.0.0.1:8000/api/analytics/departments'),
  fetch('http://127.0.0.1:8000/api/analytics/anomalies'),
  fetch('http://127.0.0.1:8000/api/analytics/insights'),
])

      if (dashboardResponse.ok) {
        setDashboardData(await dashboardResponse.json())
      }
      if (billingResponse.ok) {
        const savedBilling = await billingResponse.json()
        if (Array.isArray(savedBilling)) {
          setUploadedData(savedBilling)
          localStorage.setItem(
            'finopsflow_billing_data',
            JSON.stringify(savedBilling)
          )
        }
      }
      if (anomalyResponse.ok) {
        const anomalyData = await anomalyResponse.json()
        setAnomalies(
          Array.isArray(anomalyData.anomalies) ? anomalyData.anomalies : []
        )
      }
      if (focusResponse.ok) {
        const focusData = await focusResponse.json()
        setFocusRecords(Array.isArray(focusData.data) ? focusData.data : [])
        setFocusError('')
      }
if (providerAnalyticsResponse.ok) {
  setProviderAnalytics(await providerAnalyticsResponse.json())
}

if (departmentAnalyticsResponse.ok) {
  setDepartmentAnalytics(await departmentAnalyticsResponse.json())
}
if (cloudInsightsResponse.ok) {
  setCloudInsights(await cloudInsightsResponse.json())
}
if (dbtAnomaliesResponse.ok) {
  setDbtAnomalies(await dbtAnomaliesResponse.json())
}
      setFocusLoading(false)
      console.log('CSV format:', isFocusCSV ? 'FOCUS' : 'Original billing')
      console.log('Uploaded records:', billingRows.length)
      console.log('Upload result:', result)
    } catch (error) {
      console.error('CSV upload error:', error)
      setUploadError(error.message || 'Unable to process this CSV file.')
    } finally {
      // Allow selecting the same file again after a failed or successful upload.
      event.target.value = ''
    }
  }

  reader.onerror = () => {
    setUploadError('Error reading the selected file.')
    event.target.value = ''
  }

  reader.readAsText(file)
}

  const handleSaveBudget = async () => {
    const amount = Number(budgetInput)

    if (!Number.isFinite(amount) || amount <= 0) {
      setBudgetSaveMessage('Please enter a valid budget amount.')
      return
    }

    setBudgetSaving(true)
    setBudgetSaveMessage('')
    setBudgetError('')

    try {
      const response = await fetch('http://127.0.0.1:8000/api/budgets', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          budget_month: budgetMonth,
          budget_amount: amount
        })
      })

      if (!response.ok) {
        throw new Error('Unable to save budget.')
      }

      const summaryResponse = await fetch(
        `http://127.0.0.1:8000/api/budgets/${budgetMonth}/summary`
      )

      if (!summaryResponse.ok) {
        throw new Error('Budget saved, but summary could not be refreshed.')
      }

      const summary = await summaryResponse.json()
      setBudgetData(summary)
      setBudgetSaveMessage('Budget saved successfully!')
    } catch (error) {
      setBudgetSaveMessage(error.message)
    } finally {
      setBudgetSaving(false)
    }
  }

  return (
    <div className="app">

     {/* SIDEBAR */}
<button
  className="mobile-menu-toggle"
  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
  aria-label="Toggle navigation menu"
>
  {mobileMenuOpen ? '✕ Close Menu' : '☰ Menu'}
</button>

<Sidebar
  activePage={activePage}
  setActivePage={setActivePage}
  mobileMenuOpen={mobileMenuOpen}
  setMobileMenuOpen={setMobileMenuOpen}
/>

      {/* MAIN CONTENT */}
      <main className="main">

        <header>
          <div>
            <h1>
              {activePage === 'Dashboard'
                ? 'Executive Dashboard'
                : activePage}
            </h1>
            <p>{pageDescriptions[activePage]}</p>
          </div>

          <div className="profile">Admin ▾</div>
        </header>

        {/* DASHBOARD PAGE */}
        {activePage === 'Dashboard' && (
          <>
            <section className="welcome">
              <div>
                <h2>Welcome to FinOpsFlow</h2>
                <p>
                  Your cloud spending overview, all in one place.
                </p>
              </div>

             <div className="date-range-dropdown">
  <button
    type="button"
    onClick={() => setShowDateMenu((previous) => !previous)}
  >
    {selectedDateRange} ▾
  </button>

  {showDateMenu && (
    <div className="date-range-menu">
      <button type="button" onClick={() => applyDateRange(7)}>
        Last 7 Days
      </button>

      <button type="button" onClick={() => applyDateRange(30)}>
        Last 30 Days
      </button>

      <button type="button" onClick={() => applyDateRange(90)}>
        Last 90 Days
      </button>

      <button type="button" onClick={() => applyDateRange(null)}>
        All Time
      </button>
    </div>
  )}
</div>
            </section>

            <div className="panel">
              <h3>Filter by Date</h3>

              <div style={{
                display: 'flex',
                gap: '15px',
                flexWrap: 'wrap',
                marginTop: '15px'
              }}>
                <div>
                  <label>Start Date</label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                  />
                </div>

                <div>
                  <label>End Date</label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                  />
                </div>

                <button
                  onClick={() => {
                    setStartDate('')
                    setEndDate('')
                  }}
                >
                  Clear Filters
                </button>
              </div>
            </div>

            {apiError && (
              <p className="error-message">
                Backend connection error: {apiError}
              </p>
            )}

           <section className="stats dashboard-kpi-grid">
              <div className="stat-card">
                <p>Total Cloud Cost</p>
                <h2>
                  {apiLoading
                    ? 'Loading...'
                    : formatCurrency(filteredTotalCost)}
                </h2>
                <small>Based on selected date range</small>
              </div>

              <div className="stat-card">
                <p>Active Cloud Providers</p>
                <h2>
                  {apiLoading ? 'Loading...' : filteredActiveProviders}
                </h2>
                <small>Based on selected date range</small>
              </div>

              <div className="stat-card">
                <p>Cost per Active User</p>
                <h2>
                  {apiLoading
                    ? 'Loading...'
                    : formatCurrency(filteredCostPerUser)}
                </h2>
                <small>Based on selected date range</small>
              </div>

              <div className="stat-card">
                <p>Detected Anomalies</p>
                <h2>
                  {apiLoading
                    ? 'Loading...'
                    : anomalies.length}
                </h2>
                <small>Based on selected date range</small>
              </div>
            </section>
{/* CLOUD SPENDING INSIGHTS */}
<section className="panel spending-insights">
  <div className="insights-heading">
    <div>
      <h3>Cloud Spending Insights</h3>
      <p className="muted">
        Understand where your cloud budget is being spent.
      </p>
    </div>
    <span className="insights-status">Live Analytics</span>
  </div>

  {!cloudInsights ? (
    <p className="muted">Loading insights...</p>
  ) : !cloudInsights.has_data ? (
    <div className="empty-state">
      <h3>No spending insights available</h3>
      <p>{cloudInsights.message}</p>
    </div>
  ) : (
    <>
      <div className="insights-grid">

        <div className="insight-card">
          <h4>Provider Spending</h4>
          {cloudInsights.provider_insights.map((item, index) => (
            <div className="insight-item" key={`${item.provider}-${item.currency}-${index}`}>
              <div className="insight-item-heading">
                <strong>{item.provider}</strong>
                <strong>{item.spending_share}%</strong>
              </div>

              <div className="progress-track">
                <div
                  className="progress-fill provider-progress"
                  style={{ width: `${item.spending_share}%` }}
                />
              </div>

              <p>
                {item.currency} {item.total_cost.toLocaleString('en-IN')}
              </p>
            </div>
          ))}
        </div>

        <div className="insight-card">
          <h4>Department Spending</h4>
          {cloudInsights.department_insights.map((item, index) => (
            <div className="insight-item" key={`${item.department}-${item.currency}-${index}`}>
              <div className="insight-item-heading">
                <strong>{item.department}</strong>
                <strong>{item.spending_share}%</strong>
              </div>

              <div className="progress-track">
                <div
                  className="progress-fill department-progress"
                  style={{ width: `${item.spending_share}%` }}
                />
              </div>

              <p>
                {item.currency} {item.total_cost.toLocaleString('en-IN')}
              </p>
            </div>
          ))}
        </div>

        <div className="insight-card anomaly-insight">
          <h4>Anomaly Insights</h4>

          <div className="anomaly-metric">
            <span>Total Detected Anomalies</span>
            <strong>
              {cloudInsights.anomaly_insights.total_anomalies}
            </strong>
          </div>

          <div className="anomaly-metric">
            <span>Highest Anomaly Score</span>
            <strong>
              {cloudInsights.anomaly_insights.highest_anomaly_score}
            </strong>
          </div>
        </div>

      </div>
    </>
  )}
</section>

{/* CLOUD BUDGET MONITORING */}
<section className="panel budget-panel">
  <div className="insights-heading">
    <div>
      <h3>Cloud Budget Monitoring</h3>
      <p className="muted">
        Track monthly cloud spending against your budget.
      </p>
    </div>

   <input
  type="month"
  value={budgetMonth}
  onChange={(e) => setBudgetMonth(e.target.value)}
/>

<div className="budget-edit">
  <label>Set Monthly Budget (INR)</label>

  <input
    type="number"
    min="1"
    step="1000"
    value={budgetInput}
    onChange={(e) => setBudgetInput(e.target.value)}
    placeholder="Enter monthly budget"
  />

  <button
    type="button"
    onClick={handleSaveBudget}
    disabled={budgetSaving}
  >
    {budgetSaving ? 'Saving...' : 'Save Budget'}
  </button>

  {budgetSaveMessage && (
    <p className="muted">{budgetSaveMessage}</p>
  )}
</div>

</div>

  {budgetLoading ? (
    <p>Loading budget information...</p>
  ) : budgetError ? (
    <p className="error-message">{budgetError}</p>
  ) : budgetData ? (
    <>
      <div className="cloud-summary">
        <div className="stat-card">
          <p>Monthly Budget</p>
          <h2>{formatCurrency(budgetData.budget_amount)}</h2>
        </div>

        <div className="stat-card">
          <p>Actual Spending</p>
          <h2>{formatCurrency(budgetData.actual_spending)}</h2>
        </div>

        <div className="stat-card">
          <p>Remaining Budget</p>
          <h2>{formatCurrency(budgetData.remaining_budget)}</h2>
        </div>
      </div>

      <div className="budget-progress-section">
        <div className="insights-heading">
          <strong>Budget Utilization</strong>
          <strong>
            {budgetData.utilization_percentage.toFixed(2)}%
          </strong>
        </div>

        <div className="budget-progress-track">
          <div
            className={`budget-progress-fill ${budgetData.status}`}
            style={{
              width: `${Math.min(budgetData.utilization_percentage, 100)}%`
            }}
          />
        </div>

        <p className="muted">
          {budgetData.record_count} billing records analyzed.
        </p>
      </div>

      <div className={`budget-alert ${budgetData.status}`}>
        <strong>
          {budgetData.status === 'exceeded'
            ? 'Budget Exceeded'
            : budgetData.status === 'warning'
              ? 'Budget Warning'
              : 'Budget Healthy'}
        </strong>

        <p>
          {budgetData.status === 'exceeded'
            ? 'Your cloud spending has exceeded the monthly budget.'
            : budgetData.status === 'warning'
              ? 'You have used at least 80% of your monthly cloud budget.'
              : 'Your cloud spending is currently within a healthy range.'}
        </p>
      </div>
    </>
  ) : (
    <p>No budget information available.</p>
  )}
</section>

            <section className="content-grid">

              <div className="panel">
                <h3>Cloud Spending Overview</h3>
                <p className="muted">
                  Cloud spending comparison by provider
                </p>

                <div style={{ width: '100%', height: 320, marginTop: 20 }}>
                  {filteredProviderChartData.length === 0 ? (
                    <p>No provider billing data available.</p>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">

<BarChart
  data={filteredProviderChartData}
  margin={{ top: 15, right: 20, left: 10, bottom: 5 }}
  barSize={55}
>
  <CartesianGrid
    stroke="#e8edf5"
    strokeDasharray="4 4"
    vertical={false}
  />

  <XAxis
    dataKey="provider"
    axisLine={false}
    tickLine={false}
    tick={{ fill: "#64748b", fontSize: 13 }}
    dy={10}
  />

  <YAxis
    axisLine={false}
    tickLine={false}
    tick={{ fill: "#64748b", fontSize: 12 }}
    tickFormatter={(value) => `₹${value / 1000}k`}
  />

  <Tooltip
    formatter={(value) => formatCurrency(value)}
    cursor={{ fill: "#eff6ff" }}
    contentStyle={{
      background: "#ffffff",
      border: "1px solid #e2e8f0",
      borderRadius: "12px",
      padding: "12px",
      boxShadow: "0 8px 24px rgba(15, 23, 42, 0.08)"
    }}
  />

  <Legend
    verticalAlign="top"
    align="right"
    iconType="circle"
  />

  <Bar
    dataKey="cost"
    name="Cloud Spending"
    fill="#3b82f6"
    radius={[8, 8, 0, 0]}
    animationDuration={900}
  />
</BarChart>

                    </ResponsiveContainer>
                  )}
                </div>
              </div>

              <div className="panel">
                <h3>Cloud Cost Distribution</h3>
                <p className="muted">
                  Percentage of spending by cloud provider
                </p>

                <div style={{ width: '100%', height: 320, marginTop: 20 }}>
                  <ResponsiveContainer width="100%" height="100%">

<PieChart>
  <Pie
    data={providerPieData}
    dataKey="value"
    nameKey="name"
    cx="50%"
    cy="46%"
    innerRadius={65}
    outerRadius={105}
    paddingAngle={4}
    cornerRadius={5}
    label={({ percent }) =>
      `${(percent * 100).toFixed(1)}%`
    }
    labelLine={false}
    position="inside"
    fill="#ffffff"
    fontSize={13}
    fontWeight={700}
    animationDuration={900}
  >
    {providerPieData.map((entry, index) => (
      <Cell
        key={entry.name}
        fill={PIE_COLORS[index % PIE_COLORS.length]}
        stroke="#ffffff"
        strokeWidth={3}
      />
    ))}
  </Pie>

  <Tooltip
    formatter={(value) => formatCurrency(value)}
    contentStyle={{
      background: "#ffffff",
      border: "1px solid #e2e8f0",
      borderRadius: "12px",
      padding: "12px",
      boxShadow: "0 8px 24px rgba(15, 23, 42, 0.08)"
    }}
  />

  <Legend
    verticalAlign="bottom"
    align="center"
    iconType="circle"
  />
</PieChart>

                  </ResponsiveContainer>
                </div>
              </div>

              <div className="panel">
                <h3>Service-wise Cloud Spending</h3>
                <p className="muted">
                  Compare spending across cloud services
                </p>

                <div style={{ width: '100%', height: 320, marginTop: 20 }}>
                  {filteredServiceChartData.length === 0 ? (
                    <p>No service billing data available.</p>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">

<BarChart
  data={filteredServiceChartData}
  margin={{ top: 15, right: 15, left: 5, bottom: 10 }}
  barSize={38}
>
  <CartesianGrid
    stroke="#e8edf5"
    strokeDasharray="4 4"
    vertical={false}
  />

  <XAxis
    dataKey="service"
    axisLine={false}
    tickLine={false}
    tick={{ fill: "#64748b", fontSize: 11 }}
    interval={0}
    angle={-15}
    textAnchor="end"
    height={65}
  />

  <YAxis
    axisLine={false}
    tickLine={false}
    tick={{ fill: "#64748b", fontSize: 12 }}
    tickFormatter={(value) => `₹${value / 1000}k`}
  />

  <Tooltip
    formatter={(value) => formatCurrency(value)}
    cursor={{ fill: "#f0fdf4" }}
    contentStyle={{
      background: "#ffffff",
      border: "1px solid #e2e8f0",
      borderRadius: "12px",
      padding: "12px",
      boxShadow: "0 8px 24px rgba(15, 23, 42, 0.08)"
    }}
  />

  <Legend
    verticalAlign="top"
    align="right"
    iconType="circle"
  />

  <Bar
    dataKey="cost"
    name="Service Spending"
    fill="#16a34a"
    radius={[7, 7, 0, 0]}
    animationDuration={900}
  />
</BarChart>

                    </ResponsiveContainer>
                  )}
                </div>
              </div>

              <div className="panel">
                <h3>Cloud Spending Trend</h3>
                <p className="muted">
                  Track how cloud spending changes over time
                </p>

                <div style={{ width: '100%', height: 320, marginTop: 20 }}>
                  <ResponsiveContainer width="100%" height="100%">

<LineChart
  data={filteredDailyTrend}
  margin={{ top: 15, right: 20, left: 5, bottom: 15 }}
>
  <CartesianGrid
    stroke="#e8edf5"
    strokeDasharray="4 4"
    vertical={false}
  />

  <XAxis
    dataKey="date"
    axisLine={false}
    tickLine={false}
    tick={{ fill: "#64748b", fontSize: 11 }}
    angle={-20}
    textAnchor="end"
    height={55}
  />

  <YAxis
    axisLine={false}
    tickLine={false}
    tick={{ fill: "#64748b", fontSize: 11 }}
    tickFormatter={(value) => `₹${value / 1000}k`}
  />

  <Tooltip
    formatter={(value) => formatCurrency(value)}
    contentStyle={{
      background: "#ffffff",
      border: "1px solid #e2e8f0",
      borderRadius: "12px",
      padding: "12px",
      boxShadow: "0 8px 24px rgba(15, 23, 42, 0.08)"
    }}
  />

  <Legend
    verticalAlign="top"
    align="right"
    iconType="circle"
  />

  <Line
    type="monotone"
    dataKey="cost"
    name="Cloud Spending"
    stroke="#2563eb"
    strokeWidth={3}
    dot={{
      r: 4,
      fill: "#ffffff",
      stroke: "#2563eb",
      strokeWidth: 2
    }}
    activeDot={{
      r: 7,
      fill: "#2563eb",
      stroke: "#ffffff",
      strokeWidth: 2
    }}
    animationDuration={1000}
  />
</LineChart>
</ResponsiveContainer>
</div>
</div>
{/* DYNAMIC RECENT ALERTS */}
<div className="panel">
  <h3>Recent Alerts</h3>
  <p className="muted">
    Important notifications based on current cloud spending data.
  </p>

  {apiLoading || budgetLoading ? (
    <p className="muted">Checking current alerts...</p>
  ) : (
    <>
      {anomalies.length > 0 ? (
        <>
          <div className="alert">
            <b>Billing Anomalies Detected</b>
            <p>
              {anomalies.length} potential spending anomalies
              require your attention.
            </p>
          </div>

          {['High', 'Medium', 'Low'].map((level) => {
            const count = anomalies.filter(
              (item) => item.severity === level
            ).length

            if (count === 0) return null

            return (
              <div className="alert" key={level}>
                <b>{level} Priority</b>
                <p>
                  {count} {level.toLowerCase()} severity
                  {count === 1 ? ' anomaly' : ' anomalies'} detected.
                </p>
              </div>
            )
          })}

          {/* ANOMALY DETAILS */}
          <div className="alert">
            <b>Anomaly Details</b>
            <p>
              Estimated potential savings:{' '}
              {formatCurrency(
                anomalies.reduce(
                  (total, item) =>
                    total + Number(item.potentialSavings || 0),
                  0
                )
              )}
            </p>
          </div>

          {anomalies.map((item) => (
            <div className="alert" key={item.id}>
              <b>
                {item.provider || 'Unknown Provider'} -{' '}
                {item.service || 'Unknown Service'}
              </b>

              <p>
                Resource: {item.resource || 'Not specified'}
              </p>

              <p>
                Actual Cost: {formatCurrency(Number(item.amount || 0))}
              </p>

              <p>
                Expected Cost: {formatCurrency(Number(item.expectedCost || 0))}
              </p>

              <p>
                Cost Increase: {Number(item.increase || 0).toFixed(2)}%
              </p>

              <p>
                Potential Savings:{' '}
                {formatCurrency(Number(item.potentialSavings || 0))}
              </p>

              <p>
                Severity: {item.severity || 'Unknown'}
              </p>
            </div>
          ))}

        </>
      ) : (
        <div className="alert">
          <b>No Billing Anomalies</b>
          <p>No anomalies are currently reported.</p>
        </div>
      )}

      {budgetData ? (
        <div className="alert">
          <b>
            {budgetData.status === 'exceeded'
              ? 'Monthly Budget Exceeded'
              : budgetData.status === 'warning'
                ? 'Monthly Budget Warning'
                : 'Monthly Budget Healthy'}
          </b>

          <p>
            Current budget utilization:{' '}
            {Number(
              budgetData.utilization_percentage || 0
            ).toFixed(2)}%.
          </p>
        </div>
      ) : (
        <div className="alert">
          <b>Budget Information Unavailable</b>
          <p>Check the budget monitoring section for details.</p>
        </div>
      )}
    </>
  )}
</div>


            </section>
          </>
        )}

        {/* CLOUD COSTS PAGE */}
        {activePage === 'Cloud Costs' && (
          <section className="cloud-workspace">

           <div className="cloud-summary anomaly-summary">
              <div className="stat-card">
                <p>Total Filtered Cost</p>
                <h2>{formatCurrency(totalCost)}</h2>
                <small>Based on selected records</small>
              </div>

              <div className="stat-card">
                <p>Billing Records</p>
                <h2>{filteredBilling.length}</h2>
                <small>Matching records</small>
              </div>

              <div className="stat-card">
                <p>Cloud Providers</p>
                <h2>
                  {new Set(dateFilteredBilling.map((item) => item.provider)).size}
                </h2>
                <small>Unique providers in selected range</small>
              </div>
                       </div>

            {/* DBT PROVIDER COST ANALYTICS */}
            <div className="panel">
              <h2>Provider Cost Analysis</h2>
              <p className="muted">
                Cloud spending breakdown by provider using dbt analytics.
              </p>

              {providerAnalytics.length > 0 ? (
                <>
                  <div style={{ width: '100%', height: 300 }}>
                    <ResponsiveContainer>
                      <BarChart data={providerAnalytics}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="provider_name" />
                        <YAxis />
                        <Tooltip
                          formatter={(value) => formatCurrency(value)}
                        />
                        <Legend />
                        <Bar
                          dataKey="total_cloud_cost"
                          name="Total Cloud Cost"
                          fill="#4f46e5"
                          radius={[6, 6, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="table-container">
                    <table className="billing-table">
                      <thead>
                        <tr>
                          <th>Provider</th>
                          <th>Records</th>
                          <th>Services</th>
                          <th>Total Cost</th>
                          <th>Average Cost</th>
                        </tr>
                      </thead>
                      <tbody>
                        {providerAnalytics.map((item) => (
                          <tr key={item.provider_name}>
                            <td>{item.provider_name}</td>
                            <td>{item.total_billing_records}</td>
                            <td>{item.total_services}</td>
                            <td className="cost-value">
                              {formatCurrency(item.total_cloud_cost)}
                            </td>
                            <td>
                              {formatCurrency(item.average_billing_cost)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              ) : (
                <p className="muted">Loading provider analytics...</p>
              )}
            </div>

           <div className="panel billing-panel allocation-details-panel">
              <div className="billing-heading">
                <div>
                  <h2>Cloud Billing Records</h2>
                  <p className="muted">Explore your cloud expenses</p>
                </div>
              </div>

              <div className="billing-filters">
                <input
                  type="text"
                  placeholder="Search service or resource..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />

                <select
                  value={provider}
                  onChange={(e) => setProvider(e.target.value)}
                >
                  <option value="All">All Providers</option>
                  <option value="AWS">AWS</option>
                  <option value="Azure">Azure</option>
                </select>

                <button
                  onClick={() => {
                    setSearch('')
                    setProvider('All')
                  }}
                >
                  Reset
                </button>
              </div>

              <div className="table-container">
                <table className="billing-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Provider</th>
                      <th>Service</th>
                      <th>Resource</th>
                      <th>Cost</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredBilling.map((item) => (
                      <tr key={item.id}>
                        <td>{item.date}</td>
                        <td>
                          <span className={`provider-tag ${item.provider.toLowerCase()}`}>
                            {item.provider}
                          </span>
                        </td>
                        <td>{item.service}</td>
                        <td>{item.resource}</td>
                        <td className="cost-value">
                          {formatCurrency(item.amount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {filteredBilling.length === 0 && (
                <div className="empty-state">
                  <h3>No billing records found</h3>
                  <p>Try changing your search or provider filter.</p>
                </div>
              )}
            </div>
          </section>
        )}

        {/* UNIT ECONOMICS PAGE */}
        {activePage === 'Unit Economics' && (
          <section className="unit-workspace">

            <div className="welcome">
              <div>
                <h2>Unit Economics Overview</h2>
                <p>
                  Understand how much infrastructure costs to serve
                  each user and API request.
                </p>
              </div>
            </div>

            <section className="stats unit-summary">
              <div className="stat-card">
                <p>Total Infrastructure Cost</p>
                <h2>{formatCurrency(totalInfrastructureCost)}</h2>
                <small>Based on selected billing dates</small>
              </div>

              <div className="stat-card">
                <p>Average Daily Active Users</p>
                <h2>
                  {Number(averageDailyActiveUsers || 0).toLocaleString('en-IN')}
                </h2>
                <small>From uploaded business metrics</small>
              </div>

              <div className="stat-card">
                <p>Cost per Active User</p>
                <h2>{formatCurrency(costPerUser)}</h2>
                <small>Infrastructure cost ÷ average daily active users</small>
              </div>

              <div className="stat-card">
                <p>Cost per API Request</p>
                <h2>₹{Number(costPerRequest || 0).toFixed(6)}</h2>
                <small>Infrastructure cost ÷ API requests</small>
              </div>
            </section>

            <section className="content-grid unit-content-grid">

              <div className="panel">
                <h3>Daily Cost vs Active Users</h3>
                <p className="muted">
                  Cloud spending and active users by date
                </p>

                {dailyUnitEconomics.length === 0 ? (
                  <p>No daily data available.</p>
                ) : (
                  dailyUnitEconomics.map((item) => (
                    <div className="bar-row" key={item.date}>
                      <span>{item.date}</span>

                      <div className="bar">
                        <div
                          style={{
                            width: `${Math.min((item.cost / 24000) * 100, 100)}%`,
                          }}
                        />
                      </div>

                      <b>
                        {Number(item.activeUsers || 0).toLocaleString('en-IN')}
                      </b>
                    </div>
                  ))
                )}
              </div>

              <div className="panel">
                <h3>Unit Economics Insights</h3>

                <div className="alert">
                  <b>Cost per user</b>
                  <p>
                    Each active user accounts for approximately{' '}
                    {formatCurrency(costPerUser)} in infrastructure cost.
                  </p>
                </div>

                <div className="alert">
                  <b>API usage</b>
                  <p>
                    {Number(totalApiRequests || 0).toLocaleString('en-IN')}{' '}
                    API requests are included in this analysis.
                  </p>
                </div>

                <div className="alert">
                  <b>Cloud efficiency</b>
                  <p>
                    Compare infrastructure spending with user growth
                    to understand cost efficiency.
                  </p>
                </div>
              </div>
            </section>

           <div className="panel billing-panel unit-metrics-panel">
  <h3>Daily Business Metrics</h3>

              <p className="muted">
                Metrics imported from your uploaded CSV dataset
              </p>

              <div className="table-container">
                <table className="billing-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Daily Cloud Cost</th>
                      <th>Active Users</th>
                      <th>API Requests</th>
                    </tr>
                  </thead>

                  <tbody>
                    {dailyUnitEconomics.map((item) => (
                      <tr key={item.date}>
                        <td>{item.date}</td>
                        <td>{formatCurrency(item.cost)}</td>
                        <td>
                          {Number(item.activeUsers || 0).toLocaleString('en-IN')}
                        </td>
                        <td>
                          {Number(item.apiRequests || 0).toLocaleString('en-IN')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <p className="data-note">
  Business metrics are read from your uploaded CSV.
  Upload a billing dataset containing ActiveUsers and APIRequests
  to calculate cost per user and cost per API request.
</p>
          </section>
        )}

        {/* COST ALLOCATION PAGE */}
        {activePage === 'Cost Allocation' && (
          <section className="cloud-workspace">

            <section className="stats">
              <div className="stat-card">
                <p>Total Allocated Cost</p>
                <h2>{formatCurrency(totalAllocatedCost)}</h2>
                <small>Across all business units</small>
              </div>

              <div className="stat-card">
                <p>Business Units</p>
                <h2>{allocationData.length}</h2>
                <small>Departments receiving costs</small>
              </div>

              <div className="stat-card">
                <p>Largest Cost Center</p>
                <h2>{largestCostCenter.department}</h2>
<small>
  {largestCostCenter.percentage}% of total allocation
</small>
              </div>
                      </section>

            {/* DBT DEPARTMENT COST ANALYTICS */}
            <div className="panel">
              <h2>Department Cost Analysis</h2>
              <p className="muted">
                Department-wise cloud spending from dbt analytics.
              </p>

              {departmentAnalytics.length > 0 ? (
                <>
                  <div style={{ width: '100%', height: 300 }}>
                    <ResponsiveContainer>
                      <BarChart data={departmentAnalytics}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="department" />
                        <YAxis />
                        <Tooltip
                          formatter={(value) => formatCurrency(value)}
                        />
                        <Legend />
                        <Bar
                          dataKey="total_department_cost"
                          name="Department Cost"
                          fill="#0d9488"
                          radius={[6, 6, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="table-container">
                    <table className="billing-table">
                      <thead>
                        <tr>
                          <th>Department</th>
                          <th>Billing Records</th>
                          <th>Providers</th>
                          <th>Services</th>
                          <th>Total Cost</th>
                        </tr>
                      </thead>
                      <tbody>
                        {departmentAnalytics.map((item) => (
                          <tr key={item.department}>
                            <td>{item.department}</td>
                            <td>{item.total_billing_records}</td>
                            <td>{item.total_providers}</td>
                            <td>{item.total_services}</td>
                            <td className="cost-value">
                              {formatCurrency(item.total_department_cost)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              ) : (
                <p className="muted">Loading department analytics...</p>
              )}
            </div>

            <div className="panel billing-panel">
              <h2>Business Unit Cost Allocation</h2>
              <p className="muted">
                Understand how cloud expenses are distributed across departments.
              </p>

              {allocationData.map((item) => (
               <div className="allocation-row" key={item.department}>
                  <div className="allocation-info">
                    <span>{item.department}</span>
                    <strong>{item.percentage}%</strong>
                  </div>

                  <div className="allocation-track">
                    <div
                      className="allocation-fill"
                      style={{ width: `${item.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
<div className="panel billing-panel">
  <h2>Project-wise Cost Breakdown</h2>
  <p className="muted">
    Understand how cloud expenses are distributed across projects.
  </p>

  {sortedProjectAllocation.length > 0 ? (
    sortedProjectAllocation.map((item) => (
      <div className="allocation-row" key={item.project}>
        <div className="allocation-info">
          <span>{item.project}</span>
          <strong>
            ₹{Number(item.amount ?? item.cost ?? 0).toLocaleString('en-IN')} ({Number(item.percentage ?? 0).toFixed(1)}%)
          </strong>
        </div>

        <div className="allocation-track">
          <div
            className="allocation-fill"
            style={{ width: `${item.percentage}%` }}
          />
        </div>
      </div>
    ))
  ) : (
    <p className="muted">No project allocation data available.</p>
  )}
</div>
            <div className="panel billing-panel">
              <h2>Allocation Details</h2>

              <div className="table-container">
                <table className="billing-table">
                  <thead>
                    <tr>
                      <th>Department</th>
                      <th>Allocated Service</th>
                      <th>Percentage</th>
                      <th>Allocated Cost</th>
                    </tr>
                  </thead>

                <tbody>
  {allocationData.map((item) => (
    <tr key={item.department}>
      <td>{item.department}</td>
      <td>
        {[
          ...new Set(
            dateFilteredBilling
              .filter((record) => record.department === item.department)
              .map((record) => record.service)
          ),
        ].join(', ') || 'N/A'}
      </td>
      <td>{item.percentage}%</td>
      <td className="cost-value">
        {formatCurrency(item.amount)}
      </td>
    </tr>
  ))}
</tbody>
                </table>
              </div>

              <p className="data-note">
               Allocation calculated automatically from uploaded billing data.
              </p>
            </div>
          <div className="panel billing-panel project-allocation-table-panel">
  <h2>Project-wise Cost Allocation</h2>
  <p className="subtitle">
    Understand how cloud expenses are distributed across projects.
  </p>

  {projectAllocationData.length === 0 ? (
    <p>No project data available. Upload a billing CSV.</p>
  ) : (
    <div className="table-container">
      <table className="billing-table">
        <thead>
          <tr>
            <th>Project</th>
            <th>Allocated Cost</th>
            <th>Percentage</th>
          </tr>
        </thead>

        <tbody>
          {sortedProjectAllocation.map((item) => (
            <tr key={item.project}>
              <td>{item.project}</td>
              <td className="cost-value">
                {formatCurrency(item.amount)}
              </td>
              <td>{item.percentage.toFixed(1)}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )}
</div>
          </section>
        )}

        {/* DATA MANAGEMENT PAGE */}
        {activePage === 'Data Management' && (
         <section className="page-content focus-page">
            <div className="panel">
              <h2>Data Management</h2>
              <p>Upload and preview your cloud billing CSV data.</p>

              <div className="upload-section professional-upload">
                <h3>Upload Billing Dataset</h3>

                <input
                  type="file"
                  accept=".csv"
                  onChange={handleFileUpload}
                />

                {fileName && (
                  <p className="success-message">
                    Uploaded: {fileName}
                  </p>
                )}

                {uploadError && (
                  <p className="error-message">{uploadError}</p>
                )}

                {apiError && (
                  <p className="error-message">
                    Backend error: {apiError}
                  </p>
                )}
              </div>

              {uploadedData.length > 0 && (
               <div className="table-container dataset-preview">
  <h3>Dataset Preview</h3>
                  <p>{uploadedData.length} records uploaded successfully.</p>

                  <table>
                    <thead>
                      <tr>
                        {Object.keys(uploadedData[0]).map((header) => (
                          <th key={header}>{header}</th>
                        ))}
                      </tr>
                    </thead>

                    <tbody>
                    {currentDataRecords.map((row, index) => (
                        <tr key={index}>
                          {Object.values(row).map((value, cellIndex) => (
                            <td key={cellIndex}>{value}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  <div className="pagination-controls">
  <p className="data-note">
    Showing {startDataIndex + 1}–{Math.min(startDataIndex + recordsPerPage, uploadedData.length)} of {uploadedData.length} records
  </p>

<div className="pagination-buttons">
  <button
    type="button"
    onClick={() => setCurrentDataPage((page) => Math.max(page - 1, 1))}
    disabled={currentDataPage === 1}
  >
    Previous
  </button>

  {Array.from({ length: totalDataPages }, (_, index) => index + 1).map((page) => (
    <button
      key={page}
      type="button"
      className={currentDataPage === page ? 'active-page' : ''}
      onClick={() => setCurrentDataPage(page)}
    >
      {page}
    </button>
  ))}

  <button
    type="button"
    onClick={() => setCurrentDataPage((page) => Math.min(page + 1, totalDataPages))}
    disabled={currentDataPage === totalDataPages}
  >
    Next
  </button>
</div>
</div>
                </div>
              )}
            </div>
          </section>
        )}

        {/* ANOMALIES PAGE */}
        {activePage === 'Anomalies' && (
          <section className="page-content">
            <div className="panel">
              <h2>Anomaly Detection</h2>
              <p className="muted">
                Identify unusual changes in your cloud spending.
              </p>

              <div className="anomaly-dashboard">

                <div className="cloud-summary">
                  <div className="stat-card">
                    <p>Total Anomalies</p>
                    <h2>{filteredAnomalies.length}</h2>
                    <small>Detected cost spikes</small>
                  </div>

                  <div className="stat-card">
                    <p>High Severity</p>
                    <h2>
                      {filteredAnomalies.filter((item) => item.severity === 'High').length}
                    </h2>
                    <small>Critical cost increases</small>
                  </div>

                  <div className="stat-card">
                    <p>Medium Severity</p>
                    <h2>
                    {filteredAnomalies.filter((item) => item.severity === 'Medium').length}
                    </h2>
                    <small>Unusual cost increases</small>
                  </div>
                </div>

                <div className="panel anomaly-filters" style={{
                  display: 'flex',
                  gap: '15px',
                  flexWrap: 'wrap',
                  marginBottom: '20px'
                }}>
                  <div>
                    <label>Severity</label>
                    <select
                      value={severityFilter}
                      onChange={(e) => setSeverityFilter(e.target.value)}
                    >
                      <option value="All">All Severities</option>
                      <option value="High">High</option>
                      <option value="Medium">Medium</option>
                      <option value="Low">Low</option>
                    </select>
                  </div>

                  <div>
                    <label>Provider</label>
                    <select
                      value={anomalyProviderFilter}
                      onChange={(e) => setAnomalyProviderFilter(e.target.value)}
                    >
                      <option value="All">All Providers</option>
                      <option value="AWS">AWS</option>
                      <option value="Azure">Azure</option>
                    </select>
                  </div>

                  <div>
                    <label>Service</label>
                    <select
                      value={anomalyServiceFilter}
                      onChange={(e) => setAnomalyServiceFilter(e.target.value)}
                    >
                      <option value="All">All Services</option>
                      <option value="Compute">Compute</option>
                      <option value="Object Storage">Object Storage</option>
                      <option value="Managed Database">Managed Database</option>
                      <option value="API Gateway">API Gateway</option>
                      <option value="Analytics">Analytics</option>
                    </select>
                  </div>
                </div>

<div className="panel anomaly-chart-panel">
  <h3>Expected vs Actual Cloud Cost</h3>
  <p className="muted">
    Compare normal spending with detected unusual costs.
  </p>

  <div style={{ width: '100%', height: 350, marginTop: 20 }}>
    <ResponsiveContainer width="100%" height="100%">
      <BarChart
        data={anomalyChartData}
        margin={{ top: 15, right: 20, left: 15, bottom: 45 }}
        barGap={8}
      >
        <CartesianGrid strokeDasharray="3 3" vertical={false} />

        <XAxis
          dataKey="service"
          angle={-15}
          textAnchor="end"
          interval={0}
          height={65}
          tick={{ fontSize: 11 }}
        />

        <YAxis
          tickFormatter={(value) => `₹${value / 1000}k`}
          tick={{ fontSize: 12 }}
        />

        <Tooltip
          formatter={(value) => formatCurrency(value)}
          contentStyle={{
            borderRadius: '10px',
            border: '1px solid #e2e8f0',
          }}
        />

        <Legend verticalAlign="top" height={35} />

        <Bar
          dataKey="expectedCost"
          name="Expected Cost"
          fill="#94a3b8"
          radius={[5, 5, 0, 0]}
        />

        <Bar
          dataKey="actualCost"
          name="Actual Cost"
          fill="#2563eb"
          radius={[5, 5, 0, 0]}
        />
      </BarChart>
    </ResponsiveContainer>
  </div>
</div>


       {/* DBT ANOMALY DETECTION RESULTS */}
<div className="panel billing-panel">
  <h3>dbt Anomaly Detection Results</h3>
  <p className="muted">
    Unusual cloud billing records identified using statistical analysis.
  </p>

  {dbtAnomalies.length > 0 ? (
    <div className="table-container">
      <table className="billing-table">
        <thead>
          <tr>
            <th>Provider</th>
            <th>Service</th>
            <th>Resource</th>
            <th>Department</th>
            <th>Actual Cost</th>
            <th>Expected Cost</th>
            <th>Anomaly Score</th>
          </tr>
        </thead>

        <tbody>
          {dbtAnomalies.map((item) => (
            <tr key={item.billing_id}>
              <td>{item.provider_name}</td>
              <td>{item.service_name}</td>
              <td>{item.resource_name}</td>
              <td>{item.department}</td>
              <td className="cost-value">
                {formatCurrency(item.billed_cost)}
              </td>
              <td>
                {formatCurrency(item.average_cost)}
              </td>
              <td>
                <strong>{Number(item.anomaly_score).toFixed(2)}</strong>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  ) : (
    <p className="muted">No dbt anomalies available.</p>
  )}
</div>

<div className="panel anomaly-insights">
  <h3>Cost Insights</h3>
  <p className="muted">
    Recommendations based on detected spending patterns.
  </p>

  <div className="stat-card">
    <p>Total Potential Savings</p>
    <h2>{formatCurrency(totalPotentialSavings)}</h2>
    <span>Estimated excess cloud spending across detected anomalies</span>
  </div>

  {filteredAnomalies.length === 0 ? (
    <p>No anomalies detected for the selected filters.</p>
  ) : (
    filteredAnomalies.map((item) => (
      <div key={item.id} className="insight-item">
        <h4>
          {item.severity === 'High'
            ? 'Investigate immediately'
            : 'Review unusual spending'}
        </h4>

        <p>
          <strong>{item.service}</strong> on resource{' '}
          <strong>{item.resource}</strong> has a cost of{' '}
          {formatCurrency(item.amount)}.
        </p>

        <p>
          Its cost is {Number(item.increase || 0).toFixed(1)}% above the
          expected baseline.
        </p>

        <p>
          <strong>Potential Savings:</strong>{' '}
          ₹{Number(item.potentialSavings || 0).toLocaleString('en-IN')}
        </p>

        <p>
          <strong>Recommendation:</strong>{' '}
          {getServiceRecommendation(item.service)}
        </p>
      </div>
    ))
  )}
</div>


                <div className="panel">
                  <h3>Detected Cost Anomalies</h3>
                  <p className="muted">
                 Billing records that are at least 20% above their service-wise median cost.
                  </p>

                  {filteredAnomalies.length === 0 ? (
                    <p>No unusual cost increases detected for the selected filters.</p>
                  ) : (
                    <div className="table-container">
                      <table className="billing-table">
                        <thead>
                          <tr>
                            <th>Provider</th>
                            <th>Service</th>
                            <th>Resource</th>
                            <th>Actual Cost</th>
                            <th>Increase</th>
                            <th>Severity</th>
                          </tr>
                        </thead>

                        <tbody>
                          {filteredAnomalies.map((item) => (
                            <tr key={item.id}>
                              <td>{item.provider}</td>
                              <td>{item.service}</td>
                              <td>{item.resource}</td>
                              <td>{formatCurrency(item.amount)}</td>
                              <td>{Number(item.increase || 0).toFixed(1)}%</td>
                              <td>
                                <span className={`provider-tag ${item.severity.toLowerCase()}`}>
                                  {item.severity}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

              </div>
            </div>
          </section>
        )}

{/* COST OPTIMIZATION PAGE */}
{activePage === 'Cost Optimization' && (
  <section className="page-content">
    <div className="panel">
      <h2>Cost Optimization Recommendations</h2>
      <p className="muted">
        Identify potential opportunities to optimize cloud spending
        using your uploaded billing data.
      </p>


      {optimizationError && (
        <p className="error-message">{optimizationError}</p>
      )}

      {!optimizationError && optimizationData && (
        <>
          {!optimizationData.has_data ? (
            <p className="muted">
              No billing data available. Upload billing records to
              generate recommendations.
            </p>
          ) : (
            <>
              <div className="cloud-summary">
                <div className="stat-card">
                  <p>Total Opportunities</p>
                  <h2>{optimizationData.total_recommendations}</h2>
                  <small>Potential areas for review</small>
                </div>

                <div className="stat-card">
                  <p>Total Cloud Spending</p>
                  <h2>{formatCurrency(optimizationData.total_cloud_cost)}</h2>
                  <small>Based on uploaded billing records</small>
                </div>

                <div className="stat-card">
                  <p>Estimated Savings</p>
                  <h2>{formatCurrency(optimizationData.estimated_savings)}</h2>
                  <small>Illustrative estimate, not guaranteed</small>
                </div>
              </div>

              <div className="panel" style={{ marginTop: '20px' }}>
                <h3>Optimization Opportunities</h3>
                <p className="muted">
                  Review these opportunities before making any
                  infrastructure or spending changes.
                </p>

                {optimizationData.recommendations.length === 0 ? (
                  <p>No optimization opportunities identified.</p>
                ) : (
                  <div className="optimization-list">
                    {optimizationData.recommendations.map((item, index) => (
                      <div className="stat-card" key={index}
                        style={{ marginBottom: '15px' }}>
                        <div style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          gap: '12px',
                          flexWrap: 'wrap'
                        }}>
                          <h3>{item.title}</h3>
                          <span className={`priority-${item.priority.toLowerCase()}`}>
                            {item.priority} Priority
                          </span>
                        </div>

                        <p className="muted">{item.description}</p>

                        <div style={{
                          display: 'flex',
                          gap: '25px',
                          flexWrap: 'wrap'
                        }}>
                          <p>
                            <strong>Current Cost:</strong>{' '}
                            {formatCurrency(item.current_cost)}
                          </p>

                          <p>
                            <strong>Spending Share:</strong>{' '}
                            {item.spending_share}%
                          </p>

                          <p>
                            <strong>Estimated Savings:</strong>{' '}
                            {formatCurrency(item.estimated_savings)}
                          </p>
                        </div>

                        <small className="muted">
                          {item.savings_assumption}
                        </small>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <p className="muted" style={{ marginTop: '15px' }}>
                Note: Savings are illustrative rule-based estimates.
                Recommendations require human review and do not
                automatically modify cloud resources. Different
                opportunities may overlap, so estimated savings
                should not be treated as guaranteed or additive.
              </p>
            </>
          )}
        </>
      )}
    </div>
  </section>
)}

{/* CLOUD COST FORECASTING PAGE */}
{activePage === 'Cloud Cost Forecasting' && (
  <section className="page-content">
    <div className="panel">
      <h2>Cloud Cost Forecasting</h2>
      <p className="muted">
        Estimate month-end cloud spending using historical billing
        records and compare projected costs against your monthly budget.
      </p>

      {forecastLoading && (
        <p className="muted">Loading cloud cost forecast...</p>
      )}

      {forecastError && (
        <p className="error-message">{forecastError}</p>
      )}

      {!forecastLoading && !forecastError && forecastData && (
        <>
          {!forecastData.has_data ? (
            <p className="muted">
              No billing data available for this month.
              Upload billing records to generate a forecast.
            </p>
          ) : (
            <>
              <div className="cloud-summary">
                <div className="stat-card">
                  <p>Actual Cloud Spending</p>
                  <h2>{formatCurrency(forecastData.actual_spending)}</h2>
                  <small>
                    {forecastData.total_records} billing records
                  </small>
                </div>

                <div className="stat-card">
                  <p>Projected Month-End Cost</p>
                  <h2>{formatCurrency(forecastData.projected_spending)}</h2>
                  <small>
                    Estimated using daily average spending
                  </small>
                </div>

                <div className="stat-card">
                  <p>Average Daily Spending</p>
                  <h2>{formatCurrency(forecastData.daily_average)}</h2>
                  <small>
                    {forecastData.observed_days} observed days
                  </small>
                </div>
              </div>

              {/* BUDGET FORECAST */}
              <div className="panel" style={{ marginTop: '20px' }}>
                <h3>Monthly Budget Forecast</h3>

                <div className="cloud-summary">
  <div className="stat-card">
    <p>Monthly Budget</p>
    <h2>
      {forecastData.budget_amount !== null
        ? formatCurrency(forecastData.budget_amount)
        : 'Not configured'}
    </h2>
    <small>Configured monthly spending limit</small>
  </div>

  <div className="stat-card">
    <p>Estimated Additional Spending</p>
    <h2>
      {formatCurrency(
        forecastData.projected_remaining_spending
      )}
    </h2>
    <small>Estimated cost for the remaining days</small>
  </div>

  <div className="stat-card">
    <p>Projected Budget Overrun</p>
    <h2>
      {forecastData.budget_amount !== null
        ? formatCurrency(
            Math.max(
              Number(forecastData.projected_spending || 0) -
              Number(forecastData.budget_amount || 0),
              0
            )
          )
        : 'N/A'}
    </h2>
    <small>
      {forecastData.budget_amount !== null
        ? forecastData.projected_spending > forecastData.budget_amount
          ? 'Expected spending above budget'
          : 'Projected spending within budget'
        : 'Configure a budget to compare'}
    </small>
  </div>

  <div className="stat-card">
    <p>Forecast Budget Utilization</p>
    <h2>
      {forecastData.budget_utilization !== null
        ? `${forecastData.budget_utilization}%`
        : 'N/A'}
    </h2>
    <small>{forecastData.budget_status}</small>
  </div>
</div>

                {forecastData.budget_utilization !== null && (
                  <div style={{
                    marginTop: '18px',
                    background: '#e5e7eb',
                    height: '12px',
                    borderRadius: '10px',
                    overflow: 'hidden'
                  }}>
                    <div style={{
                      width: `${Math.min(
                        forecastData.budget_utilization, 100
                      )}%`,
                      height: '100%',
                      background:
                        forecastData.budget_utilization >= 100
                          ? '#dc2626'
                          : forecastData.budget_utilization >= 80
                            ? '#f59e0b'
                            : '#16a34a',
                      borderRadius: '10px'
                    }} />
                  </div>
                )}

                <p style={{ marginTop: '15px' }}>
                  <strong>Forecast status: </strong>
                  {forecastData.budget_status}
                </p>
              </div>
              {/* FORECAST INSIGHTS */}
              {(() => {
                const providers = Array.isArray(forecastData.providers)
                  ? forecastData.providers
                  : []

                const topProvider = providers.reduce((highest, item) => {
                  if (
                    !highest ||
                    Number(item.projected_spending || 0) >
                    Number(highest.projected_spending || 0)
                  ) {
                    return item
                  }

                  return highest
                }, null)

                const totalProjected = Number(
                  forecastData.projected_spending || 0
                )

                const providerShare = topProvider && totalProjected > 0
                  ? (
                      Number(topProvider.projected_spending || 0) /
                      totalProjected
                    ) * 100
                  : 0

                const budgetConfigured =
                  forecastData.budget_amount !== null &&
                  forecastData.budget_amount !== undefined

                const budgetOverrun = budgetConfigured
                  ? Math.max(
                      totalProjected -
                      Number(forecastData.budget_amount),
                      0
                    )
                  : null

                return (
                  <div className="panel" style={{ marginTop: '20px' }}>
                    <h3>Forecast Insights</h3>

                    <p className="muted">
                      Key observations generated from your current
                      cloud spending forecast.
                    </p>

                    <div className="cloud-summary">
                      <div className="stat-card">
                        <p>Budget Outlook</p>
                        <h2>{budgetConfigured
                          ? forecastData.budget_status
                          : 'Not configured'}
                        </h2>
                        <small>
                          {budgetConfigured
                            ? 'Based on projected month-end spending'
                            : 'Configure a monthly budget for comparison'}
                        </small>
                      </div>

                      <div className="stat-card">
                        <p>Expected Budget Overrun</p>
                        <h2>
                          {budgetOverrun !== null
                            ? formatCurrency(budgetOverrun)
                            : 'N/A'}
                        </h2>
                        <small>
                          {budgetConfigured
                            ? budgetOverrun > 0
                              ? 'Projected spending exceeds the budget'
                              : 'No projected budget overrun'
                            : 'Budget comparison unavailable'}
                        </small>
                      </div>

                      <div className="stat-card">
                        <p>Highest-Cost Provider</p>
                        <h2>
                          {topProvider ? topProvider.provider : 'N/A'}
                        </h2>
                        <small>
                          {topProvider
                            ? `${formatCurrency(
                                topProvider.projected_spending
                              )} projected · ${providerShare.toFixed(1)}% of total`
                            : 'No provider forecast available'}
                        </small>
                      </div>
                    </div>
                  </div>
                )
              })()}
              {/* PROVIDER FORECAST */}
              <div className="panel" style={{ marginTop: '20px' }}>
                <h3>Provider-wise Cost Forecast</h3>

                <div className="cloud-summary">
                  {forecastData.providers.map((item) => (
                    <div className="stat-card" key={item.provider}>
                      <h3>{item.provider}</h3>

                      <p className="muted">Actual Spending</p>
                      <h2>{formatCurrency(item.actual_spending)}</h2>

                      <p className="muted">Projected Spending</p>
                      <h2>{formatCurrency(item.projected_spending)}</h2>

                      <small>
                        Daily Average: {formatCurrency(item.daily_average)}
                      </small>
                    </div>
                  ))}
                </div>
              </div>

              {/* DAILY SPENDING TREND */}
              <div className="panel" style={{ marginTop: '20px' }}>
                <h3>Daily Historical Spending</h3>
                <p className="muted">
                  Actual spending recorded during the observed period.
                </p>

                {(() => {
                  const maximumCost = Math.max(
                    ...forecastData.daily_trend.map(
                      (item) => item.actual_cost
                    ),
                    1
                  )

                  return (
                    <div style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '13px',
                      marginTop: '20px'
                    }}>
                      {forecastData.daily_trend.map((item) => (
                        <div key={item.date}>
                          <div style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            gap: '12px',
                            marginBottom: '6px',
                            flexWrap: 'wrap'
                          }}>
                            <strong>{item.date}</strong>
                            <span>
                              {formatCurrency(item.actual_cost)}
                            </span>
                          </div>

                          <div style={{
                            height: '10px',
                            background: '#e5e7eb',
                            borderRadius: '10px',
                            overflow: 'hidden'
                          }}>
                            <div style={{
                              width: `${item.actual_cost / maximumCost * 100}%`,
                              height: '100%',
                              background: '#3b82f6',
                              borderRadius: '10px'
                            }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  )
                })()}
              </div>

              <p className="muted" style={{ marginTop: '18px' }}>
                Forecast method: {forecastData.forecast_method}.
                This is a baseline estimate based on observed daily
                spending. It assumes the average continues and does
                not guarantee actual future costs.
              </p>
            </>
          )}
        </>
      )}
    </div>
  </section>
)}
{/* DATA QUALITY PAGE */}
{activePage === 'Data Quality' && (
  <section className="page-content">
    <div className="panel">
      <h2>Billing Data Quality</h2>

      <p className="muted">
        Review the completeness and reliability of billing records
        currently stored in FinOpsFlow.
      </p>

      {dataQualityLoading && (
        <p>Checking billing data quality...</p>
      )}

      {dataQualityError && (
        <div className="budget-alert exceeded">
          {dataQualityError}
        </div>
      )}

      {!dataQualityLoading && !dataQualityError && dataQuality && (
        <>
          {dataQuality.total_records === 0 ? (
            <div className="budget-alert">
              No billing records are currently available.
              Upload billing data to begin quality checks.
            </div>
          ) : (
            <>
              <div className="quality-score-card">
                <h3>Overall Data Quality Score</h3>
                <div className="quality-score-value">
                  {dataQuality.quality_score}%
                </div>
                <p>
                  {dataQuality.records_with_issues === 0
                    ? 'No data quality issues found.'
                    : `${dataQuality.records_with_issues} records require attention.`}
                </p>
              </div>

              <div className="quality-grid">
                <div className="stat-card">
                  <h3>Total Records</h3>
                  <p>{dataQuality.total_records}</p>
                </div>

                <div className="stat-card">
                  <h3>Records With Issues</h3>
                  <p>{dataQuality.records_with_issues}</p>
                </div>

                <div className="stat-card">
                  <h3>Missing Fields</h3>
                  <p>{dataQuality.missing_fields}</p>
                </div>

                <div className="stat-card">
                  <h3>Invalid Dates</h3>
                  <p>{dataQuality.invalid_dates}</p>
                </div>

                <div className="stat-card">
                  <h3>Negative Costs</h3>
                  <p>{dataQuality.negative_costs}</p>
                </div>

                <div className="stat-card">
                  <h3>Possible Duplicates</h3>
                  <p>{dataQuality.duplicate_records}</p>
                </div>
              </div>

              <div className="panel" style={{ marginTop: '24px' }}>
                <h3>Data Quality Issues</h3>

                {dataQuality.issues.length === 0 ? (
                  <p className="quality-status">
                    All stored billing records passed the current
                    quality checks.
                  </p>
                ) : (
                  <div className="table-container">
                    <table>
                      <thead>
                        <tr>
                          <th>Record ID</th>
                          <th>Provider</th>
                          <th>Service</th>
                          <th>Issues Found</th>
                        </tr>
                      </thead>

                      <tbody>
                        {dataQuality.issues.map((item, index) => (
                          <tr key={`${item.record_id}-${index}`}>
                            <td>{item.record_id}</td>
                            <td>{item.provider}</td>
                            <td>{item.service}</td>
                            <td>
                              {item.issues.join(', ')}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}

          <p className="muted" style={{ marginTop: '18px' }}>
            Note: These checks analyze records currently stored in
            the database. They cannot reconstruct original CSV values
            that were replaced with default values during upload.
          </p>
        </>
      )}
    </div>
  </section>
)}
{/* ANALYTICS REPORTS PAGE */}
{activePage === 'Analytics Reports' && (
  <section className="page-content">
    <div className="panel">
      <h2>Analytics Reports</h2>

      <p className="muted">
        Generate and download reports from your cloud billing analytics.
        All reports are exported as CSV files.
      </p>

      {reportError && (
        <div className="budget-alert exceeded">
          {reportError}
        </div>
      )}

      <div className="report-grid">

        <div className="stat-card report-card">
          <h3>Provider Cost Report</h3>
          <p>
            View cloud spending by provider, including total cost,
            services, projects, and average billing cost.
          </p>

          <button
            type="button"
            className="report-download-button"
            disabled={reportLoading !== ''}
            onClick={() => downloadAnalyticsReport('providers')}
          >
            {reportLoading === 'providers'
              ? 'Preparing...'
              : '⬇ Download Provider Report'}
          </button>
        </div>

        <div className="stat-card report-card">
          <h3>Department Cost Report</h3>
          <p>
            Analyze department-wise cloud spending, billing records,
            providers, and services.
          </p>

          <button
            type="button"
            className="report-download-button"
            disabled={reportLoading !== ''}
            onClick={() => downloadAnalyticsReport('departments')}
          >
            {reportLoading === 'departments'
              ? 'Preparing...'
              : '⬇ Download Department Report'}
          </button>
        </div>

        <div className="stat-card report-card">
          <h3>Cost Anomaly Report</h3>
          <p>
            Review unusual billing records, anomaly scores,
            services, and associated departments.
          </p>

          <button
            type="button"
            className="report-download-button"
            disabled={reportLoading !== ''}
            onClick={() => downloadAnalyticsReport('anomalies')}
          >
            {reportLoading === 'anomalies'
              ? 'Preparing...'
              : '⬇ Download Anomaly Report'}
          </button>
        </div>

      </div>
    </div>
  </section>
)}

{/* FOCUS EXPLORER PAGE */}
{activePage === 'FOCUS Explorer' && (
  <section className="page-content">

    <div className="stats focus-summary">
      <div className="stat-card">
        <p>Normalized Billing Cost</p>
        <h2>{formatCurrency(focusTotalCost)}</h2>
        <small>Based on selected FOCUS records</small>
      </div>

      <div className="stat-card">
        <p>FOCUS Records</p>
        <h2>{filteredFocusRecords.length}</h2>
        <small>Matching normalized records</small>
      </div>

      <div className="stat-card">
        <p>Cloud Providers</p>
        <h2>{focusProviders.length}</h2>
        <small>Available in normalized data</small>
      </div>

      <div className="stat-card">
        <p>Cloud Services</p>
        <h2>{focusServices.length}</h2>
        <small>Available in normalized data</small>
      </div>
    </div>

    <div className="panel billing-panel">

      <div className="billing-heading">
        <div>
          <h2>FOCUS Billing Explorer</h2>
          <p className="muted">
            Explore normalized cloud billing records.
          </p>
        </div>

        <button
          onClick={exportFocusCSV}
          disabled={filteredFocusRecords.length === 0}
        >
          Export CSV
        </button>
      </div>

      <div className="billing-filters">

        <input
          type="text"
          placeholder="Search provider, service or resource..."
          value={focusSearch}
          onChange={(e) => setFocusSearch(e.target.value)}
        />

        <select
          value={focusProvider}
          onChange={(e) => setFocusProvider(e.target.value)}
        >
          <option value="All">All Providers</option>
          {focusProviders.map((item) => (
            <option key={item} value={item}>{item}</option>
          ))}
        </select>

        <select
          value={focusService}
          onChange={(e) => setFocusService(e.target.value)}
        >
          <option value="All">All Services</option>
          {focusServices.map((item) => (
            <option key={item} value={item}>{item}</option>
          ))}
        </select>

        <button
          onClick={() => {
            setFocusSearch('')
            setFocusProvider('All')
            setFocusService('All')
          }}
        >
          Reset
        </button>

      </div>

      {focusLoading ? (
        <p>Loading normalized FOCUS records...</p>
      ) : focusError ? (
        <p className="error-message">
          FOCUS data error: {focusError}
        </p>
      ) : filteredFocusRecords.length === 0 ? (
        <div className="empty-state">
          <h3>No FOCUS records found</h3>
          <p>Upload billing data or change your filters.</p>
        </div>
      ) : (

        <div className="table-container focus-table-container">
          <table className="billing-table">
            <thead>
              <tr>
                <th>Provider</th>
                <th>Service</th>
                <th>Resource</th>
                <th>Billed Cost</th>
                <th>Currency</th>
                <th>Charge Period Start</th>
                <th>Charge Period End</th>
                <th>Department</th>
                <th>Project</th>
              </tr>
            </thead>

            <tbody>
              {filteredFocusRecords.map((record) => (
                <tr key={record.id}>
                  <td>{record.provider_name}</td>
                  <td>{record.service_name}</td>
                  <td>{record.resource_name}</td>
                  <td className="cost-value">
                    {formatCurrency(record.billed_cost)}
                  </td>
                  <td>{record.billing_currency}</td>
                  <td>{record.charge_period_start}</td>
                  <td>{record.charge_period_end}</td>
                  <td>{record.department}</td>
                  <td>{record.project}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      )}

      <p className="data-note">
        These records are retrieved from the separately stored
        FOCUS billing table in DuckDB. The current normalizer
        implements an initial FOCUS-aligned mapping, not full
        FOCUS specification conformance.
      </p>

    </div>
  </section>
)}

        {/* FOOTER */}
        <footer>
          FinOpsFlow © 2026 · Cloud Cost Intelligence Platform
        </footer>

      </main>
    </div>
  )
}

export default App
