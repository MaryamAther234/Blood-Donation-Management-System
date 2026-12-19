// Tone of every unit status, request status and test result
const TONES = {
  Available: 'good',
  Approved: 'good',
  Fulfilled: 'done',
  Passed: 'good',
  Negative: 'good',
  'Non-Reactive': 'good',
  Reserved: 'wait',
  Pending: 'wait',
  Issued: 'done',
  Cancelled: 'off',
  Discarded: 'off',
  Expired: 'bad',
  Rejected: 'bad',
  Failed: 'bad',
  Positive: 'bad',
  Reactive: 'bad',
}

export function toneOf(status) {
  return TONES[status] || 'off'
}
