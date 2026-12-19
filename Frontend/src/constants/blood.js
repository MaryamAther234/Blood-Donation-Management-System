/** Blood group helpers shared by the bag drawings, chips and the landing page. */

// Standard blood label colours: A yellow, B pink, O blue, AB white
export function aboOf(group = '') {
  return String(group).replace(/[+-]/g, '').toUpperCase()
}

export function isRhPositive(group = '') {
  return String(group).includes('+')
}

// "O-" is shown with a real minus sign so it has the same width as "+"
export function displayGroup(group = '') {
  return String(group).replace('-', '\u2212')
}

function antigensOf(group) {
  const antigens = aboOf(group)
    .split('')
    .filter((letter) => letter !== 'O')
  if (isRhPositive(group)) antigens.push('Rh')
  return antigens
}

/** Red cells are safe when the donor has no antigen that the patient lacks. */
export function canGive(donor, patient) {
  const patientAntigens = antigensOf(patient)
  return antigensOf(donor).every((antigen) => patientAntigens.includes(antigen))
}

/** { 'A+': 2, ... } for rows that carry a Blood_Group */
export function countByGroup(rows) {
  return rows.reduce((counts, row) => {
    if (row.Blood_Group) counts[row.Blood_Group] = (counts[row.Blood_Group] || 0) + 1
    return counts
  }, {})
}
