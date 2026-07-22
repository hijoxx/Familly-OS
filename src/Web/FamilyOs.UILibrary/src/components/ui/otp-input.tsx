import {
  forwardRef,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ClipboardEvent,
  type KeyboardEvent,
} from 'react';
import { cn } from '../../lib/utils';

export interface OtpInputProps {
  length?: number;
  value?: string;
  onChange?: (value: string) => void;
  onComplete?: (value: string) => void;
  size?: 'sm' | 'md' | 'lg';
  error?: boolean;
  errorMessage?: string;
  disabled?: boolean;
  mask?: boolean;
  autoFocus?: boolean;
  type?: 'text' | 'number';
  placeholder?: string;
  className?: string;
}

const slotSize: Record<NonNullable<OtpInputProps['size']>, string> = {
  sm: 'size-9 text-base',
  md: 'size-11 text-lg',
  lg: 'size-14 text-2xl',
};

export const OtpInput = forwardRef<HTMLDivElement, OtpInputProps>(
  (
    {
      length = 6,
      value = '',
      onChange,
      onComplete,
      size = 'md',
      error = false,
      errorMessage,
      disabled = false,
      mask = false,
      autoFocus = false,
      type = 'text',
      placeholder = '',
      className,
    },
    ref,
  ) => {
    const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
    const [focusedIndex, setFocusedIndex] = useState<number | null>(null);

    const valueArray = value.split('').slice(0, length);

    const slotIds = useMemo(
      () => Array.from({ length }, (_, i) => `otp-slot-${i}`),
      [length],
    );

    useEffect(() => {
      if (autoFocus) inputRefs.current[0]?.focus();
    }, [autoFocus]);

    const focusInput = useCallback(
      (index: number) => {
        if (index >= 0 && index < length) inputRefs.current[index]?.focus();
      },
      [length],
    );

    const handleChange = useCallback(
      (index: number, char: string) => {
        if (disabled) return;
        const newChar = char.slice(-1);
        if (type === 'number' && !/^\d*$/.test(newChar)) return;

        const next = [...valueArray];
        while (next.length < length) next.push('');
        next[index] = newChar;

        const joined = next.join('');
        onChange?.(joined);

        if (newChar && index < length - 1) focusInput(index + 1);

        const filled = next.filter(Boolean).join('');
        if (filled.length === length) onComplete?.(filled);
      },
      [disabled, length, onChange, onComplete, type, valueArray, focusInput],
    );

    const handleKeyDown = useCallback(
      (index: number, e: KeyboardEvent<HTMLInputElement>) => {
        if (disabled) return;
        switch (e.key) {
          case 'Backspace':
            e.preventDefault();
            if (valueArray[index]) handleChange(index, '');
            else if (index > 0) {
              focusInput(index - 1);
              handleChange(index - 1, '');
            }
            break;
          case 'ArrowLeft':
            e.preventDefault();
            focusInput(index - 1);
            break;
          case 'ArrowRight':
            e.preventDefault();
            focusInput(index + 1);
            break;
          case 'Delete':
            e.preventDefault();
            handleChange(index, '');
            break;
        }
      },
      [disabled, focusInput, handleChange, valueArray],
    );

    const handlePaste = useCallback(
      (e: ClipboardEvent<HTMLInputElement>) => {
        if (disabled) return;
        e.preventDefault();
        const pasted = e.clipboardData.getData('text').slice(0, length);
        if (type === 'number' && !/^\d*$/.test(pasted)) return;

        onChange?.(pasted);
        focusInput(Math.min(pasted.length, length - 1));

        if (pasted.length === length) onComplete?.(pasted);
      },
      [disabled, focusInput, length, onChange, onComplete, type],
    );

    return (
      <div ref={ref} className={cn('flex flex-col gap-1', className)}>
        <fieldset
          className={cn('inline-flex gap-2 border-0 p-0', disabled && 'opacity-60')}
          aria-label="OTP input"
        >
          {slotIds.map((slotId, index) => {
            let inputType: string;
            if (mask) inputType = 'password';
            else if (type === 'number') inputType = 'text';
            else inputType = type;
            return (
              <input
                key={slotId}
                ref={(el) => {
                  inputRefs.current[index] = el;
                }}
                type={inputType}
                inputMode={type === 'number' ? 'numeric' : 'text'}
                pattern={type === 'number' ? '[0-9]*' : undefined}
                maxLength={1}
                value={valueArray[index] ?? ''}
                placeholder={placeholder}
                disabled={disabled}
                autoComplete="one-time-code"
                aria-label={`Digit ${index + 1} of ${length}`}
                className={cn(
                  'rounded-md border border-input bg-background text-center font-semibold tabular-nums text-foreground shadow-sm transition-[border-color,box-shadow,transform] focus:z-10 focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/30 disabled:cursor-not-allowed',
                  slotSize[size],
                  valueArray[index] && 'border-primary/60',
                  focusedIndex === index && 'z-10 border-ring ring-2 ring-ring/30',
                  error && 'border-destructive focus:border-destructive focus:ring-destructive/30',
                )}
                onChange={(e) => handleChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                onPaste={handlePaste}
                onFocus={() => {
                  setFocusedIndex(index);
                  inputRefs.current[index]?.select();
                }}
                onBlur={() => setFocusedIndex(null)}
              />
            );
          })}
        </fieldset>
        {errorMessage && <span className="text-xs text-destructive">{errorMessage}</span>}
      </div>
    );
  },
);

OtpInput.displayName = 'OtpInput';
