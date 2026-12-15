const BASE_URL = 'http://localhost:5000/api'

async function request(path) {
  const response = await fetch(`${BASE_URL}${path}`)
  if (!response.ok) {
    throw new Error(`Request failed: ${path}`)
  }
  return response.json()
}

export function fetchDonors() {
  return request('/donors')
}

export function fetchBloodUnits() {
  return request('/blood-units')
}

export function fetchBloodRequests() {
  return request('/blood-requests')
}

export function fetchRecipients() {
  return request('/recipients')
}

export function fetchStaff() {
  return request('/staff')
}

export function fetchHospitals() {
  return request('/hospitals')
}

export function fetchDonations() {
  return request('/donations')
}

export function fetchBloodTests() {
  return request('/blood-tests')
}

export function fetchTransfusions() {
  return request('/transfusions')
}

export { BASE_URL }
