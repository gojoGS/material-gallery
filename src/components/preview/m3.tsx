import {
  useId,
  useState,
  type ButtonHTMLAttributes,
  type CSSProperties,
  type InputHTMLAttributes,
  type ReactNode,
} from 'react';
import { Check, X } from 'lucide-react';

export function cx(
  ...parts: Array<string | false | null | undefined>
): string {
  return parts.filter(Boolean).join(' ');
}

/* ------------------------------------------------------------------ */
/* Buttons                                                            */
/* ------------------------------------------------------------------ */

export type ButtonVariant =
  | 'filled'
  | 'tonal'
  | 'outlined'
  | 'text'
  | 'elevated'
  | 'danger';

const BUTTON_TOKENS: Record<ButtonVariant, string> = {
  filled: 'primary on-primary',
  tonal: 'secondary-container on-secondary-container',
  outlined: 'primary outline',
  text: 'primary',
  elevated: 'surface-container-low primary shadow',
  danger: 'error on-error',
};

interface M3ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  icon?: ReactNode;
  tokens?: string;
}

export function M3Button({
  variant = 'filled',
  icon,
  children,
  className,
  tokens,
  type = 'button',
  ...rest
}: M3ButtonProps) {
  return (
    <button
      type={type}
      className={cx('m3-btn', `m3-btn--${variant}`, className)}
      data-tokens={tokens ?? BUTTON_TOKENS[variant]}
      {...rest}
    >
      {icon && <span className="m3-btn__icon">{icon}</span>}
      {children !== undefined && <span>{children}</span>}
    </button>
  );
}

interface M3IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'standard' | 'filled' | 'tonal' | 'outlined';
  label: string;
  tokens?: string;
  size?: 'sm' | 'md' | 'lg';
}

const ICON_BUTTON_TOKENS: Record<string, string> = {
  standard: 'on-surface-variant',
  filled: 'primary on-primary',
  tonal: 'secondary-container on-secondary-container',
  outlined: 'on-surface-variant outline',
};

export function M3IconButton({
  variant = 'standard',
  label,
  children,
  className,
  tokens,
  size = 'md',
  type = 'button',
  ...rest
}: M3IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={cx(
        'm3-icon-btn',
        `m3-icon-btn--${variant}`,
        `m3-icon-btn--${size}`,
        className,
      )}
      data-tokens={tokens ?? ICON_BUTTON_TOKENS[variant]}
      {...rest}
    >
      {children}
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* Selection controls                                                 */
/* ------------------------------------------------------------------ */

interface M3SwitchProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  tokens?: string;
}

export function M3Switch({ checked, onChange, label, tokens }: M3SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className={cx('m3-switch', checked && 'is-checked')}
      onClick={() => onChange(!checked)}
      data-tokens={
        tokens ??
        'primary on-primary outline surface-container-highest on-surface-variant'
      }
    >
      <span className="m3-switch__thumb" />
    </button>
  );
}

interface M3CheckboxProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  tokens?: string;
}

export function M3Checkbox({ checked, onChange, label, tokens }: M3CheckboxProps) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      className={cx('m3-checkbox', checked && 'is-checked')}
      onClick={() => onChange(!checked)}
      data-tokens={tokens ?? 'primary on-primary outline on-surface-variant'}
    >
      {checked && <Check size={14} strokeWidth={3} aria-hidden />}
    </button>
  );
}

interface M3RadioProps {
  checked: boolean;
  onSelect: () => void;
  label: string;
  tokens?: string;
}

export function M3Radio({ checked, onSelect, label, tokens }: M3RadioProps) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={checked}
      aria-label={label}
      className={cx('m3-radio', checked && 'is-checked')}
      onClick={onSelect}
      data-tokens={tokens ?? 'primary on-surface-variant'}
    >
      <span className="m3-radio__dot" />
    </button>
  );
}

interface M3SliderProps {
  value: number;
  onChange: (next: number) => void;
  label: string;
  min?: number;
  max?: number;
  step?: number;
}

export function M3Slider({
  value,
  onChange,
  label,
  min = 0,
  max = 100,
  step = 1,
}: M3SliderProps) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <input
      type="range"
      className="m3-slider"
      aria-label={label}
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(event) => onChange(Number(event.target.value))}
      style={{ '--slider-pct': `${pct}%` } as CSSProperties}
      data-tokens="primary surface-container-highest"
    />
  );
}

/* ------------------------------------------------------------------ */
/* Text fields                                                        */
/* ------------------------------------------------------------------ */

