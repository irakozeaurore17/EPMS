import { useEffect, useState } from 'react';
import { getMechanics, createMechanic } from '../api/mechanics';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Modal from '../components/ui/Modal';
import Alert from '../components/ui/Alert';
import { validateForm, hasErrors, required, rwandaPhone } from '../utils/validators';

const EMPTY = { mechanicName: '', phone: '', specialization: '' };
const RULES  = { mechanicName: [required], phone: [required, rwandaPhone] };

export default function Mechanics() {
  const [mechanics, setMechanics] = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [open,      setOpen]      = useState(false);
  const [form,      setForm]      = useState(EMPTY);
  const [errors,    setErrors]    = useState({});
  const [apiError,  setApiError]  = useState('');
  const [saving,    setSaving]    = useState(false);

  const load = () =>
    getMechanics().then((r) => setMechanics(r.data)).catch(console.error).finally(() => setLoading(false));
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
      await createMechanic(form);
      setOpen(false); setForm(EMPTY); setErrors({}); load();
    } catch (err) {
      setApiError(err.response?.data?.message ?? 'Failed to save mechanic.');
    } finally { setSaving(false); }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={() => { setOpen(true); setApiError(''); }}>+ Add Mechanic</Button>
      </div>
      {loading ? <p className="text-slate-400 text-sm">Loading...</p> : (
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-slate-500 uppercase tracking-wide bg-slate-50">
                <th className="px-6 py-3">Name</th>
                <th className="px-6 py-3">Phone</th>
                <th className="px-6 py-3">Specialization</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {mechanics.length === 0 ? (
                <tr><td colSpan={3} className="text-center text-slate-400 py-10">No mechanics yet.</td></tr>
              ) : mechanics.map((m) => (
                <tr key={m._id} className="hover:bg-slate-50 transition">
                  <td className="px-6 py-3 font-medium text-slate-800">{m.mechanicName}</td>
                  <td className="px-6 py-3 text-slate-600">{m.phone}</td>
                  <td className="px-6 py-3 text-slate-600">{m.specialization || 'General'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Modal open={open} onClose={() => setOpen(false)} title="Add Mechanic">
        <Alert type="error" message={apiError} onClose={() => setApiError('')} />
        <form onSubmit={handleSubmit} noValidate className="space-y-4 mt-2">
          <Input id="mechanicName" name="mechanicName" label="Full Name" placeholder="e.g. Jean Pierre"
            value={form.mechanicName} onChange={handleChange} error={errors.mechanicName} required />
          <Input id="phone" name="phone" label="Phone" placeholder="e.g. 0781234567"
            value={form.phone} onChange={handleChange} error={errors.phone} required />
          <Input id="specialization" name="specialization" label="Specialization"
            placeholder="e.g. Engine (optional)" value={form.specialization} onChange={handleChange} />
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" loading={saving}>Save Mechanic</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
