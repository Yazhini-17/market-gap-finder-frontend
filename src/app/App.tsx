import { useState, useMemo, useEffect, useRef } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
  ScatterChart, Scatter, ZAxis,
} from "recharts";
import {
  MapPin, TrendingUp, Search, Download, LayoutDashboard,
  Map, BarChart2, Target, Menu, X, ChevronDown, Layers, Sun, Moon,
  Loader2, WifiOff, AlertCircle,
  Satellite, RefreshCw, CheckCircle2,
} from "lucide-react";
import * as api from "./api";
import AuthPage from "./AuthPage";
import AdminDashboard from "./AdminDashboard";

// ─── Types ───────────────────────────────────────────────────────────────────

type Opportunity = {
  rank: number;
  pincode: string;
  area: string;
  district: string;
  category: string;
  population: number;
  competitors: number;
  demandScore: number;
  competitionScore: number;
  gapScore: number;
};

type NavId = "dashboard" | "opportunities" | "heatmap" | "analytics" | "liveData";

// ─── Fallback data ───────────────────────────────────────────────────────────
// Used only if the backend can't be reached, so the UI is never blank.
// Once the API responds, all of this is replaced with live data.

const FALLBACK_DISTRICTS = ["All Districts", "Chennai", "Coimbatore", "Madurai", "Trichy", "Salem", "Tirunelveli", "Erode", "Vellore"];
const FALLBACK_CATEGORIES = ["All Categories", "Pharmacy", "Supermarket", "Restaurant", "Clinic", "Coaching Centre", "Bakery", "Hardware Store", "Salon"];

const FALLBACK_OPPORTUNITIES: Opportunity[] = [
  { rank: 1,  pincode: "600100", area: "Sholinganallur",  district: "Chennai",     category: "Pharmacy",        population: 120000, competitors: 4,  demandScore: 92, competitionScore: 4,  gapScore: 88 },
  { rank: 2,  pincode: "641035", area: "Saravanampatti",  district: "Coimbatore",  category: "Supermarket",     population: 85000,  competitors: 6,  demandScore: 89, competitionScore: 6,  gapScore: 83 },
  { rank: 3,  pincode: "620018", area: "Ariyamangalam",   district: "Trichy",      category: "Coaching Centre", population: 65000,  competitors: 3,  demandScore: 85, competitionScore: 3,  gapScore: 82 },
  { rank: 4,  pincode: "600096", area: "Perumbakkam",     district: "Chennai",     category: "Clinic",          population: 95000,  competitors: 5,  demandScore: 87, competitionScore: 8,  gapScore: 79 },
  { rank: 5,  pincode: "625020", area: "Thirunagar",      district: "Madurai",     category: "Restaurant",      population: 75000,  competitors: 12, demandScore: 84, competitionScore: 12, gapScore: 72 },
  { rank: 6,  pincode: "636007", area: "Suramangalam",    district: "Salem",       category: "Bakery",          population: 55000,  competitors: 2,  demandScore: 78, competitionScore: 6,  gapScore: 72 },
  { rank: 7,  pincode: "627005", area: "Palayamkottai",   district: "Tirunelveli", category: "Hardware Store",  population: 68000,  competitors: 4,  demandScore: 79, competitionScore: 8,  gapScore: 71 },
  { rank: 8,  pincode: "638009", area: "Perundurai",      district: "Erode",       category: "Salon",           population: 42000,  competitors: 3,  demandScore: 74, competitionScore: 6,  gapScore: 68 },
  { rank: 9,  pincode: "632001", area: "Gandhi Nagar",    district: "Vellore",     category: "Pharmacy",        population: 88000,  competitors: 8,  demandScore: 82, competitionScore: 16, gapScore: 66 },
  { rank: 10, pincode: "641006", area: "Peelamedu",       district: "Coimbatore",  category: "Clinic",          population: 110000, competitors: 12, demandScore: 86, competitionScore: 22, gapScore: 64 },
  { rank: 11, pincode: "600059", area: "Ambattur",        district: "Chennai",     category: "Supermarket",     population: 140000, competitors: 18, demandScore: 91, competitionScore: 28, gapScore: 63 },
  { rank: 12, pincode: "625014", area: "Anna Nagar E",    district: "Madurai",     category: "Coaching Centre", population: 72000,  competitors: 7,  demandScore: 76, competitionScore: 14, gapScore: 62 },
  { rank: 13, pincode: "620002", area: "Srirangam",       district: "Trichy",      category: "Restaurant",      population: 82000,  competitors: 15, demandScore: 80, competitionScore: 18, gapScore: 62 },
  { rank: 14, pincode: "636301", area: "Mettur",          district: "Salem",       category: "Clinic",          population: 48000,  competitors: 3,  demandScore: 71, competitionScore: 9,  gapScore: 62 },
  { rank: 15, pincode: "627009", area: "Melapalayam",     district: "Tirunelveli", category: "Pharmacy",        population: 58000,  competitors: 5,  demandScore: 73, competitionScore: 12, gapScore: 61 },
  { rank: 16, pincode: "638003", area: "Erode Central",   district: "Erode",       category: "Restaurant",      population: 95000,  competitors: 22, demandScore: 83, competitionScore: 24, gapScore: 59 },
  { rank: 17, pincode: "600118", area: "Perungudi",       district: "Chennai",     category: "Bakery",          population: 105000, competitors: 9,  demandScore: 79, competitionScore: 20, gapScore: 59 },
  { rank: 18, pincode: "641004", area: "Gandhipuram",     district: "Coimbatore",  category: "Salon",           population: 130000, competitors: 28, demandScore: 88, competitionScore: 32, gapScore: 56 },
  { rank: 19, pincode: "625016", area: "KK Nagar",        district: "Madurai",     category: "Hardware Store",  population: 78000,  competitors: 11, demandScore: 77, competitionScore: 22, gapScore: 55 },
  { rank: 20, pincode: "632004", area: "Katpadi",         district: "Vellore",     category: "Coaching Centre", population: 62000,  competitors: 6,  demandScore: 72, competitionScore: 18, gapScore: 54 },
  { rank: 21, pincode: "600028", area: "T Nagar",         district: "Chennai",     category: "Restaurant",      population: 165000, competitors: 48, demandScore: 94, competitionScore: 42, gapScore: 52 },
  { rank: 22, pincode: "641001", area: "RS Puram",        district: "Coimbatore",  category: "Pharmacy",        population: 92000,  competitors: 18, demandScore: 80, competitionScore: 30, gapScore: 50 },
  { rank: 23, pincode: "625001", area: "Goripalayam",     district: "Madurai",     category: "Clinic",          population: 88000,  competitors: 20, demandScore: 82, competitionScore: 34, gapScore: 48 },
  { rank: 24, pincode: "620020", area: "Thillai Nagar",   district: "Trichy",      category: "Supermarket",     population: 72000,  competitors: 14, demandScore: 76, competitionScore: 30, gapScore: 46 },
  { rank: 25, pincode: "636004", area: "Fairlands",       district: "Salem",       category: "Coaching Centre", population: 68000,  competitors: 12, demandScore: 74, competitionScore: 28, gapScore: 46 },
];

