'use client';

import { useFormStatus } from 'react-dom';

/** Submit button that shows a pending label while the server action runs. */
export function SubmitButton({
  label,
  pendingLabel,
}: {
  label: string;
  pendingLabel: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="btn-primary w-full">
      {pending ? pendingLabel : label}
    </button>
  );
}
