import { useApiList } from '../../hooks/useApiList'
import {
  fetchBloodRequests,
  fetchBloodTests,
  fetchBloodUnits,
  fetchDonations,
  fetchDonors,
  fetchHospitals,
  fetchRecipients,
  fetchStaff,
  fetchTransfusions,
} from '../../services/api'
import RecordsPage from './RecordsPage'

const dateCell = (value) => value?.slice?.(0, 10) ?? value

export function DonorsRecordsPage() {
  const { data, loading, error } = useApiList(fetchDonors)
  return (
    <RecordsPage
      title="Donor Records"
      loading={loading}
      error={error}
      rows={data}
      rowKey={(row) => row.Donor_ID}
      columns={[
        { key: 'Donor_ID', label: 'Donor ID' },
        { key: 'Name', label: 'Name' },
        { key: 'DOB', label: 'Date of Birth', render: (row) => dateCell(row.DOB) },
        { key: 'Gender', label: 'Gender' },
        { key: 'Blood_Group', label: 'Blood Group' },
      ]}
    />
  )
}

export function InventoryRecordsPage() {
  const { data, loading, error } = useApiList(fetchBloodUnits)
  return (
    <RecordsPage
      title="Blood Inventory"
      loading={loading}
      error={error}
      rows={data}
      rowKey={(row) => row.Unit_ID}
      columns={[
        { key: 'Unit_ID', label: 'Unit ID' },
        {
          key: 'Collection_Date',
          label: 'Collection Date',
          render: (row) => dateCell(row.Collection_Date),
        },
        {
          key: 'Expiry_Date',
          label: 'Expiry Date',
          render: (row) => dateCell(row.Expiry_Date),
        },
        { key: 'Volume_ml', label: 'Volume (ml)' },
        { key: 'Status', label: 'Status' },
        { key: 'Donation_ID', label: 'Donation ID' },
        { key: 'Bank_ID', label: 'Bank ID' },
      ]}
    />
  )
}

export function RequestsRecordsPage() {
  const { data, loading, error } = useApiList(fetchBloodRequests)
  return (
    <RecordsPage
      title="Blood Requests"
      loading={loading}
      error={error}
      rows={data}
      rowKey={(row) => row.Request_ID}
      columns={[
        { key: 'Request_ID', label: 'Request ID' },
        {
          key: 'Request_Date',
          label: 'Request Date',
          render: (row) => dateCell(row.Request_Date),
        },
        { key: 'Status', label: 'Status' },
        { key: 'Quantity', label: 'Quantity (ml)' },
        { key: 'Blood_Group', label: 'Blood Group' },
        { key: 'Recipient_ID', label: 'Recipient ID' },
        { key: 'Hospital_ID', label: 'Hospital ID' },
      ]}
    />
  )
}

export function RecipientsRecordsPage() {
  const { data, loading, error } = useApiList(fetchRecipients)
  return (
    <RecordsPage
      title="Recipient Records"
      loading={loading}
      error={error}
      rows={data}
      rowKey={(row) => row.Recipient_ID}
      columns={[
        { key: 'Recipient_ID', label: 'Recipient ID' },
        { key: 'Name', label: 'Name' },
        { key: 'Blood_Group', label: 'Blood Group' },
        { key: 'Phone', label: 'Phone' },
      ]}
    />
  )
}

export function StaffRecordsPage() {
  const { data, loading, error } = useApiList(fetchStaff)
  return (
    <RecordsPage
      title="Staff Records"
      loading={loading}
      error={error}
      rows={data}
      rowKey={(row) => row.Staff_ID}
      columns={[
        { key: 'Staff_ID', label: 'Staff ID' },
        { key: 'Name', label: 'Name' },
        { key: 'Role', label: 'Role' },
        { key: 'Supervisor_ID', label: 'Supervisor ID' },
      ]}
    />
  )
}

export function HospitalsRecordsPage() {
  const { data, loading, error } = useApiList(fetchHospitals)
  return (
    <RecordsPage
      title="Hospital Records"
      loading={loading}
      error={error}
      rows={data}
      rowKey={(row) => row.Hospital_ID}
      columns={[
        { key: 'Hospital_ID', label: 'Hospital ID' },
        { key: 'Hospital_Name', label: 'Name' },
        { key: 'Address', label: 'Address' },
        { key: 'Phone', label: 'Phone' },
      ]}
    />
  )
}

export function DonationsRecordsPage() {
  const { data, loading, error } = useApiList(fetchDonations)
  return (
    <RecordsPage
      title="Donation Records"
      loading={loading}
      error={error}
      rows={data}
      rowKey={(row) => row.Donation_ID}
      columns={[
        { key: 'Donation_ID', label: 'Donation ID' },
        {
          key: 'Donation_Date',
          label: 'Donation Date',
          render: (row) => dateCell(row.Donation_Date),
        },
        { key: 'Quantity', label: 'Quantity' },
        { key: 'Donor_ID', label: 'Donor ID' },
        { key: 'Donor_Name', label: 'Donor Name' },
      ]}
    />
  )
}

export function TestsRecordsPage() {
  const { data, loading, error } = useApiList(fetchBloodTests)
  return (
    <RecordsPage
      title="Blood Test Records"
      loading={loading}
      error={error}
      rows={data}
      rowKey={(row) => row.Test_ID}
      columns={[
        { key: 'Test_ID', label: 'Test ID' },
        { key: 'Test_Type', label: 'Test Type' },
        {
          key: 'Test_Date',
          label: 'Test Date',
          render: (row) => dateCell(row.Test_Date),
        },
        { key: 'Result', label: 'Result' },
        { key: 'Unit_ID', label: 'Unit ID' },
        { key: 'Staff_ID', label: 'Staff ID' },
      ]}
    />
  )
}

export function TransfusionsRecordsPage() {
  const { data, loading, error } = useApiList(fetchTransfusions)
  return (
    <RecordsPage
      title="Transfusion Records"
      loading={loading}
      error={error}
      rows={data}
      rowKey={(row) => row.Transfusion_ID}
      columns={[
        { key: 'Transfusion_ID', label: 'Transfusion ID' },
        {
          key: 'Transfusion_Date',
          label: 'Transfusion Date',
          render: (row) => dateCell(row.Transfusion_Date),
        },
        { key: 'Quantity', label: 'Quantity' },
        { key: 'Recipient_ID', label: 'Recipient ID' },
        { key: 'Request_ID', label: 'Request ID' },
      ]}
    />
  )
}
