import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { ROLE_HOME } from '../constants/roles'

function LandingPage() {
  const { isAuthenticated, user } = useAuth()

  if (isAuthenticated) {
    return <Navigate to={ROLE_HOME[user.role]} replace />
  }

  return (
    <div className="landing">
      <header className="landing-nav">
        <div className="landing-nav__inner">
          <Link to="/" className="landing-logo">
            <span className="landing-logo__mark" aria-hidden="true" />
            Blood Bank
          </Link>
          <div className="landing-nav__links">
            <a href="#about">About</a>
            <a href="#workflow">Workflow</a>
            <a href="#roles">Roles</a>
            <Link to="/login" className="btn-primary landing-nav__cta">
              Staff login
            </Link>
          </div>
        </div>
      </header>

      <section className="landing-hero">
        <div className="landing-hero__media" aria-hidden="true">
          <img
            src="https://images.unsplash.com/photo-1615461068260-c0bfe33c5d19?auto=format&fit=crop&w=2000&q=80"
            alt=""
          />
          <div className="landing-hero__veil" />
        </div>

        <div className="landing-hero__frame">
          <div className="landing-hero__content">
            <p className="landing-hero__brand">Blood Bank</p>
            <h1>Blood Donation Management System</h1>
            <p className="landing-hero__motivate">
              One donation can save up to three lives — this system helps your
              team make sure none of that care is lost in paperwork.
            </p>
            <p className="landing-hero__lead">
              Register donors, track blood units, process hospital requests, and
              keep every role aligned from reception to the lab.
            </p>
            <div className="landing-hero__actions">
              <Link to="/login" className="btn-primary btn-primary--lg">
                Open staff portal
              </Link>
              <a href="#about" className="btn-ghost btn-ghost--light">
                Learn more
              </a>
            </div>
          </div>

          <figure className="landing-hero__side">
            <img
              src="https://images.unsplash.com/photo-1579154204601-01588f351e67?auto=format&fit=crop&w=1200&q=80"
              alt="Blood donation in progress"
            />
            <figcaption>Donor care · Unit tracking · Faster requests</figcaption>
          </figure>
        </div>
      </section>

      <section className="landing-section landing-about" id="about">
        <div className="landing-section__inner landing-about__grid">
          <div>
            <p className="landing-kicker">Why this system</p>
            <h2>Built for real blood bank operations</h2>
            <p className="landing-copy">
              This platform connects the people and records behind every
              donation. Staff can manage donors and recipients, monitor blood
              inventory, record lab tests, and follow requests through to
              transfusion — all in one place.
            </p>
          </div>
          <ul className="landing-points">
            <li>
              <strong>Donor & recipient records</strong>
              <span>Keep identity, blood group, and contact details organized.</span>
            </li>
            <li>
              <strong>Live blood inventory</strong>
              <span>See unit status from collection to issue or expiry.</span>
            </li>
            <li>
              <strong>Hospital request tracking</strong>
              <span>Capture demand, update status, and support fulfillment.</span>
            </li>
          </ul>
        </div>
      </section>

      <section className="landing-section landing-workflow" id="workflow">
        <div className="landing-section__inner">
          <p className="landing-kicker">How it works</p>
          <h2>From donation to delivery</h2>
          <div className="landing-steps">
            <article>
              <span className="landing-steps__num">01</span>
              <h3>Register & donate</h3>
              <p>
                Reception and nursing teams capture donor details and record
                each donation session.
              </p>
            </article>
            <article>
              <span className="landing-steps__num">02</span>
              <h3>Test & store</h3>
              <p>
                Lab technicians log blood tests and update unit status in the
                blood bank inventory.
              </p>
            </article>
            <article>
              <span className="landing-steps__num">03</span>
              <h3>Match & fulfill</h3>
              <p>
                Managers and clinical staff review hospital requests and support
                safe allocation and transfusion.
              </p>
            </article>
          </div>
        </div>
      </section>

      <section className="landing-section landing-modules" id="modules">
        <div className="landing-section__inner">
          <p className="landing-kicker">Core modules</p>
          <h2>Everything your blood bank team needs day to day</h2>
          <div className="landing-modules__grid">
            <article>
              <h3>Donors & donations</h3>
              <p>Maintain donor profiles and donation history for voluntary and replacement donors.</p>
            </article>
            <article>
              <h3>Blood units</h3>
              <p>Track collection date, expiry, volume, and availability across the bank.</p>
            </article>
            <article>
              <h3>Lab testing</h3>
              <p>Record test type, date, and result against each blood unit.</p>
            </article>
            <article>
              <h3>Requests & hospitals</h3>
              <p>Manage incoming blood requests linked to recipients and partner hospitals.</p>
            </article>
            <article>
              <h3>Transfusions</h3>
              <p>Document transfusion activity tied to approved requests.</p>
            </article>
            <article>
              <h3>Staff & reports</h3>
              <p>Coordinate roles across the bank and prepare operational summaries.</p>
            </article>
          </div>
        </div>
      </section>

      <section className="landing-section landing-roles" id="roles">
        <div className="landing-section__inner">
          <p className="landing-kicker">Role-based access</p>
          <h2>Four staff workspaces, one shared database</h2>
          <div className="landing-roles__rail">
            <article>
              <h3>Manager</h3>
              <p>Oversee staff, hospitals, inventory levels, requests, and reports.</p>
            </article>
            <article>
              <h3>Nurse</h3>
              <p>Handle donors, donation sessions, transfusions, and request follow-up.</p>
            </article>
            <article>
              <h3>Lab Technician</h3>
              <p>Update blood units, run and record tests, and watch inventory status.</p>
            </article>
            <article>
              <h3>Receptionist</h3>
              <p>Register donors and recipients, log requests, and maintain hospital contacts.</p>
            </article>
          </div>
        </div>
      </section>

      <section className="landing-cta">
        <div className="landing-section__inner landing-cta__inner">
          <div>
            <p className="landing-kicker landing-kicker--light">Ready to continue</p>
            <h2>Sign in to the blood bank staff portal</h2>
            <p>
              Use your role account to open the dashboard. Secure JWT login will
              connect once the backend authentication API is ready.
            </p>
          </div>
          <Link to="/login" className="btn-primary btn-primary--lg">
            Go to login
          </Link>
        </div>
      </section>

      <footer className="landing-footer">
        <div className="landing-footer__inner">
          <span>Blood Donation Management System · Database course project</span>
          <Link to="/login">Staff login</Link>
        </div>
      </footer>
    </div>
  )
}

export default LandingPage