const FALLBACK_HEAT_MAP_DATA = [
  { pincode: "600001", area: "Park Town",         district: "Chennai",     gapScore: 45 },
  { pincode: "600006", area: "Alwarpet",          district: "Chennai",     gapScore: 38 },
  { pincode: "600017", area: "Adyar",             district: "Chennai",     gapScore: 41 },
  { pincode: "600020", area: "Mylapore",          district: "Chennai",     gapScore: 35 },
  { pincode: "600028", area: "T Nagar",           district: "Chennai",     gapScore: 52 },
  { pincode: "600040", area: "Velachery",         district: "Chennai",     gapScore: 61 },
  { pincode: "600042", area: "Thoraipakkam",      district: "Chennai",     gapScore: 68 },
  { pincode: "600059", area: "Ambattur",          district: "Chennai",     gapScore: 63 },
  { pincode: "600073", area: "Avadi",             district: "Chennai",     gapScore: 72 },
  { pincode: "600096", area: "Perumbakkam",       district: "Chennai",     gapScore: 79 },
  { pincode: "600097", area: "Medavakkam",        district: "Chennai",     gapScore: 74 },
  { pincode: "600100", area: "Sholinganallur",    district: "Chennai",     gapScore: 88 },
  { pincode: "600116", area: "Pallavaram",        district: "Chennai",     gapScore: 55 },
  { pincode: "600118", area: "Perungudi",         district: "Chennai",     gapScore: 59 },
  { pincode: "600122", area: "Porur",             district: "Chennai",     gapScore: 62 },
  { pincode: "641001", area: "RS Puram",          district: "Coimbatore",  gapScore: 50 },
  { pincode: "641002", area: "Coimbatore N",      district: "Coimbatore",  gapScore: 44 },
  { pincode: "641004", area: "Gandhipuram",       district: "Coimbatore",  gapScore: 56 },
  { pincode: "641006", area: "Peelamedu",         district: "Coimbatore",  gapScore: 64 },
  { pincode: "641014", area: "Singanallur",       district: "Coimbatore",  gapScore: 70 },
  { pincode: "641021", area: "Vadavalli",         district: "Coimbatore",  gapScore: 75 },
  { pincode: "641028", area: "Kuniyamuthur",      district: "Coimbatore",  gapScore: 78 },
  { pincode: "641035", area: "Saravanampatti",    district: "Coimbatore",  gapScore: 83 },
  { pincode: "625001", area: "Goripalayam",       district: "Madurai",     gapScore: 48 },
  { pincode: "625002", area: "Madurai S",         district: "Madurai",     gapScore: 42 },
  { pincode: "625010", area: "Palanganatham",     district: "Madurai",     gapScore: 65 },
  { pincode: "625014", area: "Anna Nagar E",      district: "Madurai",     gapScore: 62 },
  { pincode: "625016", area: "KK Nagar",          district: "Madurai",     gapScore: 55 },
  { pincode: "625020", area: "Thirunagar",        district: "Madurai",     gapScore: 72 },
  { pincode: "620001", area: "Trichy HO",         district: "Trichy",      gapScore: 38 },
  { pincode: "620002", area: "Srirangam",         district: "Trichy",      gapScore: 62 },
  { pincode: "620005", area: "Cantonment",        district: "Trichy",      gapScore: 47 },
  { pincode: "620018", area: "Ariyamangalam",     district: "Trichy",      gapScore: 82 },
  { pincode: "620020", area: "Thillai Nagar",     district: "Trichy",      gapScore: 46 },
  { pincode: "636001", area: "Salem HO",          district: "Salem",       gapScore: 40 },
  { pincode: "636004", area: "Fairlands",         district: "Salem",       gapScore: 46 },
  { pincode: "636007", area: "Suramangalam",      district: "Salem",       gapScore: 72 },
  { pincode: "636016", area: "Attur",             district: "Salem",       gapScore: 68 },
  { pincode: "636301", area: "Mettur",            district: "Salem",       gapScore: 62 },
  { pincode: "627001", area: "Tirunelveli HO",    district: "Tirunelveli", gapScore: 44 },
  { pincode: "627005", area: "Palayamkottai",     district: "Tirunelveli", gapScore: 71 },
  { pincode: "627009", area: "Melapalayam",       district: "Tirunelveli", gapScore: 61 },
  { pincode: "627011", area: "Pettai",            district: "Tirunelveli", gapScore: 53 },
  { pincode: "638001", area: "Erode HO",          district: "Erode",       gapScore: 42 },
  { pincode: "638003", area: "Erode Central",     district: "Erode",       gapScore: 59 },
  { pincode: "638009", area: "Perundurai",        district: "Erode",       gapScore: 68 },
  { pincode: "638011", area: "Gobichettipalayam", district: "Erode",       gapScore: 74 },
  { pincode: "632001", area: "Gandhi Nagar",      district: "Vellore",     gapScore: 66 },
  { pincode: "632004", area: "Katpadi",           district: "Vellore",     gapScore: 54 },
  { pincode: "632006", area: "Ranipet",           district: "Vellore",     gapScore: 48 },
  { pincode: "632014", area: "Ambur",             district: "Vellore",     gapScore: 62 },
];

const FALLBACK_CATEGORY_GAP_DATA = [
  { category: "Pharmacy",        avgGap: 74.5, opportunities: 3 },
  { category: "Supermarket",     avgGap: 73.0, opportunities: 3 },
  { category: "Coaching Centre", avgGap: 71.3, opportunities: 3 },
  { category: "Clinic",          avgGap: 68.3, opportunities: 3 },
  { category: "Bakery",          avgGap: 65.5, opportunities: 2 },
  { category: "Hardware Store",  avgGap: 63.0, opportunities: 2 },
  { category: "Salon",           avgGap: 62.0, opportunities: 2 },
  { category: "Restaurant",      avgGap: 61.0, opportunities: 3 },
];

