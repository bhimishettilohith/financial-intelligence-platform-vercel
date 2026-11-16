import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import {
  LayoutDashboard, Building2, Filter, PieChart as PieIcon, Users,
  Calculator, BriefcaseBusiness, FileText, Sun, Moon, Search, Bell,
  Menu, RefreshCw, TrendingUp, Database, Activity, ArrowUpRight,
  ChevronRight, X, CircleCheck, CircleAlert, Award, ExternalLink,
  BarChart3, CalendarDays
} from "lucide-react";
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend
} from "recharts";
import "./App.css";

const API = import.meta.env.VITE_API_URL;
const PEER_GROUPS = [
  "Automobiles", "Consumer Finance", "FMCG", "IT Services",
  "Life Insurance", "Oil & Gas", "Pharmaceuticals",
  "Power & Utilities", "Private Banks", "Public Sector Banks", "Steel"
];
const COLORS = ["#6477f5", "#20b89a", "#e6a23c", "#e56b87", "#8b70d6", "#399bd5", "#d28a56", "#7c9b69", "#bd70d6", "#5c9baf"];
const METRICS = [
  ["return_on_equity_pct", "Return on Equity", "%"],
  ["return_on_capital_employed_pct", "Return on Capital Employed", "%"],
  ["net_profit_margin_pct", "Net Profit Margin", "%"],
  ["debt_to_equity", "Debt / Equity", ""],
  ["free_cash_flow_cr", "Free Cash Flow", " Cr"],
  ["interest_coverage", "Interest Coverage", "x"],
  ["asset_turnover", "Asset Turnover", "x"],
  ["eps_cagr_5yr", "EPS CAGR (5Y)", "%"],
  ["revenue_cagr_5yr", "Revenue CAGR (5Y)", "%"],
  ["pat_cagr_5yr", "PAT CAGR (5Y)", "%"]
];
const PORTFOLIO_METRICS = [
  ["return_on_equity_pct", "Return on Equity", "%"],
  ["return_on_capital_employed_pct", "Return on Capital Employed", "%"],
  ["debt_to_equity", "Debt / Equity", "x"],
  ["free_cash_flow_cr", "Free Cash Flow", " Cr"],
  ["interest_coverage", "Interest Coverage", "x"],
  ["asset_turnover", "Asset Turnover", "x"],
  ["net_profit_margin_pct", "Net Profit Margin", "%"],
  ["revenue_cagr_5yr", "Revenue CAGR (5Y)", "%"],
  ["pat_cagr_5yr", "PAT CAGR (5Y)", "%"],
  ["eps_cagr_5yr", "EPS CAGR (5Y)", "%"]
];

const fmt = (v) => v == null || v === "" || !Number.isFinite(Number(v))
  ? "N/A"
  : Number(v).toLocaleString("en-IN", { maximumFractionDigits: 2 });
const metricFmt = (v, suffix = "") => v == null || v === "" ? "N/A" : `${fmt(v)}${suffix}`;
const getRows = (data) => Array.isArray(data) ? data : data?.data || [];
const companyLabel = (c) => `${(c.company_name || c.id || c.ticker || "").trim()}${c.id || c.ticker ? ` (${c.id || c.ticker})` : ""}`;

