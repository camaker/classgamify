import { startTransition, useEffect, useState } from 'react';
import type { FieldValues, UseFormReturn } from 'react-hook-form';

/**
 * Form values for derived, read-only UI such as readiness panels.
 *
 * `form.watch()` re-renders its component inside the input event, so every
 * keystroke has to finish all derived work before the character is painted.
 * This publishes the same values in a transition instead: the edited field
 * paints first and React can interrupt the derived render when the next key
 * arrives. Event handlers should still read `form.getValues()`.
 */
export function useDeferredFormValues<TFieldValues extends FieldValues>(
  form: UseFormReturn<TFieldValues>
): TFieldValues {
  const [values, setValues] = useState<TFieldValues>(() => form.getValues());
  const { subscribe } = form;

  useEffect(
    () =>
      subscribe({
        callback: ({ values: nextValues }) => {
          startTransition(() => setValues(nextValues));
        },
        formState: { values: true },
      }),
    [subscribe]
  );

  return values;
}
