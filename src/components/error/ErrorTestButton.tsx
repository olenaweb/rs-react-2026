import { useState } from 'react';

export default function ErrorTestButton() {
  const [shouldThrow, setShouldThrow] = useState(false);

  if (shouldThrow) {
    throw new Error('Intentional test error for Error Boundary');
  }

  return (
    <button type="button" onClick={() => setShouldThrow(true)}>
      Test Error Boundary
    </button>
  );
}
