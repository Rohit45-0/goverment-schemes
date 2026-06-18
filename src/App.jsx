import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  ClipboardCheck,
  Database,
  ExternalLink,
  FileText,
  Landmark,
  LoaderCircle,
  RefreshCw,
  Search,
  Send,
  Sparkles,
  SlidersHorizontal,
  UserRound
} from "lucide-react";
import React from "react";
import { defaultProfile, emptyProfile, scenarios, states } from "./lib/defaultProfile";
import { extractLiveProfile as extractMultilingualProfile } from "./lib/liveProfile";
import { matchSchemes, summarizeResults } from "./lib/matcher";
import { translations } from "./lib/translations";

const PAGE_SIZE = 50;
const schemeSearchTextCache = new WeakMap();

const scenarioIcons = {
  "senior-bpl":          "👴",
  "student-low-income":  "📚",
  "women-entrepreneur":  "👩‍💼",
  "small-farmer":        "🌾",
  "unorganised-worker":  "🔧"
};

function displayFieldValue(value, t) {
  if (value === null || value === undefined || value === "") return t.unknownOption;
  if (typeof value === "boolean") return value ? t.yes : t.no;
  return value;
}

function getSchemeSearchText(scheme) {
  const cached = schemeSearchTextCache.get(scheme);
  if (cached) return cached;
  const text = [
    scheme.name,
    scheme.shortTitle,
    scheme.ministry,
    scheme.description,
    ...(scheme.tags || []),
    ...(scheme.categories || [])
  ]
    .join(" ")
    .toLowerCase();
  schemeSearchTextCache.set(scheme, text);
  return text;
}

function getProfileLabels(t) {
  return {
    age: t.age,
    gender: t.gender,
    state: t.state,
    residence: t.residence,
    caste: t.category,
    familyIncomeAnnual: t.annualIncome,
    isBpl: t.bpl,
    isStudent: t.studentToggle,
    isFarmer: t.farmerToggle,
    isEntrepreneur: t.entrepreneurToggle,
    hasDisability: t.disability,
    disabilityPercentage: t.disabilityPercentage,
    isWidow: t.widow,
    hasBankAccount: t.bankAccount,
    occupation: t.occupation,
    educationLevel: t.education
  };
}

function formatMatchMessage(item, t) {
  if (typeof item === "string") return item;
  const formatter = t.match?.[item?.code];
  if (typeof formatter === "function") return formatter(item.params || {});
  return formatter || item?.params?.text || t.match?.noHardMismatch || "";
}

function statusIcon(status) {
  if (status === "Eligible")  return <CheckCircle2 size={14} />;
  if (status === "Possible")  return <ClipboardCheck size={14} />;
  if (status === "Closed")    return <AlertTriangle size={14} />;
  return <FileText size={14} />;
}

function ProfileField({ label, children }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
    </label>
  );
}

