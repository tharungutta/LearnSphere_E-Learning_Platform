import {
  ResponsiveContainer, AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip,
} from 'recharts';
import { SpotlightCard } from './Brand';

export default function AdminAnalyticsChart({ charts }) {
  const rows = (charts?.months || []).map((month, i) => ({
    month,
    revenue: charts?.revenueSeries?.[i] ?? 0,
    enrollments: charts?.enrollmentSeries?.[i] ?? 0,
  }));

  return (
    <div className="grid lg:grid-cols-2 gap-6">
      <SpotlightCard className="p-5">
        <h3 className="font-display font-bold text-base mb-3">Revenue Trend (INR)</h3>
        <div className="h-[260px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={rows} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#364BE8" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#364BE8" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Area type="monotone" dataKey="revenue" name="Revenue (₹)" stroke="#364BE8" strokeWidth={2.5} fill="url(#revGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </SpotlightCard>

      <SpotlightCard className="p-5">
        <h3 className="font-display font-bold text-base mb-3">Enrollment Growth</h3>
        <div className="h-[260px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={rows} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="enrollments" name="Enrollments" fill="#0F766E" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </SpotlightCard>
    </div>
  );
}
