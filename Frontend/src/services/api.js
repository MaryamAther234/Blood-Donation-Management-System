const BASE_URL = 'http://localhost:5000/api'

async function parseResponse(response) {
  const text = await response.text()
  let data = text
  try {
    data = text ? JSON.parse(text) : null
  } catch {
    // Backend often returns plain text for mutations
  }

  if (!response.ok) {
    const message =
      typeof data === 'string' && data
        ? data
        : data?.error || data?.message || `Request failed (${response.status})`
    throw new Error(message)
  }

  return data
}

function toQuery(params = {}) {
  const query = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      query.set(key, value)
    }
  })
  const text = query.toString()
  return text ? `?${text}` : ''
}

const STORAGE_KEY = 'bdms_auth_user'

// The login token is saved together with the user (see AuthContext)
function getToken() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw).token || null : null
  } catch {
    return null
  }
}

async function request(path, options = {}) {
  const token = getToken()
  const response = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  })

  // Token expired or no longer valid -> clear the session and go to login
  if (response.status === 401 && token) {
    localStorage.removeItem(STORAGE_KEY)
    window.location.assign('/login')
  }

  return parseResponse(response)
}

function get(path) {
  return request(path)
}

function post(path, body) {
  return request(path, { method: 'POST', body: JSON.stringify(body) })
}

function put(path, body) {
  return request(path, { method: 'PUT', body: JSON.stringify(body) })
}

function del(path) {
  return request(path, { method: 'DELETE' })
}

/** Authentication */
export function loginRequest(username, password) {
  return post('/users/login', { Username: username, Password: password })
}

export function fetchDonors() {
  return get('/donors')
}

export function createDonor(body) {
  return post('/donors', body)
}

export function updateDonor(id, body) {
  return put(`/donors/${id}`, body)
}

export function deleteDonor(id) {
  return del(`/donors/${id}`)
}

export function fetchBloodUnits() {
  return get('/blood-units')
}

export function fetchBloodUnit(id) {
  return get(`/blood-units/${id}`)
}

export function createBloodUnit(body) {
  return post('/blood-units', body)
}

export function updateBloodUnit(id, body) {
  return put(`/blood-units/${id}`, body)
}

export function deleteBloodUnit(id) {
  return del(`/blood-units/${id}`)
}

export function fetchBloodRequests(params) {
  return get(`/blood-requests${toQuery(params)}`)
}

export function createBloodRequest(body) {
  return post('/blood-requests', body)
}

export function updateBloodRequest(id, body) {
  return put(`/blood-requests/${id}`, body)
}

export function deleteBloodRequest(id) {
  return del(`/blood-requests/${id}`)
}

export function fetchRecipients(params) {
  return get(`/recipients${toQuery(params)}`)
}

export function createRecipient(body) {
  return post('/recipients', body)
}

export function updateRecipient(id, body) {
  return put(`/recipients/${id}`, body)
}

export function deleteRecipient(id) {
  return del(`/recipients/${id}`)
}

export function fetchStaff(params) {
  return get(`/staff${toQuery(params)}`)
}

export function createStaff(body) {
  return post('/staff', body)
}

/** Manager: create Staff + role row + Users login in one step */
export function onboardStaff(body) {
  return post('/staff/onboard', body)
}

export function updateStaff(id, body) {
  return put(`/staff/${id}`, body)
}

export function deleteStaff(id) {
  return del(`/staff/${id}`)
}

export function fetchHospitals(params) {
  return get(`/hospitals${toQuery(params)}`)
}

export function createHospital(body) {
  return post('/hospitals', body)
}

export function updateHospital(id, body) {
  return put(`/hospitals/${id}`, body)
}

export function deleteHospital(id) {
  return del(`/hospitals/${id}`)
}

export function fetchDonations(params) {
  return get(`/donations${toQuery(params)}`)
}

export function createDonation(body) {
  return post('/donations', body)
}

export function updateDonation(id, body) {
  return put(`/donations/${id}`, body)
}

export function deleteDonation(id) {
  return del(`/donations/${id}`)
}

export function fetchBloodTests(params) {
  return get(`/blood-tests${toQuery(params)}`)
}

export function createBloodTest(body) {
  return post('/blood-tests', body)
}

export function updateBloodTest(id, body) {
  return put(`/blood-tests/${id}`, body)
}

export function deleteBloodTest(id) {
  return del(`/blood-tests/${id}`)
}

export function fetchTransfusions(params) {
  return get(`/transfusions${toQuery(params)}`)
}

export function createTransfusion(body) {
  return post('/transfusions', body)
}

export function updateTransfusion(id, body) {
  return put(`/transfusions/${id}`, body)
}

export function deleteTransfusion(id) {
  return del(`/transfusions/${id}`)
}

/** SQL stored procedures */
export function searchDonorsSql({ bloodGroup, name } = {}) {
  return get(`/procedures/search-donors${toQuery({ bloodGroup, name })}`)
}

export function searchBloodInventorySql({ bloodGroup, status, bankId } = {}) {
  return get(
    `/procedures/blood-inventory${toQuery({ bloodGroup, status, bankId })}`,
  )
}

export function fetchWeeklyDonationReport({ startDate, endDate }) {
  return get(
    `/procedures/reports/weekly-donations${toQuery({ startDate, endDate })}`,
  )
}

export function fetchMonthlyDonationReport({ startDate, endDate }) {
  return get(
    `/procedures/reports/monthly-donations${toQuery({ startDate, endDate })}`,
  )
}

export function fetchTransfusionReport({ startDate, endDate }) {
  return get(`/procedures/reports/transfusions${toQuery({ startDate, endDate })}`)
}

/** SQL views */
export function fetchSubqueryInsight(name, params = {}) {
  return get(`/subqueries/${encodeURIComponent(name)}${toQuery(params)}`)
}

export function fetchViewBloodInventory() {
  return get('/views/blood-inventory')
}

export function fetchViewDonorDonationHistory() {
  return get('/views/donor-donation-history')
}

/** Manager: restore every table to the captured original snapshot */
export function resetDatabase() {
  return post('/admin/reset-database', {})
}

export { BASE_URL }
