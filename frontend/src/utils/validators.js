// ─── Input Validators ────────────────────────────────────────────────────────

export const required = (value) =>
  value === undefined || value === null || String(value).trim() === ''
    ? 'This field is required'
    : null;

export const minLength = (min) => (value) =>
  value && value.length < min ? `Minimum ${min} characters` : null;

export const maxLength = (max) => (value) =>
  value && value.length > max ? `Maximum ${max} characters` : null;

export const rwandaPhone = (value) => {
  if (!value) return null;
  const re = /^(\+?250|0)?7[2389]\d{7}$/;
  return re.test(value.trim()) ? null : 'Enter a valid Rwandan phone number (e.g. 0781234567)';
};

export const rwandaPlate = (value) => {
  if (!value) return null;
  const re = /^R[A-Z]{2}\s?\d{3}\s?[A-Z]$/i;
  return re.test(value.trim()) ? null : 'Enter a valid Rwandan plate (e.g. RAB 123 A)';
};

export const carModel = (value) => {
  if (!value) return null;
  if (value.trim().length < 2) return 'Model must be at least 2 characters';
  if (!/^[a-zA-Z0-9\s\-]+$/.test(value.trim())) return 'Model can only contain letters, numbers, spaces and hyphens';
  return null;
};

export const personName = (value) => {
  if (!value) return null;
  if (value.trim().length < 2) return 'Name must be at least 2 characters';
  if (!/^[a-zA-Z\s\-']+$/.test(value.trim())) return 'Name can only contain letters, spaces and hyphens';
  return null;
};

export const positiveNumber = (value) => {
  const n = Number(value);
  if (isNaN(n) || n < 0) return 'Must be a positive number';
  return null;
};

export const yearRange = (value) => {
  const n = Number(value);
  const current = new Date().getFullYear();
  if (isNaN(n) || n < 1900 || n > current) return `Year must be between 1900 and ${current}`;
  return null;
};

export const serviceCode = (value) => {
  if (!value) return null;
  return /^[A-Z0-9_-]+$/i.test(value.trim()) ? null : 'Only letters, numbers, hyphens and underscores';
};

/** Run an array of validator fns against a value; returns first error or null */
export const runValidators = (value, validators = []) => {
  for (const fn of validators) {
    const err = fn(value);
    if (err) return err;
  }
  return null;
};

/** Validate a whole form object: { fieldName: [validators] }
 *  Returns { fieldName: errorString | null } */
export const validateForm = (values, rules) => {
  const errors = {};
  for (const [field, validators] of Object.entries(rules)) {
    errors[field] = runValidators(values[field], validators);
  }
  return errors;
};

export const hasErrors = (errors) => Object.values(errors).some(Boolean);
