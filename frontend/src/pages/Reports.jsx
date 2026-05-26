import { useState, useEffect } from 'react';
import { getServiceRecords } from '../api/serviceRecords';
import { getBill, getDailyReport, getMonthlyReport } from '../api/reports';
import Button from '../components/ui/Button';
import Alert from '../components/ui/Alert';
import Badge from '../components/ui/Badge';
import { formatCurrency, formatDate } from '../utils/formatters';

const STATUS_COLOR = { Paid: 'success', Partial: 'warning', Unpaid: 'error' };
const TABS   = ['bill', 'daily', 'monthly'];
const LABELS = { bill: 'Service Bill', daily: 'Daily Report', monthly: 'Monthly Report' };
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

// ── Reusable report table ─────────────────────────────────────────────────
function ReportTable({ data }) {
  if (!data || data.length === 0)
    return <p className="text-center text-slate-400 text-sm py-10">No records found.</p>;
  const total = data.reduce((s, r) => s + (r.amountPaid || 0), 0);
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-xs text-slate-500 uppercase tracking-wide bg-slate-50">
            <th className="px-4 py-3">Plate</th>
            <th className="px-4 py-3">Service</th>
            <th className="px-4 py-3">Service Price</th>
            <th className="px-4 py-3">Service Date</th>
            <th className="px-4 py-3">Amount Paid</th>
            <th className="px-4 py-3">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {data.map((r) => (
            <tr key={r._id} className="hover:bg-slate-50 transition">
              <td className="px-4 py-3 font-semibold text-blue-700">{r.plateNumber ?? '—'}</td>
              <td className="px-4 py-3 text-slate-600">{r.serviceName ?? '—'}</td>
              <td className="px-4 py-3 text-slate-500">{formatCurrency(r.servicePrice)}</td>
              <td className="px-4 py-3 text-slate-500">{formatDate(r.serviceDate)}</td>
              <td className="px-4 py-3 font-medium text-slate-700">{formatCurrency(r.amountPaid)}</td>
              <td className="px-4 py-3">
                <Badge label={r.paymentStatus} color={STATUS_COLOR[r.paymentStatus] ?? 'neutral'} />
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="bg-slate-50 font-semibold text-sm">
            <td colSpan={4} className="px-4 py-3 text-slate-700">Total Collected</td>
            <td className="px-4 py-3 text-green-700">{formatCurrency(total)}</td>
            <td />
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

// ── Bill modal ────────────────────────────────────────────────────────────
function BillModal({ bill, onClose }) {
  if (!bill) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-slate-800">Service Bill</h2>
            <p className="text-xs text-slate-400 mt-0.5">SmartPark Car Repair Workshop</p>
          </div>
          <Badge label={bill.paymentStatus} color={STATUS_COLOR[bill.paymentStatus] ?? 'neutral'} />
        </div>
        <dl className="space-y-0 text-sm divide-y divide-slate-100">
          {[
            ['Plate Number',  bill.plateNumber,                  'font-bold text-slate-800'],
            ['Service',       bill.serviceName,                  'text-slate-700'],
            ['Service Date',  formatDate(bill.serviceDate),      'text-slate-700'],
            ['Service Price', formatCurrency(bill.servicePrice), 'font-medium text-slate-700'],
            ['Amount Paid',   formatCurrency(bill.amountPaid),   'font-bold text-green-700'],
            ['Payment Date',  formatDate(bill.paymentDate),      'text-slate-700'],
            ['Received By',   bill.receivedBy ?? '—',            'text-slate-700'],
          ].map(([label, value, cls]) => (
            <div key={label} className="flex justify-between py-2.5">
              <dt className="text-slate-500">{label}</dt>
              <dd className={cls}>{value}</dd>
            </div>
          ))}
        </dl>
        <Button className="w-full mt-6" variant="secondary" onClick={onClose}>Close</Button>
      </div>
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────
export default function Reports() {
  const [tab,        setTab]        = useState('bill');
  const [records,    setRecords]    = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [bill,       setBill]       = useState(null);
  const [dailyDate,  setDailyDate]  = useState(() => new Date().toISOString().split('T')[0]);
  const [monthYear,  setMonthYear]  = useState(() => new Date().getFullYear());
  const [monthMonth, setMonthMonth] = useState(() => new Date().getMonth() + 1);
  const [reportData, setReportData] = useState(null);
  const [loading,    setLoading]    = useState(false);
  const [error,      setError]      = useState('');

  // Always reload service records when bill tab is active so dropdown is fresh
  useEffect(() => {
    if (tab !== 'bill') return;
    setLoading(true);
    getServiceRecords()
      .then((r) => { setRecords(r.data); })
      .catch(() => setError('Failed to load service records.'))
      .finally(() => setLoading(false));
  }, [tab]);

  const handleTabChange = (t) => {
    setTab(t); setError(''); setReportData(null); setBill(null); setSelectedId('');
  };

  const handleGenerateBill = async () => {
    if (!selectedId) { setError('Please select a service record.'); return; }
    setLoading(true); setError(''); setBill(null);
    try { const { data } = await getBill(selectedId); setBill(data); }
    catch (err) { setError(err.response?.data?.message ?? 'Failed to generate bill.'); }
    finally { setLoading(false); }
  };

  const handleDaily = async () => {
    setLoading(true); setError(''); setReportData(null);
    try { const { data } = await getDailyReport(dailyDate); setReportData(data); }
    catch (err) { setError(err.response?.data?.message ?? 'Failed to load report.'); }
    finally { setLoading(false); }
  };

  const handleMonthly = async () => {
    setLoading(true); setError(''); setReportData(null);
    try { const { data } = await getMonthlyReport(monthYear, monthMonth); setReportData(data); }
    catch (err) { setError(err.response?.data?.message ?? 'Failed to load report.'); }
    finally { setLoading(false); }
  };

  // Build dropdown options from live service records
  const recordOptions = records.map((r) => ({
    value: r._id,
    label: `${r.carId?.plateNumber ?? '?'} — ${r.serviceId?.serviceName ?? '?'} (${formatDate(r.serviceDate)})`,
  }));

  return (
    <div className="space-y-6">
      {/* Tabs */}
      <div className="flex gap-1 border-b border-slate-200">
        {TABS.map((t) => (
          <button key={t} onClick={() => handleTabChange(t)}
            className={`px-5 py-2.5 text-sm font-medium border-b-2 transition -mb-px
              ${tab === t ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-800'}`}>
            {LABELS[t]}
          </button>
        ))}
      </div>

      <Alert type="error" message={error} onClose={() => setError('')} />
      <BillModal bill={bill} onClose={() => setBill(null)} />

      {/* ── Service Bill tab ── */}
      {tab === 'bill' && (
        <div className="space-y-4">
          <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
            <h2 className="font-semibold text-slate-800 mb-4">Generate Service Bill</h2>
            <div className="flex gap-3 items-end flex-wrap">
              <div className="flex flex-col gap-1 flex-1 min-w-64">
                <label className="text-sm font-medium text-slate-700">
                  Select Service Record <span className="text-red-500">*</span>
                </label>
                <select
                  value={selectedId}
                  onChange={(e) => { setSelectedId(e.target.value); setBill(null); setError(''); }}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                >
                  <option value="">— Select a service record —</option>
                  {loading && records.length === 0
                    ? <option disabled>Loading...</option>
                    : recordOptions.map((o) => (
                        <option key={o.value} value={o.value}>{o.label}</option>
                      ))
                  }
                </select>
              </div>
              <Button onClick={handleGenerateBill} loading={loading} disabled={!selectedId}>
                Generate Bill
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ── Daily Report tab ── */}
      {tab === 'daily' && (
        <div className="space-y-4">
          <div className="flex gap-3 items-end flex-wrap">
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-slate-700">Date</label>
              <input type="date" value={dailyDate} onChange={(e) => setDailyDate(e.target.value)}
                className="border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <Button onClick={handleDaily} loading={loading}>Generate</Button>
          </div>
          {reportData && (
            <div className="bg-white rounded-xl shadow-sm border border-slate-100">
              <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                <h2 className="font-semibold text-slate-800">Daily Report — {dailyDate}</h2>
                <span className="text-sm text-slate-500">{reportData.length} record(s)</span>
              </div>
              <ReportTable data={reportData} />
            </div>
          )}
        </div>
      )}

      {/* ── Monthly Report tab ── */}
      {tab === 'monthly' && (
        <div className="space-y-4">
          <div className="flex gap-3 items-end flex-wrap">
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-slate-700">Month</label>
              <select value={monthMonth} onChange={(e) => setMonthMonth(Number(e.target.value))}
                className="border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                {MONTHS.map((m, i) => <option key={i} value={i + 1}>{m}</option>)}
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-slate-700">Year</label>
              <input type="number" value={monthYear} onChange={(e) => setMonthYear(Number(e.target.value))}
                min="2000" max="2100"
                className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-28 focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <Button onClick={handleMonthly} loading={loading}>Generate</Button>
          </div>
          {reportData && (
            <div className="bg-white rounded-xl shadow-sm border border-slate-100">
              <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                <h2 className="font-semibold text-slate-800">
                  Monthly Report — {MONTHS[monthMonth - 1]} {monthYear}
                </h2>
                <span className="text-sm text-slate-500">{reportData.length} record(s)</span>
              </div>
              <ReportTable data={reportData} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
