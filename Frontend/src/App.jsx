import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import ProtectedRoute from './components/auth/ProtectedRoute'
import DashboardLayout from './components/layout/DashboardLayout'
import { AuthProvider } from './context/AuthContext'
import { FeedbackProvider } from './context/FeedbackContext'
import { ROLES } from './constants/roles'
import LandingPage from './pages/LandingPage'
import LoginPage from './pages/LoginPage'
import ManagerDashboard from './pages/manager/ManagerDashboard'
import NurseDashboard from './pages/nurse/NurseDashboard'
import LabDashboard from './pages/lab/LabDashboard'
import ReceptionistDashboard from './pages/receptionist/ReceptionistDashboard'
import ManagerReportsPage from './pages/manager/ManagerReportsPage'
import ActivityReportsPage from './pages/shared/ActivityReportsPage'
import {
  DonationsRecordsPage,
  DonorsRecordsPage,
  HospitalsRecordsPage,
  InventoryRecordsPage,
  RecipientsRecordsPage,
  RequestsRecordsPage,
  StaffRecordsPage,
  TestsRecordsPage,
  TransfusionsRecordsPage,
} from './pages/shared/resourcePages'

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />

      <Route element={<ProtectedRoute allowedRoles={[ROLES.MANAGER]} />}>
        <Route path="/manager" element={<DashboardLayout />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<ManagerDashboard />} />
          <Route path="staff" element={<StaffRecordsPage />} />
          <Route path="hospitals" element={<HospitalsRecordsPage />} />
          <Route path="inventory" element={<InventoryRecordsPage />} />
          <Route path="requests" element={<RequestsRecordsPage />} />
          <Route path="reports" element={<ManagerReportsPage />} />
          <Route path="activity-reports" element={<ActivityReportsPage />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute allowedRoles={[ROLES.NURSE]} />}>
        <Route path="/nurse" element={<DashboardLayout />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<NurseDashboard />} />
          <Route path="donors" element={<DonorsRecordsPage />} />
          <Route path="donations" element={<DonationsRecordsPage />} />
          <Route path="transfusions" element={<TransfusionsRecordsPage />} />
          <Route path="requests" element={<RequestsRecordsPage />} />
          <Route path="activity-reports" element={<ActivityReportsPage />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute allowedRoles={[ROLES.LAB]} />}>
        <Route path="/lab" element={<DashboardLayout />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<LabDashboard />} />
          <Route path="units" element={<InventoryRecordsPage />} />
          <Route path="tests" element={<TestsRecordsPage />} />
          <Route path="inventory" element={<InventoryRecordsPage />} />
          <Route path="activity-reports" element={<ActivityReportsPage />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute allowedRoles={[ROLES.RECEPTIONIST]} />}>
        <Route path="/receptionist" element={<DashboardLayout />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<ReceptionistDashboard />} />
          <Route path="donors" element={<DonorsRecordsPage />} />
          <Route path="recipients" element={<RecipientsRecordsPage />} />
          <Route path="requests" element={<RequestsRecordsPage />} />
          <Route path="hospitals" element={<HospitalsRecordsPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

function App() {
  return (
    <AuthProvider>
      <FeedbackProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </FeedbackProvider>
    </AuthProvider>
  )
}

export default App
