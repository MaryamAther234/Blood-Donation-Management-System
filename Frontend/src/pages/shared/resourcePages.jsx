import {
  donationsResource,
  hospitalsResource,
  recipientsResource,
  requestsResource,
  staffResource,
  testsResource,
  transfusionsResource,
} from '../../constants/resources'
import CrudRecordsPage from './CrudRecordsPage'
import DonorSqlRecordsPage from './DonorSqlRecordsPage'
import InventorySqlRecordsPage from './InventorySqlRecordsPage'

export function DonorsRecordsPage() {
  return <DonorSqlRecordsPage />
}

export function InventoryRecordsPage() {
  return <InventorySqlRecordsPage />
}

export function RequestsRecordsPage() {
  return <CrudRecordsPage resource={requestsResource} />
}

export function RecipientsRecordsPage() {
  return <CrudRecordsPage resource={recipientsResource} />
}

export function StaffRecordsPage() {
  return <CrudRecordsPage resource={staffResource} />
}

export function HospitalsRecordsPage() {
  return <CrudRecordsPage resource={hospitalsResource} />
}

export function DonationsRecordsPage() {
  return <CrudRecordsPage resource={donationsResource} />
}

export function TestsRecordsPage() {
  return <CrudRecordsPage resource={testsResource} />
}

export function TransfusionsRecordsPage() {
  return <CrudRecordsPage resource={transfusionsResource} />
}