function Stat({ label, value, tone }) {
  return (
    <div className={`stat ${tone || ""}`}>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function ScoreRing({ score, status, label }) {
  const r    = 34;
  const circ = +(2 * Math.PI * r).toFixed(3);
  const clamped = Math.max(0, Math.min(100, score));
  const offset  = +(circ - (clamped / 100) * circ).toFixed(3);
  const strokeColor = {
    Eligible:      "#16a34a",
    Possible:      "#2563eb",
    Review:        "#d97706",
    "Not Eligible":"#dc2626",
    Closed:        "#9ca3af"
  }[status] || "#94a3b8";
  return (
    <div className="score-ring">
      <svg width="88" height="88" viewBox="0 0 88 88" aria-hidden="true">
        <circle cx="44" cy="44" r={r} fill="none" stroke="#e2e8f0" strokeWidth="9" />
        <circle
          cx="44" cy="44" r={r}
          fill="none" stroke={strokeColor} strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={circ} strokeDashoffset={offset}
          transform="rotate(-90 44 44)"
          style={{ transition: "stroke-dashoffset 0.6s ease-out" }}
        />
      </svg>
      <div className="score-ring-label">
        <strong>{score}</strong>
        <span>{label}</span>
      </div>
    </div>
  );
}

function normalizeAiProfile(profile) {
  const out = { ...profile };
  if (out.state && !states.includes(out.state)) delete out.state;
  if (typeof out.age === "number")
    out.age = Math.max(0, Math.min(120, Math.round(out.age)));
  if (typeof out.familyIncomeAnnual === "number")
    out.familyIncomeAnnual = Math.max(0, Math.round(out.familyIncomeAnnual));
  if (typeof out.disabilityPercentage === "number")
    out.disabilityPercentage = Math.max(0, Math.min(100, out.disabilityPercentage));
  return out;
}

// ── App ───────────────────────────────────────────────────────────────────────
function App() {
  const [schemes, setSchemes]       = React.useState([]);
  const [loadState, setLoadState]   = React.useState("loading"); // loading | ready | error

  const [lang, setLang]             = useLocalState("scheme-finder-lang", "en");
  const t = translations[lang] || translations.en;

  const [profile, setProfile]       = useLocalState("scheme-finder-profile", defaultProfile);
  const [query, setQuery]           = useLocalState("scheme-finder-query", "");
  const [statusFilter, setStatusFilter]   = useLocalState("scheme-finder-status", "All");
  const [categoryFilter, setCategoryFilter] = useLocalState("scheme-finder-category", "All");
  const [visibleCount, setVisibleCount]     = React.useState(PAGE_SIZE);

  const [aiMessage, setAiMessage]   = React.useState("");
  const [aiResult, setAiResult]     = React.useState(null);
  const [aiError, setAiError]       = React.useState("");
  const [isAnalyzing, setIsAnalyzing] = React.useState(false);
  const debouncedAiMessage = useDebouncedValue(aiMessage, 350);
  const profileLabels = React.useMemo(() => getProfileLabels(t), [t]);

  // Load schemes from /schemes.json (served as static asset, never bundled)
  React.useEffect(() => {
    const controller = new AbortController();
    fetch("/schemes.json", { cache: "force-cache", signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`Scheme data request failed with ${response.status}`);
        return response.json();
      })
      .then((data) => { setSchemes(data.schemes || []); setLoadState("ready"); })
      .catch((error) => {
        if (error.name !== "AbortError") setLoadState("error");
      });
    return () => controller.abort();
  }, []);

  React.useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const isLivePreview = debouncedAiMessage.trim().length > 15 && !aiResult;
  const liveProfile = React.useMemo(
    () => extractMultilingualProfile(debouncedAiMessage, profile),
    [debouncedAiMessage, profile]
  );
  const activeProfile = isLivePreview ? liveProfile : profile;

  const results = React.useMemo(
    () => matchSchemes(schemes, activeProfile),
    [schemes, activeProfile]
  );
  const summary = React.useMemo(() => summarizeResults(results), [results]);
  const categories = React.useMemo(
    () => Array.from(new Set(schemes.flatMap((scheme) => scheme.categories || []))).sort(),
    [schemes]
  );

  const visibleResults = React.useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return results.filter(({ scheme, status }) => {
      const matchesQuery = !normalizedQuery || getSchemeSearchText(scheme).includes(normalizedQuery);
      const matchesStatus = statusFilter === "All" || status === statusFilter;
      const matchesCategory =
        categoryFilter === "All" || (scheme.categories || []).includes(categoryFilter);
      return matchesQuery && matchesStatus && matchesCategory;
    });
  }, [results, query, statusFilter, categoryFilter]);

  // Reset pagination when the profile or filters change.
  React.useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [query, statusFilter, categoryFilter, activeProfile]);

  const isFiltered = query || statusFilter !== "All" || categoryFilter !== "All";
  const shownResults = visibleResults.slice(0, visibleCount);
  const remaining    = visibleResults.length - visibleCount;

  function updateProfile(field, value) {
    setProfile((prev) => ({ ...prev, [field]: value }));
  }
  function updateBoolean(field, value) {
    updateProfile(field, value === "true");
  }

  async function analyzeWithAi(event) {
    event.preventDefault();
    const message = aiMessage.trim();
    if (!message || isAnalyzing) return;
    setIsAnalyzing(true); setAiError(""); setAiResult(null);
    try {
      const response = await fetch("/api/ai/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, language: lang })
      });
      const text = await response.text();
      let payload;
      try { payload = JSON.parse(text); } catch {
        throw new Error(t.aiRetry);
      }
      if (!response.ok) throw new Error(payload.error || t.aiRequestFailed);
      const extracted   = Object.fromEntries(Object.entries(payload.profile || {}).filter(([, v]) => v !== null));
      const normalized  = normalizeAiProfile(extracted);
      setProfile({ ...emptyProfile, ...normalized });
      setAiResult({ ...payload, profile: normalized });
    } catch (err) {
      setAiError(err.message || t.aiRequestFailed);
    } finally {
      setIsAnalyzing(false);
    }
  }

  // ── Loading / error screen ─────────────────────────────────────────────────
  if (loadState !== "ready") {
    return (
      <main className="app-shell">
        <div className="load-screen">
          {loadState === "loading"
            ? <><LoaderCircle size={36} className="spin" /><p>{t.loading}</p></>
            : <><AlertTriangle size={36} /><p>{t.loadError}</p></>}
        </div>
      </main>
    );
  }

  return (
    <main className="app-shell">
      {/* ── Topbar ── */}
      <header className="topbar">
        <div className="topbar-brand">
          <Landmark size={26} className="brand-icon" />
          <div>
            <p className="eyebrow">{t.appSubtitle}</p>
            <h1>{t.appTitle}</h1>
          </div>
        </div>
        <div className="topbar-right">
          <div className="lang-switcher">
            {["en", "hi", "mr"].map((l) => (
              <button
                key={l}
                className={lang === l ? "active" : ""}
                onClick={() => setLang(l)}
                title={translations[l].languageName}
              >
                {translations[l][`lang${l.charAt(0).toUpperCase() + l.slice(1)}`]}
              </button>
            ))}
          </div>
          <div className="data-pill" title={t.officialDataTitle}>
            <Database size={15} />
            <span>{schemes.length} {t.schemesIndexed}</span>
          </div>
        </div>
      </header>

      {/* ── AI Panel ── */}
      <section className="ai-panel">
        <div className="ai-header-strip">
          <div className="ai-title">
            <Bot size={22} />
            <div>
              <p className="eyebrow">{t.aiLabel}</p>
              <h2>{t.aiHeading}</h2>
            </div>
          </div>
          <span className="ai-boundary">{t.aiBoundary}</span>
        </div>

        <div className="ai-body">
          <form className="ai-form" onSubmit={analyzeWithAi}>
            <textarea
              value={aiMessage}
              onChange={(e) => { setAiMessage(e.target.value); if (aiResult) setAiResult(null); }}
              placeholder={t.aiPlaceholder}
              maxLength={3000}
              aria-label={t.aiHeading}
            />
            <button type="submit" disabled={isAnalyzing || aiMessage.trim().length < 5}>
              {isAnalyzing ? <LoaderCircle className="spin" size={18} /> : <Send size={18} />}
              {isAnalyzing ? t.aiAnalyzing : t.aiAnalyze}
            </button>
          </form>

          {isLivePreview && (() => {
            const detected = Object.entries(extractMultilingualProfile(debouncedAiMessage, {}))
              .filter(([, v]) => v !== null && v !== undefined && v !== false && v !== 0)
              .slice(0, 8);
            return detected.length > 0 ? (
              <div className="live-detected">
                <Sparkles size={11} />
                {detected.map(([k, v]) => (
                  <span key={k}>{profileLabels[k] || k}: {displayFieldValue(v, t)}</span>
                ))}
              </div>
            ) : null;
          })()}

          {aiError && (
            <div className="ai-message error" role="alert">
              <AlertTriangle size={16} /><span>{aiError}</span>
            </div>
          )}

          {aiResult && (
            <div className="ai-result">
              <div className="ai-summary">
                <Sparkles size={16} /><span>{aiResult.summary}</span>
              </div>
              <div className="extracted-fields">
                {Object.entries(aiResult.profile).map(([key, value]) => (
                  <span key={key}><strong>{profileLabels[key] || key}:</strong> {displayFieldValue(value, t)}</span>
                ))}
              </div>
              {aiResult.missingFields?.length > 0 && (
                <p className="missing-fields">
                  {t.aiStillNeeded}{" "}
                  {aiResult.missingFields
                    .map((field) => profileLabels[field] || field)
                    .join(", ")}
                </p>
              )}
            </div>
          )}
        </div>
      </section>

      {/* ── Workspace ── */}
      <section className="workspace">

        {/* Profile Sidebar */}
        <aside className="profile-panel">
          <div className="panel-header">
            <div>
              <p className="eyebrow">{t.citizenProfile}</p>
              <h2>{t.eligibilityInputs}</h2>
            </div>
            <UserRound size={20} />
          </div>

          <p className="scenario-label-row">{t.quickScenarios}</p>
          <div className="scenario-grid">
            {scenarios.map((scenario) => (
              <button
                key={scenario.id}
                type="button"
                className="scenario-button"
                title={scenario.description}
                onClick={() => setProfile({ ...defaultProfile, ...scenario.profile })}
              >
                <span className="scenario-icon">{scenarioIcons[scenario.id] || "👤"}</span>
                <span className="scenario-label">{t.scenarios[scenario.id] || scenario.label}</span>
              </button>
            ))}
          </div>

          <p className="form-divider">{t.profileDetails}</p>
          <div className="form-grid">
            <ProfileField label={t.age}>
              <input
                type="number"
                min="0"
                max="120"
                value={profile.age ?? ""}
                onChange={(e) => updateProfile("age", e.target.value === "" ? null : Number(e.target.value))}
              />
            </ProfileField>
            <ProfileField label={t.gender}>
              <select value={profile.gender} onChange={(e) => updateProfile("gender", e.target.value)}>
                <option value="">{t.unknownOption}</option>
                <option value="Female">{t.female}</option>
                <option value="Male">{t.male}</option>
                <option value="Other">{t.other}</option>
              </select>
            </ProfileField>
            <ProfileField label={t.state}>
              <select value={profile.state} onChange={(e) => updateProfile("state", e.target.value)}>
                <option value="">{t.unknownOption}</option>
                {states.map((s) => <option key={s}>{s}</option>)}
              </select>
            </ProfileField>
            <ProfileField label={t.residence}>
              <select value={profile.residence} onChange={(e) => updateProfile("residence", e.target.value)}>
                <option value="">{t.unknownOption}</option>
                <option value="Rural">{t.rural}</option>
                <option value="Urban">{t.urban}</option>
              </select>
            </ProfileField>
            <ProfileField label={t.category}>
              <select value={profile.caste} onChange={(e) => updateProfile("caste", e.target.value)}>
                <option value="">{t.unknownOption}</option>
                <option value="General">{t.general}</option>
                <option value="SC">{t.sc}</option>
                <option value="ST">{t.st}</option>
                <option value="OBC">{t.obc}</option>
                <option value="PVTG">{t.pvtg}</option>
                <option value="Minority">{t.minority}</option>
              </select>
            </ProfileField>
            <ProfileField label={t.annualIncome}>
              <input
                type="number"
                min="0"
                step="10000"
                value={profile.familyIncomeAnnual ?? ""}
                onChange={(e) =>
                  updateProfile(
                    "familyIncomeAnnual",
                    e.target.value === "" ? null : Number(e.target.value)
                  )
                }
              />
            </ProfileField>
            <ProfileField label={t.occupation}>
              <select value={profile.occupation} onChange={(e) => updateProfile("occupation", e.target.value)}>
                <option value="">{t.unknownOption}</option>
                <option value="Student">{t.occStudent}</option>
                <option value="Farmer">{t.occFarmer}</option>
                <option value="Self-employed / entrepreneur">{t.occEntrepreneur}</option>
                <option value="Unorganised worker">{t.occUnorganised}</option>
                <option value="Salaried worker">{t.occSalaried}</option>
                <option value="Senior citizen">{t.occSenior}</option>
                <option value="Homemaker">{t.occHomemaker}</option>
                <option value="Unemployed">{t.occUnemployed}</option>
              </select>
            </ProfileField>
            <ProfileField label={t.education}>
              <select value={profile.educationLevel} onChange={(e) => updateProfile("educationLevel", e.target.value)}>
                <option value="">{t.unknownOption}</option>
                <option value="Below 10th">{t.eduBelow10}</option>
                <option value="10th pass">{t.edu10}</option>
                <option value="12th pass">{t.edu12}</option>
                <option value="Undergraduate">{t.eduUG}</option>
                <option value="Graduate">{t.eduGrad}</option>
                <option value="Postgraduate">{t.eduPG}</option>
              </select>
            </ProfileField>
          </div>

          <p className="form-divider" style={{ marginTop: 14 }}>{t.additionalDetails}</p>
          <div className="toggle-grid">
            {[
              ["isBpl",          t.bpl],
              ["isStudent",      t.studentToggle],
              ["isFarmer",       t.farmerToggle],
              ["isEntrepreneur", t.entrepreneurToggle],
              ["hasDisability",  t.disability],
              ["isWidow",        t.widow],
              ["hasBankAccount", t.bankAccount]
            ].map(([field, label]) => (
              <label key={field} className="toggle-row">
                <span>{label}</span>
                <select
                  value={profile[field] == null ? "" : String(profile[field])}
                  onChange={(e) =>
                    e.target.value === ""
                      ? updateProfile(field, null)
                      : updateBoolean(field, e.target.value)
                  }
                >
                  <option value="">{t.unknownOption}</option>
                  <option value="true">{t.yes}</option>
                  <option value="false">{t.no}</option>
                </select>
              </label>
            ))}
          </div>
        </aside>

        {/* Results Panel */}
        <section className="results-panel">
          <div className="results-header">
            <div>
              <p className="eyebrow">{t.indicativeNote}</p>
              <h2>{t.recommendedSchemes}</h2>
            </div>
            <div className="results-header-right">
              {isLivePreview && (
                <span className="live-badge"><Sparkles size={11} />{t.livePreview}</span>
              )}
              <div className="source-note">
                <Landmark size={13} /><span>{t.sourceNote}</span>
              </div>
            </div>
          </div>

          <div className="stats-strip">
            <Stat label={t.eligible}    value={summary.Eligible}         tone="good" />
            <Stat label={t.possible}    value={summary.Possible}         tone="mid" />
            <Stat label={t.review}      value={summary.Review} />
            <Stat label={t.notEligible} value={summary["Not Eligible"]} />
            <Stat label={t.closed}      value={summary.Closed}           tone="warn" />
          </div>

          <div className="filters">
            <label className="search-field">
              <Search size={15} />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t.searchPlaceholder} />
            </label>
            <label className="select-filter">
              <SlidersHorizontal size={15} />
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                <option value="All">{t.allStatuses}</option>
                <option value="Eligible">{t.eligible}</option>
                <option value="Possible">{t.possible}</option>
                <option value="Review">{t.review}</option>
                <option value="Not Eligible">{t.notEligible}</option>
                <option value="Closed">{t.closed}</option>
              </select>
            </label>
            <label className="select-filter wide">
              <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
                <option value="All">{t.allCategories}</option>
                {categories.map((c) => <option key={c}>{c}</option>)}
              </select>
            </label>
            <button type="button" className="icon-button" title={t.resetTitle}
              onClick={() => { setProfile(defaultProfile); setQuery(""); setStatusFilter("All"); setCategoryFilter("All"); }}>
              <RefreshCw size={15} />
            </button>
          </div>

          <p className="results-count">
            {isFiltered
              ? t.showingOf(visibleResults.length, results.length)
              : t.matchedTo(results.length)}
          </p>

          {schemes.length === 0 ? (
            <div className="empty-state">
              <Database size={36} />
              <h3>{t.noDataTitle}</h3>
              <p>{t.noDataDesc}</p>
            </div>
          ) : visibleResults.length === 0 ? (
            <div className="empty-filter">
              <Search size={32} />
              <h3>{t.noMatchTitle}</h3>
              <p>{t.noMatchDesc}</p>
            </div>
          ) : (
            <>
              <div className="results-list">
                {shownResults.map((result) => (
                  <SchemeCard key={result.scheme.slug} result={result} t={t} />
                ))}
              </div>
              {remaining > 0 && (
                <button
                  type="button"
                  className="show-more-btn"
                  onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                >
                  {t.showMore(Math.min(remaining, PAGE_SIZE))}
                  <span className="show-more-total">({remaining} {t.schemesIndexed})</span>
                </button>
              )}
            </>
          )}
        </section>
      </section>
    </main>
  );
}

