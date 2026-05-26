import { useEffect, useState } from 'react';
import { getPayments, createPayment } from '../api/payments';
import { getServiceRecords } from '../api/serviceRecords';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import Modal from '../components/ui/Modal';
import Alert from '../components/ui/Alert';
import Badge from '../components/ui/Badge';
import { formatCurrency, formatDate } from '../utils/formatters';
import { validateForm, hasErrors, required, positiveNumber } from '../utils/validators';

const EMPTY = { serviceRecordId: '', amountPaid: '', paymentDate: '', receivedBy: '' };
const RULES  = { serviceRecordId: [required], amountPaid: [required, positiveNumber], receivedBy: [required] };
const STATUS_COLOR = { Paid: 'success', Partial: 'warning', Unpaid: 'error' };

// Derive status label from amounts
function deriveStatus(paid, price) {
  const p = Number(paid);
  if (!p || p <= 0)    return { label: 'Unpaid',  color: 'error' };
  if (p >= price)      return { label: 'Paid',    color: 'success' };
  return               { label: 'Partial', color: 'warning' };
}

export default function Payments() {
  const [payments,  setPayments]  = useState([]);
  const [records,   setRecords]   = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [open,      setOpen]      = useState(false);
  const [form,      setForm]      = useState(EMPTY);
  const [errors,    setErrors]    = useState({});
  const [apiError,  setApiError]  = useState('');
  const [saving,    setSaving]    = useState(false);

  const load = () =>
    Promise.all([getPayments(), getServiceRecords()])
      .then(([p, r]) => { setPayments(p.data); setRecords(r.data); })
      .catch(console.error)
      .finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  // Selected record's service price (for limit display)
  const selectedRecord = records.find((r) => r._id === form.serviceRecordId);
  const servicePrice   = selectedRecord?.serviceId?.servicePrice ?? null;

  const recordOpts = records.map((r) => ({
    value: r._id,
    label: `${r.carId?.plateNumber ?? '?'} — ${r.serviceId?.serviceName ?? '?'} (${formatCurrency(r.serviceId?.servicePrice)})`,
  }));

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((er) => ({ ...er, [name]: null }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validateForm(form, RULES);
    if (hasErrors(errs)) { setErrors(errs); return; }
    setSaving(true);
    try {
      await createPayment({ ...form, amountPaid: Number(form.amountPaid) });
      setOpen(false); setForm(EMPTY); setErrors({}); load();
    } catch (err) {
      setApiError(err.response?.data?.message ?? 'Failed to save payment.');
    } finally { setSaving(false); }
  };

  // Live status preview
  const preview = servicePrice != null && form.amountPaid !== ''
    ? deriveStatus(form.amountPaid, servicePrice)
    : null;

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={() => {
          setOpen(true); setApiError('');
          setForm({ ...EMPTY, paymentDate: new Date().toISOString().split('T')[0] });
        }}>
          + Record Payment
        </Button>
      </div>

      {loading ? <p className="text-slate-400 text-sm">Loading...</p> : (
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-slate-500 uppercase tracking-wide bg-slate-50">
                <th className="px-4 py-3">Plate</th>
                <th className="px-4 py-3">Service</th>
                <th className="px-4 py-3">Service Price</th>
                <th className="px-4 py-3">Amount Paid</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Payment Date</th>
                <th className="px-4 py-3">Received By</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {payments.length === 0 ? (
                <tr><td colSpan={7} className="text-center text-slate-400 py-10">No payments yet.</td></tr>
              ) : payments.map((p) => {
                const rec = p.serviceRecordId;
                return (
                  <tr key={p._id} className="hover:bg-slate-50 transition">
                    <td className="px-4 py-3 font-semibold text-blue-700">{rec?.carId?.plateNumber ?? '—'}</td>
                    <td className="px-4 py-3 text-slate-600">{rec?.serviceId?.serviceName ?? '—'}</td>
                    <td className="px-4 py-3 text-slate-500">{formatCurrency(rec?.serviceId?.servicePrice)}</td>
                    <td className="px-4 py-3 font-medium text-slate-700">{formatCurrency(p.amountPaid)}</td>
                    <td className="px-4 py-3">
                      <Badge label={p.paymentStatus} color={STATUS_COLOR[p.paymentStatus] ?? 'neutral'} />
                    </td>
                    <td className="px-4 py-3 text-slate-500">{formatDate(p.paymentDate)}</td>
                    <td className="px-4 py-3 text-slate-600">{p.receivedBy}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Record Payment" size="md">
        <Alert type="error" message={apiError} onClose={() => setApiError('')} />
        <form onSubmit={handleSubmit} noValidate className="space-y-4 mt-2">
          <Select id="serviceRecordId" name="serviceRecordId" label="Service Record"
            options={recordOpts} value={form.serviceRecordId} onChange={handleChange}
            error={errors.serviceRecordId} required placeholder="Select service record..." />

          {servicePrice != null && (
            <p className="text-xs text-slate-500 bg-slate-50 rounded-lg px-3 py-2">
              Service price: <span className="font-semibold text-slate-700">{formatCurrency(servicePrice)}</span>
              {' '}— maximum amount you can enter.
            </p>
          )}

          <div className="flex gap-3 items-start">
            <div className="flex-1">
              <Input id="amountPaid" name="amountPaid" label="Amount Paid (RWF)" type="number"
                placeholder={servicePrice != null ? `Max: ${servicePrice}` : 'Enter amount'}
                value={form.amountPaid} onChange={handleChange} error={errors.amountPaid}
                min="0" max={servicePrice ?? undefined} required />
            </div>
            {preview && (
              <div className="pt-6">
                <Badge label={preview.label} color={preview.color} />
              </div>
            )}
          </div>

          <Input id="paymentDate" name="paymentDate" label="Payment Date" type="date"
            value={form.paymentDate} onChange={handleChange} error={errors.paymentDate} />
          <Input id="receivedBy" name="receivedBy" label="Received By" placeholder="Staff name"
            value={form.receivedBy} onChange={handleChange} error={errors.receivedBy} required />

          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" loading={saving}>Save Payment</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
