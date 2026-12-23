import { Navigate, createHashRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';

import { HomePage } from '@/features/home';
import { KeySignaturePage } from '@/features/keySignature';
import { MajorOrMinorPage } from '@/features/majorOrMinor';
import { PATHS } from '@/features/navigation';
import { NoteReadingPage } from '@/features/noteReading';
import { SignatureWritingPage } from '@/features/signatureWriting';

// Hash routing: GitHub Pages has no fallback for unknown paths (see ADR 0005).
const router = createHashRouter([
  { path: PATHS.home, element: <HomePage /> },
  { path: PATHS.noteReading, element: <NoteReadingPage /> },
  { path: PATHS.keySignature, element: <KeySignaturePage /> },
  { path: PATHS.signatureWriting, element: <SignatureWritingPage /> },
  { path: PATHS.majorOrMinor, element: <MajorOrMinorPage /> },
  { path: '*', element: <Navigate to={PATHS.home} replace /> },
]);

export function App() {
  return <RouterProvider router={router} />;
}
