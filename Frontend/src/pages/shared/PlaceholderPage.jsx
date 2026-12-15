function PlaceholderPage({ title, note }) {
  return (
    <section className="page-section">
      <h2>{title}</h2>
      <p>{note || 'This module will be expanded with forms and filters next.'}</p>
    </section>
  )
}

export default PlaceholderPage
