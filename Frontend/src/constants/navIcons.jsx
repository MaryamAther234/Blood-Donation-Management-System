const icons = {
  dashboard: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 4h7v7H4V4zm9 0h7v5h-7V4zM4 13h7v7H4v-7zm9 3h7v4h-7v-4z" />
    </svg>
  ),
  staff: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 12a4 4 0 1 0-4-4 4 4 0 0 0 4 4zm0 2c-4 0-8 2-8 4v2h16v-2c0-2-4-4-8-4z" />
    </svg>
  ),
  hospitals: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v4h2a2 2 0 0 1 2 2v10H4zm6-12h2v2h2v2h-2v2h-2v-2H8v-2h2V9z" />
    </svg>
  ),
  inventory: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 7h16v13H4V7zm2-3h12l1 3H5l1-3zm6 7a3 3 0 1 1 0 6 3 3 0 0 1 0-6z" />
    </svg>
  ),
  requests: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 4h14v16H5V4zm3 3v2h8V7H8zm0 4v2h8v-2H8zm0 4v2h5v-2H8z" />
    </svg>
  ),
  reports: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 19h14v2H5v-2zM7 17V9h2v8H7zm4 0V5h2v12h-2zm4 0v-6h2v6h-2z" />
    </svg>
  ),
  'activity-reports': (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M2 11h5l3-8 4 13 2-5h6v2h-4.600L14 22 10 9l-1.600 4H2v-2z" />
    </svg>
  ),
  donors: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 21s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.5-7 10-7 10z" />
    </svg>
  ),
  donations: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7 3h10v4H7V3zm-2 6h14v12H5V9zm5 3v6h4v-6h-4z" />
    </svg>
  ),
  transfusions: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M11 2h2v8h3l-4 7-4-7h3V2zm-6 18h14v2H5v-2z" />
    </svg>
  ),
  units: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M8 2h8l1 4H7l1-4zm-2 6h12v14H6V8zm4 3v8h2v-8h-2zm4 0v8h2v-8h-2z" />
    </svg>
  ),
  tests: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M9 2h6v2h-1v5.6l5 8.4H5l5-8.4V4H9V2zm1.8 10.2L9.2 15h5.6l-1.6-2.8H10.8z" />
    </svg>
  ),
  recipients: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 12a4 4 0 1 0-4-4 4 4 0 0 0 4 4zm-7 9v-1c0-2.5 3.1-4 7-4s7 1.5 7 4v1H5z" />
    </svg>
  ),
}

export function NavIcon({ name }) {
  return <span className="nav-icon">{icons[name] || icons.dashboard}</span>
}
