// Partagé par toutes les leçons (01 et 02 comprises) : correction des accents et bouton flottant.

// 1. CORRECTION DES RÉPONSES
// Un accent ou un trait d'union oublié est signalé sans faire perdre le point, sauf s'il change le mot :
// « là » et « la », « où » et « ou », ou un é final (« rapporté » et « rapporte »).
const MOTS_ACCENT_OBLIGATOIRE = new Set(['à', 'là', 'où', 'çà', 'dès', 'dû', 'sûr', 'sûre', 'sûrs', 'sûres',
  'mûr', 'nôtre', 'nôtres', 'vôtre', 'vôtres', 'côte', 'côtes', 'tâche', 'tâches', 'pêcher', 'pécher', 'jeûne', 'eût', 'fût', 'fît']);

const normaliser = str => str.normalize('NFC').trim().replace(/[’‘]/g, "'").replace(/\s+/g, ' ');
const sansAccents = str => str.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/œ/g, 'oe').replace(/Œ/g, 'OE');
const squelette = str => sansAccents(str.toLowerCase()).replace(/-/g, ' ');
const accentObligatoire = mot => MOTS_ACCENT_OBLIGATOIRE.has(mot) || /ée?s?$/.test(mot);

function accentsSuffisants(saisie, attendu) {
  const mots = attendu.toLowerCase().split(/[ '-]/);
  return saisie.split(/[ '-]/).every((mot, i) => {
    const bas = mot.toLowerCase();
    if (bas === mots[i]) return true;
    // Majuscule sans accent (« A la », « Etats ») : usage courant, on l'accepte
    if (mot[0] !== mot[0].toLowerCase() && bas.slice(1) === mots[i].slice(1)) return true;
    return !accentObligatoire(mots[i]) && !accentObligatoire(bas);
  });
}

// Renvoie { ok, forme, accent } : « forme » est l'orthographe à montrer si un accent manque,
// « accent » indique que seul un accent qui change le mot rend la réponse fausse.
function corrigerReponse(valeur, reponses) {
  const saisie = normaliser(valeur);
  const attendues = reponses.map(normaliser);
  if (!saisie) return { ok: false };
  if (attendues.some(r => r.toLowerCase() === saisie.toLowerCase())) return { ok: true };
  const proches = attendues.filter(r => squelette(r) === squelette(saisie));
  const forme = proches.find(r => accentsSuffisants(saisie, r));
  return forme ? { ok: true, forme } : { ok: false, accent: proches.length > 0 };
}

// Remarque affichée à côté du champ ; sans correction, efface la précédente
function noterAccent(input, correction = {}) {
  const suivant = input.nextElementSibling;
  if (suivant && suivant.classList.contains('accent-note')) suivant.remove();
  if (!correction.forme && !correction.accent) return;
  const note = document.createElement('span');
  note.className = 'accent-note';
  if (correction.forme) {
    const forme = document.createElement('span');
    forme.className = 'fr';
    forme.lang = 'fr';
    forme.textContent = correction.forme;
    note.append('Se escribe ', forme);
  } else {
    note.classList.add('accent-note-erreur');
    note.textContent = 'Revisa la tilde: aquí cambia la palabra';
  }
  input.after(note);
}

document.addEventListener('input', e => {
  if (e.target.matches('.input-profrance[data-answers]')) noterAccent(e.target);
});

// 2. BOUTON FLOTTANT : il s'efface quand il recouvrirait un bouton, un champ ou un lien
document.addEventListener('DOMContentLoaded', () => {
  const zone = document.getElementById('miniSommaireWrapper');
  const bouton = document.getElementById('miniSommaireFab');
  if (!zone || !bouton) return;
  let prevu = false;

  function ajuster() {
    prevu = false;
    const w = bouton.offsetWidth, h = bouton.offsetHeight, r = zone.getBoundingClientRect();
    const gauche = r.right - w, haut = r.bottom - h;
    let gene = false;
    for (let i = 0; i <= 4 && !gene; i++) {
      for (let j = 0; j <= 4 && !gene; j++) {
        gene = document.elementsFromPoint(gauche - 4 + (w + 8) * i / 4, haut - 4 + (h + 8) * j / 4)
          .some(e => !zone.contains(e) && e.closest('button, a, input, textarea, summary'));
      }
    }
    zone.classList.toggle('efface', gene);
  }
  const prevoir = () => { if (!prevu) { prevu = true; requestAnimationFrame(ajuster); } };
  window.addEventListener('scroll', prevoir, { passive: true });
  window.addEventListener('resize', prevoir);
  document.addEventListener('toggle', prevoir, true);
  prevoir();
});
