'use client';

import { useCallback } from 'react';
import { FaceVerification } from './FaceVerification';
import { useOverlay } from './OverlayProvider';

/** Returns `verify(reason, onPass)`: opens the face-check sheet and runs `onPass` only on success. */
export function useFaceVerification() {
  const { openSheet } = useOverlay();
  return useCallback(
    (reason: string, onPass: () => void) =>
      openSheet(<FaceVerification reason={reason} onPass={onPass} />, { dismissible: false }),
    [openSheet],
  );
}