interface M3TextFieldProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label: string;
  variant?: 'outlined' | 'filled';
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
  supportingText?: string;
  isError?: boolean;
  tokens?: string;
}

export function M3TextField({
  label,
  variant = 'outlined',
  leadingIcon,
  trailingIcon,
  supportingText,
  isError = false,
  tokens,
  className,
  id,
  onFocus,
  onBlur,
  ...rest
}: M3TextFieldProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const [focused, setFocused] = useState(false);
  const hasValue = Boolean(rest.value && String(rest.value).length > 0);

  return (
    <div
      className={cx(
        'm3-field',
        `m3-field--${variant}`,
        focused && 'is-focused',
        isError && 'is-error',
        hasValue && 'has-value',
        className,
      )}
      data-tokens={
        tokens ??
        'surface-container-highest on-surface on-surface-variant outline primary error'
      }
    >
      <label className="m3-field__box" htmlFor={inputId}>
        {leadingIcon && <span className="m3-field__icon">{leadingIcon}</span>}
        <span className="m3-field__control">
          <input
            id={inputId}
            className="m3-field__input"
            placeholder={variant === 'filled' ? (rest.placeholder ?? ' ') : undefined}
            {...rest}
            onFocus={(event) => {
              setFocused(true);
              onFocus?.(event);
            }}
            onBlur={(event) => {
              setFocused(false);
              onBlur?.(event);
            }}
          />
          <span className="m3-field__label">{label}</span>
        </span>
        {trailingIcon && <span className="m3-field__icon">{trailingIcon}</span>}
      </label>
      {supportingText && (
        <p className="m3-field__support">{supportingText}</p>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Chips                                                              */
/* ------------------------------------------------------------------ */

interface M3ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  selected?: boolean;
  icon?: ReactNode;
  trailingIcon?: ReactNode;
  onRemove?: () => void;
  tokens?: string;
}

export function M3Chip({
  selected = false,
  icon,
  trailingIcon,
  children,
  className,
  onRemove,
  tokens,
  type = 'button',
  ...rest
}: M3ChipProps) {
  const chip = (
    <button
      type={type}
      aria-pressed={selected}
      className={cx('m3-chip', selected && 'is-selected', className)}
      data-tokens={
        tokens ??
        (selected
          ? 'secondary-container on-secondary-container'
          : 'on-surface-variant outline-variant')
      }
      {...rest}
    >
      {selected && !icon ? (
        <Check size={16} aria-hidden className="m3-chip__icon" />
      ) : (
        icon && <span className="m3-chip__icon">{icon}</span>
      )}
      <span>{children}</span>
      {trailingIcon && <span className="m3-chip__icon">{trailingIcon}</span>}
    </button>
  );

  if (!onRemove) return chip;

  return (
    <span className="m3-chip-wrap">
      {chip}
      <button
        type="button"
        className="m3-chip__remove"
        aria-label={`Remove ${typeof children === 'string' ? children : 'chip'}`}
        onClick={onRemove}
        data-tokens="secondary-container on-secondary-container"
      >
        <X size={14} aria-hidden />
      </button>
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Small helpers                                                      */
/* ------------------------------------------------------------------ */

export function M3Badge({ count }: { count: number | string }) {
  return (
    <span className="m3-badge" data-tokens="error on-error">
      {count}
    </span>
  );
}

export function M3Divider() {
  return <hr className="m3-divider" data-tokens="outline-variant" />;
}

export function M3LinearProgress({ value }: { value: number }) {
  return (
    <div
      className="m3-progress"
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(value)}
      data-tokens="primary outline-variant"
    >
      <span style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
    </div>
  );
}

export function M3CircularProgress({
  value,
  size = 40,
}: {
  value: number;
  size?: number;
}) {
  const radius = 16;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.min(100, Math.max(0, value));
  return (
    <svg
      className="m3-ring"
      viewBox="0 0 40 40"
      width={size}
      height={size}
      role="img"
      aria-label={`${Math.round(clamped)} percent`}
      data-tokens="primary outline-variant"
    >
      <circle cx="20" cy="20" r={radius} className="m3-ring__track" />
      <circle
        cx="20"
        cy="20"
        r={radius}
        className="m3-ring__value"
        strokeDasharray={circumference}
        strokeDashoffset={circumference * (1 - clamped / 100)}
      />
    </svg>
  );
}

export function DemoLabel({
  children,
  hint,
}: {
  children: ReactNode;
  hint?: string;
}) {
  return (
    <div className="demo-label">
      <span>{children}</span>
      {hint && <em>{hint}</em>}
    </div>
  );
}
