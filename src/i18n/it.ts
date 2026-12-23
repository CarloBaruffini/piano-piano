import type { SignatureClef } from '@/core/exercises/keyPractice';
import type { KeyExerciseMode } from '@/core/exercises/keySignature';
import type { BarMode } from '@/core/exercises/majorOrMinor';
import type { AccidentalRule, MaxSignature } from '@/core/exercises/noteReading';
import type { ScaleMode } from '@/core/exercises/scales';
import type { WritingMode } from '@/core/exercises/signatureWriting';
import type {
  Clef,
  KeyMode,
  KeySignature,
  LedgerLines,
  NamingSystem,
  ScaleStep,
  ScaleType,
} from '@/core/music';

/** All UI strings. Add a sibling file with the same shape to translate the app. */
export const it = {
  home: {
    title: 'Piano Piano',
    subtitle: 'Ripassa gli appunti o scegli un esercizio.',
    label: 'Appunti ed esercizi',
    back: 'Esercizi',
  },
  notes: {
    title: 'Appunti',
    subtitle: 'La teoria delle lezioni, argomento per argomento.',
    description: 'Ripassa la teoria delle lezioni, argomento per argomento.',
    index: 'Indice',
    backToHome: 'Home',
    pager: 'Altri argomenti',
    previous: 'Precedente',
    next: 'Successivo',
    zoom: (picture: string) => `Ingrandisci: ${picture}`,
    closeZoom: 'Chiudi',
    /** From an exercise to its topics, and from a topic to its exercises. */
    review: 'Ripassa negli appunti',
    practise: 'Esercitati',
  },
  noteReading: {
    title: 'Lettura delle note',
    subtitle: 'Leggi la nota evidenziata sul pentagramma e suonala sulla tastiera.',
    description: 'Leggi le note sul pentagramma e suonale sulla tastiera.',
  },
  scales: {
    title: 'Suona la scala',
    subtitle: 'Suona la scala richiesta, nota per nota.',
    description: 'Suona le scale maggiori e minori, nota per nota.',
    modes: {
      major: 'Maggiori',
      natural: 'Naturali',
      harmonic: 'Armoniche',
      melodic: 'Melodiche',
      mixed: 'Tutte',
    } satisfies Record<ScaleMode, string>,
    /** Name of a scale from its tonic, e.g. "Si minore armonica". */
    names: {
      major: (tonic: string) => `${tonic} maggiore`,
      natural: (tonic: string) => `${tonic} minore naturale`,
      harmonic: (tonic: string) => `${tonic} minore armonica`,
      melodic: (tonic: string) => `${tonic} minore melodica`,
    } satisfies Record<ScaleType, (tonic: string) => string>,
    staffLabel: (clef: Clef, notes: string) =>
      `Pentagramma in chiave di ${it.settings.clefs[clef].toLowerCase()}, note suonate: ${notes || 'nessuna'}`,
    /** Over the staff, between two notes. */
    steps: { 1: 'S', 2: 'T', 3: '1½' } satisfies Record<ScaleStep, string>,
    ask: 'Parti dalla tonica e sali fino all’ottava.',
    askUpAndDown: 'Parti dalla tonica: sali fino all’ottava, poi scendi.',
    correct: (degree: string, note: string) => `✓ ${degree} grado: ${note}`,
    turn: '✓ Sei in cima: ora scendi.',
    wrong: (played: string, rule: string) => `✗ Hai suonato ${played}. ${rule}`,
    /** What to look at after the first mistake on a note, without naming it. */
    rules: {
      tonic: 'La scala parte dalla nota che le dà il nome.',
      step: (from: string, to: string, step: ScaleStep) =>
        `Tra ${it.scales.theDegree(from)} e ${it.scales.theDegree(to)} grado c’è ${it.scales.stepNames[step]}.`,
      harmonic: 'L’armonica alza il VII grado.',
      melodicUp: 'Salendo, la melodica alza il VI e il VII grado.',
      melodicDown: 'Scendendo, la melodica torna come la naturale.',
    },
    stepNames: {
      1: 'un semitono',
      2: 'un tono',
      3: 'un tono e mezzo',
    } satisfies Record<ScaleStep, string>,
    /** "l’VIII" is read "l’ottavo": it is the only one that starts with a vowel. */
    theDegree: (degree: string) => (degree === 'VIII' ? `l’${degree}` : `il ${degree}`),
    revealedTonic: (note: string) => `La tonica è ${note}.`,
    revealed: (degree: string, note: string) =>
      `${degree === 'VIII' ? 'L’' : 'Il '}${degree} grado è ${note}.`,
    solved: (scale: string, notes: string) => `✓ ${scale}: ${notes}.`,
    /** The accidentals of a scale: those of its signature, then the raised degrees. */
    harmonicNotes: (signature: string, seventh: string) =>
      signature
        ? `${signature} e il VII grado alzato, ${seventh}`
        : `solo il VII grado alzato, ${seventh}`,
    melodicNotes: (signature: string, sixth: string, seventh: string) =>
      signature
        ? `${signature} e, solo salendo, ${sixth} e ${seventh}`
        : `${sixth} e ${seventh}, solo salendo`,
    stats: 'Statistiche per scala',
    statGroups: {
      major: 'Maggiori',
      natural: 'Minori naturali',
      harmonic: 'Minori armoniche',
      melodic: 'Minori melodiche',
    } satisfies Record<ScaleType, string>,
  },
  keySignature: {
    title: 'Tonalità',
    subtitle: 'Che tonalità indica l’armatura di chiave?',
    description: 'Riconosci la tonalità a colpo d’occhio dall’armatura di chiave.',
    modes: {
      major: 'Maggiore',
      relative: 'Relative',
      minor: 'Minore',
    } satisfies Record<KeyExerciseMode, string>,
    answers: {
      major: 'Tonalità maggiori',
      minor: 'Tonalità minori',
    } satisfies Record<KeyMode, string>,
    staffLabel: (clef: Clef, signature: KeySignature) =>
      `Pentagramma in chiave di ${it.settings.clefs[clef].toLowerCase()}, ${it.keyPractice.accidentalCount(signature)}`,
    ask: {
      major: 'Qual è la tonalità maggiore?',
      minor: 'Qual è la tonalità minore?',
      relative: 'Prima la tonalità maggiore…',
    } satisfies Record<KeyExerciseMode, string>,
    askRelative: (major: string) => `✓ ${major}. E la sua relativa minore?`,
    solved: (keys: string) => `✓ ${keys}`,
    solvedBoth: (major: string, minor: string) => `✓ ${major}, ${minor}`,
    minorRuleFrom: (majorTonic: string) => `La relativa minore è tre semitoni sotto ${majorTonic}.`,
    /** The rules of `keyPractice` applied to a signature, with the answer. */
    majorExplained: {
      none: (key: string) => `Nessuna alterazione: ${key}.`,
      sharps: (last: string, key: string) =>
        `L’ultimo diesis è ${last}, un semitono sopra c’è ${key}.`,
      oneFlat: (key: string) => `Un solo bemolle: ${key}.`,
      flats: (key: string) => `Il penultimo bemolle dà il nome a ${key}.`,
    },
    minorExplained: (majorTonic: string, key: string) =>
      `Tre semitoni sotto ${majorTonic} c’è ${key}.`,
    stats: 'Statistiche per armatura',
  },
  /** Shared by the exercises about keys. */
  keyPractice: {
    mode: 'Modalità',
    maxAccidentals: 'Alterazioni max',
    clefs: {
      treble: 'Violino',
      bass: 'Basso',
      both: 'Entrambe',
    } satisfies Record<SignatureClef, string>,
    /** Name of a key from its tonic, e.g. "Re maggiore". */
    keyName: (tonic: string, mode: KeyMode) =>
      `${tonic} ${mode === 'major' ? 'maggiore' : 'minore'}`,
    accidentalCount: (signature: KeySignature) => {
      const count = Math.abs(signature);
      if (count === 0) return 'nessuna alterazione';
      if (signature > 0) return `${count} diesis`;
      return `${count} ${count === 1 ? 'bemolle' : 'bemolli'}`;
    },
    none: 'nessuna alterazione',
    /** Notes that a name alone would not make clear, from the name of their letter. */
    natural: (letter: string) => `${letter}♮`,
    doubleSharp: (letter: string) => `${letter} doppio diesis`,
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
    stats: {
      legend: 'Ultime 5 risposte: tempo medio e risposte giuste al primo colpo.',
      automatic: '✓ = automatica: sempre giusta e veloce.',
      reset: 'Azzera statistiche',
      empty: '—',
    },
  },
  signatureWriting: {
    title: 'Armatura di chiave',
    subtitle: 'Che alterazioni ha la tonalità, e in che ordine?',
    description: 'Scrivi le alterazioni di una tonalità nell’ordine giusto.',
    modes: {
      major: 'Maggiori',
      minor: 'Minori',
      both: 'Entrambe',
    } satisfies Record<WritingMode, string>,
    keys: 'Alterazioni',
    confirm: 'Conferma',
    clear: 'Svuota',
    staffLabel: (clef: Clef, accidentals: string) =>
      `Pentagramma in chiave di ${it.settings.clefs[clef].toLowerCase()}, ${accidentals}`,
    ask: 'Inserisci le alterazioni in ordine, poi conferma.',
    solved: (key: string, accidentals: string) => `✓ ${key}: ${accidentals}`,
    /** What to look at after the first mistake, without giving the signature away. */
    mistakes: {
      mixed: '✗ Un’armatura ha solo diesis o solo bemolli, mai insieme.',
      needsSharps: (key: string) => `✗ ${key} ha i diesis, non i bemolli.`,
      needsFlats: (key: string) => `✗ ${key} ha i bemolli, non i diesis.`,
      sharpOrder: (position: number, entered: string, first: string) =>
        `✗ ${entered} non è il ${position}º diesis: partono da ${first} e salgono di quinta in quinta.`,
      flatOrder: (position: number, entered: string, first: string) =>
        `✗ ${entered} non è il ${position}º bemolle: partono da ${first} e scendono di quinta in quinta.`,
      count: (rule: string) => `✗ Il numero di alterazioni non è giusto. ${rule}`,
    },
    countRule: {
      none: 'Quale tonalità maggiore usa solo i tasti bianchi?',
      sharps: 'L’ultimo diesis è un semitono sotto la tonica.',
      oneFlat: 'È la tonalità con i bemolli da ricordare a memoria.',
      flats: 'Il penultimo bemolle è la tonica.',
      minor: (tonic: string) => `Parti dalla relativa maggiore, tre semitoni sopra ${tonic}.`,
    },
    revealedMajor: (key: string, accidentals: string) => `${key}: ${accidentals}.`,
    revealedMinor: (key: string, relative: string, accidentals: string) =>
      `${key} ha l’armatura di ${relative}: ${accidentals}.`,
    stats: 'Statistiche per tonalità',
    statGroups: { major: 'Maggiori', minor: 'Minori' } satisfies Record<KeyMode, string>,
  },
  majorOrMinor: {
    title: 'Maggiore o minore?',
    subtitle: 'In che tonalità è la battuta?',
    description: 'Distingui una tonalità dalla sua relativa leggendo una battuta.',
    modes: {
      accidentals: 'Con alterazioni',
      natural: 'Senza',
      mixed: 'Miste',
    } satisfies Record<BarMode, string>,
    key: 'Tonalità',
    tonic: 'Tonica',
    mode: 'Modo',
    modeNames: { major: 'Maggiore', minor: 'Minore' } satisfies Record<KeyMode, string>,
    staffLabel: (clef: Clef, signature: KeySignature, notes: string) =>
      `Pentagramma in chiave di ${it.settings.clefs[clef].toLowerCase()}, ${it.keyPractice.accidentalCount(signature)}, note: ${notes}`,
    ask: 'Scegli la tonica e il modo.',
    /** After naming the relative key: where to look, without saying what is there. */
    wrongMode: {
      leadingNote:
        '✗ L’armatura è quella, il modo no. C’è la sensibile della minore, cioè il VII grado alzato che sale alla tonica?',
      frame:
        '✗ L’armatura è quella, il modo no. Senza alterazioni conta la nota su cui la battuta inizia e finisce.',
    },
    solved: (key: string, proof: string) => `✓ ${key}: ${proof}`,
    revealed: (key: string, relative: string, proof: string) =>
      `È ${key}, non ${relative}: ${proof}`,
    /** What in the bar shows its key. */
    proof: {
      leadingNote: (note: string, tonic: string) => `il ${note} è la sensibile e sale a ${tonic}.`,
      melodic: (sixth: string, seventh: string, tonic: string) =>
        `${sixth} e ${seventh} sono il VI e il VII grado alzati e salgono a ${tonic}.`,
      passingNote: (note: string, leadingNote: string, minor: string) =>
        `il ${note} è di passaggio, la sensibile di ${minor} sarebbe ${leadingNote}.`,
      noLeadingNote: (leadingNote: string, minor: string) =>
        `manca il ${leadingNote}, la sensibile di ${minor}.`,
      frameMajor: (leadingNote: string, tonic: string) =>
        `manca il ${leadingNote}, e la battuta inizia e finisce su ${tonic}.`,
      frameMinor: (tonic: string) => `la battuta inizia e finisce su ${tonic}.`,
    },
    stats: 'Statistiche per armatura',
    statGroups: { major: 'Maggiori', minor: 'Minori' } satisfies Record<KeyMode, string>,
  },
  settings: {
    label: 'Impostazioni',
    more: 'Altre impostazioni',
    clef: 'Chiave',
    clefs: { treble: 'Violino', bass: 'Basso', alto: 'Contralto' } satisfies Record<Clef, string>,
    ledgerLines: 'Tagli addizionali',
    ledgerLineOptions: { 0: 'Nessuno', 1: '1', 2: '2' } satisfies Record<LedgerLines, string>,
    signature: 'Armatura',
    signatureOptions: {
      0: 'Nessuna',
      3: 'Max 3',
      5: 'Max 5',
      7: 'Max 7',
    } satisfies Record<MaxSignature, string>,
    naming: 'Nomi',
    namingOptions: { solfege: 'Do Re Mi', letter: 'C D E' } satisfies Record<NamingSystem, string>,
    accidentals: 'Alterazioni ♯ ♭',
    showKeyNames: 'Nomi sui tasti',
    sound: 'Suono',
    microphone: 'Microfono',
  },
  staff: {
    label: (clef: Clef, signature: KeySignature, position: number, total: number) =>
      `Pentagramma in chiave di ${it.settings.clefs[clef].toLowerCase()}, ${
        signature === 0 ? '' : `${it.keyPractice.accidentalCount(signature)}, `
      }nota ${position} di ${total}`,
  },
  feedback: {
    start: 'Suona la nota evidenziata',
    correct: (note: string) => `✓ ${note}`,
    wrong: (played: string, advice: string) => `✗ Hai suonato ${played} — ${advice}`,
    retry: 'riprova',
    /** The rule that was forgotten, when the right line was played with the wrong accidental. */
    accidentalRules: {
      signature: 'controlla l’armatura di chiave',
      sign: 'guarda il segno davanti alla nota',
      bar: 'un’alterazione vale fino alla fine della battuta',
      barline: 'la stanghetta annulla le alterazioni della battuta prima',
      octave: 'un’alterazione vale solo sulla sua riga o nel suo spazio',
    } satisfies Record<AccidentalRule, string>,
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
