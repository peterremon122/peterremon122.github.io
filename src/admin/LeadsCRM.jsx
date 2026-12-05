import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase.js';
import './crm.css';

const LEAD_STATUSES = ['new', 'contacted', 'qualified', 'converted', 'archived'];
const ACTIVE_STATUSES = LEAD_STATUSES.filter((status) => status !== 'archived');
const PROJECT_TYPES = [
  'Business website',
  'E-commerce',
  'Web application / dashboard',
  'Website redesign',
  'API / backend integration',
  'Other / unsure',
];
const PAGE_SIZE = 25;
const LEAD_COLUMNS = [
  'id',
  'created_at',
  'name',
  'email',
  'phone',
  'preferred_contact',
  'project_type',
  'budget',
  'message',
  'status',
  'admin_notes',
].join(',');

const EMPTY_COUNTS = {
  active: 0,
  archived: 0,
  new: 0,
  contacted: 0,
  qualified: 0,
  converted: 0,
};

function makeSearchPattern(value) {
  const terms = value
    .normalize('NFKC')
    .trim()
    .slice(0, 120)
    .split(/[^\p{L}\p{N}@+_-]+/u)
    .filter(Boolean);

  return terms.length > 0 ? `%${terms.join('%')}%` : null;
}

function formatAbsoluteDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return 'Date unavailable';
  }

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

function formatRelativeDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return 'Date unavailable';
  }

  const seconds = Math.round((date.getTime() - Date.now()) / 1000);
  const absoluteSeconds = Math.abs(seconds);
  if (absoluteSeconds < 60) {
    return seconds > 0 ? 'in a moment' : 'Just now';
  }

  const units = [
    ['year', 31_536_000],
    ['month', 2_592_000],
    ['week', 604_800],
    ['day', 86_400],
    ['hour', 3_600],
    ['minute', 60],
  ];
  const [unit, unitSeconds] = units.find(([, size]) => absoluteSeconds >= size);
  const amount = Math.round(seconds / unitSeconds);

  return new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' }).format(amount, unit);
}

function titleCase(value) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function makeCounts(statusResults) {
  const nextCounts = { ...EMPTY_COUNTS };
  LEAD_STATUSES.forEach((status, index) => {
    nextCounts[status] = statusResults[index].count;
  });
  nextCounts.active = ACTIVE_STATUSES.reduce((total, status) => total + nextCounts[status], 0);

  return nextCounts;
}

function adjustCounts(counts, oldStatus, nextStatus) {
  if (oldStatus === nextStatus) {
    return counts;
  }

  const nextCounts = { ...counts };
  nextCounts[oldStatus] = Math.max(0, nextCounts[oldStatus] - 1);
  nextCounts[nextStatus] += 1;
  nextCounts.active = ACTIVE_STATUSES.reduce((total, status) => total + nextCounts[status], 0);

  return nextCounts;
}

