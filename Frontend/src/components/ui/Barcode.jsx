/** Decorative barcode: the same text always draws the same bars. */
function Barcode({ text, className = '' }) {
  const bars = []
  let x = 0
  const source = `*${text}*`
  for (let i = 0; i < source.length; i += 1) {
    const code = source.charCodeAt(i) * 7 + i * 13
    for (let bit = 0; bit < 4; bit += 1) {
      const width = 1 + ((code >> bit) & 1) * 1.6
      bars.push(<rect key={`${i}-${bit}`} x={x} y="0" width={width} height="24" />)
      x += width + 1 + ((code >> (bit + 2)) & 1) * 1.2
    }
  }

  return (
    <svg
      className={`barcode ${className}`}
      viewBox={`0 0 ${x} 24`}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {bars}
    </svg>
  )
}

export default Barcode
