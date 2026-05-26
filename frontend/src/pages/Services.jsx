import { useEffect, useState } from 'react';
import { getServices, createService } from '../api/services';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Modal from '../components/ui/Modal';
import Alert from '../components/ui/Alert';
import { formatCurrency, formatDate } from '../utils/formatters';
import { validateForm, hasErrors, required, positiveNumber } from '../utils/validators';

const EMPTY = { serviceName: '', servicePrice: '', serviceDescription: '' };
const RULES  = { serviceName: [required], servicePrice: [required, positiveNumber] };

export default function Services() {
  const [services, setServices] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [open,     setOpen]     = useState(false);
  const [form,     setForm]     = useState(EMPTY);
  const [errors,   setErrors]   = useState({});
  const [apiError, setApiError] = useState('');
  const [saving,   setSaving]   = useState(false);

  const load = () =>
    getServices().then((r) => setServices(r.data)).catch(console.error).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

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
      await createService({ serviceName: form.serviceName, servicePrice: Number(form.servicePrice), serviceDescription: form.serviceDescription });
      setOpen(false); setForm(EMPTY); setErrors({}); load();
    } catch (err) {
      setApiError(err.response?.data?.message ?? 'Failed to save service.');
    } finally { setSaving(false); }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={() => { setOpen(true); setApiError(''); }}>+ Add Service</Button>
      </div>
      {loading ? <p className="text-slate-400 text-sm">Loading...</p> : (
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-slate-500 uppercase tracking-wide bg-slate-50">
                <th className="px-6 py-3">Code</th>
                <th className="px-6 py-3">Name</th>
                <th className="px-6 py-3">Price (RWF)</th>
                <th className="px-6 py-3">Description</th>
                <th className="px-6 py-3">Added</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {services.length === 0 ? (
                <tr><td colSpan={5} className="text-center text-slate-400 py-10">No services yet.</td></tr>
              ) : services.map((s) => (
                <tr key={s._id} className="hover:bg-slate-50 transition">
                  <td className="px-6 py-3 font-mono font-semibold text-blue-700">{s.serviceCode}</td>
                  <td className="px-6 py-3 text-slate-700">{s.serviceName}</td>
                  <td className="px-6 py-3 font-medium text-slate-700">{formatCurrency(s.servicePrice)}</td>
                  <td className="px-6 py-3 text-slate-500">{s.serviceDescription || '—'}</td>
                  <td className="px-6 py-3 text-slate-400">{formatDate(s.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Modal open={open} onClose={() => setOpen(false)} title="Add Service">
        <Alert type="error" message={apiError} onClose={() => setApiError('')} />
        <form onSubmit={handleSubmit} noValidate className="space-y-4 mt-2">
          <p className="text-xs text-slate-500 bg-slate-50 rounded-lg px-3 py-2">
            Service code is auto-generated (e.g. SVC-001)
          </p>
          <div className="grid grid-cols-2 gap-4">
            <Input id="serviceName" name="serviceName" label="Service Name" placeholder="e.g. Oil Change"
              value={form.serviceName} onChange={handleChange} error={errors.serviceName} required />
            <Input id="servicePrice" name="servicePrice" label="Price (RWF)" type="number" placeholder="e.g. 15000"
              value={form.servicePrice} onChange={handleChange} error={errors.servicePrice} required />
            <Input id="serviceDescription" name="serviceDescription" label="Description (optional)"
              placeholder="Brief description" value={form.serviceDescription} onChange={handleChange} />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" loading={saving}>Save Service</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
