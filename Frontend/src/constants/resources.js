import {
  BLOOD_GROUPS,
  GENDERS,
  REQUEST_STATUSES,
  STAFF_ROLES,
  TEST_RESULTS,
  UNIT_STATUSES,
} from './options'
import {
  ADDRESS,
  DONOR_AGE,
  ID_RULE,
  PERSON_NAME,
  PHONE,
  PK_PHONE,
  PLACE_NAME,
  RECORD_WINDOW_DAYS,
  SHELF_LIFE_DAYS,
  UNIT_VOLUME,
  USERNAME,
} from './fieldRules'
import { addDays, addYears, isRealDate, todayText } from '../utils/validation'
import {
  createBloodRequest,
  createBloodTest,
  createBloodUnit,
  createDonation,
  createDonor,
  createHospital,
  createRecipient,
  createTransfusion,
  onboardStaff,
  deleteBloodRequest,
  deleteBloodTest,
  deleteBloodUnit,
  deleteDonation,
  deleteDonor,
  deleteHospital,
  deleteRecipient,
  deleteStaff,
  deleteTransfusion,
  fetchBloodRequests,
  fetchBloodTests,
  fetchBloodUnits,
  fetchDonations,
  fetchDonors,
  fetchHospitals,
  fetchRecipients,
  fetchStaff,
  fetchTransfusions,
  updateBloodRequest,
  updateBloodTest,
  updateBloodUnit,
  updateDonation,
  updateDonor,
  updateHospital,
  updateRecipient,
  updateStaff,
  updateTransfusion,
} from '../services/api'

const dateCell = (value) => value?.slice?.(0, 10) ?? value

// ---- Date limits, recomputed from today every time the form opens ----
// Record dates (donation, collection, request, test, transfusion): last 1 year, not future
const RECENT_DATE = {
  notFuture: true,
  range: () => {
    const today = todayText()
    return { min: addDays(today, -RECORD_WINDOW_DAYS), max: today }
  },
  rangeMessage: (min, max) => `Date must be between ${min} and today (${max}).`,
}

// Date of birth: donor must be 18-65 years old today
const BIRTH_DATE = {
  notFuture: true,
  age: DONOR_AGE,
  range: () => {
    const today = todayText()
    return {
      min: addDays(addYears(today, -(DONOR_AGE.max + 1)), 1),
      max: addYears(today, -DONOR_AGE.min),
    }
  },
}

// Expiry: 1 to 42 days after the collection date
const EXPIRY_DATE = {
  dependsOn: ['Collection_Date'],
  range: (values) => {
    const collected = values?.Collection_Date
    if (collected && isRealDate(collected)) {
      return { min: addDays(collected, 1), max: addDays(collected, SHELF_LIFE_DAYS) }
    }
    const today = todayText()
    return { min: addDays(today, -RECORD_WINDOW_DAYS + 1), max: addDays(today, SHELF_LIFE_DAYS) }
  },
  rangeMessage: (min, max, values) =>
    values?.Collection_Date && isRealDate(values.Collection_Date)
      ? `Expiry must be 1-${SHELF_LIFE_DAYS} days after collection (${min} to ${max}).`
      : `Expiry date must be between ${min} and ${max}.`,
  hint: `Filled in as collection + ${SHELF_LIFE_DAYS} days. You can pick an earlier date.`,
}

// Typing a collection date fills the expiry (unless the user already chose their own)
const fillExpiry = (next, prev) => {
  if (!isRealDate(next.Collection_Date)) return null
  const previousAuto = isRealDate(prev.Collection_Date)
    ? addDays(prev.Collection_Date, SHELF_LIFE_DAYS)
    : null
  if (!next.Expiry_Date || next.Expiry_Date === previousAuto) {
    return { Expiry_Date: addDays(next.Collection_Date, SHELF_LIFE_DAYS) }
  }
  return null
}

export const donorsResource = {
  title: 'Donor Records',
  idKey: 'Donor_ID',
  fetchList: fetchDonors,
  createRecord: createDonor,
  updateRecord: updateDonor,
  deleteRecord: deleteDonor,
  searchKeys: ['Donor_ID', 'Name', 'Blood_Group', 'Gender'],
  filter: { key: 'Blood_Group', label: 'Blood Group', options: BLOOD_GROUPS },
  addLabel: 'Add donor',
  columns: [
    { key: 'Donor_ID', label: 'Donor ID' },
    { key: 'Name', label: 'Name' },
    { key: 'DOB', label: 'Date of Birth', render: (row) => dateCell(row.DOB) },
    { key: 'Gender', label: 'Gender' },
    { key: 'Blood_Group', label: 'Blood Group' },
  ],
  fields: [
    { name: 'Donor_ID', label: 'Donor ID', type: 'text', required: true, createOnly: true, maxLength: 10, ...ID_RULE },
    { name: 'Name', label: 'Name', type: 'text', required: true, ...PERSON_NAME },
    { name: 'DOB', label: 'Date of Birth', type: 'date', required: true, ...BIRTH_DATE },
    { name: 'Gender', label: 'Gender', type: 'select', options: GENDERS, required: true },
    { name: 'Blood_Group', label: 'Blood Group', type: 'select', options: BLOOD_GROUPS, required: true },
  ],
}