const CATEGORY_COLORS: Record<string, string> = {
  "Pharmacy":        "#f59e0b",
  "Supermarket":     "#06b6d4",
  "Restaurant":      "#10b981",
  "Clinic":          "#8b5cf6",
  "Coaching Centre": "#ef4444",
  "Bakery":          "#f97316",
  "Hardware Store":  "#84cc16",
  "Salon":           "#ec4899",
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

function gapBadge(score: number) {
  if (score >= 80) return "bg-amber-400/15 text-amber-600 dark:text-amber-400 border border-amber-400/30";
  if (score >= 65) return "bg-orange-400/15 text-orange-600 dark:text-orange-400 border border-orange-400/30";
  if (score >= 50) return "bg-cyan-400/15 text-cyan-600 dark:text-cyan-400 border border-cyan-400/30";
  return "bg-slate-400/15 text-slate-500 dark:text-slate-400 border border-slate-400/30";
}

function gapLabel(score: number) {
  if (score >= 80) return "Excellent";
  if (score >= 65) return "Good";
  if (score >= 50) return "Moderate";
  return "Low";
}

function heatColor(score: number): string {
  if (score >= 80) return "#f59e0b";
  if (score >= 65) return "#fb923c";
  if (score >= 50) return "#06b6d4";
  if (score >= 35) return "#3b82f6";
  return "#94a3b8";
}

function fmtPop(n: number): string {
  return n >= 100000 ? `${(n / 100000).toFixed(1)}L` : `${(n / 1000).toFixed(0)}K`;
}

const NAV_ITEMS: { id: NavId; label: string; icon: React.FC<{ className?: string }> }[] = [
  { id: "dashboard",     label: "Dashboard",     icon: LayoutDashboard },
  { id: "opportunities", label: "Opportunities", icon: Target },
  { id: "heatmap",       label: "Heat Map",      icon: Map },
  { id: "analytics",     label: "Analytics",     icon: BarChart2 },
  { id: "liveData",      label: "Live Data",     icon: Satellite },
];

// ─── Tooltips ────────────────────────────────────────────────────────────────

function BarTooltip({ active, payload }: { active?: boolean; payload?: { payload: typeof FALLBACK_CATEGORY_GAP_DATA[0] }[] }) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="bg-card border border-border rounded-lg p-3 shadow-xl text-xs">
      <div className="text-foreground font-semibold mb-1">{d.category}</div>
      <div className="text-primary font-mono">Avg Gap: {d.avgGap}</div>
      <div className="text-muted-foreground font-mono">{d.opportunities} active zones</div>
    </div>
  );
}

function ScatterTooltip({ active, payload }: { active?: boolean; payload?: { payload: Opportunity }[] }) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="bg-card border border-border rounded-lg p-3 shadow-xl text-xs">
      <div className="text-foreground font-semibold">{d.area}</div>
      <div className="text-muted-foreground font-mono mb-2">{d.pincode} · {d.district}</div>
      <div className="space-y-0.5">
        <div className="flex justify-between gap-4"><span className="text-muted-foreground">Category</span><span className="text-foreground">{d.category}</span></div>
        <div className="flex justify-between gap-4"><span className="text-muted-foreground">Demand</span><span className="text-accent font-mono">{d.demandScore}</span></div>
        <div className="flex justify-between gap-4"><span className="text-muted-foreground">Competition</span><span className="text-rose-500 dark:text-rose-400 font-mono">{d.competitionScore}</span></div>
        <div className="flex justify-between gap-4"><span className="text-muted-foreground">Gap Score</span><span className="text-primary font-mono font-semibold">{d.gapScore}</span></div>
        <div className="flex justify-between gap-4"><span className="text-muted-foreground">Population</span><span className="text-foreground/70 font-mono">{fmtPop(d.population)}</span></div>
      </div>
    </div>
  );
}

// ─── KPI Card ────────────────────────────────────────────────────────────────

function KpiCard({ label, value, sub, icon: Icon, accent }: {
  label: string; value: string | number; sub: string;
  icon: React.FC<{ className?: string }>; accent: string;
}) {
  return (
    <div className="bg-card border border-border rounded-xl p-5 flex gap-4 items-start hover:border-primary/30 transition-colors">
      <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${accent}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div className="min-w-0">
        <div className="text-muted-foreground text-xs font-mono uppercase tracking-wider mb-1">{label}</div>
        <div className="text-foreground text-2xl font-['DM_Serif_Display'] leading-none mb-1">{value}</div>
        <div className="text-muted-foreground text-xs">{sub}</div>
      </div>
    </div>
  );
}

// ─── Opportunity Row ─────────────────────────────────────────────────────────

function OpportunityRow({ o, compact }: { o: Opportunity; compact?: boolean }) {
  const catColor = CATEGORY_COLORS[o.category] ?? "#94a3b8";
  return (
    <tr className="border-b border-border hover:bg-foreground/[0.02] transition-colors">
      <td className="py-3 px-4 text-center">
        <span className="text-xs font-mono text-muted-foreground">#{o.rank}</span>
      </td>
      <td className="py-3 px-4">
        <div className="text-xs font-mono text-accent font-semibold tracking-wide">{o.pincode}</div>
        <div className="text-sm text-foreground font-medium leading-tight">{o.area}</div>
        <div className="text-xs text-muted-foreground">{o.district}</div>
      </td>
      <td className="py-3 px-4">
        <span
          className="inline-flex items-center text-xs px-2 py-0.5 rounded-md font-medium"
          style={{ backgroundColor: `${catColor}18`, color: catColor, border: `1px solid ${catColor}30` }}
        >
          {o.category}
        </span>
      </td>
      {!compact && (
        <td className="py-3 px-4 text-right">
          <span className="text-xs font-mono text-foreground/70">{fmtPop(o.population)}</span>
        </td>
      )}
      {!compact && (
        <td className="py-3 px-4 text-center">
          <span className="text-xs font-mono text-muted-foreground">{o.competitors}</span>
        </td>
      )}
      <td className="py-3 px-4 text-right">
        <div className="flex items-center justify-end gap-2">
          <div className="w-16 h-2 rounded-full bg-muted overflow-hidden border border-border">
            <div className="h-full rounded-full bg-accent" style={{ width: `${o.demandScore}%` }} />
          </div>
          <span className="text-xs font-mono text-accent font-semibold w-7 text-right">{o.demandScore}</span>
        </div>
      </td>
      <td className="py-3 px-4 text-right">
        <span className={`text-sm font-mono font-semibold px-2.5 py-1 rounded-lg ${gapBadge(o.gapScore)}`}>
          {o.gapScore}
        </span>
      </td>
      <td className="py-3 px-4 text-right">
        <span className={`text-[10px] font-medium px-2 py-0.5 rounded ${gapBadge(o.gapScore)}`}>
          {gapLabel(o.gapScore)}
        </span>
      </td>
    </tr>
  );
}

// ─── Dashboard View ───────────────────────────────────────────────────────────

