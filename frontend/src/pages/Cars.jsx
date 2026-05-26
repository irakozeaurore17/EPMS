import { useEffect, useState } from 'react';
import { getCars, createCar, updateCar, deleteCar } from '../api/cars';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Modal from '../components/ui/Modal';
import Alert from '../components/ui/Alert';
import { formatDate } from '../utils/formatters';
import { validateForm, hasErrors, required, rwandaPhone, rwandaPlate, yearRange, carModel, personName } from '../utils/validators';

const EMPTY = { plateNumber: '', type: '', model: '', manufacturingYear: '', driverPhone: '', mechanicName: '' };
const RULES = {
  plateNumber:       [required, rwandaPlate],
  type:              [required],
  model:             [required, carModel],
  manufacturingYear: [required, yearRange],
  driverPhone:       [required, rwandaPhone],
  mechanicName:      [required, personName],
};

export default function Cars() {
  const [cars,     setCars]     = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [open,     setOpen]     = useState(false);
  const [editing,  setEditing]  = useState(null);   // holds car._id when editing
  const [form,     setForm]     = useState(EMPTY);
  const [errors,   setErrors]   = useState({});
  const [apiError, setApiError] = useState('');
  const [saving,   setSaving]   = useState(false);
  const [deleting, setDeleting] = useState(null);   // holds car._id being deleted
  const [search,   setSearch]   = useState('');

  const load = () =>
    getCars().then((r) => setCars(r.data)).catch(console.error).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const openAdd = () => {
    setEditing(null);
    setForm(EMPTY);
    setErrors({});
    setApiError('');
    setOpen(true);
  };

  const openEdit = (car) => {
    setEditing(car._id);
    setForm({
      plateNumber:       car.plateNumber,
      type:              car.type,
      model:             car.model,
      manufacturingYear: String(car.manufacturingYear),
      driverPhone:       car.driverPhone,
      mechanicName:      car.mechanicName,
    });
    setErrors({});
    setApiError('');
    setOpen(true);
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
      const payload = { ...form, manufacturingYear: Number(form.manufacturingYear) };
      if (editing) await updateCar(editing, payload);
      else         await createCar(payload);
      setOpen(false);
      load();
    } catch (err) {
      setApiError(err.response?.data?.message ?? 'Failed to save car.');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this car? This cannot be undone.')) return;
    setDeleting(id);
    try { await deleteCar(id); load(); }
    catch (err) { alert(err.response?.data?.message ?? 'Delete failed.'); }
    finally { setDeleting(null); }
  };

  const filtered = cars.filter((c) =>
    c.plateNumber.toLowerCase().includes(search.toLowerCase()) ||
    c.model.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search plate or model..."
          className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-64 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <Button onClick={openAdd}>+ Add Car</Button>
      </div>

      {loading ? <p className="text-slate-400 text-sm">Loading...</p> : (
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-slate-500 uppercase tracking-wide bg-slate-50">
                <th className="px-4 py-3">Plate</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Model</th>
                <th className="px-4 py-3">Year</th>
                <th className="px-4 py-3">Driver Phone</th>
                <th className="px-4 py-3">Mechanic</th>
                <th className="px-4 py-3">Added</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center text-slate-400 py-10">No cars found.</td>
                </tr>
              ) : filtered.map((c) => (
                <tr key={c._id} className="hover:bg-slate-50 transition">
                  <td className="px-4 py-3 font-semibold text-blue-700">{c.plateNumber}</td>
                  <td className="px-4 py-3 text-slate-600">{c.type}</td>
                  <td className="px-4 py-3 text-slate-600">{c.model}</td>
                  <td className="px-4 py-3 text-slate-600">{c.manufacturingYear}</td>
                  <td className="px-4 py-3 text-slate-600">{c.driverPhone}</td>
                  <td className="px-4 py-3 text-slate-600">{c.mechanicName}</td>
                  <td className="px-4 py-3 text-slate-400">{formatDate(c.createdAt)}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <Button size="sm" variant="secondary" onClick={() => openEdit(c)}>
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        loading={deleting === c._id}
                        onClick={() => handleDelete(c._id)}
                      >
                        Delete
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editing ? 'Edit Car' : 'Add Car'}
        size="lg"
      >
        <Alert type="error" message={apiError} onClose={() => setApiError('')} />
        <form onSubmit={handleSubmit} noValidate className="space-y-4 mt-2">
          <div className="grid grid-cols-2 gap-4">
            <Input
              id="plateNumber" name="plateNumber" label="Plate Number"
              placeholder="e.g. RAB 123 A"
              value={form.plateNumber} onChange={handleChange}
              error={errors.plateNumber} required
            />
            <Input
              id="type" name="type" label="Car Type"
              placeholder="e.g. Sedan"
              value={form.type} onChange={handleChange}
              error={errors.type} required
            />
            <Input
              id="model" name="model" label="Model"
              placeholder="e.g. Toyota Corolla"
              value={form.model} onChange={handleChange}
              error={errors.model} required
            />
            <Input
              id="manufacturingYear" name="manufacturingYear"
              label="Manufacturing Year" type="number" placeholder="e.g. 2018"
              value={form.manufacturingYear} onChange={handleChange}
              error={errors.manufacturingYear} required
            />
            <Input
              id="driverPhone" name="driverPhone" label="Driver Phone"
              placeholder="e.g. 0781234567"
              value={form.driverPhone} onChange={handleChange}
              error={errors.driverPhone} required
            />
            <Input
              id="mechanicName" name="mechanicName" label="Mechanic Name"
              placeholder="Full name"
              value={form.mechanicName} onChange={handleChange}
              error={errors.mechanicName} required
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              {editing ? 'Update Car' : 'Save Car'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