export const inventoryResource = {
  title: 'Blood Inventory',
  idKey: 'Unit_ID',
  fetchList: fetchBloodUnits,
  createRecord: createBloodUnit,
  updateRecord: updateBloodUnit,
  deleteRecord: deleteBloodUnit,
  searchKeys: ['Unit_ID', 'Status', 'Donation_ID', 'Bank_ID'],
  filter: { key: 'Status', label: 'Status', options: UNIT_STATUSES },
  addLabel: 'Add unit',
  columns: [
    { key: 'Unit_ID', label: 'Unit ID' },
    { key: 'Collection_Date', label: 'Collection Date', render: (row) => dateCell(row.Collection_Date) },
    { key: 'Expiry_Date', label: 'Expiry Date', render: (row) => dateCell(row.Expiry_Date) },
    { key: 'Volume_ml', label: 'Volume (ml)' },
    { key: 'Status', label: 'Status' },
    { key: 'Donation_ID', label: 'Donation ID' },
    { key: 'Bank_ID', label: 'Bank ID' },
  ],
  fields: [
    { name: 'Unit_ID', label: 'Unit ID', type: 'text', required: true, createOnly: true, maxLength: 10, ...ID_RULE },
    { name: 'Collection_Date', label: 'Collection Date', type: 'date', required: true, ...RECENT_DATE, fill: fillExpiry },
    { name: 'Expiry_Date', label: 'Expiry Date', type: 'date', required: true, ...EXPIRY_DATE },
    {
      name: 'Volume_ml',
      label: 'Volume (ml)',
      type: 'number',
      required: true,
      min: UNIT_VOLUME.step,
      max: UNIT_VOLUME.max,
      step: UNIT_VOLUME.step,
      multipleOf: UNIT_VOLUME.step,
      hint: `One bag = ${UNIT_VOLUME.step} ml, so ${UNIT_VOLUME.step} or ${UNIT_VOLUME.max}.`,
    },
    { name: 'Status', label: 'Status', type: 'select', options: UNIT_STATUSES, required: true },
    { name: 'Donation_ID', label: 'Donation ID', type: 'text', required: true, maxLength: 10, ...ID_RULE },
    // Not stored in Blood_Unit: the backend checks it against the donor of this donation
    {
      name: 'Blood_Group',
      label: 'Blood Group',
      type: 'select',
      options: BLOOD_GROUPS,
      required: true,
      hint: "Must match the blood group of this donation's donor.",
    },
    { name: 'Bank_ID', label: 'Bank ID', type: 'text', required: true, maxLength: 10, ...ID_RULE },
  ],
}

export const requestsResource = {
  title: 'Blood Requests',
  idKey: 'Request_ID',
  fetchList: fetchBloodRequests,
  createRecord: createBloodRequest,
  updateRecord: updateBloodRequest,
  deleteRecord: deleteBloodRequest,
  searchKeys: ['Request_ID', 'Status', 'Blood_Group', 'Recipient_ID', 'Hospital_ID'],
  filter: { key: 'Status', label: 'Status', options: REQUEST_STATUSES },
  addLabel: 'Add request',
  columns: [
    { key: 'Request_ID', label: 'Request ID' },
    { key: 'Request_Date', label: 'Request Date', render: (row) => dateCell(row.Request_Date) },
    { key: 'Status', label: 'Status' },
    { key: 'Quantity', label: 'Quantity (ml)' },
    { key: 'Blood_Group', label: 'Blood Group' },
    { key: 'Recipient_ID', label: 'Recipient ID' },
    { key: 'Hospital_ID', label: 'Hospital ID' },
  ],
  fields: [
    { name: 'Request_ID', label: 'Request ID', type: 'text', required: true, createOnly: true, maxLength: 10, ...ID_RULE },
    { name: 'Request_Date', label: 'Request Date', type: 'date', required: true, ...RECENT_DATE },
    { name: 'Status', label: 'Status', type: 'select', options: REQUEST_STATUSES, required: true },
    { name: 'Quantity', label: 'Quantity (ml)', type: 'number', required: true, min: 50, max: 10000 },
    { name: 'Blood_Group', label: 'Blood Group', type: 'select', options: BLOOD_GROUPS, required: true },
    { name: 'Recipient_ID', label: 'Recipient ID', type: 'text', required: true, maxLength: 10, ...ID_RULE },
    { name: 'Hospital_ID', label: 'Hospital ID', type: 'text', required: true, maxLength: 10, ...ID_RULE },
  ],
}

