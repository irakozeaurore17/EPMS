import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getCars } from '../api/cars';
import { getServices } from '../api/services';
import { getServiceRecords } from '../api/serviceRecords';
import { getPayments } from '../api/payments';
import { formatCurrency, formatDate } from '../utils/formatters';
import Badge from '../components/ui/Badge';

const STATUS_COLOR = { Paid: 'success', Partial: 'warning', Unpaid: 'error' };

function StatCard({ label, value, icon, to, color }) {
  return (
    <Link to={to} className="flex items-center gap-4 bg-white rounded-xl p-5 shadow-sm border border-slate-100 hover:shadow-md transition group">
      <div className={`text-3xl p-3 rounded-xl ${color}`}>{icon}</div>
      <div>
        <p className="text-2xl font-bold text-slate-800 group-hover:text-blue-600 transition">{value}</p>
        <p className="text-sm text-slate-500">{label}</p>
      </div>
    </Link>
  );
}

export default function Dashboard() {
  const [stats,   setStats]   = useState({ cars: 0, services: 0, records: 0, payments: 0 });
  const [recent,  setRecent]  = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getCars(), getServices(), getServiceRecords(), getPayments()])
      .then(([cars, svcs, recs, pays]) => {
        setStats({ cars: cars.data.length, services: svcs.data.length, records: recs.data.length, payments: pays.data.length });
        setRecent(recs.data.slice(0, 6));
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex items-center justify-center h-64 text-slate-400 text-sm">Loading...</div>;

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard label="Cars"            value={stats.cars}     icon="🚗" to="/cars"            color="bg-blue-50" />
        <StatCard label="Services"        value={stats.services} icon="🔧" to="/services"        color="bg-indigo-50" />
        <StatCard label="Service Records" value={stats.records}  icon="📋" to="/service-records" color="bg-amber-50" />
        <StatCard label="Payments"        value={stats.payments} icon="💳" to="/payments"        color="bg-green-50" />
      </div>
      <div className="bg-white rounded-xl shadow-sm border border-slate-100">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <h2 className="font-semibold text-slate-800">Recent Service Records</h2>
          <Link to="/service-records" className="text-sm text-blue-600 hover:underline">View all</Link>
        </div>
        {recent.length === 0 ? (
          <p className="text-center text-slate-400 text-sm py-10">No records yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-slate-500 uppercase tracking-wide bg-slate-50">
                  <th className="px-6 py-3">Plate</th>
                  <th className="px-6 py-3">Service</th>
                  <th className="px-6 py-3">Date</th>
                  <th className="px-6 py-3">Price (RWF)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recent.map((r) => (
                  <tr key={r._id} className="hover:bg-slate-50 transition">
                    <td className="px-6 py-3 font-medium text-slate-800">{r.carId?.plateNumber ?? '—'}</td>
                    <td className="px-6 py-3 text-slate-600">{r.serviceId?.serviceName ?? '—'}</td>
                    <td className="px-6 py-3 text-slate-500">{formatDate(r.serviceDate)}</td>
                    <td className="px-6 py-3 font-medium text-slate-700">{formatCurrency(r.serviceId?.servicePrice)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
