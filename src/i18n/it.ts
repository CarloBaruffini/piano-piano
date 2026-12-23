import type { KeyExerciseMode, SignatureClef } from '@/core/exercises/keySignature';
import type { Clef, KeyMode, KeySignature, LedgerLines, NamingSystem } from '@/core/music';

/** All UI strings. Add a sibling file with the same shape to translate the app. */
export const it = {
  home: {
    title: 'Piano Piano',
    subtitle: 'Scegli un esercizio.',
    label: 'Esercizi',
    back: 'Esercizi',
  },
  noteReading: {
    title: 'Lettura delle note',
    subtitle: 'Leggi la nota evidenziata sul pentagramma e suonala sulla tastiera.',
    description: 'Leggi le note sul pentagramma e suonale sulla tastiera.',
  },
  keySignature: {
    title: 'Tonalità',
    subtitle: 'Che tonalità indica l’armatura di chiave?',
    description: 'Riconosci la tonalità a colpo d’occhio dall’armatura di chiave.',
    mode: 'Modalità',
    moreSettings: 'Altre impostazioni',
    modes: {
      major: 'Maggiore',
      relative: 'Relative',
      minor: 'Minore',
    } satisfies Record<KeyExerciseMode, string>,
    maxAccidentals: 'Alterazioni max',
    clefs: {
      treble: 'Violino',
      bass: 'Basso',
      both: 'Entrambe',
    } satisfies Record<SignatureClef, string>,
    /** Name of a key from its tonic, e.g. "Re maggiore". */
    keyName: (tonic: string, mode: KeyMode) =>
      `${tonic} ${mode === 'major' ? 'maggiore' : 'minore'}`,
    answers: {
      major: 'Tonalità maggiori',
      minor: 'Tonalità minori',
    } satisfies Record<KeyMode, string>,
    staffLabel: (clef: Clef, signature: KeySignature) =>
      `Pentagramma in chiave di ${it.settings.clefs[clef].toLowerCase()}, ${it.keySignature.accidentalCount(signature)}`,
    accidentalCount: (signature: KeySignature) => {
      const count = Math.abs(signature);
      if (count === 0) return 'nessuna alterazione';
      if (signature > 0) return `${count} diesis`;
      return `${count} ${count === 1 ? 'bemolle' : 'bemolli'}`;
    },
    ask: {
      major: 'Qual è la tonalità maggiore?',
      minor: 'Qual è la tonalità minore?',
      relative: 'Prima la tonalità maggiore…',
    } satisfies Record<KeyExerciseMode, string>,
    askRelative: (major: string) => `✓ ${major}. E la sua relativa minore?`,
    solved: (keys: string) => `✓ ${keys}`,
    solvedBoth: (major: string, minor: string) => `✓ ${major}, ${minor}`,
    wrong: (picked: string, rule: string) => `✗ Non è ${picked}. ${rule}`,
    /** How to find the major key, without giving it away. */
    majorRule: {
      none: 'Senza alterazioni la tonalità maggiore usa solo i tasti bianchi.',
      sharps: 'La tonica maggiore è un semitono sopra l’ultimo diesis.',
      oneFlat: (flat: string) =>
        `Con un solo bemolle, il ${flat} è il IV grado della tonalità maggiore.`,
      flats: 'La tonica maggiore è il penultimo bemolle.',
    },
    minorRule: 'La relativa minore è tre semitoni sotto.',
    minorRuleFrom: (majorTonic: string) => `La relativa minore è tre semitoni sotto ${majorTonic}.`,
    /** The same rules applied to a signature, with the answer. */
    majorExplained: {
      none: (key: string) => `Nessuna alterazione: ${key}.`,
      sharps: (last: string, key: string) =>
        `L’ultimo diesis è ${last}, un semitono sopra c’è ${key}.`,
      oneFlat: (key: string) => `Un solo bemolle: ${key}.`,
      flats: (key: string) => `Il penultimo bemolle dà il nome a ${key}.`,
    },
    minorExplained: (majorTonic: string, key: string) =>
      `Tre semitoni sotto ${majorTonic} c’è ${key}.`,
    progress: {
      title: 'Statistiche per armatura',
      legend: 'Ultime 5 risposte: tempo medio e risposte giuste al primo colpo.',
      automatic: '✓ = automatica: sempre giusta e veloce.',
      reset: 'Azzera statistiche',
      empty: '—',
    },
  },
  settings: {
    label: 'Impostazioni',
    clef: 'Chiave',
    clefs: { treble: 'Violino', bass: 'Basso', alto: 'Contralto' } satisfies Record<Clef, string>,
    ledgerLines: 'Tagli addizionali',
    ledgerLineOptions: { 0: 'Nessuno', 1: '1', 2: '2' } satisfies Record<LedgerLines, string>,
    naming: 'Nomi',
    namingOptions: { solfege: 'Do Re Mi', letter: 'C D E' } satisfies Record<NamingSystem, string>,
    accidentals: 'Alterazioni ♯ ♭',
    showKeyNames: 'Nomi sui tasti',
    sound: 'Suono',
    microphone: 'Microfono',
  },
  staff: {
    label: (clef: Clef, position: number, total: number) =>
      `Pentagramma in chiave di ${it.settings.clefs[clef].toLowerCase()}, nota ${position} di ${total}`,
  },
  feedback: {
    start: 'Suona la nota evidenziata',
    correct: (note: string) => `✓ ${note}`,
    wrong: (played: string) => `✗ Hai suonato ${played} — riprova`,
    wrongWithHint: (played: string, expected: string) =>
      `✗ Hai suonato ${played} — la nota è ${expected}`,
    roundComplete: (firstAttempt: number, total: number) =>
      `Fatto! ${firstAttempt} su ${total} al primo colpo`,
  },
  piano: {
    label: 'Tastiera',
  },
  microphone: {
    label: 'Microfono',
    listening: '🎤 In ascolto',
    level: 'Livello del microfono',
    heard: 'Sento:',
    nothing: '—',
    soundMuted: 'Il suono dell’app è disattivato mentre il microfono ascolta.',
    activate: 'Attiva il microfono',
    retry: 'Riprova',
    status: {
      needsGesture: 'Il microfono è acceso nelle impostazioni.',
      starting: 'Avvio del microfono…',
      denied:
        'Permesso negato: consenti l’uso del microfono nelle impostazioni del browser per questo sito.',
      unavailable: 'Nessun microfono disponibile, oppure è già in uso da un’altra app.',
      unsupported: 'Questo browser non permette di usare il microfono.',
      failed: 'Non è stato possibile avviare il microfono.',
    },
  },
  stats: {
    label: 'Statistiche',
    correct: 'Corrette',
    wrong: 'Errori',
    accuracy: 'Precisione',
    streak: 'Serie',
    bestStreak: 'Record serie',
    averageTime: 'Tempo medio',
    empty: '—',
  },
  actions: {
    newRound: 'Nuove note',
    resetStats: 'Azzera statistiche',
  },
  keyboardHint: 'Puoi suonare anche dalla tastiera del computer:',
} as const;

/** Locale used for number formatting. */
export const LOCALE = 'it-IT';
