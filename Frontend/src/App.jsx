
import { useEffect, useState } from 'react'
import './App.css'

function App() {
  const [donors, setDonors] = useState([])
  const [bloodUnits, setBloodUnits] = useState([])
  const [bloodRequests, setBloodRequests] = useState([])
  const [activePage, setActivePage] = useState('Dashboard')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([
      fetch('http://localhost:5000/api/donors').then(response => {
        if (!response.ok) throw new Error('Donors API failed')
        return response.json()
      }),

      fetch('http://localhost:5000/api/blood-units').then(response => {
        if (!response.ok) throw new Error('Blood Units API failed')
        return response.json()
      }),

      fetch('http://localhost:5000/api/blood-requests').then(response => {
        if (!response.ok) throw new Error('Blood Requests API failed')
        return response.json()
      })
    ])
      .then(([donorData, unitData, requestData]) => {
        setDonors(donorData)
        setBloodUnits(unitData)
        setBloodRequests(requestData)
      })
      .catch(() => {
        setError('Could not connect to one or more APIs.')
      })
      .finally(() => {
        setLoading(false)
      })
  }, [])

  return (
    <div className="dashboard">
      <aside className="sidebar">
        <h2>🩸 Blood Bank</h2>

        <nav>
          <a href="#" onClick={() => setActivePage('Dashboard')}>Dashboard</a>
          <a href="#" onClick={() => setActivePage('Donors')}>Donors</a>
          <a href="#" onClick={() => setActivePage('Blood Inventory')}>Blood Inventory</a>
          <a href="#" onClick={() => setActivePage('Blood Requests')}>Blood Requests</a>
          <a href="#" onClick={() => setActivePage('Recipients')}>Recipients</a>
        </nav>
      </aside>

      <main className="main-content">
        <header>
          <div>
            <h1>
              {activePage === 'Dashboard'
                ? 'Blood Donation Management System'
                : activePage}
            </h1>
            <p>Welcome to your blood bank dashboard</p>
          </div>
        </header>

        {activePage === 'Dashboard' && (
          <section className="stats">
            <div className="stat-card">
              <h3>Total Donors</h3>
              <h2>{donors.length}</h2>
            </div>

            <div className="stat-card">
              <h3>Total Blood Units</h3>
              <h2>{bloodUnits.length}</h2>
            </div>

            <div className="stat-card">
              <h3>Total Blood Requests</h3>
              <h2>{bloodRequests.length}</h2>
            </div>
          </section>
        )}

        {activePage === 'Donors' && (
          <section className="donor-section">
            <h2>Donor Records</h2>

            {loading && <p>Loading donors...</p>}
            {error && <p>{error}</p>}

            {!loading && !error && (
              <table>
                <thead>
                  <tr>
                    <th>Donor ID</th>
                    <th>Name</th>
                    <th>Date of Birth</th>
                    <th>Gender</th>
                    <th>Blood Group</th>
                  </tr>
                </thead>

                <tbody>
                  {donors.map(donor => (
                    <tr key={donor.Donor_ID}>
                      <td>{donor.Donor_ID}</td>
                      <td>{donor.Name}</td>
                      <td>{donor.DOB?.slice(0, 10)}</td>
                      <td>{donor.Gender}</td>
                      <td>{donor.Blood_Group}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>
        )}

        {activePage === 'Blood Inventory' && (
          <section className="donor-section">
            <h2>Blood Inventory Records</h2>

            {loading && <p>Loading blood inventory...</p>}
            {error && <p>{error}</p>}

            {!loading && !error && (
              <table>
                <thead>
                  <tr>
                    <th>Unit ID</th>
                    <th>Collection Date</th>
                    <th>Expiry Date</th>
                    <th>Volume (ml)</th>
                    <th>Status</th>
                    <th>Donation ID</th>
                    <th>Bank ID</th>
                  </tr>
                </thead>

                <tbody>
                  {bloodUnits.map(unit => (
                    <tr key={unit.Unit_ID}>
                      <td>{unit.Unit_ID}</td>
                      <td>{unit.Collection_Date?.slice(0, 10)}</td>
                      <td>{unit.Expiry_Date?.slice(0, 10)}</td>
                      <td>{unit.Volume_ml}</td>
                      <td>{unit.Status}</td>
                      <td>{unit.Donation_ID}</td>
                      <td>{unit.Bank_ID}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>
        )}

        {activePage === 'Blood Requests' && (
          <section className="donor-section">
            <h2>Blood Request Records</h2>

            {loading && <p>Loading blood requests...</p>}
            {error && <p>{error}</p>}

            {!loading && !error && (
              <table>
                <thead>
                  <tr>
                    <th>Request ID</th>
                    <th>Request Date</th>
                    <th>Status</th>
                    <th>Quantity (ml)</th>
                    <th>Blood Group</th>
                    <th>Recipient ID</th>
                    <th>Hospital ID</th>
                  </tr>
                </thead>

                <tbody>
                  {bloodRequests.map(request => (
                    <tr key={request.Request_ID}>
                      <td>{request.Request_ID}</td>
                      <td>{request.Request_Date?.slice(0, 10)}</td>
                      <td>{request.Status}</td>
                      <td>{request.Quantity}</td>
                      <td>{request.Blood_Group}</td>
                      <td>{request.Recipient_ID}</td>
                      <td>{request.Hospital_ID}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>
        )}

        {activePage === 'Recipients' && (
          <section className="donor-section">
            <h2>Recipients</h2>
            <p>This section will be developed next.</p>
          </section>
        )}
      </main>
    </div>
  )
}

export default App
