/**
 * Request validation middleware factory.
 *
 * Usage:
 *   router.post('/', validate({ body: { name: 'required', price: 'number' } }), handler)
 *
 * Supported rules:
 *   'required'       – field must be present and non-empty
 *   'number'         – must be a finite number
 *   'positive'       – must be a number > 0
 *   'non_negative'   – must be a number >= 0
 *   'email'          – basic email format check
 */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const VALIDATORS = {
  required: (v) => v !== undefined && v !== null && v !== '',
  number: (v) => v === undefined || v === null || (typeof Number(v) === 'number' && Number.isFinite(Number(v))),
  positive: (v) => v === undefined || v === null || (Number.isFinite(Number(v)) && Number(v) > 0),
  non_negative: (v) => v === undefined || v === null || (Number.isFinite(Number(v)) && Number(v) >= 0),
  email: (v) => !v || EMAIL_RE.test(v),
};

const MESSAGES = {
  required: (f) => `${f} wajib diisi`,
  number: (f) => `${f} harus berupa angka`,
  positive: (f) => `${f} harus lebih dari 0`,
  non_negative: (f) => `${f} tidak boleh negatif`,
  email: (f) => `Format ${f} tidak valid`,
};

export default function validate(schema) {
  return (req, res, next) => {
    const errors = [];

    for (const [source, fields] of Object.entries(schema)) {
      const data = req[source] || {};
      for (const [field, rules] of Object.entries(fields)) {
        const ruleList = Array.isArray(rules) ? rules : [rules];
        for (const rule of ruleList) {
          const check = VALIDATORS[rule];
          if (check && !check(data[field])) {
            errors.push(MESSAGES[rule](field));
            break; // one error per field
          }
        }
      }
    }

    if (errors.length > 0) {
      return res.status(400).json({ error: errors.join(', ') });
    }
    next();
  };
}