function SchemeCard({ result, t }) {
  const { scheme, status, score, reasons, conflicts } = result;
  const officialUrl = scheme.sourceUrl || `https://www.myscheme.gov.in/schemes/${scheme.slug}`;
  const applyUrl    = scheme.applyChannels?.[0]?.applicationUrl;
  const statusSlug  = status.toLowerCase().replace(" ", "-");

  const statusLabel = {
    Eligible: t.eligible, Possible: t.possible, Review: t.review,
    "Not Eligible": t.notEligible, Closed: t.closed
  }[status] || status;

  return (
    <article className="scheme-card" data-status={statusSlug}>
      <div className="scheme-main">
        <div className="scheme-heading">
          <div>
            <p className="ministry">{scheme.ministry || t.govOfIndia}</p>
            <h3>{scheme.name}</h3>
          </div>
          <span className={`status-badge ${statusSlug}`}>
            {statusIcon(status)}{statusLabel}
          </span>
        </div>

        <p className="description">{scheme.description || t.noDescription}</p>

        <div className="tag-row">
          {(scheme.categories || []).slice(0, 2).map((tag) => (
            <span key={tag} className="tag-category">{tag}</span>
          ))}
          {(scheme.tags || []).slice(0, 4).map((tag) => (
            <span key={tag}>{tag}</span>
          ))}
        </div>

        <div className="reason-grid">
          <div>
            <h4>{t.whyThisResult}</h4>
            <ul>
              {(conflicts.length ? conflicts : reasons).slice(0, 4).map((reason, index) => (
                <li key={`${reason.code || reason}-${index}`}>{formatMatchMessage(reason, t)}</li>
              ))}
            </ul>
          </div>
          <div>
            <h4>{t.documentsNeeded}</h4>
            <ul>
              {(scheme.documents || []).slice(0, 4).map((d) => <li key={d}>{d}</li>)}
              {!scheme.documents?.length && <li>{t.checkOfficialPage}</li>}
            </ul>
          </div>
        </div>
      </div>

      <aside className="scheme-side">
        <ScoreRing score={score} status={status} label={t.score} />
        <dl>
          <div><dt>{t.level}</dt><dd>{scheme.level || t.unknown}</dd></div>
          <div><dt>{t.schemeFor}</dt><dd>{scheme.schemeFor || t.citizen}</dd></div>
          <div><dt>{t.closes}</dt><dd>{scheme.closeDate || t.notListed}</dd></div>
        </dl>
        <div className="actions">
          <a href={officialUrl} target="_blank" rel="noreferrer" className="btn-outline">
            <FileText size={14} />{t.officialPage}
          </a>
          {applyUrl && (
            <a href={applyUrl} target="_blank" rel="noreferrer" className="btn-primary">
              <ExternalLink size={14} />{t.applyNow}
            </a>
          )}
        </div>
      </aside>
    </article>
  );
}

function useLocalState(key, initialValue) {
  const [value, setValue] = React.useState(() => {
    try {
      const stored = window.localStorage.getItem(key);
      return stored ? JSON.parse(stored) : initialValue;
    } catch { return initialValue; }
  });
  React.useEffect(() => {
    window.localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);
  return [value, setValue];
}

function useDebouncedValue(value, delay) {
  const [debouncedValue, setDebouncedValue] = React.useState(value);
  React.useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedValue(value), delay);
    return () => window.clearTimeout(timer);
  }, [value, delay]);
  return debouncedValue;
}

export default App;