export default function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem("fip-theme") || "dark");
  const [activePage, setActivePage] = useState("Overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [companies, setCompanies] = useState([]);
  const [sectors, setSectors] = useState([]);
  const [screenerData, setScreenerData] = useState([]);
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [selectedSector, setSelectedSector] = useState("All");

  useEffect(() => localStorage.setItem("fip-theme", theme), [theme]);

  async function loadDashboard() {
    setLoading(true);
    setError("");
    const endpoints = [
      ["health", "/api/v1/health"],
      ["companies", "/api/v1/companies"],
      ["sectors", "/api/v1/sectors"],
      ["screener", "/api/v1/screener"]
    ];
    const results = await Promise.allSettled(endpoints.map(([, path]) => axios.get(`${API}${path}`)));
    const failures = [];
    results.forEach((result, index) => {
      const key = endpoints[index][0];
      if (result.status === "rejected") {
        failures.push(`${key}: ${result.reason?.response?.data?.detail || result.reason?.message || "request failed"}`);
        return;
      }
      if (key === "health") setHealth(result.value.data);
      if (key === "companies") setCompanies(getRows(result.value.data));
      if (key === "sectors") setSectors(getRows(result.value.data));
      if (key === "screener") setScreenerData(getRows(result.value.data));
    });
    if (failures.length) setError(`Some dashboard data could not be loaded — ${failures.join("; ")}`);
    setLoading(false);
  }

  useEffect(() => { loadDashboard(); }, []);

  const filteredCompanies = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return companies;
    return companies.filter(c => [c.company_name, c.id, c.broad_sector, c.sub_sector]
      .filter(Boolean).some(v => String(v).toLowerCase().includes(q)));
  }, [companies, search]);

  const sectorData = useMemo(() => {
    if (sectors.length) return sectors.map(s => ({ name: s.broad_sector || "Other", value: Number(s.company_count || 0) })).sort((a, b) => b.value - a.value);
    const counts = {};
    companies.forEach(c => { const k = c.broad_sector || "Other"; counts[k] = (counts[k] || 0) + 1; });
    return Object.entries(counts).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
  }, [companies, sectors]);

  const counts = health?.db_row_counts || {};
  const cards = [
    ["Companies", counts.companies ?? companies.length, Building2, "blue"],
    ["Profit & Loss Records", counts.profitandloss, TrendingUp, "green"],
    ["Balance Sheet Records", counts.balancesheet, Database, "purple"],
    ["Stock Price Records", counts.stock_prices, Activity, "orange"]
  ];
  const nav = [
    ["Overview", LayoutDashboard], ["Companies", Building2], ["Stock Screener", Filter],
    ["Sector Analysis", PieIcon], ["Peer Comparison", Users], ["Valuation", Calculator],
    ["Portfolio", BriefcaseBusiness], ["Reports & Documents", FileText]
  ];

  return <div className="app-shell" data-theme={theme}>
    {sidebarOpen && <div className="mobile-overlay" onClick={() => setSidebarOpen(false)} />}
    <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
      <div className="brand">
        <div className="brand-icon"><Activity size={25} /></div>
        <div className="brand-title"><h2>Financial</h2><h2>Intelligence</h2><h2>Platform</h2></div>
        <button className="mobile-close icon-button" onClick={() => setSidebarOpen(false)}><X size={19} /></button>
      </div>
      <div className="nav-heading">WORKSPACE</div>
      <nav className="navigation">{nav.map(([name, Icon]) => <button key={name} className={`nav-item ${activePage === name ? "active" : ""}`} onClick={() => { setActivePage(name); setSidebarOpen(false); }}><Icon size={19} /><span>{name}</span>{activePage === name && <ChevronRight size={16} className="nav-arrow" />}</button>)}</nav>
      <div className="sidebar-bottom"><div className="database-card"><div className="database-heading"><Database size={17} /><span>DATABASE STATUS</span></div><div className="database-status"><span className={`status-dot ${health?.status === "ok" ? "online" : "offline"}`} />{health?.database === "connected" ? "Connected" : loading ? "Checking..." : "Unavailable"}</div><span className="database-caption">Financial data repository</span></div><div className="sidebar-footer">Financial Intelligence Platform</div></div>
    </aside>

    <main className="main-area">
      <header className="topbar"><div className="topbar-left"><button className="icon-button mobile-menu" onClick={() => setSidebarOpen(true)}><Menu size={21} /></button><div><div className="breadcrumb">Workspace / {activePage}</div><h1>{activePage}</h1></div></div>
        <div className="topbar-actions"><div className="live-indicator"><span className="status-dot online" /><span>Live API</span></div><button className="icon-button" title="Refresh data" onClick={loadDashboard}><RefreshCw size={18} /></button><button className="icon-button theme-button" title="Switch theme" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>{theme === "dark" ? <Sun size={19} /> : <Moon size={19} />}</button><button className="icon-button notification-button" title="Notifications"><Bell size={18} /></button><div className="avatar">L</div></div>
      </header>
      <div className="content">
        {error && <div className="error-banner"><CircleAlert size={19} /><span>{error}</span><button onClick={loadDashboard}>Retry</button></div>}
        {activePage === "Overview" && <>
          <Welcome eyebrow="FINANCIAL OVERVIEW" title="Welcome to Financial Intelligence Platform" description="Your financial intelligence, all in one place. Monitor companies, analyze performance and discover insights." action={<button className="primary-button" onClick={loadDashboard}><RefreshCw size={16} />Refresh data</button>} />
          <section className="kpi-grid">{cards.map(([label, value, Icon, color]) => <Kpi key={label} label={label} value={loading ? "..." : fmt(value)} Icon={Icon} color={color} foot="Records in database" />)}</section>
          <section className="analytics-grid">
            <div className="panel sector-panel"><PanelHeading title="Sector Distribution" subtitle="Companies across industry sectors" tag="BY COMPANY COUNT" />{sectorData.length ? <div className="chart-layout"><div className="donut-chart"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={sectorData} dataKey="value" nameKey="name" innerRadius="62%" outerRadius="88%" paddingAngle={3} stroke="none">{sectorData.map((x, i) => <Cell key={x.name} fill={COLORS[i % COLORS.length]} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer><div className="donut-center"><strong>{companies.length}</strong><span>Companies</span></div></div><div className="sector-legend">{sectorData.slice(0, 8).map((s, i) => <div className="legend-row" key={s.name}><span className="legend-dot" style={{ background: COLORS[i % COLORS.length] }} /><span className="legend-name">{s.name}</span><strong>{s.value}</strong></div>)}</div></div> : <Empty>{loading ? "Loading sector data..." : "No sector data available"}</Empty>}</div>
            <div className="panel database-panel"><PanelHeading title="Database Overview" subtitle="Financial data availability" /><div className="database-big-status">{health?.database === "connected" ? <CircleCheck size={21} /> : <CircleAlert size={21} />}<strong>{health?.database === "connected" ? "Database Connected" : loading ? "Connecting..." : "Connection unavailable"}</strong></div><div className="record-list">{[["Cash Flow", counts.cashflow], ["Financial Ratios", counts.financial_ratios], ["Documents", counts.documents], ["Peer Groups", counts.peer_groups], ["Stock Prices", counts.stock_prices]].map(([l, v]) => <div className="record-row" key={l}><span>{l}</span><strong>{fmt(v)}</strong></div>)}</div><div className="database-version">API Version {health?.version || "—"}</div></div>
          </section>
          <CompanyTable companies={companies.slice(0, 8)} title="Top Companies" subtitle="A quick view of companies in your database" />
        </>}
        {activePage === "Companies" && <CompanyTable companies={filteredCompanies} title="Company Directory" subtitle={`${companies.length} companies available in your database`} search={search} setSearch={setSearch} showSearch />}
        {activePage === "Stock Screener" && <StockScreener data={screenerData} loading={loading} sectors={sectors} />}
        {activePage === "Sector Analysis" && <SectorAnalysis sectors={sectors} companies={companies} selectedSector={selectedSector} setSelectedSector={setSelectedSector} />}
        {activePage === "Peer Comparison" && <PeerComparison companies={companies} />}
        {activePage === "Valuation" && <Valuation companies={companies} />}
        {activePage === "Portfolio" && <PortfolioAnalytics />}
        {activePage === "Reports & Documents" && <ReportsDocuments companies={companies} />}
        <footer className="page-footer"><span>© 2026 Financial Intelligence Platform</span><span>{health?.database === "connected" ? "System operational" : "Checking system"}</span></footer>
      </div>
    </main>
  </div>;
}

function Welcome({ eyebrow, title, description, action }) {
  return <section className="welcome-row"><div><div className="eyebrow">{eyebrow}</div><h2>{title}</h2><p>{description}</p></div>{action}</section>;
}
function Kpi({ label, value, Icon, color, foot }) {
  return <div className="kpi-card"><div className="kpi-top"><span>{label}</span><div className={`kpi-icon ${color}`}><Icon size={20} /></div></div><div className="kpi-value">{value}</div><div className="kpi-foot"><span className="kpi-foot-icon"><ArrowUpRight size={14} /></span><span>{foot}</span></div></div>;
}
function PanelHeading({ title, subtitle, tag }) {
  return <div className="panel-heading"><div><h3>{title}</h3><p>{subtitle}</p></div>{tag && <span className="panel-tag">{tag}</span>}</div>;
}
function Empty({ children }) { return <div className="empty-chart">{children}</div>; }

function CompanyTable({ companies, title, subtitle, search, setSearch, showSearch = false }) {
  return <section className="panel company-panel"><div className="panel-heading company-heading"><div><h3>{title}</h3><p>{subtitle}</p></div>{showSearch && <div className="search-box"><Search size={17} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search companies..." /></div>}</div><div className="table-wrap"><table><thead><tr><th>COMPANY</th><th>SYMBOL</th><th>SECTOR</th><th>SUB-SECTOR</th><th>ROE</th><th>ROCE</th><th>MARKET CAP</th></tr></thead><tbody>{companies.map((c, i) => { const n = c.company_name?.trim() || "—"; return <tr key={c.id || i}><td><div className="company-name-cell"><div className="company-avatar">{n === "—" ? "?" : n[0].toUpperCase()}</div><strong>{n}</strong></div></td><td className="symbol-cell">{c.id || "—"}</td><td>{c.broad_sector || "—"}</td><td>{c.sub_sector || "—"}</td><td>{metricFmt(c.roe_pct, "%")}</td><td>{metricFmt(c.roce_pct, "%")}</td><td><span className="market-badge">{c.market_cap_category || "—"}</span></td></tr>; })}{!companies.length && <tr><td colSpan="7" className="empty-table">No companies found.</td></tr>}</tbody></table></div><div className="table-footer"><span>Showing {companies.length} companies</span><span>Source: Financial database</span></div></section>;
}

function SectorAnalysis({ sectors, companies, selectedSector, setSelectedSector }) {
  const selected = sectors.find(s => s.broad_sector === selectedSector);
  const filtered = selectedSector === "All" ? companies : companies.filter(c => c.broad_sector === selectedSector);
  const chart = [...sectors].sort((a, b) => Number(b.company_count || 0) - Number(a.company_count || 0));
  return <>
    <Welcome eyebrow="INDUSTRY INTELLIGENCE" title="Sector Analysis" description="Explore industry distribution, company performance and available financial indicators across sectors." />
    <section className="kpi-grid"><Kpi label="Total Sectors" value={sectors.length} Icon={PieIcon} color="blue" foot="Industry classifications" /><Kpi label="Total Companies" value={companies.length} Icon={Building2} color="green" foot="Across all sectors" /><Kpi label="Selected Sector" value={selectedSector} Icon={Filter} color="purple" foot={`${filtered.length} companies`} /></section>
    <section className="analytics-grid"><div className="panel"><PanelHeading title="Sector-wise Company Distribution" subtitle="Number of companies in each industry sector" />{chart.length ? <div style={{ width: "100%", height: 340 }}><ResponsiveContainer width="100%" height="100%"><BarChart data={chart} margin={{ top: 10, right: 15, left: 0, bottom: 65 }}><CartesianGrid strokeDasharray="3 3" stroke="var(--border)" /><XAxis dataKey="broad_sector" angle={-35} textAnchor="end" interval={0} tick={{ fill: "var(--muted)", fontSize: 10 }} height={85} /><YAxis allowDecimals={false} /><Tooltip /><Bar dataKey="company_count" name="Companies" fill="#6477f5" radius={[5, 5, 0, 0]} /></BarChart></ResponsiveContainer></div> : <Empty>No sector data available</Empty>}</div>
      <div className="panel"><PanelHeading title="Sector Financial Metrics" subtitle="Median indicators for the selected sector" /><label className="filter-label" htmlFor="sector-selector">Select industry sector</label><select id="sector-selector" className="filter-select" value={selectedSector} onChange={e => setSelectedSector(e.target.value)}><option value="All">All sectors</option>{sectors.map(s => <option key={s.broad_sector}>{s.broad_sector}</option>)}</select>{selected ? <div className="sector-metrics">{[["Company Count", fmt(selected.company_count)], ["Median ROE", metricFmt(selected.median_roe, "%")], ["Median Debt / Equity", metricFmt(selected.median_de)], ["Median P/E", metricFmt(selected.median_pe)]].map(([l, v]) => <div className="record-row" key={l}><span>{l}</span><strong>{v}</strong></div>)}</div> : <p className="sector-note">Select a sector to view its financial indicators.</p>}</div>
    </section>
    <section className="panel sector-summary-panel"><PanelHeading title="Sector Summary" subtitle="Company distribution and available sector metrics" /><div className="table-wrap"><table><thead><tr><th>SECTOR</th><th>COMPANIES</th><th>MEDIAN ROE</th><th>MEDIAN DEBT / EQUITY</th><th>MEDIAN P/E</th></tr></thead><tbody>{sectors.map(s => <tr key={s.broad_sector} onClick={() => setSelectedSector(s.broad_sector)} style={{ cursor: "pointer" }}><td><strong>{s.broad_sector}</strong></td><td>{fmt(s.company_count)}</td><td>{metricFmt(s.median_roe, "%")}</td><td>{metricFmt(s.median_de)}</td><td>{metricFmt(s.median_pe)}</td></tr>)}</tbody></table></div><div className="table-footer"><span>{sectors.length} sectors available</span><span>Source: Financial database</span></div></section>
    <CompanyTable companies={filtered} title={selectedSector === "All" ? "Companies by Sector" : `${selectedSector} Companies`} subtitle={`${filtered.length} companies found`} />
  </>;
}

function StockScreener({ data, loading, sectors }) {
  const [query, setQuery] = useState(""); const [sector, setSector] = useState("All"); const [cap, setCap] = useState("All"); const [sort, setSort] = useState("rank"); const [order, setOrder] = useState("asc");
  const caps = [...new Set(data.map(x => x.market_cap_category).filter(Boolean))].sort();
  const results = useMemo(() => { let rows = [...data]; const q = query.toLowerCase().trim(); if (q) rows = rows.filter(x => [x.ticker, x.company_name, x.broad_sector, x.sub_sector].filter(Boolean).some(v => String(v).toLowerCase().includes(q))); if (sector !== "All") rows = rows.filter(x => x.broad_sector === sector); if (cap !== "All") rows = rows.filter(x => x.market_cap_category === cap); rows.sort((a, b) => { const x = a[sort], y = b[sort]; if (x == null && y == null) return 0; if (x == null) return 1; if (y == null) return -1; const d = typeof x === "string" ? String(x).localeCompare(String(y)) : Number(x) - Number(y); return order === "asc" ? d : -d; }); return rows; }, [data, query, sector, cap, sort, order]);
  const avg = data.length ? data.reduce((s, x) => s + Number(x.composite_quality_score || 0), 0) / data.length : 0; const high = data.length ? Math.max(...data.map(x => Number(x.composite_quality_score || 0))) : 0;
  return <><Welcome eyebrow="EQUITY RESEARCH & DISCOVERY" title="Stock Screener" description="Discover and compare companies using financial indicators, growth metrics and composite quality scores." action={<button className="primary-button" onClick={() => { setQuery(""); setSector("All"); setCap("All"); setSort("rank"); setOrder("asc"); }}><RefreshCw size={16} />Reset filters</button>} />
    <section className="kpi-grid"><Kpi label="Companies Screened" value={loading ? "..." : data.length} Icon={Building2} color="blue" foot="Available screener records" /><Kpi label="Average Quality Score" value={loading ? "..." : avg.toFixed(1)} Icon={Award} color="green" foot="Across screener records" /><Kpi label="Highest Quality Score" value={loading ? "..." : high} Icon={TrendingUp} color="purple" foot="Highest recorded score" /><Kpi label="Matching Companies" value={loading ? "..." : results.length} Icon={Filter} color="orange" foot="Based on current filters" /></section>
    <section className="panel screener-filter-panel"><PanelHeading title="Screen Companies" subtitle="Search and filter the available company universe" /><div className="screener-filters"><div className="screener-search"><label>Search company</label><div className="search-box"><Search size={17} /><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Company name or ticker..." /></div></div><div><label>Sector</label><select className="filter-select" value={sector} onChange={e => setSector(e.target.value)}><option>All</option>{sectors.map(s => <option key={s.broad_sector}>{s.broad_sector}</option>)}</select></div><div><label>Market Cap</label><select className="filter-select" value={cap} onChange={e => setCap(e.target.value)}><option>All</option>{caps.map(x => <option key={x}>{x}</option>)}</select></div><div><label>Sort by</label><select className="filter-select" value={sort} onChange={e => setSort(e.target.value)}><option value="rank">Rank</option><option value="composite_quality_score">Quality Score</option><option value="revenue_cagr_5yr">Revenue CAGR</option><option value="pat_cagr_5yr">PAT CAGR</option><option value="return_on_equity_pct">ROE</option><option value="return_on_capital_employed_pct">ROCE</option></select></div><div><label>Order</label><select className="filter-select" value={order} onChange={e => setOrder(e.target.value)}><option value="asc">Ascending</option><option value="desc">Descending</option></select></div></div></section>
    <section className="panel company-panel screener-results"><div className="panel-heading company-heading"><div><h3>Screening Results</h3><p>{results.length} matching companies</p></div><span className="panel-tag">LIVE API DATA</span></div>{loading ? <Empty>Loading stock screener data...</Empty> : <div className="table-wrap"><table className="screener-table"><thead><tr>{["RANK", "COMPANY", "TICKER", "SECTOR", "MARKET CAP", "QUALITY SCORE", "ROE", "ROCE", "DEBT / EQUITY", "FREE CASH FLOW (CR)", "REVENUE CAGR", "PAT CAGR"].map(x => <th key={x}>{x}</th>)}</tr></thead><tbody>{results.map((x, i) => <tr key={x.ticker || i}><td><span className="rank-badge">#{x.rank ?? "—"}</span></td><td><div className="company-name-cell"><div className="company-avatar">{(x.company_name || x.ticker || "?").trim()[0].toUpperCase()}</div><strong>{x.company_name?.trim() || "—"}</strong></div></td><td className="symbol-cell">{x.ticker || "—"}</td><td>{x.broad_sector || "—"}</td><td><span className="market-badge">{x.market_cap_category || "—"}</span></td><td><span className="quality-score">{x.composite_quality_score ?? "N/A"}</span></td><td>{metricFmt(x.return_on_equity_pct, "%")}</td><td>{metricFmt(x.return_on_capital_employed_pct, "%")}</td><td>{metricFmt(x.debt_to_equity)}</td><td>{metricFmt(x.free_cash_flow_cr)}</td><td>{metricFmt(x.revenue_cagr_5yr, "%")}</td><td>{metricFmt(x.pat_cagr_5yr, "%")}</td></tr>)}{!results.length && <tr><td colSpan="12" className="empty-table">No companies match your filters.</td></tr>}</tbody></table></div>}<div className="table-footer"><span>Showing {results.length} of {data.length} companies</span><span>Source: Financial database</span></div></section>
    <div className="screener-disclaimer"><CircleAlert size={16} /><span>Metrics are displayed as returned by the backend. N/A indicates a null or unavailable value. This screener is an analytical tool, not an investment recommendation.</span></div>
  </>;
}

function PeerComparison() {
  const [group, setGroup] = useState(PEER_GROUPS[0]);
  const [members, setMembers] = useState([]);
  const [ticker, setTicker] = useState("");
  const [comparison, setComparison] = useState(null);
  const [groupLoading, setGroupLoading] = useState(false);
  const [compareLoading, setCompareLoading] = useState(false);
  const [peerError, setPeerError] = useState("");

  useEffect(() => {
    let alive = true;
    async function loadGroup() {
      setGroupLoading(true); setPeerError(""); setMembers([]); setComparison(null); setTicker("");
      try {
        const response = await axios.get(`${API}/api/v1/peers/${encodeURIComponent(group)}`);
        const rows = getRows(response.data);
        if (!alive) return;
        setMembers(rows);
        const benchmark = rows.find(x => x.is_benchmark);
        setTicker(benchmark?.ticker || rows[0]?.ticker || "");
        if (!rows.length) setPeerError("No companies were returned for this peer group.");
      } catch (e) { if (alive) setPeerError(e.response?.data?.detail || e.message || "Unable to load this peer group."); }
      finally { if (alive) setGroupLoading(false); }
    }
    loadGroup(); return () => { alive = false; };
  }, [group]);

  useEffect(() => {
    if (!ticker) return;
    let alive = true;
    async function loadComparison() {
      setCompareLoading(true); setComparison(null); setPeerError("");
      try {
        const response = await axios.get(`${API}/api/v1/peers/company/${encodeURIComponent(ticker)}/compare`);
        if (alive) setComparison(response.data);
      } catch (e) { if (alive) setPeerError(e.response?.data?.detail || e.message || "Unable to compare this company."); }
      finally { if (alive) setCompareLoading(false); }
    }
    loadComparison(); return () => { alive = false; };
  }, [ticker]);

  const benchmarkName = useMemo(() => {
    const id = comparison?.benchmark_company;
    return members.find(x => x.ticker === id)?.company_name || id || "Not specified";
  }, [comparison, members]);
  const companyName = members.find(x => x.ticker === ticker)?.company_name || ticker;
  const chartRows = useMemo(() => METRICS.map(([key, label]) => ({ metric: label, Company: comparison?.company?.[key] == null ? null : Number(comparison.company[key]), PeerAverage: comparison?.peer_average?.[key] == null ? null : Number(comparison.peer_average[key]), Benchmark: comparison?.benchmark?.[key] == null ? null : Number(comparison.benchmark[key]), hasValue: comparison?.company?.[key] != null || comparison?.peer_average?.[key] != null || comparison?.benchmark?.[key] != null })).filter(x => x.hasValue), [comparison]);

  return <>
    <Welcome eyebrow="RELATIVE PERFORMANCE & INDUSTRY BENCHMARKING" title="Peer Comparison" description="Compare a company against its industry peer group and designated benchmark using the latest available peer metrics." action={<button className="primary-button" onClick={() => { setGroup(PEER_GROUPS[0]); setTicker(""); }}><RefreshCw size={16} />Reset selection</button>} />
    <section className="panel screener-filter-panel"><PanelHeading title="Select Peer Group and Company" subtitle="Choose an industry group, then select a company to compare" /><div className="peer-select-grid"><div><label htmlFor="peer-group">Peer Group</label><select id="peer-group" className="filter-select" value={group} onChange={e => setGroup(e.target.value)}>{PEER_GROUPS.map(g => <option key={g}>{g}</option>)}</select></div><div><label htmlFor="peer-company">Company</label><select id="peer-company" className="filter-select" value={ticker} onChange={e => setTicker(e.target.value)} disabled={groupLoading || !members.length}><option value="">Select a company</option>{members.map(m => <option key={m.ticker} value={m.ticker}>{m.company_name} ({m.ticker}){m.is_benchmark ? " — Benchmark" : ""}</option>)}</select></div></div></section>
    {peerError && <div className="error-banner"><CircleAlert size={18} /><span>{peerError}</span></div>}
    {groupLoading || compareLoading ? <div className="panel"><Empty>Loading peer comparison data...</Empty></div> : comparison && <>
      <section className="kpi-grid"><Kpi label="Peer Group" value={comparison.peer_group || group} Icon={Users} color="blue" foot={`${members.length} companies in this group`} /><Kpi label="Selected Company" value={ticker} Icon={Building2} color="green" foot={companyName} /><Kpi label="Benchmark Company" value={comparison.benchmark_company || "N/A"} Icon={Award} color="purple" foot={benchmarkName} /><Kpi label="Available Metrics" value={chartRows.length} Icon={Activity} color="orange" foot="Metrics with comparison data" /></section>
      <section className="panel peer-chart-panel"><PanelHeading title="Financial Metric Comparison" subtitle={`${companyName} vs peer group average vs benchmark`} />{chartRows.length ? <div className="peer-chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={chartRows} margin={{ top: 15, right: 20, left: 5, bottom: 65 }}><CartesianGrid strokeDasharray="3 3" stroke="var(--border)" /><XAxis dataKey="metric" angle={-25} textAnchor="end" interval={0} height={85} tick={{ fill: "var(--muted)", fontSize: 11 }} /><YAxis tick={{ fill: "var(--muted)", fontSize: 11 }} /><Tooltip formatter={(v, name) => [fmt(v), name]} /><Legend /><Bar dataKey="Company" fill="#6477f5" radius={[4, 4, 0, 0]} /><Bar dataKey="PeerAverage" name="Peer Average" fill="#20b89a" radius={[4, 4, 0, 0]} /><Bar dataKey="Benchmark" fill="#e6a23c" radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer></div> : <Empty>No comparable metric values were returned.</Empty>}</section>
      <section className="panel company-panel"><PanelHeading title="Detailed Financial Comparison" subtitle="Latest metric values returned by the peer comparison API" /><div className="table-wrap"><table><thead><tr><th>FINANCIAL METRIC</th><th>SELECTED COMPANY</th><th>PEER AVERAGE</th><th>BENCHMARK</th></tr></thead><tbody>{METRICS.map(([key, label, suffix]) => <tr key={key}><td><strong>{label}</strong></td><td>{metricFmt(comparison.company?.[key], suffix)}</td><td>{metricFmt(comparison.peer_average?.[key], suffix)}</td><td>{metricFmt(comparison.benchmark?.[key], suffix)}</td></tr>)}</tbody></table></div><div className="table-footer"><span>Peer group: {comparison.peer_group}</span><span>Benchmark: {comparison.benchmark_company || "Not specified"}</span></div></section>
      <section className="panel company-panel"><PanelHeading title={`${comparison.peer_group} Peer Group Members`} subtitle="Companies returned by the peer-group endpoint" /><div className="table-wrap"><table><thead><tr><th>COMPANY</th><th>TICKER</th><th>ROLE</th><th>METRIC RECORDS</th></tr></thead><tbody>{members.map(m => <tr key={m.ticker}><td><strong>{m.company_name}</strong></td><td className="symbol-cell">{m.ticker}</td><td>{m.is_benchmark ? <span className="market-badge">Benchmark</span> : "Peer"}</td><td>{m.metrics?.length ?? 0}</td></tr>)}</tbody></table></div><div className="table-footer"><span>{members.length} companies in group</span><span>Source: Peer groups database</span></div></section>
      <div className="screener-disclaimer"><CircleAlert size={16} /><span>Peer averages are reproduced from the backend response. The current service calculates the average across all records in the peer group, which may include the selected company. Metric values are not investment recommendations.</span></div>
    </>}
    {!groupLoading && !compareLoading && !comparison && !peerError && <div className="panel"><Empty>Select a peer group and company to view the comparison.</Empty></div>}
  </>;
}

function Valuation({ companies }) {
  const [ticker, setTicker] = useState(companies[0]?.id || "");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!ticker && companies.length) setTicker(companies[0].id);
  }, [companies, ticker]);

  useEffect(() => {
    if (!ticker) return;
    let alive = true;
    async function fetchValuation() {
      setLoading(true); setError(""); setResult(null);
      try {
        const response = await axios.get(`${API}/api/v1/market-cap/${encodeURIComponent(ticker)}`);
        if (alive) setResult(response.data);
      } catch (e) {
        if (alive) setError(e.response?.data?.detail || e.message || "Unable to load valuation information.");
      } finally { if (alive) setLoading(false); }
    }
    fetchValuation();
    return () => { alive = false; };
  }, [ticker]);

  const selected = companies.find(c => c.id === ticker);
  return <>
    <Welcome eyebrow="VALUATION RESEARCH" title="Valuation" description="Review the availability of historical market-cap and valuation-multiple data for companies in the database." />
    <section className="panel screener-filter-panel"><PanelHeading title="Select Company" subtitle="Choose a company to check its valuation data availability" /><div style={{ maxWidth: 520 }}><label htmlFor="valuation-company">Company</label><select id="valuation-company" className="filter-select" value={ticker} onChange={e => setTicker(e.target.value)}><option value="">Select a company</option>{companies.map(c => <option key={c.id} value={c.id}>{companyLabel(c)}</option>)}</select></div></section>
    <section className="kpi-grid"><Kpi label="Selected Company" value={ticker || "—"} Icon={Building2} color="blue" foot={selected?.company_name?.trim() || "Company ticker"} /><Kpi label="Historical Market Cap" value="Unavailable" Icon={BarChart3} color="orange" foot="Not present in current dataset" /><Kpi label="Valuation Multiples" value="Unavailable" Icon={Calculator} color="purple" foot="P/E, P/B and EV/EBITDA" /></section>
    <section className="panel"><PanelHeading title="Valuation Data Availability" subtitle="Response from the market-cap API" />{loading ? <Empty>Checking valuation data...</Empty> : error ? <div className="error-banner"><CircleAlert size={18} /><span>{error}</span></div> : result ? <div style={{ padding: "8px 0 18px" }}><div className="database-big-status"><CircleAlert size={21} /><strong>{result.available ? "Valuation data available" : "Historical valuation data unavailable"}</strong></div><p style={{ color: "var(--muted)", lineHeight: 1.7 }}>{result.message || "The API did not provide an explanatory message."}</p><div className="record-list">{[["P/E Ratio", "N/A"], ["P/B Ratio", "N/A"], ["EV / EBITDA", "N/A"], ["Dividend Yield", "N/A"], ["Historical Market Cap", "N/A"]].map(([label, value]) => <div className="record-row" key={label}><span>{label}</span><strong>{value}</strong></div>)}</div></div> : <Empty>Select a company to check valuation data.</Empty>}</section>
    <div className="screener-disclaimer"><CircleAlert size={16} /><span>The current backend service explicitly reports that historical valuation multiples are not available in the dataset. No valuation figures are estimated or fabricated in this page.</span></div>
  </>;
}

function PortfolioAnalytics() {
  const [stats, setStats] = useState([]);
  const [metric, setMetric] = useState(PORTFOLIO_METRICS[0][0]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    async function fetchStats() {
      setLoading(true); setError("");
      try {
        const response = await axios.get(`${API}/api/v1/portfolio/stats`);
        if (alive) {
          const rows = getRows(response.data);
          setStats(rows);
          if (rows.length && !rows.some(r => r.metric === metric)) setMetric(rows[0].metric);
        }
      } catch (e) {
        if (alive) setError(e.response?.data?.detail || e.message || "Unable to load portfolio analytics.");
      } finally { if (alive) setLoading(false); }
    }
    fetchStats();
    return () => { alive = false; };
  }, []);

  const selected = stats.find(s => s.metric === metric);
  const metricInfo = PORTFOLIO_METRICS.find(x => x[0] === metric);
  const chartData = selected ? ["P10", "P20", "P30", "P40", "P50", "P60", "P70", "P80", "P90"].map(p => ({ percentile: p, value: selected[p] })) : [];
  const median = selected?.P50;
  return <>
    <Welcome eyebrow="CROSS-COMPANY FINANCIAL DISTRIBUTION" title="Portfolio Analytics" description="Explore percentile benchmarks for financial KPIs across the companies in the financial database." action={<button className="primary-button" onClick={() => window.location.reload()}><RefreshCw size={16} />Refresh analytics</button>} />
    <div className="screener-disclaimer"><CircleAlert size={16} /><span>This module shows cross-company KPI percentile statistics. It does not represent personal portfolio holdings, transactions or investment returns.</span></div>
    {error && <div className="error-banner"><CircleAlert size={18} /><span>{error}</span></div>}
    <section className="panel screener-filter-panel"><PanelHeading title="Choose Financial KPI" subtitle="Select one of the metrics returned by the portfolio statistics endpoint" /><div style={{ maxWidth: 560 }}><label htmlFor="portfolio-metric">Financial metric</label><select id="portfolio-metric" className="filter-select" value={metric} onChange={e => setMetric(e.target.value)}>{PORTFOLIO_METRICS.map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></div></section>
    {loading ? <div className="panel"><Empty>Loading percentile statistics...</Empty></div> : selected ? <>
      <section className="kpi-grid"><Kpi label="Selected Metric" value={metricInfo?.[1] || metric} Icon={Activity} color="blue" foot="Financial KPI" /><Kpi label="P50 Median" value={metricFmt(median, metricInfo?.[2] === "x" ? "x" : metricInfo?.[2])} Icon={Award} color="green" foot="50th percentile" /><Kpi label="P10" value={metricFmt(selected.P10, metricInfo?.[2])} Icon={TrendingUp} color="purple" foot="10th percentile" /><Kpi label="P90" value={metricFmt(selected.P90, metricInfo?.[2])} Icon={BarChart3} color="orange" foot="90th percentile" /></section>
      <section className="panel"><PanelHeading title="Percentile Distribution" subtitle={`${metricInfo?.[1] || metric}: P10 through P90`} /><div style={{ width: "100%", height: 340 }}><ResponsiveContainer width="100%" height="100%"><BarChart data={chartData} margin={{ top: 15, right: 20, left: 5, bottom: 10 }}><CartesianGrid strokeDasharray="3 3" stroke="var(--border)" /><XAxis dataKey="percentile" tick={{ fill: "var(--muted)" }} /><YAxis tick={{ fill: "var(--muted)" }} /><Tooltip formatter={v => [metricFmt(v, metricInfo?.[2]), "Value"]} /><Bar dataKey="value" name="Percentile value" fill="#6477f5" radius={[5, 5, 0, 0]} /></BarChart></ResponsiveContainer></div></section>
      <section className="panel company-panel"><PanelHeading title="Percentile Values" subtitle="Values calculated by the backend from the latest available record per company" /><div className="table-wrap"><table><thead><tr><th>PERCENTILE</th><th>VALUE</th></tr></thead><tbody>{chartData.map(row => <tr key={row.percentile}><td><strong>{row.percentile}</strong>{row.percentile === "P50" ? " — Median" : ""}</td><td>{metricFmt(row.value, metricInfo?.[2])}</td></tr>)}</tbody></table></div><div className="table-footer"><span>Percentile statistics returned by API</span><span>Source: Financial ratios</span></div></section>
    </> : <div className="panel"><Empty>{stats.length ? "Choose an available KPI." : "No percentile statistics were returned by the API."}</Empty></div>}
  </>;
}

function ReportsDocuments({ companies }) {
  const [ticker, setTicker] = useState(companies[0]?.id || "");
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [requested, setRequested] = useState(false);

  useEffect(() => {
    if (!ticker && companies.length) setTicker(companies[0].id);
  }, [companies, ticker]);

  useEffect(() => {
    if (!ticker) return;
    let alive = true;
    async function fetchDocuments() {
      setLoading(true); setError(""); setDocuments([]); setRequested(true);
      try {
        const response = await axios.get(`${API}/api/v1/companies/${encodeURIComponent(ticker)}/documents`);
        if (alive) setDocuments(getRows(response.data));
      } catch (e) {
        if (alive) {
          if (e.response?.status === 404) setDocuments([]);
          else setError(e.response?.data?.detail || e.message || "Unable to load company documents.");
        }
      } finally { if (alive) setLoading(false); }
    }
    fetchDocuments();
    return () => { alive = false; };
  }, [ticker]);

  const selected = companies.find(c => c.id === ticker);
  const validCount = documents.filter(d => d.is_url_valid && d.annual_report).length;
  return <>
    <Welcome eyebrow="COMPANY FILINGS & REFERENCE" title="Reports & Documents" description="Find annual-report records returned by the company documents API." />
    <section className="panel screener-filter-panel"><PanelHeading title="Select Company" subtitle="Choose a company to retrieve its annual-report links" /><div style={{ maxWidth: 560 }}><label htmlFor="documents-company">Company</label><select id="documents-company" className="filter-select" value={ticker} onChange={e => setTicker(e.target.value)}><option value="">Select a company</option>{companies.map(c => <option key={c.id} value={c.id}>{companyLabel(c)}</option>)}</select></div></section>
    <section className="kpi-grid"><Kpi label="Selected Company" value={ticker || "—"} Icon={Building2} color="blue" foot={selected?.company_name?.trim() || "Company ticker"} /><Kpi label="Annual Report Records" value={loading ? "..." : documents.length} Icon={FileText} color="green" foot="Records returned by API" /><Kpi label="Valid Report Links" value={loading ? "..." : validCount} Icon={ExternalLink} color="purple" foot="URL format validated by API" /></section>
    <section className="panel company-panel"><PanelHeading title="Annual Reports" subtitle={selected?.company_name?.trim() || ticker || "Company documents"} tag="COMPANY DOCUMENTS" />{loading ? <Empty>Loading annual reports...</Empty> : error ? <div className="error-banner"><CircleAlert size={18} /><span>{error}</span></div> : documents.length ? <div className="table-wrap"><table><thead><tr><th>FINANCIAL YEAR</th><th>DOCUMENT TYPE</th><th>LINK STATUS</th><th>ACTION</th></tr></thead><tbody>{documents.map((doc, i) => <tr key={`${doc.year}-${i}`}><td><strong>{doc.year || "—"}</strong></td><td>Annual Report</td><td><span className="market-badge">{doc.is_url_valid && doc.annual_report ? "Valid URL" : "Invalid / unavailable URL"}</span></td><td>{doc.is_url_valid && doc.annual_report ? <a href={doc.annual_report} target="_blank" rel="noreferrer" className="primary-button" style={{ display: "inline-flex", alignItems: "center", gap: 7, textDecoration: "none" }}>Open report <ExternalLink size={14} /></a> : <span style={{ color: "var(--muted)" }}>Link unavailable</span>}</td></tr>)}</tbody></table></div> : <Empty>{requested ? "No annual-report records were found for this company." : "Select a company to view its annual reports."}</Empty>}<div className="table-footer"><span>{documents.length} annual-report records</span><span>Source: Documents database</span></div></section>
    <div className="screener-disclaimer"><CircleAlert size={16} /><span>The API returns annual-report URLs and a basic URL-format validity flag. A valid URL format does not guarantee that the external document is reachable.</span></div>
  </>;
}
