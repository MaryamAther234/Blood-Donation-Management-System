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

/** Demo accounts until Member 2 ships JWT login */
export const DEMO_USERS = [
  {
    email: 'manager@bloodbank.local',
    password: 'manager123',
    name: 'Ayesha Manager',
    role: ROLES.MANAGER,
  },
  {
    email: 'nurse@bloodbank.local',
    password: 'nurse123',
    name: 'Sara Nurse',
    role: ROLES.NURSE,
  },
  {
    email: 'lab@bloodbank.local',
    password: 'lab123',
    name: 'Omar Lab Tech',
    role: ROLES.LAB,
  },
  {
    email: 'reception@bloodbank.local',
    password: 'reception123',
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
  ],
  [ROLES.NURSE]: [
    { path: 'dashboard', label: 'Dashboard' },
    { path: 'donors', label: 'Donors' },
    { path: 'donations', label: 'Donations' },
    { path: 'transfusions', label: 'Transfusions' },
    { path: 'requests', label: 'Blood Requests' },
  ],
  [ROLES.LAB]: [
    { path: 'dashboard', label: 'Dashboard' },
    { path: 'units', label: 'Blood Units' },
    { path: 'tests', label: 'Blood Tests' },
    { path: 'inventory', label: 'Inventory View' },
  ],
  [ROLES.RECEPTIONIST]: [
    { path: 'dashboard', label: 'Dashboard' },
    { path: 'donors', label: 'Donors' },
    { path: 'recipients', label: 'Recipients' },
    { path: 'requests', label: 'Blood Requests' },
    { path: 'hospitals', label: 'Hospitals' },
  ],
}