export default function LeadsCRM({ session, onSignOut, signOutError }) {
  const [view, setView] = useState('active');
  const [leads, setLeads] = useState([]);
  const [counts, setCounts] = useState(EMPTY_COUNTS);
  const [filteredCount, setFilteredCount] = useState(0);
  const [statusFilter, setStatusFilter] = useState('all');
  const [projectFilter, setProjectFilter] = useState('all');
  const [sortOrder, setSortOrder] = useState('newest');
  const [search, setSearch] = useState('');
  const [settledSearch, setSettledSearch] = useState('');
  const [page, setPage] = useState(0);
  const [refreshVersion, setRefreshVersion] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [notice, setNotice] = useState(null);
  const mutatingLeadIds = useRef(new Set());

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSettledSearch(search);
      setPage(0);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError('');
    setLeads([]);
    setFilteredCount(0);

    const pattern = makeSearchPattern(settledSearch);
    let leadsQuery = supabase
      .from('leads')
      .select(LEAD_COLUMNS, { count: 'exact' })
      .order('created_at', { ascending: sortOrder === 'oldest' })
      .order('id', { ascending: false })
      .range(page * PAGE_SIZE, (page + 1) * PAGE_SIZE - 1);

    if (view === 'archive') {
      leadsQuery = leadsQuery.eq('status', 'archived');
    } else {
      leadsQuery = leadsQuery.neq('status', 'archived');
      if (statusFilter !== 'all') {
        leadsQuery = leadsQuery.eq('status', statusFilter);
      }
    }

    if (projectFilter !== 'all') {
      leadsQuery = leadsQuery.eq('project_type', projectFilter);
    }
    if (pattern) {
      leadsQuery = leadsQuery.or(
        `name.ilike.${pattern},email.ilike.${pattern},phone.ilike.${pattern}`,
      );
    }

    const statusQueries = LEAD_STATUSES.map((status) => (
      supabase.from('leads').select('id', { count: 'exact', head: true }).eq('status', status)
    ));

    Promise.all([leadsQuery, ...statusQueries])
      .then(([leadsResult, ...statusResults]) => {
        if (!active) {
          return;
        }

        if ([leadsResult, ...statusResults].some((result) => result.error)) {
          setLoadError('Unable to load inquiries. Please retry the dashboard.');
          setLoading(false);
          return;
        }

        if (
          leadsResult.count === null
          || statusResults.some((result) => result.count === null)
          || !Array.isArray(leadsResult.data)
        ) {
          setLoadError('The inquiry list returned an unexpected response. Please retry.');
          setLoading(false);
          return;
        }

        const lastPage = Math.max(0, Math.ceil(leadsResult.count / PAGE_SIZE) - 1);
        if (page > lastPage) {
          setPage(lastPage);
          return;
        }

        const nextCounts = makeCounts(statusResults);
        setLeads(leadsResult.data);
        setFilteredCount(leadsResult.count);
        setCounts(nextCounts);
        setLoading(false);
      })
      .catch(() => {
        if (active) {
          setLoadError('Unable to load inquiries. Please retry the dashboard.');
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [view, statusFilter, projectFilter, sortOrder, settledSearch, page, refreshVersion]);

  function showNotice(type, message) {
    setNotice({ type, message });
  }

  async function updateLead(lead, status, admin_notes, successMessage) {
    if (mutatingLeadIds.current.has(lead.id)) {
      return false;
    }

    mutatingLeadIds.current.add(lead.id);
    try {
      const { error } = await supabase
        .from('leads')
        .update({ status, admin_notes })
        .eq('id', lead.id);

      if (error) {
        showNotice('error', 'The inquiry could not be updated. Please try again.');
        return false;
      }

      const { data: savedLead, error: verifyError } = await supabase
        .from('leads')
        .select('id,status,admin_notes')
        .eq('id', lead.id)
        .maybeSingle();

      if (
        verifyError
        || !savedLead
        || savedLead.status !== status
        || (savedLead.admin_notes ?? null) !== admin_notes
      ) {
        showNotice('error', 'The update could not be confirmed. Refresh the list before trying again.');
        setRefreshVersion((current) => current + 1);
        return false;
      }

      const nextLead = { ...lead, status, admin_notes };
      const keepInView = view === 'active'
        ? status !== 'archived' && (statusFilter === 'all' || statusFilter === status)
        : status === 'archived';

      setLeads((current) => {
        if (!current.some((item) => item.id === lead.id)) {
          return current;
        }
        if (!keepInView) {
          return current.filter((item) => item.id !== lead.id);
        }
        return current.map((item) => (item.id === lead.id ? nextLead : item));
      });

      if (!keepInView) {
        setFilteredCount((current) => Math.max(0, current - 1));
      }
      setCounts((current) => adjustCounts(current, lead.status, status));
      showNotice('success', successMessage);
      setRefreshVersion((current) => current + 1);
      return true;
    } catch {
      showNotice('error', 'The inquiry update could not be completed. Please try again.');
      return false;
    } finally {
      mutatingLeadIds.current.delete(lead.id);
    }
  }

  function resetFilters() {
    setSearch('');
    setSettledSearch('');
    setStatusFilter('all');
    setProjectFilter('all');
    setSortOrder('newest');
    setPage(0);
  }

  function changeView(nextView) {
    if (nextView === view) {
      return;
    }
    setView(nextView);
    resetFilters();
  }

  const pageCount = Math.max(1, Math.ceil(filteredCount / PAGE_SIZE));
  const statusesInView = view === 'active' ? ACTIVE_STATUSES : [];

  return (
    <main className="crm-dashboard">
      <header className="crm-topbar">
        <Link className="crm-brand" to="/admin" aria-label="Portfolio lead management">
          <span className="crm-brand-mark" aria-hidden="true">PR</span>
          <span>PORTFOLIO <span className="crm-brand-divider">/</span> CRM</span>
        </Link>
        <div className="crm-account">
          <span className="crm-account-email">{session.user.email}</span>
          <button className="crm-button crm-button--quiet" type="button" onClick={onSignOut}>
            Sign out
          </button>
        </div>
      </header>

      <div className="crm-content">
        <section className="crm-page-heading">
          <div>
            <p className="crm-eyebrow">PRIVATE WORKSPACE</p>
            <h1>Lead management</h1>
            <p>Keep every project conversation moving with clear next steps.</p>
          </div>
          <button className="crm-button crm-button--outline" type="button" onClick={() => setRefreshVersion((current) => current + 1)} disabled={loading}>
            {loading ? 'Updating…' : 'Refresh'}
          </button>
        </section>

        {signOutError && <p className="crm-notice crm-notice--error" role="alert">{signOutError}</p>}
        {notice && (
          <div className={`crm-notice crm-notice--${notice.type}`} role={notice.type === 'error' ? 'alert' : 'status'}>
            <span>{notice.message}</span>
            <button type="button" aria-label="Dismiss notification" onClick={() => setNotice(null)}>×</button>
          </div>
        )}

        <section className="crm-metrics" aria-label="Lead overview">
          <Metric label="Active leads" value={counts.active} featured />
          {ACTIVE_STATUSES.map((status) => (
            <Metric key={status} label={titleCase(status)} value={counts[status]} />
          ))}
          <Metric label="Archived" value={counts.archived} />
        </section>

        <section className="crm-workspace" aria-label="Lead inbox">
          <div className="crm-tabs" role="tablist" aria-label="Lead folders">
            <button
              id="crm-tab-active"
              className={`crm-tab${view === 'active' ? ' is-active' : ''}`}
              type="button"
              role="tab"
              aria-selected={view === 'active'}
              aria-controls="crm-lead-panel"
              onClick={() => changeView('active')}
            >
              Active Leads <span>{counts.active}</span>
            </button>
            <button
              id="crm-tab-archive"
              className={`crm-tab${view === 'archive' ? ' is-active' : ''}`}
              type="button"
              role="tab"
              aria-selected={view === 'archive'}
              aria-controls="crm-lead-panel"
              onClick={() => changeView('archive')}
            >
              Archive <span>{counts.archived}</span>
            </button>
          </div>

          <section id="crm-lead-panel" role="tabpanel" aria-labelledby={view === 'active' ? 'crm-tab-active' : 'crm-tab-archive'}>
            <div className="crm-list-heading">
              <div>
                <p className="crm-eyebrow">{view === 'active' ? 'CURRENT PIPELINE' : 'CLOSED INQUIRIES'}</p>
                <h2>{view === 'active' ? 'Active leads' : 'Archive'}</h2>
                <p className="crm-list-subtitle">
                  {view === 'active'
                    ? 'Open a card to review details and choose your next action.'
                    : 'Archived inquiries remain available and can be restored at any time.'}
                </p>
              </div>
              <span className="crm-total-count">
                {filteredCount} {filteredCount === 1 ? 'lead' : 'leads'}
              </span>
            </div>

            <div className="crm-filters">
              <label className="crm-field crm-search">
                <span>Search</span>
                <input
                  type="search"
                  value={search}
                  onChange={(event) => {
                    setSearch(event.target.value);
                    setPage(0);
                  }}
                  placeholder="Name, email or phone"
                  maxLength={120}
                />
              </label>

              <label className="crm-field">
                <span>Status</span>
                <select
                  value={view === 'archive' ? 'archived' : statusFilter}
                  disabled={view === 'archive'}
                  onChange={(event) => {
                    setStatusFilter(event.target.value);
                    setPage(0);
                  }}
                >
                  {view === 'archive'
                    ? <option value="archived">Archived only</option>
                    : (
                      <>
                        <option value="all">All active statuses</option>
                        {statusesInView.map((status) => (
                          <option key={status} value={status}>{titleCase(status)}</option>
                        ))}
                      </>
                    )}
                </select>
              </label>

              <label className="crm-field">
                <span>Project type</span>
                <select
                  value={projectFilter}
                  onChange={(event) => {
                    setProjectFilter(event.target.value);
                    setPage(0);
                  }}
                >
                  <option value="all">All project types</option>
                  {PROJECT_TYPES.map((type) => <option key={type} value={type}>{type}</option>)}
                </select>
              </label>

              <label className="crm-field">
                <span>Sort by</span>
                <select value={sortOrder} onChange={(event) => setSortOrder(event.target.value)}>
                  <option value="newest">Newest first</option>
                  <option value="oldest">Oldest first</option>
                </select>
              </label>

              <button className="crm-clear-filters" type="button" onClick={resetFilters}>
                Clear filters
              </button>
            </div>

            {loadError && (
              <div className="crm-notice crm-notice--error" role="alert">
                <span>{loadError}</span>
                <button className="crm-inline-action" type="button" onClick={() => setRefreshVersion((current) => current + 1)}>
                  Retry
                </button>
              </div>
            )}

            {loading ? (
              <LeadSkeletons />
            ) : leads.length === 0 ? (
              <EmptyState view={view} hasFilters={Boolean(settledSearch || statusFilter !== 'all' || projectFilter !== 'all')} />
            ) : (
              <div className="crm-lead-list" aria-busy={loading}>
                {leads.map((lead) => (
                  <LeadCard
                    key={lead.id}
                    lead={lead}
                    view={view}
                    onUpdate={updateLead}
                    onNotify={showNotice}
                  />
                ))}
              </div>
            )}

            <nav className="crm-pagination" aria-label="Lead list pages">
              <button
                className="crm-button crm-button--outline"
                type="button"
                onClick={() => setPage((current) => Math.max(0, current - 1))}
                disabled={loading || page === 0}
              >
                Previous
              </button>
              <span>Page {page + 1} of {pageCount}</span>
              <button
                className="crm-button crm-button--outline"
                type="button"
                onClick={() => setPage((current) => Math.min(pageCount - 1, current + 1))}
                disabled={loading || page >= pageCount - 1}
              >
                Next
              </button>
            </nav>
          </section>
        </section>
      </div>
    </main>
  );
}

function Metric({ label, value, featured = false }) {
  return (
    <article className={`crm-metric${featured ? ' crm-metric--featured' : ''}`}>
      <span>{label}</span>
      <strong>{value}</strong>
    </article>
  );
}

function LeadSkeletons() {
  return (
    <div className="crm-skeleton-list" role="status" aria-label="Loading leads">
      {[0, 1, 2].map((item) => (
        <div className="crm-skeleton-card" key={item}>
          <span className="crm-skeleton-line crm-skeleton-line--title" />
          <span className="crm-skeleton-line crm-skeleton-line--meta" />
          <span className="crm-skeleton-badge" />
        </div>
      ))}
    </div>
  );
}

function EmptyState({ view, hasFilters }) {
  if (hasFilters) {
    return (
      <div className="crm-empty-state">
        <span className="crm-empty-icon" aria-hidden="true">⌕</span>
        <h3>No matching leads</h3>
        <p>Try adjusting or clearing the filters to see more results.</p>
      </div>
    );
  }

  return (
    <div className="crm-empty-state">
      <span className="crm-empty-icon" aria-hidden="true">{view === 'active' ? '↗' : '—'}</span>
      <h3>{view === 'active' ? 'No active leads yet' : 'Your archive is empty'}</h3>
      <p>
        {view === 'active'
          ? 'New project inquiries will appear here when they arrive.'
          : 'Leads you archive will stay here until you restore them.'}
      </p>
    </div>
  );
}

function LeadCard({ lead, view, onUpdate, onNotify }) {
  const [expanded, setExpanded] = useState(false);
  const [status, setStatus] = useState(lead.status);
  const [notes, setNotes] = useState(lead.admin_notes ?? '');
  const [mutation, setMutation] = useState(null);
  const [feedback, setFeedback] = useState('');
  const mutating = mutation !== null;
  const detailsId = `lead-details-${lead.id}`;
  const date = new Date(lead.created_at);
  const relativeDate = formatRelativeDate(lead.created_at);
  const absoluteDate = formatAbsoluteDate(lead.created_at);
  const dateTime = Number.isNaN(date.getTime()) ? undefined : date.toISOString();
  const telephone = (lead.phone ?? '').replace(/[^\d+]/g, '');
  const normalizedPhone = normalizeWhatsAppPhone(lead.phone ?? '');
  const adminNotes = notes.trim() || null;
  const changed = status !== lead.status || adminNotes !== (lead.admin_notes ?? null);

  useEffect(() => {
    setStatus(lead.status);
    setNotes(lead.admin_notes ?? '');
  }, [lead.status, lead.admin_notes]);

  async function runUpdate(action, nextStatus, nextNotes, successMessage) {
    setMutation(action);
    setFeedback('');
    try {
      const saved = await onUpdate(lead, nextStatus, nextNotes, successMessage);
      setFeedback(saved ? successMessage : 'The update could not be completed. Review the dashboard notice.');
    } catch {
      onNotify('error', 'The update could not be completed. Please try again.');
      setFeedback('The update could not be completed. Please try again.');
    } finally {
      setMutation(null);
    }
  }

  async function handleSave(event) {
    event.preventDefault();
    if (!changed || mutating) {
      return;
    }
    await runUpdate('save', status, adminNotes, 'Lead details saved.');
  }

  async function handleArchive() {
    if (mutating || !window.confirm(`Archive ${lead.name}? You can restore it later.`)) {
      return;
    }
    await runUpdate('archive', 'archived', adminNotes, 'Lead archived.');
  }

  async function handleRestore() {
    if (mutating) {
      return;
    }
    await runUpdate('restore', 'new', adminNotes, 'Lead restored to New.');
  }

  async function copyValue(value, label) {
    try {
      await navigator.clipboard.writeText(value);
      onNotify('success', `${label} copied.`);
    } catch {
      onNotify('error', `Could not copy ${label.toLowerCase()}.`);
    }
  }

  return (
    <article className={`crm-lead-card${expanded ? ' is-expanded' : ''}`}>
      <div className="crm-lead-summary">
        <div className="crm-lead-summary-main">
          <h3>{lead.name}</h3>
          <div className="crm-lead-summary-meta">
            {lead.project_type && <span>{lead.project_type}</span>}
            <time dateTime={dateTime} title={absoluteDate}>{relativeDate}</time>
          </div>
        </div>
        <span className={`crm-status crm-status--${lead.status}`}>{titleCase(lead.status)}</span>
        <button
          className="crm-chevron"
          type="button"
          aria-expanded={expanded}
          aria-controls={detailsId}
          aria-label={`${expanded ? 'Collapse' : 'Expand'} details for ${lead.name}`}
          onClick={() => setExpanded((current) => !current)}
        >
          <svg viewBox="0 0 20 20" aria-hidden="true" focusable="false">
            <path d="m5 7.5 5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>

      <div className="crm-lead-details" id={detailsId} hidden={!expanded}>
          <dl className="crm-contact-grid">
            <Detail label="Email" value={lead.email} />
            <Detail label="Phone" value={lead.phone} />
            <Detail label="Preferred contact" value={titleCase(lead.preferred_contact)} />
            <Detail label="Project type" value={lead.project_type} />
            <Detail label="Budget" value={lead.budget} />
            <div className="crm-detail">
              <dt>Submitted</dt>
              <dd>{absoluteDate}</dd>
            </div>
          </dl>

          <section className="crm-message">
            <h4>Message</h4>
            <p>{lead.message}</p>
          </section>

          <div className="crm-actions-layout">
            <form className="crm-internal-actions" onSubmit={handleSave}>
              <div className="crm-action-heading">
                <h4>Internal management</h4>
                <span>Private to your admin account</span>
              </div>

              <label className="crm-field">
                <span>Status</span>
                <select
                  value={view === 'archive' ? 'archived' : status}
                  disabled={mutating || view === 'archive'}
                  onChange={(event) => setStatus(event.target.value)}
                >
                  {(view === 'archive' ? ['archived'] : ACTIVE_STATUSES).map((value) => (
                    <option key={value} value={value}>{titleCase(value)}</option>
                  ))}
                </select>
              </label>

              <label className="crm-field">
                <span>Admin notes</span>
                <textarea
                  rows={4}
                  value={notes}
                  disabled={mutating}
                  onChange={(event) => setNotes(event.target.value)}
                  placeholder="Private follow-up context…"
                />
              </label>

              <div className="crm-internal-buttons">
                <button className="crm-button crm-button--primary" type="submit" disabled={mutating || !changed} aria-busy={mutation === 'save'}>
                  {mutation === 'save' ? 'Saving…' : 'Save changes'}
                </button>
                {view === 'active' ? (
                  <button className="crm-button crm-button--archive" type="button" onClick={handleArchive} disabled={mutating} aria-busy={mutation === 'archive'}>
                    {mutation === 'archive' ? 'Archiving…' : 'Archive lead'}
                  </button>
                ) : (
                  <button className="crm-button crm-button--restore" type="button" onClick={handleRestore} disabled={mutating} aria-busy={mutation === 'restore'}>
                    {mutation === 'restore' ? 'Restoring…' : 'Restore to New'}
                  </button>
                )}
              </div>
              {feedback && (
                <p className={`crm-card-feedback${feedback.includes('could not') ? ' is-error' : ''}`} role={feedback.includes('could not') ? 'alert' : 'status'}>
                  {feedback}
                </p>
              )}
            </form>

            <section className="crm-external-actions" aria-label={`Contact actions for ${lead.name}`}>
              <div className="crm-action-heading">
                <h4>Contact customer</h4>
                <span>Opens your chosen application</span>
              </div>
              <div className="crm-contact-buttons">
                {lead.email && (
                  <>
                    <button className="crm-button crm-button--outline" type="button" onClick={() => copyValue(lead.email, 'Email')}>
                      Copy email
                    </button>
                    <a className="crm-button crm-button--outline" href={`mailto:${encodeURIComponent(lead.email)}`}>
                      Open email
                    </a>
                  </>
                )}
                {lead.phone && (
                  <>
                    <button className="crm-button crm-button--outline" type="button" onClick={() => copyValue(lead.phone, 'Phone number')}>
                      Copy phone
                    </button>
                    {telephone && (
                      <a className="crm-button crm-button--outline" href={`tel:${telephone}`}>
                        Call
                      </a>
                    )}
                    {normalizedPhone && (
                      <a
                        className="crm-button crm-button--outline"
                        href={`https://wa.me/${normalizedPhone}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Open WhatsApp
                      </a>
                    )}
                  </>
                )}
                {!lead.email && !lead.phone && <p className="crm-no-contact">No contact details are available.</p>}
              </div>
              <p className="crm-contact-disclaimer">These actions open an app; they do not send a message automatically.</p>
            </section>
          </div>
      </div>
    </article>
  );
}

function Detail({ label, value }) {
  return (
    <div className="crm-detail">
      <dt>{label}</dt>
      <dd>{value || '—'}</dd>
    </div>
  );
}

function normalizeWhatsAppPhone(value) {
  const trimmed = value.trim();
  const hasInternationalPrefix = trimmed.startsWith('+') || trimmed.startsWith('00');
  const digits = trimmed.replace(/\D/g, '');
  const normalized = trimmed.startsWith('00') ? digits.slice(2) : digits;

  return hasInternationalPrefix && /^\d{8,15}$/.test(normalized) ? normalized : '';
}
