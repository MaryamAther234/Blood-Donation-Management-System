export const ROLES = {
  MANAGER: 'Manager',
  NURSE: 'Nurse',
  LAB: 'Lab Technician',
  RECEPTIONIST: 'Receptionist',
}

export const ROLE_HOME = {
  [ROLES.MANAGER]: '/manager',
  [ROLES.NURSE]: '/nurse',
  [ROLES.LAB]: '/lab',
  [ROLES.RECEPTIONIST]: '/receptionist',
}

/** Demo accounts (Users.Username from Backend/scripts/seedUsers.js) */
export const DEMO_USERS = [
  {
    username: 'manager@bloodbank.local',
    password: 'Manager@123',
    name: 'Ayesha Manager',
    role: ROLES.MANAGER,
  },
  {
    username: 'nurse@bloodbank.local',
    password: 'Nurse@1234',
    name: 'Sara Nurse',
    role: ROLES.NURSE,
  },
  {
    username: 'lab@bloodbank.local',
    password: 'LabTech@123',
    name: 'Omar Lab Tech',
    role: ROLES.LAB,
  },
  {
    username: 'reception@bloodbank.local',
    password: 'Reception@123',
    name: 'Hina Reception',
    role: ROLES.RECEPTIONIST,
  },
]

export const ROLE_NAV = {
  [ROLES.MANAGER]: [
    { path: 'dashboard', label: 'Dashboard' },
    { path: 'staff', label: 'Staff' },
    { path: 'hospitals', label: 'Hospitals' },
    { path: 'inventory', label: 'Blood Inventory' },
    { path: 'requests', label: 'Blood Requests' },
    { path: 'reports', label: 'Reports' },
    { path: 'activity-reports', label: 'Operations Reports' },
  ],
  [ROLES.NURSE]: [
    { path: 'dashboard', label: 'Dashboard' },
    { path: 'donors', label: 'Donors' },
    { path: 'donations', label: 'Donations' },
    { path: 'transfusions', label: 'Transfusions' },
    { path: 'requests', label: 'Blood Requests' },
    { path: 'activity-reports', label: 'Patient Care Reports' },
  ],
  [ROLES.LAB]: [
    { path: 'dashboard', label: 'Dashboard' },
    { path: 'units', label: 'Blood Units' },
    { path: 'tests', label: 'Blood Tests' },
    { path: 'inventory', label: 'Inventory View' },
    { path: 'activity-reports', label: 'Blood Safety Reports' },
  ],
  [ROLES.RECEPTIONIST]: [
    { path: 'dashboard', label: 'Dashboard' },
    { path: 'donors', label: 'Donors' },
    { path: 'recipients', label: 'Recipients' },
    { path: 'requests', label: 'Blood Requests' },
    { path: 'hospitals', label: 'Hospitals' },
  ],
}
