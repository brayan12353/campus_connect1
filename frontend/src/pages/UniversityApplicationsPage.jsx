import { useEffect, useState } from "react";
import { Building2, Check, Search, X } from "lucide-react";
import {
  universityApplicationService,
  userService,
} from "../services/resourceServices";
import {
  EmptyState,
  Loading,
  Pagination,
  StatusBadge,
} from "../components/common";

export default function UniversityApplicationsPage() {
  const [applications, setApplications] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [filters, setFilters] = useState({ search: "", status: "", page: 1 });
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(null);
  const [rejectMode, setRejectMode] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");
  const [creatingAdmin, setCreatingAdmin] = useState(false);
  const [approvedUniversityId, setApprovedUniversityId] = useState("");
  const [adminForm, setAdminForm] = useState({ name: "", email: "" });

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await universityApplicationService.list({
        page: filters.page,
        limit: 10,
        search: filters.search || undefined,
        status: filters.status || undefined,
      });
      setApplications(response.data.data || []);
      setPagination(response.data.pagination);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to load applications.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [filters.page, filters.status]);

  const openApplication = (application) => {
    setSelected(application);
    setRejectMode(false);
    setRejectionReason("");
    setCreatingAdmin(false);
  };

  const approve = async () => {
    setError("");
    setMessage("");
    try {
      const response = await universityApplicationService.approve(selected._id);
      setMessage(response.data.message);
      setApprovedUniversityId(response.data.data.university._id);
      setCreatingAdmin(true);
      setSelected(response.data.data.application);
      setAdminForm({
        name: response.data.data.application.representativeName || "",
        email: response.data.data.application.representativeEmail || "",
      });
      await load();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to approve application.");
    }
  };

  const reject = async () => {
    if (rejectionReason.trim().length < 5) {
      setError("A rejection reason of at least 5 characters is required.");
      return;
    }
    setError("");
    try {
      await universityApplicationService.reject(selected._id, rejectionReason);
      setMessage("University application rejected.");
      setRejectMode(false);
      setSelected(null);
      await load();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to reject application.");
    }
  };

  const createUniversityAdmin = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");
    try {
      await userService.createUniversityAdmin({
        ...adminForm,
        universityId: approvedUniversityId,
      });
      setMessage("University administrator created successfully.");
      setCreatingAdmin(false);
      setAdminForm({ name: "", email: "" });
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to create the university administrator."
      );
    }
  };

  const pendingCount = applications.filter(
    (application) => application.status === "PENDING"
  ).length;

  return (
    <div className="application-management">
      <div className="page-heading">
        <div>
          <span className="eyebrow">PLATFORM AFFILIATIONS</span>
          <h1>University Applications</h1>
        </div>
      </div>

      {message && <div className="form-alert success-alert">{message}</div>}
      {error && <div className="form-alert">{error}</div>}

      <div className="application-stat-grid">
        <div className="mini-stat">
          <span>Visible applications</span>
          <strong>{pagination?.total ?? applications.length}</strong>
        </div>
        <div className="mini-stat mini-stat-orange">
          <span>Pending on this page</span>
          <strong>{pendingCount}</strong>
        </div>
      </div>

      <div className="filter-bar application-filter-bar">
        <div className="search-box">
          <Search size={17} />
          <input
            value={filters.search}
            onChange={(event) =>
              setFilters((current) => ({
                ...current,
                search: event.target.value,
                page: 1,
              }))
            }
            onKeyDown={(event) => {
              if (event.key === "Enter") load();
            }}
            placeholder="Search university or representative"
          />
        </div>
        <select
          value={filters.status}
          onChange={(event) =>
            setFilters((current) => ({
              ...current,
              status: event.target.value,
              page: 1,
            }))
          }
        >
          <option value="">All statuses</option>
          <option value="PENDING">Pending</option>
          <option value="APPROVED">Approved</option>
          <option value="REJECTED">Rejected</option>
        </select>
        <button type="button" className="btn btn-secondary" onClick={load}>
          Search
        </button>
      </div>

      {loading ? (
        <Loading label="Loading university applications..." />
      ) : applications.length === 0 ? (
        <EmptyState
          title="No applications found"
          text="University affiliation requests will appear here."
        />
      ) : (
        <div className="data-card table-scroll">
          <table>
            <thead>
              <tr>
                <th>University</th>
                <th>Representative</th>
                <th>Applied</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {applications.map((application) => (
                <tr key={application._id}>
                  <td>
                    <strong>{application.universityName}</strong>
                    <span className="table-sub">
                      {application.acronym} · {application.officialEmail}
                    </span>
                  </td>
                  <td>
                    <strong>{application.representativeName}</strong>
                    <span className="table-sub">
                      {application.representativePosition}
                    </span>
                  </td>
                  <td>{new Date(application.createdAt).toLocaleDateString()}</td>
                  <td><StatusBadge status={application.status} /></td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => openApplication(application)}
                    >
                      Review
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pagination
        pagination={pagination}
        onPageChange={(page) =>
          setFilters((current) => ({ ...current, page }))
        }
      />

      {selected && (
        <div
          className="modal-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelected(null);
          }}
        >
          <section
            className="application-review-modal"
            role="dialog"
            aria-modal="true"
            aria-label="University application review"
          >
            <div className="modal-heading">
              <div className="modal-university-mark">
                {selected.logo ? (
                  <img src={selected.logo} alt="" />
                ) : (
                  <Building2 size={24} />
                )}
              </div>
              <div>
                <span className="eyebrow">APPLICATION REVIEW</span>
                <h2>{selected.universityName}</h2>
              </div>
              <button
                type="button"
                className="icon-button"
                onClick={() => setSelected(null)}
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>

            <div className="review-status-row">
              <StatusBadge status={selected.status} />
              <span>Submitted {new Date(selected.createdAt).toLocaleString()}</span>
            </div>

            <div className="application-review-grid">
              <div>
                <h3>University</h3>
                <dl>
                  <div><dt>Acronym</dt><dd>{selected.acronym}</dd></div>
                  <div><dt>Official email</dt><dd>{selected.officialEmail}</dd></div>
                  <div><dt>Address</dt><dd>{selected.address}</dd></div>
                  {selected.website && (
                    <div>
                      <dt>Website</dt>
                      <dd>
                        <a href={selected.website} target="_blank" rel="noreferrer">
                          {selected.website}
                        </a>
                      </dd>
                    </div>
                  )}
                </dl>
              </div>
              <div>
                <h3>Representative</h3>
                <dl>
                  <div><dt>Name</dt><dd>{selected.representativeName}</dd></div>
                  <div><dt>Position</dt><dd>{selected.representativePosition}</dd></div>
                  <div><dt>Email</dt><dd>{selected.representativeEmail}</dd></div>
                  {selected.representativePhone && (
                    <div><dt>Phone</dt><dd>{selected.representativePhone}</dd></div>
                  )}
                </dl>
              </div>
              <div className="review-description">
                <h3>Description</h3>
                <p>{selected.description}</p>
                {selected.reasonForJoining && (
                  <>
                    <h3>Reason for joining</h3>
                    <p>{selected.reasonForJoining}</p>
                  </>
                )}
                {selected.rejectionReason && (
                  <>
                    <h3>Rejection reason</h3>
                    <p>{selected.rejectionReason}</p>
                  </>
                )}
              </div>
            </div>

            {selected.status === "PENDING" && (
              <div className="review-actions">
                <button type="button" className="btn btn-primary" onClick={approve}>
                  <Check size={16} /> Approve and activate
                </button>
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={() => setRejectMode(true)}
                >
                  Reject
                </button>
              </div>
            )}

            {rejectMode && (
              <div className="review-reject-box">
                <label>
                  Rejection reason
                  <textarea
                    rows="4"
                    value={rejectionReason}
                    onChange={(event) => setRejectionReason(event.target.value)}
                    placeholder="Explain why this application was rejected..."
                  />
                </label>
                <button type="button" className="btn btn-danger" onClick={reject}>
                  Confirm rejection
                </button>
              </div>
            )}

            {creatingAdmin && (
              <form className="approved-admin-form" onSubmit={createUniversityAdmin}>
                <div className="approved-admin-heading">
                  <div>
                    <span className="eyebrow">NEXT STEP</span>
                    <h3>Create University Administrator</h3>
                  </div>
                  <span>
                    The account will be INVITED. The administrator will create a password
                    through the secure email invitation.
                  </span>
                </div>
                <div className="form-grid">
                  <label>
                    Administrator name
                    <input
                      value={adminForm.name}
                      onChange={(event) =>
                        setAdminForm((current) => ({
                          ...current,
                          name: event.target.value,
                        }))
                      }
                      required
                    />
                  </label>
                  <label>
                    Administrator email
                    <input
                      type="email"
                      value={adminForm.email}
                      onChange={(event) =>
                        setAdminForm((current) => ({
                          ...current,
                          email: event.target.value,
                        }))
                      }
                      required
                    />
                  </label>
                </div>
                <button className="btn btn-primary" type="submit">
                  Create administrator
                </button>
              </form>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
