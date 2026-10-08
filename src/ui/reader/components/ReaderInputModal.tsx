import { useState } from 'react';
import { Modal } from '../../components/Modal';

export interface InputField {
  name: string;
  label: string;
  placeholder?: string;
  defaultValue?: string;
  multiline?: boolean;
  required?: boolean;
}

interface ReaderInputModalProps {
  title: string;
  fields: InputField[];
  onSubmit: (values: Record<string, string>) => void;
  onClose: () => void;
}

export function ReaderInputModal({ title, fields, onSubmit, onClose }: ReaderInputModalProps) {
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(fields.map(f => [f.name, f.defaultValue ?? ''])),
  );
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    for (const field of fields) {
      if (field.required && !values[field.name]?.trim()) {
        setError(`${field.label} is required`);
        return;
      }
    }
    onSubmit(values);
  };

  return (
    <Modal title={title} onClose={onClose}>
      <form onSubmit={handleSubmit}>
        {error && <div style={{ color: 'var(--danger)', marginBottom: 12, fontSize: 13 }}>{error}</div>}
        {fields.map(field => (
          <div key={field.name} className="form-group">
            <label className="form-label">{field.label}</label>
            {field.multiline ? (
              <textarea
                className="form-textarea"
                value={values[field.name]}
                onChange={e => setValues(v => ({ ...v, [field.name]: e.target.value }))}
                placeholder={field.placeholder}
                autoFocus={fields[0] === field}
              />
            ) : (
              <input
                className="form-input"
                value={values[field.name]}
                onChange={e => setValues(v => ({ ...v, [field.name]: e.target.value }))}
                placeholder={field.placeholder}
                autoFocus={fields[0] === field}
              />
            )}
          </div>
        ))}
        <div className="form-actions">
          <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-primary">OK</button>
        </div>
      </form>
    </Modal>
  );
}
