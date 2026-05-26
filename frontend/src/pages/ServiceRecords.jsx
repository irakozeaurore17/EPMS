import { useEffect, useState } from 'react';
import { getServiceRecords, createServiceRecord, updateServiceRecord, deleteServiceRecord } from '../api/serviceRecords';
import { getCars } from '../api/cars';
import { getServices } from '../api/services';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import Modal from '../components/ui/Modal';
import Alert from '../components/ui/Alert';
import Badge from '../components/ui/Badge';
import { formatCurrency, formatDate } from '../utils/formatters';
import { validateForm, hasErrors, required } from '../utils/validators';

const EMPTY = { carId: '', serviceId: '', serviceDate: '' };
const RULES  = { carId: [required], serviceId: [required] };
const STATUS_COLOR = { Paid: 'success', Partial: 'warning', Unpaid: 'error' };

export default function ServiceRecords() {
  const [records,  setRecords]  = useState([]);
  const [cars,     setCars]     = useState([]);
  const [services, setServices] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [open,     setOpen]     = useState(false);
  const [editing,  setEditing]  = useState(null);
  const [form,     setForm]     = useState(EMPTY);
  const [errors,   setErrors]   = useState({});
  const [apiError, setApiError] = useState('');
  const [saving,   setSaving]   = useState(false);
  const [deleting, setDeleting] = useState(null);

  const load = () =>
    Promise.all([getServiceRecords(), getCars(), getServices()])
      .then(([r, c, s]) => { setRecords(r.data); setCars(c.data); setServices(s.data); })
      .catch(console.error)
      .finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  const carOpts     = cars.map((c) => ({ value: c._id, label: c.plateNumber }));
  const serviceOpts = services.map((s) => ({ value: s._id, label: `${s.serviceName} — ${formatCurrency(s.servicePrice)}` }));

  const openAdd = () => {
    setEditing(null);
    setForm({ ...EMPTY, serviceDate: new Date().toISOString().split('T')[0] });
    setErrors({}); setApiError(''); setOpen(true);
  };

  const openEdit = (r) => {
    setEditing(r._id);
    setForm({
      carId:       r.carId?._id ?? '',
      serviceId:   r.serviceId?._id ?? '',
      serviceDate: r.serviceDate ? new Date(r.serviceDate).toISOString().split('T')[0] : '',
    });
    setErrors({}); setApiError(''); setOpen(true);
  };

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
      if (editing) await updateServiceRecord(editing, form);
      else         await createServiceRecord(form);
      setOpen(false); load();
    } catch (err) {
      setApiError(err.response?.data?.message ?? 'Failed to save record.');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this service record?')) return;
    setDeleting(id);
    try { await deleteServiceRecord(id); load(); }
    catch (err) { alert(err.response?.data?.message ?? 'Delete failed.'); }
    finally { setDeleting(null); }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={openAdd}>+ Add Record</Button>
      </div>

      {loading ? <p className="text-slate-400 text-sm">Loading...</p> : (
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-slate-500 uppercase tracking-wide bg-slate-50">
                <th className="px-4 py-3">Plate</th>
                <th className="px-4 py-3">Service</th>
                <th className="px-4 py-3">Service Price</th>
                <th className="px-4 py-3">Service Date</th>
                <th className="px-4 py-3">Amount Paid</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Payment Date</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {records.length === 0 ? (
                <tr><td colSpan={8} className="text-center text-slate-400 py-10">No records yet.</td></tr>
              ) : records.map((r) => (
                <tr key={r._id} className="hover:bg-slate-50 transition">
                  <td className="px-4 py-3 font-semibold text-blue-700">{r.carId?.plateNumber ?? '—'}</td>
                  <td className="px-4 py-3 text-slate-600">{r.serviceId?.serviceName ?? '—'}</td>
                  <td className="px-4 py-3 text-slate-500">{formatCurrency(r.serviceId?.servicePrice)}</td>
                  <td className="px-4 py-3 text-slate-500">{formatDate(r.serviceDate)}</td>
                  <td className="px-4 py-3 font-medium text-slate-700">
                    {r.amountPaid != null ? formatCurrency(r.amountPaid) : <span className="text-slate-300">—</span>}
                  </td>
                  <td className="px-4 py-3">
                    <Badge label={r.paymentStatus} color={STATUS_COLOR[r.paymentStatus] ?? 'neutral'} />
                  </td>
                  <td className="px-4 py-3 text-slate-500">
                    {r.paymentDate ? formatDate(r.paymentDate) : <span className="text-slate-300">—</span>}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <Button size="sm" variant="secondary" onClick={() => openEdit(r)}>Edit</Button>
                      <Button size="sm" variant="danger" loading={deleting === r._id} onClick={() => handleDelete(r._id)}>Delete</Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? 'Edit Service Record' : 'Add Service Record'} size="md">
        <Alert type="error" message={apiError} onClose={() => setApiError('')} />
        <form onSubmit={handleSubmit} noValidate className="space-y-4 mt-2">
          <Select id="carId" name="carId" label="Car (Plate Number)" options={carOpts}
            value={form.carId} onChange={handleChange} error={errors.carId}
            required placeholder="Select car..." />
          <Select id="serviceId" name="serviceId" label="Service" options={serviceOpts}
            value={form.serviceId} onChange={handleChange} error={errors.serviceId}
            required placeholder="Select service..." />
          <Input id="serviceDate" name="serviceDate" label="Service Date" type="date"
            value={form.serviceDate} onChange={handleChange} error={errors.serviceDate} />
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" loading={saving}>{editing ? 'Update' : 'Save'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
