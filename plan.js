// ───────────────────────────────────────────────────────────────────────────
// TRAININGSPLAN — Datenquelle der App.
// Hier kannst du deinen Plan anpassen (Übungen, Wdh, Gewichte, Tage).
// Die App liest ausschließlich dieses Objekt. Spiegelt TRAININGSPLAN.md.
// "video" = YouTube-Video-ID mit der Technik-Demo (echtes Video, im Internet).
//   Die ID findest du in der YouTube-URL: youtube.com/watch?v=DIESE_ID
//   Kein "video" = einfache Dehnung/Mobilisation, die keine Demo braucht.
// ───────────────────────────────────────────────────────────────────────────
const PLAN = {
  meta: {
    title: "Kettlebell Ganzkörper – Anfänger",
    subtitle: "Täglich 10–15 Min · 7-Tage-Rotation",
    level: "Anfänger",
    version: 2,
    notes:
      "Technik vor Gewicht. Lieber sauber und langsam als schnell und schludrig. Wenn eine Übung wehtut (nicht im Sinne von Muskelbrennen), abbrechen. Die Mobility-Tage (Tag 4 & 7) sind als Erholung gedacht. Schau dir bei neuen Übungen zuerst das Technik-Video an."
  },
  weightLegend: {
    L: "leicht – sicher beherrschbar, lockere Bewegung",
    M: "mittel – fordernd, aber Technik bleibt sauber",
    S: "schwer – schwerste KB, die du sicher kontrollieren kannst",
    "–": "ohne Gewicht / Körpergewicht"
  },
  days: [
    {
      id: 1,
      name: "Tag 1 – Hinge & Squat",
      focus: "Unterkörper & hintere Kette (Beine, Po, unterer Rücken)",
      estMinutes: 13,
      blocks: [
        {
          type: "warmup",
          title: "Aufwärmen",
          exercises: [
            { name: "Halo", dose: "30 Sek", weight: "L", video: "2t2RpVXwS8g", cue: "KB langsam um den Kopf kreisen, Bauch fest, je Richtung." },
            { name: "Prying Goblet Squat", dose: "30 Sek", weight: "L", video: "FQiMMHcWLLM", cue: "Tief in die Hocke, mit den Ellbogen die Knie nach außen drücken." },
            { name: "Hip Hinge ohne Gewicht", dose: "30 Sek", weight: "–", video: "RzDwYJWVOmY", cue: "Hüfte nach hinten schieben, Rücken gerade, Knie nur leicht beugen." }
          ]
        },
        {
          type: "main",
          title: "Hauptteil",
          rounds: 3,
          rest: 45,
          exercises: [
            { name: "Goblet Squat", dose: "8 Wdh", weight: "M", video: "FQiMMHcWLLM", cue: "KB vor der Brust halten, Brust hoch, tief und kontrolliert." },
            { name: "Kettlebell Deadlift", dose: "10 Wdh", weight: "S", video: "RzDwYJWVOmY", cue: "KB zwischen den Füßen, Hüfte zurück, mit Po und Beinen hochziehen." },
            { name: "Romanian Deadlift", dose: "8 Wdh", weight: "M", video: "n9HS63PRILs", cue: "Beine fast gestreckt, KB nah am Bein nach unten, Dehnung in den Hamstrings spüren." }
          ]
        },
        {
          type: "cooldown",
          title: "Cooldown",
          exercises: [
            { name: "Stehende Vorbeuge", dose: "30 Sek", weight: "–", cue: "Locker nach vorn hängen lassen, Knie minimal gebeugt." },
            { name: "Hüftbeuger-Dehnung", dose: "30 Sek/Seite", weight: "–", cue: "Im Ausfallschritt knien, Becken nach vorn schieben." }
          ]
        }
      ]
    },
    {
      id: 2,
      name: "Tag 2 – Push & Pull",
      focus: "Oberkörper (Schultern, Brust, oberer Rücken, Arme)",
      estMinutes: 13,
      blocks: [
        {
          type: "warmup",
          title: "Aufwärmen",
          exercises: [
            { name: "Halo", dose: "30 Sek", weight: "L", video: "2t2RpVXwS8g", cue: "Schultern locker, langsam je Richtung." },
            { name: "Schulterkreisen", dose: "30 Sek", weight: "–", cue: "Große Kreise vor und zurück." },
            { name: "Cat-Cow", dose: "30 Sek", weight: "–", video: "WRQ7r-FjnFQ", cue: "Im Vierfüßlerstand Rücken abwechselnd rund und hohl machen." }
          ]
        },
        {
          type: "main",
          title: "Hauptteil",
          rounds: 3,
          rest: 45,
          exercises: [
            { name: "Strict Overhead Press", dose: "6 Wdh/Seite", weight: "M", video: "-5trqqnoy-E", cue: "Aus Schulterhöhe gerade nach oben drücken, Bauch fest, nicht ins Hohlkreuz." },
            { name: "Bent-over Row", dose: "8 Wdh/Seite", weight: "S", video: "Ccs4xNjkxdA", cue: "Oberkörper vorgebeugt, Rücken gerade, KB zur Hüfte ziehen, Schulterblatt hinten." },
            { name: "Floor Press", dose: "8 Wdh/Seite", weight: "M", video: "J41iV0J6M-w", cue: "Auf dem Rücken liegend, KB von der Brust nach oben drücken, Ellbogen kurz am Boden." }
          ]
        },
        {
          type: "cooldown",
          title: "Cooldown",
          exercises: [
            { name: "Brustdehnung am Türrahmen", dose: "30 Sek", weight: "–", cue: "Unterarm an den Rahmen, sanft nach vorn lehnen." },
            { name: "Schulter-/Trizepsdehnung", dose: "30 Sek/Seite", weight: "–", cue: "Arm hinter den Kopf, mit der anderen Hand sanft ziehen." }
          ]
        }
      ]
    },
    {
      id: 3,
      name: "Tag 3 – Core & Carry",
      focus: "Rumpf, Stabilität & Griffkraft",
      estMinutes: 12,
      blocks: [
        {
          type: "warmup",
          title: "Aufwärmen",
          exercises: [
            { name: "Halo", dose: "30 Sek", weight: "L", video: "2t2RpVXwS8g", cue: "Bauch fest, sauber kreisen." },
            { name: "Dead Bug", dose: "30 Sek", weight: "–", video: "6BUVunRfJig", cue: "Auf dem Rücken, gegengleich Arm/Bein ausstrecken, unterer Rücken bleibt am Boden." },
            { name: "Plank", dose: "20 Sek", weight: "–", video: "HjzrTRYfOtc", cue: "Gerade Linie von Kopf bis Ferse, Po anspannen." }
          ]
        },
        {
          type: "main",
          title: "Hauptteil",
          rounds: 3,
          rest: 45,
          exercises: [
            { name: "Suitcase Carry", dose: "20 Schritte/Seite", weight: "S", video: "W2PSdhNvjK0", cue: "KB einseitig tragen wie einen Koffer, aufrecht bleiben, nicht zur Seite kippen." },
            { name: "Russian Twist", dose: "16 Wdh (8/Seite)", weight: "L", video: "r2ZAjvO4o1A", cue: "Leicht zurücklehnen, KB kontrolliert von Seite zu Seite, Bauch fest." },
            { name: "Plank Pull-Through", dose: "10 Wdh", weight: "M", video: "HjzrTRYfOtc", cue: "Im Plank die KB unter dem Körper zur anderen Seite ziehen, Hüfte ruhig halten." }
          ]
        },
        {
          type: "cooldown",
          title: "Cooldown",
          exercises: [
            { name: "Cobra-Dehnung", dose: "30 Sek", weight: "–", cue: "Bauchlage, Oberkörper sanft aufstützen." },
            { name: "Child's Pose", dose: "30 Sek", weight: "–", cue: "Fersensitz, Arme lang nach vorn, Rücken entspannen." }
          ]
        }
      ]
    },
    {
      id: 4,
      name: "Tag 4 – Mobility & Erholung",
      focus: "Aktive Erholung, Beweglichkeit (locker!)",
      estMinutes: 11,
      blocks: [
        {
          type: "warmup",
          title: "Lockermachen",
          exercises: [
            { name: "Lockeres Gehen / Schulterkreisen", dose: "60 Sek", weight: "–", cue: "Kreislauf in Schwung bringen, ganz entspannt." }
          ]
        },
        {
          type: "main",
          title: "Mobility-Runde",
          rounds: 2,
          rest: 30,
          exercises: [
            { name: "Halo", dose: "8 Wdh/Richtung", weight: "L", video: "2t2RpVXwS8g", cue: "Langsam und mit voller Schulterbeweglichkeit." },
            { name: "Prying Goblet Squat", dose: "10 Wdh", weight: "L", video: "FQiMMHcWLLM", cue: "Unten kurz halten, Hüfte öffnen." },
            { name: "Around-the-World", dose: "8 Wdh/Richtung", weight: "L", video: "XaegZzSbtr0", cue: "KB um die Hüfte kreisen, Körper stabil halten." },
            { name: "Thoracic Rotation", dose: "8 Wdh/Seite", weight: "–", video: "WRQ7r-FjnFQ", cue: "Im Vierfüßlerstand eine Hand zum Himmel öffnen, Brustwirbelsäule rotieren." }
          ]
        },
        {
          type: "cooldown",
          title: "Dehnen",
          exercises: [
            { name: "Ganzkörper-Dehnung", dose: "2–3 Min", weight: "–", cue: "Frei dehnen, was sich steif anfühlt – Beine, Hüfte, Schultern." }
          ]
        }
      ]
    },
    {
      id: 5,
      name: "Tag 5 – Swing Focus",
      focus: "Power & Kondition (hintere Kette, Herz-Kreislauf)",
      estMinutes: 13,
      blocks: [
        {
          type: "warmup",
          title: "Aufwärmen",
          exercises: [
            { name: "Hip Hinge Drill", dose: "30 Sek", weight: "–", video: "RzDwYJWVOmY", cue: "Hüfte schnappen üben, ohne Gewicht." },
            { name: "Bodyweight Squat", dose: "30 Sek", weight: "–", video: "FQiMMHcWLLM", cue: "Locker und kontrolliert." },
            { name: "Glute Bridge", dose: "30 Sek", weight: "–", video: "Frl3QaFCVu8", cue: "Po fest anspannen oben, kurz halten." }
          ]
        },
        {
          type: "main",
          title: "Hauptteil (im Wechsel)",
          rounds: 3,
          rest: 45,
          exercises: [
            { name: "Two-Hand Swing", dose: "15 Wdh", weight: "M", video: "J_qE56gM2jM", cue: "Kraft kommt aus der Hüfte (nicht den Armen). KB schwingt bis Schulterhöhe, Po fest oben." },
            { name: "Goblet Squat", dose: "10 Wdh", weight: "M", video: "FQiMMHcWLLM", cue: "Zwischen den Swing-Sätzen, kontrolliert und tief." }
          ]
        },
        {
          type: "cooldown",
          title: "Cooldown",
          exercises: [
            { name: "Hamstring-Dehnung", dose: "30 Sek", weight: "–", cue: "Bein gestreckt, sanft vorbeugen." },
            { name: "Hüftbeuger-Dehnung", dose: "30 Sek/Seite", weight: "–", cue: "Ausfallschritt, Becken nach vorn." }
          ]
        }
      ]
    },
    {
      id: 6,
      name: "Tag 6 – Full-Body Flow",
      focus: "Ganzkörper-Komplex (alles zusammen)",
      estMinutes: 14,
      blocks: [
        {
          type: "warmup",
          title: "Aufwärmen",
          exercises: [
            { name: "Halo", dose: "30 Sek", weight: "L", video: "2t2RpVXwS8g", cue: "Schultern aufwärmen." },
            { name: "Goblet Squat", dose: "30 Sek", weight: "L", video: "FQiMMHcWLLM", cue: "Beine und Hüfte aktivieren." },
            { name: "Hip Hinge", dose: "30 Sek", weight: "–", video: "RzDwYJWVOmY", cue: "Hintere Kette wecken." }
          ]
        },
        {
          type: "main",
          title: "Flow (Seite für Seite)",
          rounds: 3,
          rest: 60,
          exercises: [
            { name: "Single-Arm Swing", dose: "8 Wdh/Seite", weight: "M", video: "KbE_yrNE8pI", cue: "Wie der normale Swing, nur einarmig – Schulter stabil, Bauch fest." },
            { name: "Reverse Lunge (Goblet)", dose: "6 Wdh/Seite", weight: "M", video: "pPq5jrCnIuM", cue: "Schritt nach hinten, Knie sanft Richtung Boden, aufrecht bleiben." },
            { name: "Push Press", dose: "6 Wdh/Seite", weight: "M", video: "uYTigS2jRhc", cue: "Mit leichtem Beinschwung die KB nach oben drücken." }
          ]
        },
        {
          type: "cooldown",
          title: "Cooldown",
          exercises: [
            { name: "Ganzkörper-Dehnung", dose: "2 Min", weight: "–", cue: "Schultern, Hüfte, Beine durchdehnen." }
          ]
        }
      ]
    },
    {
      id: 7,
      name: "Tag 7 – Mobility & Get-up",
      focus: "Beweglichkeit + Technik-Übung (locker)",
      estMinutes: 11,
      blocks: [
        {
          type: "warmup",
          title: "Lockermachen",
          exercises: [
            { name: "Schulterkreisen / Gehen", dose: "60 Sek", weight: "–", cue: "Warm und locker werden." }
          ]
        },
        {
          type: "main",
          title: "Technik & Mobility",
          rounds: 2,
          rest: 30,
          exercises: [
            { name: "Halo", dose: "8 Wdh/Richtung", weight: "L", video: "2t2RpVXwS8g", cue: "Volle Schulterbeweglichkeit." },
            { name: "Around-the-World", dose: "8 Wdh/Richtung", weight: "L", video: "XaegZzSbtr0", cue: "Stabiler Rumpf." },
            { name: "Turkish Get-up (Vorübung)", dose: "3 Wdh/Seite", weight: "L", video: "559F9uOGtUs", cue: "Erst mit leichtem Gewicht: vom Liegen zum Sitzen aufstützen, Auge immer an der KB. Technik lernen!" }
          ]
        },
        {
          type: "cooldown",
          title: "Dehnen",
          exercises: [
            { name: "Lange Ganzkörper-Dehnung", dose: "3 Min", weight: "–", cue: "Bewusst entspannen, ruhig atmen." }
          ]
        }
      ]
    }
  ]
};
