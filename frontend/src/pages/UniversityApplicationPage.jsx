import { useState } from "react";
import {
  Building2,
  CheckCircle2,
  ShieldCheck,
  Send,
  Users,
} from "lucide-react";
import PublicHeader from "../components/PublicHeader";
import { universityApplicationService } from "../services/resourceServices";

const initialForm = {
  universityName: "",
  acronym: "",
  officialEmail: "",
  address: "",
  website: "",
  logo: "",
  representativeName: "",
  representativeEmail: "",
  representativePhone: "",
  representativePosition: "",
  description: "",
  reasonForJoining: "",
};

export default function UniversityApplicationPage() {
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(null);

  const update = (field) => (event) =>
    setForm((current) => ({ ...current, [field]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    try {
      const response = await universityApplicationService.submit(form);
      setSubmitted(response.data.data);
      setMessage(response.data.message);
      setForm(initialForm);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "The application could not be submitted."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="public-site university-application-site">
      <PublicHeader />

      <main className="application-page">
        <section className="application-hero">
          <div>
            <span className="eyebrow">UNIVERSITY PARTNERSHIP</span>
            <h1>Bring your university into the CampusConnect community.</h1>
            <p>
              Create a connected campus experience for students, organizers, and
              university administrators.
            </p>
          </div>
          <div className="application-hero-art" aria-hidden="true">
            <div className="application-orbit orbit-a" />
            <div className="application-orbit orbit-b" />
            <div className="application-center-card">
              <Building2 size={38} />
              <strong>Your University</strong>
              <span>Platform affiliation</span>
            </div>
          </div>
        </section>

        <section className="application-benefits">
          <article>
            <span><Users size={20} /></span>
            <div>
              <h3>Build community</h3>
              <p>Give your campus one clear place for events and participation.</p>
            </div>
          </article>
          <article>
            <span><ShieldCheck size={20} /></span>
            <div>
              <h3>Review and approval</h3>
              <p>Your university remains governed by authorized university staff.</p>
            </div>
          </article>
          <article>
            <span><CheckCircle2 size={20} /></span>
            <div>
              <h3>Transparent process</h3>
              <p>Applications are reviewed before a university is activated.</p>
            </div>
          </article>
        </section>

        {submitted ? (
          <section className="application-success panel">
            <span className="application-success-icon">
              <CheckCircle2 size={32} />
            </span>
            <span className="eyebrow">APPLICATION RECEIVED</span>
            <h2>{submitted.universityName} has submitted an application.</h2>
            <p>
              Your application is now <strong>PENDING</strong> review by a
              CampusConnect Platform Administrator.
            </p>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setSubmitted(null)}
            >
              Submit another application
            </button>
          </section>
        ) : (
          <form className="panel application-form" onSubmit={submit}>
            {message && <div className="form-alert success-alert">{message}</div>}
            {error && <div className="form-alert">{error}</div>}

            <div className="application-form-section">
              <div className="application-section-heading">
                <span>01</span>
                <div>
                  <h2>University information</h2>
                  <p>Provide the official institutional details.</p>
                </div>
              </div>
              <div className="form-grid">
                <label>
                  Official university name
                  <input
                    value={form.universityName}
                    onChange={update("universityName")}
                    minLength={3}
                    maxLength={150}
                    required
                  />
                </label>
                <label>
                  Acronym
                  <input
                    value={form.acronym}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        acronym: event.target.value.toUpperCase(),
                      }))
                    }
                    minLength={2}
                    maxLength={20}
                    required
                  />
                </label>
                <label>
                  Official institutional email
                  <input
                    type="email"
                    value={form.officialEmail}
                    onChange={update("officialEmail")}
                    required
                  />
                </label>
                <label>
                  University website (optional)
                  <input
                    type="url"
                    value={form.website}
                    onChange={update("website")}
                    placeholder="https://"
                  />
                </label>
                <label className="span-2">
                  Physical address
                  <input
                    value={form.address}
                    onChange={update("address")}
                    minLength={5}
                    required
                  />
                </label>
                <label className="span-2">
                  Logo URL (optional)
                  <input
                    type="url"
                    value={form.logo}
                    onChange={update("logo")}
                    placeholder="https://"
                  />
                </label>
              </div>
            </div>

            <div className="application-form-section">
              <div className="application-section-heading">
                <span>02</span>
                <div>
                  <h2>University representative</h2>
                  <p>The person responsible for this affiliation request.</p>
                </div>
              </div>
              <div className="form-grid">
                <label>
                  Representative full name
                  <input
                    value={form.representativeName}
                    onChange={update("representativeName")}
                    minLength={2}
                    required
                  />
                </label>
                <label>
                  Representative position/title
                  <input
                    value={form.representativePosition}
                    onChange={update("representativePosition")}
                    minLength={2}
                    required
                  />
                </label>
                <label>
                  Representative email
                  <input
                    type="email"
                    value={form.representativeEmail}
                    onChange={update("representativeEmail")}
                    required
                  />
                </label>
                <label>
                  Representative phone (optional)
                  <input
                    type="tel"
                    value={form.representativePhone}
                    onChange={update("representativePhone")}
                  />
                </label>
              </div>
            </div>

            <div className="application-form-section">
              <div className="application-section-heading">
                <span>03</span>
                <div>
                  <h2>About the partnership</h2>
                  <p>Tell us about the university and the reason for joining.</p>
                </div>
              </div>
              <div className="form-grid">
                <label className="span-2">
                  University description
                  <textarea
                    rows="5"
                    value={form.description}
                    onChange={update("description")}
                    minLength={20}
                    maxLength={3000}
                    required
                  />
                </label>
                <label className="span-2">
                  Reason for joining (optional)
                  <textarea
                    rows="4"
                    value={form.reasonForJoining}
                    onChange={update("reasonForJoining")}
                    maxLength={2000}
                  />
                </label>
              </div>
            </div>

            <div className="application-submit-row">
              <p>
                Applications are reviewed before a university becomes active.
              </p>
              <button className="btn btn-primary" disabled={loading}>
                <Send size={16} />
                {loading ? "Submitting..." : "Submit application"}
              </button>
            </div>
          </form>
        )}
      </main>
    </div>
  );
}
