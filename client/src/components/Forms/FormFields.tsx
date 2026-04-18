/**
 * Form Field Components
 * 
 * Reusable field components for dynamic form rendering in node configuration panels.
 */

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';

interface FieldProps {
  label: string;
  value: any;
  onChange: (value: any) => void;
  placeholder?: string;
  required?: boolean;
  error?: string;
}

export function TextField({
  label,
  value,
  onChange,
  placeholder,
  required,
  error,
}: FieldProps) {
  return (
    <div className="space-y-1.5">
      <Label className="text-sm font-medium">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </Label>
      <Input
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={error ? 'border-red-500' : ''}
      />
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}

export function TextareaField({
  label,
  value,
  onChange,
  placeholder,
  required,
  error,
}: FieldProps) {
  return (
    <div className="space-y-1.5">
      <Label className="text-sm font-medium">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </Label>
      <Textarea
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={error ? 'border-red-500' : ''}
        rows={3}
      />
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}

interface SelectFieldProps extends FieldProps {
  options: Array<{ value: string; label: string }>;
}

export function SelectField({
  label,
  value,
  onChange,
  options,
  required,
  error,
}: SelectFieldProps) {
  return (
    <div className="space-y-1.5">
      <Label className="text-sm font-medium">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </Label>
      <Select value={value || ''} onValueChange={onChange}>
        <SelectTrigger className={error ? 'border-red-500' : ''}>
          <SelectValue placeholder="Select an option..." />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}

export function DateField({
  label,
  value,
  onChange,
  required,
  error,
}: FieldProps) {
  return (
    <div className="space-y-1.5">
      <Label className="text-sm font-medium">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </Label>
      <Input
        type="date"
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        className={error ? 'border-red-500' : ''}
      />
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}

export function NumberField({
  label,
  value,
  onChange,
  placeholder,
  required,
  error,
}: FieldProps) {
  return (
    <div className="space-y-1.5">
      <Label className="text-sm font-medium">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </Label>
      <Input
        type="number"
        value={value || ''}
        onChange={(e) => onChange(e.target.value ? parseInt(e.target.value) : '')}
        placeholder={placeholder}
        className={error ? 'border-red-500' : ''}
      />
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}

export function CheckboxField({
  label,
  value,
  onChange,
}: FieldProps) {
  return (
    <div className="flex items-center space-x-2">
      <Checkbox
        checked={value || false}
        onCheckedChange={onChange}
      />
      <Label className="text-sm font-medium cursor-pointer">{label}</Label>
    </div>
  );
}

interface KeyValueFieldProps {
  label: string;
  value: Record<string, string>;
  onChange: (value: Record<string, string>) => void;
}

export function KeyValueField({ label, value, onChange }: KeyValueFieldProps) {
  const entries = Object.entries(value || {});

  const handleAddEntry = () => {
    onChange({
      ...value,
      [`key_${Date.now()}`]: '',
    });
  };

  const handleUpdateEntry = (oldKey: string, newKey: string, newValue: string) => {
    const newObj = { ...value };
    delete newObj[oldKey];
    newObj[newKey] = newValue;
    onChange(newObj);
  };

  const handleDeleteEntry = (key: string) => {
    const newObj = { ...value };
    delete newObj[key];
    onChange(newObj);
  };

  return (
    <div className="space-y-2">
      <Label className="text-sm font-medium">{label}</Label>
      <div className="space-y-2">
        {entries.map(([key, val]) => (
          <div key={key} className="flex gap-2">
            <Input
              placeholder="Key"
              value={key}
              onChange={(e) => handleUpdateEntry(key, e.target.value, val)}
              className="flex-1"
            />
            <Input
              placeholder="Value"
              value={val}
              onChange={(e) => handleUpdateEntry(key, key, e.target.value)}
              className="flex-1"
            />
            <button
              onClick={() => handleDeleteEntry(key)}
              className="px-2 py-1 text-red-500 hover:bg-red-50 rounded text-sm"
            >
              Remove
            </button>
          </div>
        ))}
      </div>
      <button
        onClick={handleAddEntry}
        className="text-sm text-blue-600 hover:text-blue-700 font-medium"
      >
        + Add Entry
      </button>
    </div>
  );
}
