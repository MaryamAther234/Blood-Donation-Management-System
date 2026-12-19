import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import Barcode from '../components/ui/Barcode'
import BloodBag from '../components/ui/BloodBag'
import BrandMark from '../components/ui/BrandMark'
import StatusTag from '../components/ui/StatusTag'
import { aboOf, canGive, displayGroup, isRhPositive } from '../constants/blood'
import { SHELF_LIFE_DAYS, UNIT_VOLUME } from '../constants/fieldRules'
import { BLOOD_GROUPS } from '../constants/options'
import { ROLES, ROLE_HOME } from '../constants/roles'
import { useAuth } from '../hooks/useAuth'
import { useScrollFill } from '../hooks/useScrollFill'
import { useSwing } from '../hooks/useSwing'

const JOURNEY = [
  {
    role: ROLES.RECEPTIONIST,
    title: 'Sign them in',
    text: 'Registers donors and recipients, logs requests and keeps hospital contacts current.',
  },
  {
    role: ROLES.NURSE,
    title: 'Fill the bag',
    text: 'Records each donation session, and later the transfusion it ends up in.',
  },
  {
    role: ROLES.LAB,
    title: 'Clear the unit',
    text: 'Logs every test against the unit and keeps its status up to date.',
  },
  {
    role: ROLES.MANAGER,
    title: 'Send it out',
    text: 'Watches stock, staff and hospital requests, and runs the reports.',
  },
]

function matchSentence(group, mode, matches) {
  const name = displayGroup(group)
  if (matches.length === BLOOD_GROUPS.length) {
    return mode === 'give'
      ? `${name} red cells can go to every group.`
      : `A patient with ${name} can receive from every group.`
  }
  const names = matches.map(displayGroup)
  const list =
    names.length === 1
      ? `${names[0]} only`
      : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`
  return mode === 'give'
    ? `${name} red cells can go to ${list}.`
    : `A patient with ${name} can receive from ${list}.`
}

function Matcher({ group, mode, onGroup, onMode }) {
  const matches = BLOOD_GROUPS.filter((other) =>
    mode === 'give' ? canGive(group, other) : canGive(other, group),
  )

  return (
    <div className="matcher">
      <div className="matcher__modes" role="group" aria-label="Matching direction">
        <button type="button" aria-pressed={mode === 'give'} onClick={() => onMode('give')}>
          Give
        </button>
        <button
          type="button"
          aria-pressed={mode === 'receive'}
          onClick={() => onMode('receive')}
        >
          Receive
        </button>
      </div>
      <div className="matcher__tiles" role="group" aria-label="Blood group">
        {BLOOD_GROUPS.map((option) => (
          <button
            key={option}
            type="button"
            data-abo={aboOf(option)}
            className={`matcher__tile${matches.includes(option) ? ' is-match' : ''}`}
            aria-pressed={option === group}
            onClick={() => onGroup(option)}
          >
            {displayGroup(option)}
          </button>
        ))}
      </div>
      <p className="matcher__result" aria-live="polite">
        {matchSentence(group, mode, matches)}
      </p>
    </div>
  )
}

function LandingPage() {
  const { isAuthenticated, user } = useAuth()
  const [group, setGroup] = useState('B+')
  const [mode, setMode] = useState('give')
  const bagRef = useSwing(`${group}-${mode}`)
  const journeyRef = useScrollFill()

  if (isAuthenticated) {
    return <Navigate to={ROLE_HOME[user.role]} replace />
  }

  return (
    <div className="landing">
      <section className="hero" data-abo={aboOf(group)}>
        <header className="landing-nav">
          <Link to="/" className="landing-logo">
            <BrandMark />
            Blood Bank
          </Link>
          <nav className="landing-nav__links" aria-label="Page">
            <a href="#workflow">Workflow</a>
            <a href="#unit">The unit</a>
            <Link to="/login" className="btn-primary">
              Staff login
            </Link>
          </nav>
        </header>

        <div className="hero__body">
          <div className="hero__copy">
            <h1>Every bag, accounted for.</h1>
            <p className="hero__lead">
              The Blood Donation Management System keeps donors, units, lab tests and
              hospital requests in one place, from the front desk to the ward.
            </p>
            <Link to="/login" className="btn-primary btn-primary--lg">
              Open staff portal
            </Link>
          </div>

          <div className="hero__bag" ref={bagRef}>
            <div className="hero__swing">
              <BloodBag group={group} level={0.8} tube />
            </div>
          </div>

          <div className="hero__matcher">
            <h2>{mode === 'give' ? 'Who can this bag help?' : 'Who can help this patient?'}</h2>
            <Matcher group={group} mode={mode} onGroup={setGroup} onMode={setMode} />
          </div>
        </div>
      </section>

      <section className="landing-section" id="workflow">
        <h2>Four people touch every bag</h2>
        <p className="landing-copy">
          Each role signs in to its own workspace. They all write to the same database, so
          nobody has to chase a form.
        </p>
        <ol className="journey" ref={journeyRef}>
          {JOURNEY.map((step) => (
            <li key={step.role} data-role={step.role}>
              <span className="journey__cap" aria-hidden="true" />
              <p className="journey__role">{step.role}</p>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="landing-section landing-section--white" id="unit">
        <h2>Read the label, know the story</h2>
        <p className="landing-copy">
          One record follows the unit from the donor’s arm to the patient. This is a sample.
        </p>
        <div className="unit-label">
          <div className="unit-label__group" data-abo={aboOf(group)}>
            <span>{displayGroup(group)}</span>
            <small className={isRhPositive(group) ? 'is-positive' : undefined}>
              {isRhPositive(group) ? 'Rh POSITIVE' : 'Rh NEGATIVE'}
            </small>
          </div>
          <div className="unit-label__cell unit-label__cell--id">
            <h3>Unit U001</h3>
            <Barcode text="U001-DN001-B001" />
            <p>Linked to its donation, its donor and the bank that stores it.</p>
          </div>
          <div className="unit-label__cell">
            <h3>{SHELF_LIFE_DAYS} days</h3>
            <p>The longest a unit may stay on the shelf. Expiry fills itself in.</p>
          </div>
          <div className="unit-label__cell">
            <h3>{UNIT_VOLUME.step} ml</h3>
            <p>Volume is recorded in whole bags, up to {UNIT_VOLUME.max} ml.</p>
          </div>
          <div className="unit-label__cell">
            <StatusTag status="Passed" />
            <p>Lab results are stored against the unit, with who ran them and when.</p>
          </div>
          <div className="unit-label__cell">
            <StatusTag status="Reserved" />
            <p>Every unit is available, reserved, issued, expired or discarded.</p>
          </div>
        </div>
      </section>

      <section className="landing-cta">
        <svg
          className="landing-cta__wave"
          viewBox="0 0 1200 60"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d="M0 34 Q150 -8 300 30 T600 30 T900 30 T1200 30 V60 H0 Z" />
        </svg>
        <div className="landing-cta__inner">
          <h2>On shift?</h2>
          <Link to="/login" className="btn-primary btn-primary--lg btn-primary--light">
            Go to staff login
          </Link>
        </div>
        <footer className="landing-footer">
          Blood Donation Management System. Database course project.
        </footer>
      </section>
    </div>
  )
}

export default LandingPage
