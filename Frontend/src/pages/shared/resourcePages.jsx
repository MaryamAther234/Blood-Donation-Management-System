import {
  donationsResource,
  donorsResource,
  hospitalsResource,
  inventoryResource,
  recipientsResource,
  requestsResource,
  staffResource,
  testsResource,
  transfusionsResource,
} from '../../constants/resources'
import CrudRecordsPage from './CrudRecordsPage'

export function DonorsRecordsPage() {
  return <CrudRecordsPage resource={donorsResource} />
}

export function InventoryRecordsPage() {
  return <CrudRecordsPage resource={inventoryResource} />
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