function DashboardView({
  data, kpis, categoryGapData, heatMapData,
}: {
  data: Opportunity[];
  kpis: { pincodesAnalyzed: number; highOpportunityZones: number; avgMarketGapScore: number; businessCategories: number };
  categoryGapData: { category: string; avgGap: number; opportunities: number }[];
  heatMapData: { pincode: string; area: string; district: string; gapScore: number }[];
}) {
  const top10 = data.slice(0, 10);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard label="Pincodes Analyzed"      value={kpis.pincodesAnalyzed}      sub="Across all districts"    icon={MapPin}    accent="bg-amber-400/15 text-amber-500 dark:text-amber-400" />
        <KpiCard label="High-Opportunity Zones" value={kpis.highOpportunityZones}  sub="Gap score ≥ 65"          icon={TrendingUp} accent="bg-cyan-400/15 text-cyan-600 dark:text-cyan-400" />
        <KpiCard label="Avg Market Gap Score"   value={kpis.avgMarketGapScore}     sub="Across all pincodes"     icon={Target}    accent="bg-orange-400/15 text-orange-500 dark:text-orange-400" />
        <KpiCard label="Business Categories"    value={kpis.businessCategories}    sub="Tracked & scored"        icon={Layers}    accent="bg-violet-400/15 text-violet-600 dark:text-violet-400" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
        {/* Top opportunities table */}
        <div className="xl:col-span-3 bg-card border border-border rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-border flex items-center justify-between">
            <div>
              <h2 className="text-foreground text-sm font-semibold">Top Opportunities</h2>
              <p className="text-muted-foreground text-xs font-mono mt-0.5">Ranked by Market Gap Score</p>
            </div>
            <span className="text-xs text-muted-foreground font-mono">{data.length} results</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  {["#", "Location", "Category", "Demand", "Gap", "Grade"].map((h, i) => (
                    <th key={h} className={`py-2 px-4 text-[10px] font-mono text-muted-foreground uppercase tracking-wider ${i === 0 ? "text-center" : i <= 2 ? "text-left" : "text-right"}`}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {top10.map(o => <OpportunityRow key={o.rank} o={o} compact />)}
              </tbody>
            </table>
          </div>
        </div>

        {/* Category bar chart */}
        <div className="xl:col-span-2 bg-card border border-border rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-border">
            <h2 className="text-foreground text-sm font-semibold">Avg Gap Score by Category</h2>
            <p className="text-muted-foreground text-xs font-mono mt-0.5">Higher = more underserved</p>
          </div>
          <div className="p-4">
            <ResponsiveContainer width="100%" height={340}>
              <BarChart data={categoryGapData} layout="vertical" margin={{ top: 0, right: 16, bottom: 0, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
                <XAxis type="number" domain={[0, 100]} tick={{ fill: "var(--muted-foreground)", fontSize: 10, fontFamily: "JetBrains Mono" }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="category" width={105} tick={{ fill: "var(--foreground)", fontSize: 10, fontFamily: "Lexend" }} axisLine={false} tickLine={false} />
                <Tooltip content={<BarTooltip />} cursor={{ fill: "var(--foreground)", fillOpacity: 0.03 }} />
                <Bar dataKey="avgGap" radius={[0, 4, 4, 0]}>
                  {categoryGapData.map((entry, i) => (
                    <Cell key={`bar-cell-${i}`} fill={CATEGORY_COLORS[entry.category] ?? "#94a3b8"} fillOpacity={0.85} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Pincode grid */}
      <div className="bg-card border border-border rounded-xl p-5">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
          <div>
            <h2 className="text-foreground text-sm font-semibold">Pincode Opportunity Grid</h2>
            <p className="text-muted-foreground text-xs font-mono mt-0.5">All analyzed pincodes by gap score intensity</p>
          </div>
          <div className="flex items-center gap-3 text-[10px] font-mono text-muted-foreground">
            {[{ label: "80+", c: "#f59e0b" }, { label: "65–79", c: "#fb923c" }, { label: "50–64", c: "#06b6d4" }, { label: "35–49", c: "#3b82f6" }, { label: "<35", c: "#94a3b8" }].map(({ label, c }) => (
              <span key={label} className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-sm inline-block" style={{ backgroundColor: c }} />
                {label}
              </span>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {heatMapData.map(h => (
            <div key={h.pincode} className="group cursor-default" title={`${h.pincode} · ${h.area} · Gap: ${h.gapScore}`}>
              <div
                className="w-10 h-10 rounded-md flex flex-col items-center justify-center transition-all group-hover:scale-110"
                style={{ backgroundColor: `${heatColor(h.gapScore)}20`, border: `1px solid ${heatColor(h.gapScore)}45` }}
              >
                <span className="text-[10px] font-mono font-semibold leading-none" style={{ color: heatColor(h.gapScore) }}>{h.gapScore}</span>
                <span className="text-[9px] font-mono text-muted-foreground leading-none mt-0.5">{h.pincode.slice(-3)}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Opportunities View ───────────────────────────────────────────────────────

function OpportunitiesView({ data }: { data: Opportunity[] }) {
  const [sortBy, setSortBy] = useState<"gapScore" | "demandScore" | "population">("gapScore");
  const [sortDir, setSortDir] = useState<"desc" | "asc">("desc");

  const sorted = useMemo(() => {
    return [...data].sort((a, b) => sortDir === "desc" ? b[sortBy] - a[sortBy] : a[sortBy] - b[sortBy]);
  }, [data, sortBy, sortDir]);

  function handleSort(col: typeof sortBy) {
    if (sortBy === col) setSortDir(d => d === "desc" ? "asc" : "desc");
    else { setSortBy(col); setSortDir("desc"); }
  }

  const SortBtn = ({ col, label }: { col: typeof sortBy; label: string }) => (
    <button onClick={() => handleSort(col)} className={`text-[10px] font-mono uppercase tracking-wider ${sortBy === col ? "text-primary" : "text-muted-foreground hover:text-foreground"}`}>
      {label}{sortBy === col ? (sortDir === "desc" ? " ↓" : " ↑") : ""}
    </button>
  );

  return (
    <div className="bg-card border border-border rounded-xl overflow-hidden">
      <div className="px-5 py-4 border-b border-border flex items-center justify-between">
        <div>
          <h2 className="text-foreground text-sm font-semibold">All Market Opportunities</h2>
          <p className="text-muted-foreground text-xs font-mono mt-0.5">{sorted.length} pincodes matching filters</p>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground font-mono">
          Sort: <SortBtn col="gapScore" label="Gap" /> · <SortBtn col="demandScore" label="Demand" /> · <SortBtn col="population" label="Pop" />
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border">
              {["#", "Location", "Category", "Population", "Competitors", "Demand", "Gap Score", "Grade"].map((h, i) => (
                <th key={h} className={`py-2.5 px-4 text-[10px] font-mono text-muted-foreground uppercase tracking-wider ${i === 0 ? "text-center w-12" : i === 4 ? "text-center" : i <= 2 ? "text-left" : "text-right"}`}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sorted.map(o => <OpportunityRow key={o.rank} o={o} />)}
          </tbody>
        </table>
        {sorted.length === 0 && (
          <div className="py-16 text-center text-muted-foreground text-sm">No opportunities match the current filters.</div>
        )}
      </div>
    </div>
  );
}

// ─── Heat Map View ────────────────────────────────────────────────────────────

function HeatMapView({
  data, districts, district,
}: {
  data: { pincode: string; area: string; district: string; gapScore: number }[];
  districts: string[];
  district: string;
}) {
  const [hovered, setHovered] = useState<string | null>(null);
  const hoveredItem = data.find(h => h.pincode === hovered);

  const grouped = useMemo(() => {
    const filtered = district === "All Districts" ? data : data.filter(h => h.district === district);
    return districts.slice(1).reduce<Record<string, typeof data>>((acc, d) => {
      const items = filtered.filter(h => h.district === d);
      if (items.length) acc[d] = items;
      return acc;
    }, {});
  }, [data, districts, district]);

  return (
    <div className="space-y-6">
      <div className="bg-card border border-border rounded-xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-foreground text-sm font-semibold">Market Gap Heat Map</h2>
            <p className="text-muted-foreground text-xs font-mono mt-0.5">Hover over a cell to inspect pincode details · {data.length} pincodes mapped</p>
          </div>
          <div className="flex items-center gap-1 text-xs font-mono flex-wrap">
            <span className="text-muted-foreground mr-2">Opportunity →</span>
            {[
              { label: "Low",       color: "#3b82f620", text: "#3b82f6" },
              { label: "Moderate",  color: "#06b6d420", text: "#06b6d4" },
              { label: "Good",      color: "#fb923c20", text: "#fb923c" },
              { label: "Excellent", color: "#f59e0b20", text: "#f59e0b" },
            ].map(({ label, color, text }) => (
              <span key={label} className="px-2.5 py-1 rounded text-[10px]" style={{ backgroundColor: color, color: text, border: `1px solid ${text}40` }}>
                {label}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Hover detail panel */}
      <div className={`border rounded-xl p-4 transition-all duration-200 bg-card ${hoveredItem ? "border-accent/40 opacity-100" : "border-border opacity-40"}`}>
        {hoveredItem ? (
          <div className="flex items-center gap-6 flex-wrap">
            <div>
              <div className="text-xs font-mono text-muted-foreground mb-0.5">Pincode</div>
              <div className="text-lg font-mono text-accent font-medium">{hoveredItem.pincode}</div>
            </div>
            <div>
              <div className="text-xs font-mono text-muted-foreground mb-0.5">Area</div>
              <div className="text-sm text-foreground font-semibold">{hoveredItem.area}</div>
            </div>
            <div>
              <div className="text-xs font-mono text-muted-foreground mb-0.5">District</div>
              <div className="text-sm text-foreground/70">{hoveredItem.district}</div>
            </div>
            <div className="ml-auto">
              <div className="text-xs font-mono text-muted-foreground mb-0.5">Market Gap Score</div>
              <div className="text-3xl font-['DM_Serif_Display'] leading-none" style={{ color: heatColor(hoveredItem.gapScore) }}>{hoveredItem.gapScore}</div>
            </div>
            <div>
              <div className="text-xs font-mono text-muted-foreground mb-0.5">Grade</div>
              <span className={`text-xs font-medium px-3 py-1.5 rounded-lg ${gapBadge(hoveredItem.gapScore)}`}>{gapLabel(hoveredItem.gapScore)}</span>
            </div>
          </div>
        ) : (
          <div className="text-muted-foreground text-xs font-mono text-center py-1">Hover over a pincode cell to view details</div>
        )}
      </div>

      {/* District grids */}
      <div className="space-y-5">
        {Object.entries(grouped).map(([dist, items]) => (
          <div key={dist} className="bg-card border border-border rounded-xl overflow-hidden">
            <div className="px-5 py-3 border-b border-border flex items-center justify-between">
              <h3 className="text-foreground text-sm font-semibold">{dist}</h3>
              <span className="text-xs font-mono text-muted-foreground">
                {items.length} pincodes · avg {Math.round(items.reduce((s, i) => s + i.gapScore, 0) / items.length)}
              </span>
            </div>
            <div className="p-4 flex flex-wrap gap-2">
              {[...items].sort((a, b) => b.gapScore - a.gapScore).map(h => (
                <div key={h.pincode} className="cursor-default" onMouseEnter={() => setHovered(h.pincode)} onMouseLeave={() => setHovered(null)}>
                  <div
                    className={`w-20 h-16 rounded-lg flex flex-col items-center justify-center transition-all duration-150 ${hovered === h.pincode ? "scale-105" : ""}`}
                    style={{
                      backgroundColor: `${heatColor(h.gapScore)}18`,
                      border: `1px solid ${heatColor(h.gapScore)}${hovered === h.pincode ? "70" : "35"}`,
                      boxShadow: hovered === h.pincode ? `0 0 12px ${heatColor(h.gapScore)}25` : "none",
                    }}
                  >
                    <span className="text-base font-['DM_Serif_Display'] leading-none" style={{ color: heatColor(h.gapScore) }}>{h.gapScore}</span>
                    <span className="text-[10px] font-mono mt-1 text-muted-foreground leading-none truncate w-16 text-center px-1">{h.pincode}</span>
                    <span className="text-[9px] font-mono text-muted-foreground leading-none mt-0.5 truncate w-16 text-center px-1">{h.area}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Analytics View ───────────────────────────────────────────────────────────

function AnalyticsView({
  data, allData, districts,
}: {
  data: Opportunity[];
  allData: Opportunity[];
  districts: string[];
}) {
  const scatterData = data.map(o => ({ ...o, x: o.competitionScore, y: o.demandScore, z: o.population / 1000 }));

  const byDistrict = useMemo(() => {
    return districts.slice(1).map(d => {
      const items = allData.filter(o => o.district === d);
      return { district: d.substring(0, 8), avgGap: items.length ? Math.round(items.reduce((s, o) => s + o.gapScore, 0) / items.length) : 0, count: items.length };
    }).filter(d => d.count > 0);
  }, [allData, districts]);

  return (
    <div className="space-y-6">
      {/* Scatter */}
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-border">
          <h2 className="text-foreground text-sm font-semibold">Demand vs. Competition Matrix</h2>
          <p className="text-muted-foreground text-xs font-mono mt-0.5">Upper-left = high demand, low competition = best opportunity</p>
        </div>
        <div className="p-5">
          <div className="flex flex-wrap gap-3 mb-4">
            {Object.entries(CATEGORY_COLORS).map(([cat, color]) => (
              <span key={cat} className="flex items-center gap-1.5 text-xs font-mono text-muted-foreground">
                <span className="w-2 h-2 rounded-full inline-block" style={{ backgroundColor: color }} />{cat}
              </span>
            ))}
          </div>
          <ResponsiveContainer width="100%" height={380}>
            <ScatterChart margin={{ top: 8, right: 16, bottom: 24, left: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="x" name="Competition Score" type="number" domain={[0, 50]}
                label={{ value: "Competition Score →", position: "insideBottomRight", offset: -8, fill: "var(--muted-foreground)", fontSize: 10, fontFamily: "JetBrains Mono" }}
                tick={{ fill: "var(--muted-foreground)", fontSize: 10, fontFamily: "JetBrains Mono" }}
                axisLine={{ stroke: "var(--border)" }} tickLine={false}
              />
              <YAxis dataKey="y" name="Demand Score" type="number" domain={[60, 100]}
                label={{ value: "Demand Score", angle: -90, position: "insideLeft", offset: 8, fill: "var(--muted-foreground)", fontSize: 10, fontFamily: "JetBrains Mono" }}
                tick={{ fill: "var(--muted-foreground)", fontSize: 10, fontFamily: "JetBrains Mono" }}
                axisLine={{ stroke: "var(--border)" }} tickLine={false}
              />
              <ZAxis dataKey="z" range={[40, 400]} />
              <Tooltip content={<ScatterTooltip />} cursor={{ strokeDasharray: "3 3", stroke: "var(--border)" }} />
              {Object.entries(CATEGORY_COLORS).map(([cat, color], i) => {
                const pts = scatterData.filter(d => d.category === cat);
                return pts.length ? <Scatter key={`scatter-${i}`} name={cat} data={pts} fill={color} fillOpacity={0.75} /> : null;
              })}
            </ScatterChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* District comparison */}
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-border">
          <h2 className="text-foreground text-sm font-semibold">Average Gap Score by District</h2>
          <p className="text-muted-foreground text-xs font-mono mt-0.5">Districts with higher scores have more untapped opportunities</p>
        </div>
        <div className="p-5">
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={byDistrict} margin={{ top: 0, right: 16, bottom: 0, left: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis dataKey="district" tick={{ fill: "var(--foreground)", fontSize: 10, fontFamily: "Lexend" }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 100]} tick={{ fill: "var(--muted-foreground)", fontSize: 10, fontFamily: "JetBrains Mono" }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ backgroundColor: "var(--card)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 11, color: "var(--foreground)" }} cursor={{ fill: "var(--foreground)", fillOpacity: 0.04 }} />
              <Bar dataKey="avgGap" name="Avg Gap Score" radius={[4, 4, 0, 0]} fill="var(--primary)" fillOpacity={0.8} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Insight cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { title: "Most Underserved",    value: "Pharmacy",       sub: "Avg gap score 74.5 · highest across all categories",                      color: "#f59e0b", accent: "bg-amber-400/10 border-amber-400/20" },
          { title: "Fastest-Growing Zone",value: "Saravanampatti", sub: "Coimbatore 641035 · new residential projects driving demand",             color: "#06b6d4", accent: "bg-cyan-400/10 border-cyan-400/20" },
          { title: "Top Ranked Pincode",  value: "600100",         sub: "Sholinganallur, Chennai · Gap Score 88 · Pharmacy demand",                color: "#10b981", accent: "bg-emerald-400/10 border-emerald-400/20" },
        ].map(({ title, value, sub, color, accent }) => (
          <div key={title} className={`bg-card border rounded-xl p-5 ${accent}`}>
            <div className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-2">{title}</div>
            <div className="text-lg font-semibold mb-1" style={{ color }}>{value}</div>
            <div className="text-xs text-muted-foreground leading-relaxed">{sub}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Live Data View ──────────────────────────────────────────────────────────
// Pulls a real Tamil Nadu pincode on demand: validates it via India Post,
// counts real nearby competitors via OpenStreetMap, computes the Market Gap
// Score, and persists it to MySQL on the backend — expanding coverage
// beyond the seeded dataset with live public data instead of guesses.

const LIVE_CATEGORIES = [
  "Pharmacy", "Supermarket", "Restaurant", "Clinic",
  "Coaching Centre", "Bakery", "Hardware Store", "Salon",
];

function LiveDataView({ onImported }: { onImported: () => void }) {
  const [pincode, setPincode] = useState("");
  const [category, setCategory] = useState(LIVE_CATEGORIES[0]);
  const [estimatedPopulation, setEstimatedPopulation] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<api.ApiLiveImportResponse | null>(null);

  async function handleImport(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setResult(null);

    if (!/^\d{6}$/.test(pincode)) {
      setError("Enter a valid 6-digit Tamil Nadu pincode.");
      return;
    }

    setLoading(true);
    try {
      const res = await api.importLiveData({
        pincode,
        category,
        estimatedPopulation: estimatedPopulation ? Number(estimatedPopulation) : undefined,
      });
      setResult(res);
      onImported();
    } catch (err) {
      setError(err instanceof api.ApiError ? err.message : "Import failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="space-y-1">
        <h2 className="text-foreground font-semibold flex items-center gap-2">
          <Satellite className="w-4 h-4 text-primary" />
          Live Data Import
        </h2>
        <p className="text-sm text-muted-foreground">
          Pull any real Tamil Nadu pincode not already in the dataset. This validates it via the
          India Post API, geocodes it, counts real nearby businesses via OpenStreetMap, computes
          its Market Gap Score, and saves it — so it then shows up everywhere else in the
          dashboard too.
        </p>
      </div>

      <form onSubmit={handleImport} className="bg-card border border-border rounded-xl p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs text-muted-foreground">Pincode</label>
            <input
              value={pincode}
              onChange={e => setPincode(e.target.value.replace(/\D/g, "").slice(0, 6))}
              placeholder="e.g. 600042"
              inputMode="numeric"
              className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary/40"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs text-muted-foreground">Business Category</label>
            <select
              value={category}
              onChange={e => setCategory(e.target.value)}
              className="w-full appearance-none bg-background border border-border rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary/40"
            >
              {LIVE_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs text-muted-foreground">
            Estimated population <span className="opacity-60">(optional — only used if this pincode has no Census-derived figure on file yet)</span>
          </label>
          <input
            value={estimatedPopulation}
            onChange={e => setEstimatedPopulation(e.target.value.replace(/\D/g, ""))}
            placeholder="e.g. 60000"
            inputMode="numeric"
            className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary/40"
          />
        </div>

        {error && (
          <div className="flex items-center gap-2 text-sm text-rose-500 dark:text-rose-400">
            <AlertCircle className="w-4 h-4 shrink-0" />
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 bg-primary text-primary-foreground rounded-lg py-2.5 text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-60"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
          {loading ? "Fetching live data…" : "Import Live Data"}
        </button>
      </form>

      {result && (
        <div className="bg-card border border-border rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm text-emerald-500 dark:text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
              Imported and saved to the database.
            </div>
            <button
              type="button"
              onClick={() => api.downloadCsv(
                `market-gap-${result.pincode}-${result.category.toLowerCase().replace(/\s+/g, "-")}.csv`,
                [{
                  Pincode: result.pincode,
                  Area: result.area,
                  District: result.district,
                  Category: result.category,
                  Population: result.population,
                  Competitors: result.competitors,
                  "Demand Score": result.demandScore,
                  "Competition Score": result.competitionScore,
                  "Gap Score": result.gapScore,
                  Source: result.source,
                }],
              )}
              className="flex items-center gap-1.5 text-xs font-medium text-foreground border border-border rounded-lg px-2.5 py-1.5 hover:bg-muted transition-colors shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              Download CSV
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
            <div><div className="text-muted-foreground text-xs">Area</div><div className="text-foreground">{result.area}</div></div>
            <div><div className="text-muted-foreground text-xs">District</div><div className="text-foreground">{result.district}</div></div>
            <div><div className="text-muted-foreground text-xs">Category</div><div className="text-foreground">{result.category}</div></div>
            <div><div className="text-muted-foreground text-xs">Population</div><div className="text-foreground font-mono">{result.population.toLocaleString()}</div></div>
            <div><div className="text-muted-foreground text-xs">Competitors (OSM live)</div><div className="text-foreground font-mono">{result.competitors}</div></div>
            <div><div className="text-muted-foreground text-xs">Gap Score</div><div className="font-mono" style={{ color: heatColor(result.gapScore) }}>{result.gapScore}</div></div>
          </div>
          <div className="text-xs text-muted-foreground pt-2 border-t border-border">Source: {result.source}</div>
        </div>
      )}
    </div>
  );
}


// ─── App ──────────────────────────────────────────────────────────────────────

export default function App() {
  const [isDark, setIsDark] = useState(() => {
    // Respect a previously saved preference; otherwise default to light —
    // it's the more readable starting point and easier on contrast.
    const saved = window.localStorage.getItem("marketgap-theme");
    const preferDark = saved ? saved === "dark" : false;
    document.documentElement.classList.toggle("dark", preferDark);
    return preferDark;
  });

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
    window.localStorage.setItem("marketgap-theme", isDark ? "dark" : "light");
  }, [isDark]);

  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => !!api.getToken());
  const [isAdminUser, setIsAdminUser] = useState<boolean>(() => api.isAdmin());
  const [nav, setNav] = useState<NavId>("dashboard");
  const [district, setDistrict] = useState("All Districts");
  const [category, setCategory] = useState("All Categories");
  const [search, setSearch] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // ── Live data state (seeded with fallback data so the UI never renders empty) ──
  const [districts, setDistricts] = useState<string[]>(FALLBACK_DISTRICTS);
  const [categories, setCategories] = useState<string[]>(FALLBACK_CATEGORIES);
  const [filtered, setFiltered] = useState<Opportunity[]>(FALLBACK_OPPORTUNITIES);
  const [allOpportunities, setAllOpportunities] = useState<Opportunity[]>(FALLBACK_OPPORTUNITIES);
  const [heatMapData, setHeatMapData] = useState<typeof FALLBACK_HEAT_MAP_DATA>(FALLBACK_HEAT_MAP_DATA);
  const [categoryGapData, setCategoryGapData] = useState<typeof FALLBACK_CATEGORY_GAP_DATA>(FALLBACK_CATEGORY_GAP_DATA);
  const [kpis, setKpis] = useState({
    pincodesAnalyzed: FALLBACK_HEAT_MAP_DATA.length,
    highOpportunityZones: FALLBACK_HEAT_MAP_DATA.filter(h => h.gapScore >= 65).length,
    avgMarketGapScore: Math.round(FALLBACK_OPPORTUNITIES.reduce((s, o) => s + o.gapScore, 0) / FALLBACK_OPPORTUNITIES.length),
    businessCategories: FALLBACK_CATEGORIES.length - 1,
  });

  const [apiOffline, setApiOffline] = useState(false);
  const [dataLoading, setDataLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  // Fetch meta + the unfiltered opportunity list once, right after login.
  useEffect(() => {
    if (!isLoggedIn) return;
    let cancelled = false;

    (async () => {
      try {
        const [meta, all, catGap] = await Promise.all([
          api.getMeta(),
          api.getOpportunities({ limit: 500 }),
          api.getCategoryGap(),
        ]);
        if (cancelled) return;
        setDistricts(meta.districts);
        setCategories(meta.categories);
        setAllOpportunities(all);
        setCategoryGapData(catGap);
        setApiOffline(false);
      } catch (err) {
        if (!cancelled) setApiOffline(true);
      }
    })();

    return () => { cancelled = true; };
  }, [isLoggedIn]);

  // Debounce the search box so it doesn't hit the API on every keystroke.
  const [debouncedSearch, setDebouncedSearch] = useState(search);
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(t);
  }, [search]);

  // Fetch filtered opportunities, KPIs, and the heat map whenever filters change.
  useEffect(() => {
    if (!isLoggedIn) return;
    let cancelled = false;
    setDataLoading(true);

    (async () => {
      try {
        const [opps, kpiRes, heat] = await Promise.all([
          api.getOpportunities({ district, category, search: debouncedSearch }),
          api.getKpis({ district, category, search: debouncedSearch }),
          api.getHeatmap(district),
        ]);
        if (cancelled) return;
        setFiltered(opps);
        setKpis(kpiRes);
        setHeatMapData(heat);
        setApiOffline(false);
      } catch (err) {
        if (cancelled) return;
        setApiOffline(true);
        // Fall back to filtering the static sample data client-side.
        setFiltered(FALLBACK_OPPORTUNITIES.filter(o => {
          if (district !== "All Districts" && o.district !== district) return false;
          if (category !== "All Categories" && o.category !== category) return false;
          if (debouncedSearch && !o.area.toLowerCase().includes(debouncedSearch.toLowerCase()) && !o.pincode.includes(debouncedSearch)) return false;
          return true;
        }));
      } finally {
        if (!cancelled) setDataLoading(false);
      }
    })();

    return () => { cancelled = true; };
  }, [isLoggedIn, district, category, debouncedSearch, refreshKey]);

  async function handleExport() {
    setExporting(true);
    try {
      await api.downloadExport({ district, category, search: debouncedSearch, format: "csv" });
    } catch (err) {
      // Silently ignore — export is a nice-to-have, not core to the dashboard.
    } finally {
      setExporting(false);
    }
  }

  function handleSignOut() {
    api.clearToken();
    setIsLoggedIn(false);
    setIsAdminUser(false);
  }

  const PAGE_TITLES: Record<NavId, string> = {
    dashboard:     "Market Intelligence Dashboard",
    opportunities: "Opportunity Explorer",
    heatmap:       "Pincode Heat Map",
    analytics:     "Demand Analytics",
    liveData:      "Live Data Import",
  };

  const selectCls = "appearance-none bg-card border border-border text-foreground text-xs rounded-lg px-3 py-2 pr-7 focus:outline-none focus:ring-1 focus:ring-primary/40 cursor-pointer transition-colors hover:border-primary/30";

  if (!isLoggedIn) {
    return (
      <AuthPage
        onLogin={() => {
          setIsLoggedIn(true);
          setIsAdminUser(api.isAdmin());
        }}
        isDark={isDark}
        onToggleTheme={() => setIsDark(v => !v)}
      />
    );
  }

  if (isAdminUser) {
    return (
      <AdminDashboard
        onSignOut={handleSignOut}
        isDark={isDark}
        onToggleTheme={() => setIsDark(v => !v)}
      />
    );
  }

  return (
    <div className="flex h-screen bg-background overflow-hidden">

        {/* Mobile backdrop */}
        {mobileSidebarOpen && (
          <div
            className="fixed inset-0 bg-black/50 z-30 md:hidden"
            onClick={() => setMobileSidebarOpen(false)}
          />
        )}

        {/* Sidebar */}
        <aside
          className={`fixed md:static inset-y-0 left-0 z-40 w-64 ${sidebarOpen ? "md:w-56" : "md:w-14"} flex-shrink-0 flex flex-col bg-sidebar border-r border-border transition-transform md:transition-[width] duration-300 ${mobileSidebarOpen ? "translate-x-0" : "-translate-x-full"} md:translate-x-0`}
        >
          <div className="flex items-center gap-3 px-3 py-4 border-b border-border">
            <div className="w-8 h-8 rounded-lg bg-primary/15 border border-primary/25 flex items-center justify-center flex-shrink-0">
              <MapPin className="w-4 h-4 text-primary" />
            </div>
            <div className={`min-w-0 flex-1 ${sidebarOpen ? "" : "md:hidden"}`}>
              <div className="text-foreground text-sm font-semibold leading-tight tracking-tight">MarketGap</div>
              <div className="text-[9px] font-mono text-muted-foreground tracking-[0.2em] uppercase">Tamil Nadu</div>
            </div>
            <button
              onClick={() => { setMobileSidebarOpen(false); setSidebarOpen(v => !v); }}
              className="text-muted-foreground hover:text-foreground transition-colors flex-shrink-0"
            >
              {sidebarOpen ? <X className="w-3.5 h-3.5" /> : <Menu className="w-3.5 h-3.5" />}
            </button>
          </div>

          <nav className="flex-1 px-2 py-4 space-y-0.5 overflow-y-auto">
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
              const active = nav === id;
              return (
                <button key={id} onClick={() => { setNav(id); setMobileSidebarOpen(false); }}
                  className={`w-full flex items-center gap-3 px-2.5 py-2.5 rounded-lg transition-all ${active ? "bg-primary/12 text-primary" : "text-muted-foreground hover:bg-foreground/[0.05] hover:text-foreground"}`}
                >
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  <span className={`text-sm font-medium ${sidebarOpen ? "" : "md:hidden"}`}>{label}</span>
                  {active && <div className={`ml-auto w-1 h-4 rounded-full bg-primary ${sidebarOpen ? "" : "md:hidden"}`} />}
                </button>
              );
            })}
          </nav>

          <div className="px-2 py-3 border-t border-border space-y-1">
            <div className={`px-2 pb-1 ${sidebarOpen ? "" : "md:hidden"}`}>
              <div className="text-[9px] font-mono text-muted-foreground uppercase tracking-widest mb-0.5">Last Updated</div>
              <div className="text-xs font-mono text-foreground/60">Q2 2025 · Jun 24</div>
            </div>
            <button
              onClick={handleSignOut}
              className="w-full flex items-center gap-3 px-2.5 py-2 rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-all text-sm"
              title="Sign out"
            >
              <X className="w-4 h-4 flex-shrink-0" />
              <span className={`font-medium ${sidebarOpen ? "" : "md:hidden"}`}>Sign out</span>
            </button>
          </div>
        </aside>

        {/* Main */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">

          {/* Header */}
          <header className="flex-shrink-0 bg-sidebar/90 backdrop-blur-sm border-b border-border px-4 sm:px-6 py-3.5 z-10">
            <div className="flex flex-wrap items-center gap-3 sm:gap-4">
              <button
                onClick={() => setMobileSidebarOpen(true)}
                className="md:hidden w-8 h-8 rounded-lg border border-border bg-card flex items-center justify-center text-muted-foreground hover:text-foreground transition-all flex-shrink-0"
              >
                <Menu className="w-4 h-4" />
              </button>

              <div className="flex-1 min-w-[10rem]">
                <h1 className="text-foreground text-base font-semibold leading-tight truncate">{PAGE_TITLES[nav]}</h1>
                <p className="text-muted-foreground text-[11px] font-mono mt-0.5 flex items-center gap-2 flex-wrap">
                  <span>Tamil Nadu · {districts.length - 1} Districts · {allOpportunities.length} Opportunities Ranked</span>
                  {dataLoading && <Loader2 className="w-3 h-3 animate-spin" />}
                  {apiOffline && (
                    <span className="inline-flex items-center gap-1 text-primary" title={`Couldn't reach ${api.API_BASE_URL} — showing offline sample data`}>
                      <WifiOff className="w-3 h-3" /> Offline data
                    </span>
                  )}
                </p>
              </div>

              <div className="flex items-center gap-2 flex-wrap w-full sm:w-auto">
                <div className="relative flex-1 sm:flex-initial min-w-[8rem]">
                  <select value={district} onChange={e => setDistrict(e.target.value)} className={`${selectCls} w-full`}>
                    {districts.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                  <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-muted-foreground pointer-events-none" />
                </div>

                <div className="relative flex-1 sm:flex-initial min-w-[8rem]">
                  <select value={category} onChange={e => setCategory(e.target.value)} className={`${selectCls} w-full`}>
                    {categories.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-muted-foreground pointer-events-none" />
                </div>

                <div className="relative flex-1 sm:flex-initial min-w-[8rem]">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3 h-3 text-muted-foreground pointer-events-none" />
                  <input type="text" placeholder="Area or pincode…" value={search} onChange={e => setSearch(e.target.value)}
                    autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false}
                    className="bg-card border border-border text-foreground text-xs rounded-lg pl-7 pr-3 py-2 w-full sm:w-40 focus:outline-none focus:ring-1 focus:ring-primary/40 placeholder-muted-foreground transition-colors hover:border-primary/30"
                  />
                </div>

                <button
                  onClick={handleExport}
                  disabled={exporting}
                  className="flex items-center gap-1.5 bg-primary/12 border border-primary/25 text-primary text-xs rounded-lg px-3 py-2 hover:bg-primary/20 transition-colors disabled:opacity-50"
                >
                  {exporting ? <Loader2 className="w-3 h-3 animate-spin" /> : <Download className="w-3 h-3" />}
                  Export
                </button>

                {/* Theme toggle */}
                <button
                  onClick={() => setIsDark(v => !v)}
                  className="w-8 h-8 rounded-lg border border-border bg-card flex items-center justify-center text-muted-foreground hover:text-foreground hover:border-primary/30 transition-all flex-shrink-0"
                  title={isDark ? "Switch to light mode" : "Switch to dark mode"}
                >
                  {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
          </header>

          {/* Content */}
          <main className="flex-1 overflow-y-auto p-4 sm:p-6">
            {nav === "dashboard"     && <DashboardView data={filtered} kpis={kpis} categoryGapData={categoryGapData} heatMapData={heatMapData} />}
            {nav === "opportunities" && <OpportunitiesView data={filtered} />}
            {nav === "heatmap"       && <HeatMapView data={heatMapData} districts={districts} district={district} />}
            {nav === "analytics"     && <AnalyticsView data={filtered} allData={allOpportunities} districts={districts} />}
            {nav === "liveData"      && <LiveDataView onImported={() => setRefreshKey(k => k + 1)} />}
          </main>
        </div>
      </div>
  );
}
