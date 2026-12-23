import { Suspense, lazy } from 'react';
import type { Location } from 'react-router';
import { Navigate, Outlet, ScrollRestoration, createHashRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';

import { HomePage } from '@/features/home';
import { KeySignaturePage } from '@/features/keySignature';
import { MajorOrMinorPage } from '@/features/majorOrMinor';
import { PATHS, notesPath } from '@/features/navigation';
import { NoteReadingPage } from '@/features/noteReading';
import { ScalesPage } from '@/features/scales';
import { SignatureWritingPage } from '@/features/signatureWriting';

// The notes come with a Markdown renderer: load them in their own chunk when they are opened.
const NotesIndexPage = lazy(() =>
  import('@/features/notes').then((module) => ({ default: module.NotesIndexPage })),
);
const NotesTopicPage = lazy(() =>
  import('@/features/notes').then((module) => ({ default: module.NotesTopicPage })),
);

/**
 * Where the scroll position of a screen is remembered: per visit, or per address when it was opened from
 * outside the app (a typed address, a shared link), because those visits all have the same key.
 */
const scrollKey = ({ key, pathname }: Location) => (key === 'default' ? pathname : key);

/** What every screen has around it: it opens at the top, and where it was when coming back. */
function Screen() {
  return (
    <>
      <ScrollRestoration getKey={scrollKey} />
      <Suspense>
        <Outlet />
      </Suspense>
    </>
  );
}

// Hash routing: GitHub Pages has no fallback for unknown paths (see ADR 0005).
const router = createHashRouter([
  {
    element: <Screen />,
    children: [
      { path: PATHS.home, element: <HomePage /> },
      { path: PATHS.notes, element: <NotesIndexPage /> },
      { path: notesPath(':slug'), element: <NotesTopicPage /> },
      { path: PATHS.noteReading, element: <NoteReadingPage /> },
      { path: PATHS.scales, element: <ScalesPage /> },
      { path: PATHS.keySignature, element: <KeySignaturePage /> },
      { path: PATHS.signatureWriting, element: <SignatureWritingPage /> },
      { path: PATHS.majorOrMinor, element: <MajorOrMinorPage /> },
      { path: '*', element: <Navigate to={PATHS.home} replace /> },
    ],
  },
]);

export function App() {
  return <RouterProvider router={router} />;
}