export const recipientsResource = {
  title: 'Recipient Records',
  idKey: 'Recipient_ID',
  fetchList: fetchRecipients,
  createRecord: createRecipient,
  updateRecord: updateRecipient,
  deleteRecord: deleteRecipient,
  searchKeys: ['Recipient_ID', 'Name', 'Phone', 'Blood_Group'],
  filter: { key: 'Blood_Group', label: 'Blood Group', options: BLOOD_GROUPS },
  addLabel: 'Add recipient',
  columns: [
    { key: 'Recipient_ID', label: 'Recipient ID' },
    { key: 'Name', label: 'Name' },
    { key: 'Blood_Group', label: 'Blood Group' },
    { key: 'Phone', label: 'Phone' },
  ],
  fields: [
    { name: 'Recipient_ID', label: 'Recipient ID', type: 'text', required: true, createOnly: true, maxLength: 10, ...ID_RULE },
    { name: 'Name', label: 'Name', type: 'text', required: true, ...PERSON_NAME },
    { name: 'Phone', label: 'Phone', type: 'tel', required: true, ...PK_PHONE },
    { name: 'Blood_Group', label: 'Blood Group', type: 'select', options: BLOOD_GROUPS, required: true },
  ],
}

export const staffResource = {
  title: 'Staff Records',
  idKey: 'Staff_ID',
  fetchList: fetchStaff,
  // Creates Staff + role table row + Users login (manager only)
  createRecord: onboardStaff,
  updateRecord: updateStaff,
  deleteRecord: deleteStaff,
  searchKeys: ['Staff_ID', 'Name', 'Role', 'Supervisor_ID'],
  filter: { key: 'Role', label: 'Role', options: STAFF_ROLES },
  addLabel: 'Add staff + login',
  columns: [
    { key: 'Staff_ID', label: 'Staff ID' },
    { key: 'Name', label: 'Name' },
    { key: 'Role', label: 'Role' },
    { key: 'Supervisor_ID', label: 'Supervisor ID' },
  ],
  fields: [
    { name: 'Staff_ID', label: 'Staff ID', type: 'text', required: true, createOnly: true, maxLength: 10, ...ID_RULE },
    { name: 'Name', label: 'Name', type: 'text', required: true, ...PERSON_NAME },
    { name: 'Role', label: 'Role', type: 'select', options: STAFF_ROLES, required: true },
    { name: 'Supervisor_ID', label: 'Supervisor ID', type: 'text', optional: true, maxLength: 10, ...ID_RULE },
    {
      name: 'Username',
      label: 'Login username',
      type: 'text',
      required: true,
      createOnly: true,
      maxLength: 50,
      ...USERNAME,
    },
    {
      name: 'Password',
      label: 'Login password',
      type: 'password',
      required: true,
      createOnly: true,
      validate: 'password',
      fullWidth: true,
      hint: 'Must match SQL password security rules before the account is created.',
    },
    {
      name: 'Role_Detail',
      label: 'Role detail (qualification / specialty / department)',
      type: 'text',
      optional: true,
      createOnly: true,
      ...PLACE_NAME,
    },
  ],
}

export const hospitalsResource = {
  title: 'Hospital Records',
  idKey: 'Hospital_ID',
  fetchList: fetchHospitals,
  createRecord: createHospital,
  updateRecord: updateHospital,
  deleteRecord: deleteHospital,
  searchKeys: ['Hospital_ID', 'Hospital_Name', 'Address', 'Phone'],
  addLabel: 'Add hospital',
  columns: [
    { key: 'Hospital_ID', label: 'Hospital ID' },
    { key: 'Hospital_Name', label: 'Name' },
    { key: 'Address', label: 'Address' },
    { key: 'Phone', label: 'Phone' },
  ],
  fields: [
    { name: 'Hospital_ID', label: 'Hospital ID', type: 'text', required: true, createOnly: true, maxLength: 10, ...ID_RULE },
    { name: 'Hospital_Name', label: 'Name', type: 'text', required: true, ...PLACE_NAME },
    { name: 'Address', label: 'Address', type: 'text', required: true, ...ADDRESS },
    { name: 'Phone', label: 'Phone', type: 'text', required: true, ...PHONE },
  ],
}

export const donationsResource = {
  title: 'Donation Records',
  idKey: 'Donation_ID',
  fetchList: fetchDonations,
  createRecord: createDonation,
  updateRecord: updateDonation,
  deleteRecord: deleteDonation,
  searchKeys: ['Donation_ID', 'Donor_ID', 'Donor_Name'],
  addLabel: 'Add donation',
  columns: [
    { key: 'Donation_ID', label: 'Donation ID' },
    { key: 'Donation_Date', label: 'Donation Date', render: (row) => dateCell(row.Donation_Date) },
    { key: 'Quantity', label: 'Quantity' },
    { key: 'Donor_ID', label: 'Donor ID' },
    { key: 'Donor_Name', label: 'Donor Name' },
  ],
  fields: [
    { name: 'Donation_ID', label: 'Donation ID', type: 'text', required: true, createOnly: true, maxLength: 10, ...ID_RULE },
    { name: 'Donation_Date', label: 'Donation Date', type: 'date', required: true, ...RECENT_DATE },
    { name: 'Quantity', label: 'Quantity (ml)', type: 'number', required: true, min: 50, max: 1000 },
    { name: 'Donor_ID', label: 'Donor ID', type: 'text', required: true, maxLength: 10, ...ID_RULE },
  ],
}

export const testsResource = {
  title: 'Blood Test Records',
  idKey: 'Test_ID',
  fetchList: fetchBloodTests,
  createRecord: createBloodTest,
  updateRecord: updateBloodTest,
  deleteRecord: deleteBloodTest,
  searchKeys: ['Test_ID', 'Test_Type', 'Result', 'Unit_ID', 'Staff_ID'],
  filter: {
    key: 'Result',
    label: 'Result',
    options: TEST_RESULTS,
  },
  addLabel: 'Add test',
  columns: [
    { key: 'Test_ID', label: 'Test ID' },
    { key: 'Test_Type', label: 'Test Type' },
    { key: 'Test_Date', label: 'Test Date', render: (row) => dateCell(row.Test_Date) },
    { key: 'Result', label: 'Result' },
    { key: 'Unit_ID', label: 'Unit ID' },
    { key: 'Staff_ID', label: 'Staff ID' },
  ],
  fields: [
    { name: 'Test_ID', label: 'Test ID', type: 'text', required: true, createOnly: true, maxLength: 10, ...ID_RULE },
    { name: 'Test_Date', label: 'Test Date', type: 'date', required: true, ...RECENT_DATE },
    { name: 'Test_Type', label: 'Test Type', type: 'text', required: true, ...PLACE_NAME },
    {
      name: 'Result',
      label: 'Result',
      type: 'select',
      options: TEST_RESULTS,
      required: true,
    },
    { name: 'Unit_ID', label: 'Unit ID', type: 'text', required: true, maxLength: 10, ...ID_RULE },
    { name: 'Staff_ID', label: 'Staff ID', type: 'text', required: true, maxLength: 10, ...ID_RULE },
  ],
}

export const transfusionsResource = {
  title: 'Transfusion Records',
  idKey: 'Transfusion_ID',
  fetchList: fetchTransfusions,
  createRecord: createTransfusion,
  updateRecord: updateTransfusion,
  deleteRecord: deleteTransfusion,
  searchKeys: ['Transfusion_ID', 'Request_ID', 'Recipient_ID'],
  addLabel: 'Add transfusion',
  columns: [
    { key: 'Transfusion_ID', label: 'Transfusion ID' },
    {
      key: 'Transfusion_Date',
      label: 'Transfusion Date',
      render: (row) => dateCell(row.Transfusion_Date),
    },
    { key: 'Quantity', label: 'Quantity' },
    { key: 'Recipient_ID', label: 'Recipient ID' },
    { key: 'Request_ID', label: 'Request ID' },
  ],
  fields: [
    {
      name: 'Transfusion_ID',
      label: 'Transfusion ID',
      type: 'text',
      required: true,
      createOnly: true,
      maxLength: 10, ...ID_RULE,
    },
    { name: 'Transfusion_Date', label: 'Transfusion Date', type: 'date', required: true, ...RECENT_DATE },
    { name: 'Request_ID', label: 'Request ID', type: 'text', required: true, maxLength: 10, ...ID_RULE },
  ],
}
