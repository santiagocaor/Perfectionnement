// Interactivité commune aux leçons (à partir de la leçon 03) : audio, exercices, rédactions.
// La page indique l'identifiant du sujet (js/temas-data.js) avec <body data-lecon="a-03">.

// 1. MOTEUR AUDIO VOCAL NATUREL (WEB SPEECH API)
let currentSpeed = 1.0;
let selectedFrenchVoice = null;

function initVoices() {
  if (!('speechSynthesis' in window)) return;
  
  function chooseBestVoice() {
    const voices = window.speechSynthesis.getVoices();
    if (!voices || voices.length === 0) return;

    // Prioridad 1: Voces Naturales o Neuronales francesas
    selectedFrenchVoice = voices.find(v => v.lang.startsWith('fr') && (v.name.includes('Natural') || v.name.includes('Online (Natural)')));
    
    // Prioridad 2: Voces Google French
    if (!selectedFrenchVoice) {
      selectedFrenchVoice = voices.find(v => v.lang.startsWith('fr') && v.name.includes('Google'));
    }

    // Prioridad 3: Voces nativas fr-FR
    if (!selectedFrenchVoice) {
      selectedFrenchVoice = voices.find(v => v.lang === 'fr-FR');
    }

    // Prioridad 4: Cualquier voz francesa
    if (!selectedFrenchVoice) {
      selectedFrenchVoice = voices.find(v => v.lang.startsWith('fr'));
    }

    const display = document.getElementById('voiceNameDisplay');
    if (display && selectedFrenchVoice) {
      const cleanName = selectedFrenchVoice.name.replace(/Microsoft|Google|Online|\(Natural\)/gi, '').trim();
      display.textContent = `Voix : ${cleanName || 'Française'}`;
    }
  }

  chooseBestVoice();
  if (window.speechSynthesis.onvoiceschanged !== undefined) {
    window.speechSynthesis.onvoiceschanged = chooseBestVoice;
  }
}

initVoices();

// Estado del reproductor flotante
let isAudioPaused = false;
let activeSpeechElement = null;
let currentUtterance = null;

// Siècles : certaines voix lisent « XXe » lettre par lettre ; « 20e » est toujours lu « vingtième »
function siecleParle(texte) {
  const valeurs = { I: 1, V: 5, X: 10 };
  return texte.replace(/(?<![\p{L}\d])([IVX]+)(e|er)(?![\p{L}\d])/gu, (_, romain, fin) =>
    [...romain].reduce((n, c, i, t) => n + (valeurs[c] < (valeurs[t[i + 1]] || 0) ? -valeurs[c] : valeurs[c]), 0) + fin);
}

function speakText(text, elem) {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
    // cancel() ne lève pas la pause : sans resume(), la nouvelle lecture resterait muette
    window.speechSynthesis.resume();
    isAudioPaused = false;

    const utterance = new SpeechSynthesisUtterance(siecleParle(text));
    currentUtterance = utterance;
    utterance.lang = 'fr-FR';
    utterance.rate = currentSpeed;
    utterance.pitch = 1.0;

    if (selectedFrenchVoice) {
      utterance.voice = selectedFrenchVoice;
    }

    const activeTarget = elem || (typeof event !== 'undefined' && event && event.currentTarget ? event.currentTarget : null);
    if (activeSpeechElement) {
      activeSpeechElement.classList.remove('playing');
    }
    activeSpeechElement = activeTarget;

    if (activeTarget) {
      activeTarget.classList.add('playing');
    }

    // Mostrar control flotante en audios largos (> 45 caracteres o > 7 palabras)
    const floatingBar = document.getElementById('floatingAudioPlayer');
    const isLongAudio = text.trim().length > 45 || text.trim().split(/\s+/).length > 7;

    if (floatingBar && isLongAudio) {
      const titleElem = document.getElementById('audioBarTitle');
      const playPauseIcon = document.getElementById('audioPlayPauseIcon');
      if (titleElem) {
        const cleanSnippet = text.replace(/<[^>]*>/g, '').trim();
        titleElem.textContent = cleanSnippet.length > 50 ? cleanSnippet.substring(0, 48) + '...' : cleanSnippet;
      }
      if (playPauseIcon) playPauseIcon.textContent = 'pause';
      floatingBar.style.display = 'flex';
    } else if (floatingBar) {
      floatingBar.style.display = 'none';
    }

    const cleanupAudio = () => {
      // Une lecture annulée se termine après le début de la suivante : ne pas toucher à celle-ci
      if (utterance !== currentUtterance) return;
      currentUtterance = null;
      if (activeSpeechElement) {
        activeSpeechElement.classList.remove('playing');
        activeSpeechElement = null;
      }
      if (floatingBar) {
        floatingBar.style.display = 'none';
      }
      isAudioPaused = false;
    };

    utterance.onend = cleanupAudio;
    utterance.onerror = cleanupAudio;

    window.speechSynthesis.speak(utterance);
  } else {
    alert("La synthèse vocale n'est pas supportée par ce navigateur.");
  }
}

function togglePauseResumeAudio() {
  if (!('speechSynthesis' in window)) return;
  const icon = document.getElementById('audioPlayPauseIcon');
  const btn = document.getElementById('audioPlayPauseBtn');

  if (window.speechSynthesis.paused || isAudioPaused) {
    window.speechSynthesis.resume();
    isAudioPaused = false;
    if (icon) icon.textContent = 'pause';
    if (btn) btn.title = 'Mettre en pause';
  } else if (window.speechSynthesis.speaking) {
    window.speechSynthesis.pause();
    isAudioPaused = true;
    if (icon) icon.textContent = 'play_arrow';
    if (btn) btn.title = 'Reprendre la lecture';
  }
}

function stopAudioPlayback() {
  if (!('speechSynthesis' in window)) return;
  currentUtterance = null;
  window.speechSynthesis.cancel();
  isAudioPaused = false;
  if (activeSpeechElement) {
    activeSpeechElement.classList.remove('playing');
    activeSpeechElement = null;
  }
  const floatingBar = document.getElementById('floatingAudioPlayer');
  if (floatingBar) floatingBar.style.display = 'none';
}

// Todo el francés suena al tocarlo: citas (.fr) y pastillas
document.addEventListener('click', (e) => {
  const pill = e.target.closest('.fr, .word-pill, .table-pill-prep, .table-pill-adv');
  if (pill && !e.target.closest('button')) {
    const text = pill.getAttribute('data-speak') || pill.textContent.trim();
    if (text) {
      speakText(text, pill);
    }
  }
});

function toggleAudioSpeed() {
  const btn = document.getElementById('speedToggleBtn');
  if (currentSpeed === 1.0) {
    currentSpeed = 0.8;
    btn.textContent = '0.8x';
    btn.title = 'Vitesse lente';
  } else if (currentSpeed === 0.8) {
    currentSpeed = 1.1;
    btn.textContent = '1.1x';
    btn.title = 'Vitesse fluide';
  } else {
    currentSpeed = 1.0;
    btn.textContent = '1.0x';
    btn.title = 'Vitesse normale';
  }
}

// 2. GESTION DU MINI-SOMMAIRE FLOTTANT
function toggleMiniSommaire() {
  const menu = document.getElementById('miniSommaireMenu');
  const icon = document.getElementById('miniSommaireIcon');
  if (!menu) return;
  const isOpen = menu.classList.toggle('active');
  if (icon) {
    icon.textContent = isOpen ? 'close' : 'menu_book';
  }
}

function closeMiniSommaire() {
  const menu = document.getElementById('miniSommaireMenu');
  const icon = document.getElementById('miniSommaireIcon');
  if (menu) menu.classList.remove('active');
  if (icon) icon.textContent = 'menu_book';
}

document.addEventListener('click', (e) => {
  const wrapper = document.getElementById('miniSommaireWrapper');
  if (wrapper && !wrapper.contains(e.target)) {
    closeMiniSommaire();
  }
});

// 3. BARRE DE PROGRESSION GLOBALE DES EXERCICES
function updateGlobalProgress() {
  const inputs = document.querySelectorAll('.input-profrance[data-answers]');
  const total = inputs.length;
  if (total === 0) return;

  let completedCount = 0;
  let correctCount = 0;

  inputs.forEach(input => {
    const val = input.value.trim();
    if (val) {
      completedCount++;
    }
    if (input.classList.contains('is-correct')) {
      correctCount++;
    }
  });

  const percent = Math.round((completedCount / total) * 100);
  const progressBar = document.getElementById('globalProgressBar');
  const progressScore = document.getElementById('globalProgressScore');

  if (progressBar) {
    progressBar.style.width = percent + '%';
  }
  if (progressScore) {
    let scoreText = `${completedCount} / ${total} complétés (${percent}%)`;
    if (correctCount > 0) {
      scoreText += ` • ${correctCount} correct(s)`;
    }
    progressScore.textContent = scoreText;
  }
}

// Sauvegarde automatique des réponses (clé : bloc d'exercice + position du champ)
const ANSWERS_STORAGE_KEY = `french_grammar_answers_${document.body.dataset.lecon}`;

function forEachAnswerInput(callback) {
  document.querySelectorAll('.input-profrance[data-answers]').forEach(input => {
    const block = input.closest('[id]');
    const index = Array.from(block.querySelectorAll('.input-profrance[data-answers]')).indexOf(input);
    callback(input, `${block.id}:${index}`);
  });
}

function saveAnswers() {
  const answers = {};
  forEachAnswerInput((input, key) => {
    if (input.value) answers[key] = input.value;
  });
  localStorage.setItem(ANSWERS_STORAGE_KEY, JSON.stringify(answers));
}

function restoreAnswers() {
  const answers = JSON.parse(localStorage.getItem(ANSWERS_STORAGE_KEY) || '{}');
  forEachAnswerInput((input, key) => {
    if (answers[key]) input.value = answers[key];
  });
}

// Écouteur en temps réel pour tous les champs d'exercice
document.addEventListener('input', (e) => {
  if (e.target.matches('.input-profrance[data-answers]')) {
    // Une réponse modifiée doit être revérifiée : retirer l'ancienne correction et le score du bloc
    e.target.classList.remove('is-correct', 'is-incorrect');
    const scoreBadge = document.getElementById(e.target.closest('[id]').id + '-score');
    if (scoreBadge) scoreBadge.style.display = 'none';
    masquerBilan(e.target.closest('[id]').id);
    saveAnswers();
    updateGlobalProgress();
  }
});

// 4. VÉRIFICATION INTERACTIVE DES EXERCICES
function checkExercise(blockId) {
  const block = document.getElementById(blockId);
  if (!block) return;

  const inputs = block.querySelectorAll('.input-profrance[data-answers]');
  let correctCount = 0;
  const total = inputs.length;

  inputs.forEach(input => {
    const correction = corrigerReponse(input.value, input.getAttribute('data-answers').split('|'));
    noterAccent(input, correction);

    if (correction.ok) {
      input.classList.remove('is-incorrect');
      input.classList.add('is-correct');
      correctCount++;
    } else {
      input.classList.remove('is-correct');
      input.classList.add('is-incorrect');
    }
  });

  afficherBilan(blockId, inputs, correctCount);

  const scoreBadge = document.getElementById(blockId + '-score');
  if (scoreBadge) {
    scoreBadge.style.display = 'inline-flex';
    if (correctCount === total) {
      scoreBadge.className = 'feedback-badge success';
      scoreBadge.innerHTML = `<span class="material-symbols-outlined" style="font-size: 18px;">check_circle</span> Bravo ! ${correctCount} / ${total} correct(s)`;
    } else {
      scoreBadge.className = 'feedback-badge partial';
      scoreBadge.innerHTML = `<span class="material-symbols-outlined" style="font-size: 18px;">info</span> ${correctCount} / ${total} correct(s)`;
    }
  }

  updateGlobalProgress();
}

// Tests de fin de chapitre : note, conseil et leçons à revoir (la page contient la liste des leçons)
function afficherBilan(blockId, inputs, points) {
  const bilan = document.getElementById(blockId + '-bilan');
  if (!bilan) return;
  const total = inputs.length, part = points / total;
  bilan.querySelector('.test-note').textContent = `Tu nota: ${points} / ${total}`;
  let fallos = 0;
  bilan.querySelectorAll('li[data-lecon]').forEach(li => {
    const n = [...inputs].filter(i => i.dataset.lecon === li.dataset.lecon && i.classList.contains('is-incorrect')).length;
    li.hidden = !n;
    li.querySelector('span').textContent = n === 1 ? '(1 hueco)' : `(${n} huecos)`;
    fallos += n;
  });
  const mensaje = part === 1 ? '¡Perfecto! Dominas todo el capítulo.'
    : part >= 0.8 ? 'Muy bien. Solo te quedan algunos detalles.'
    : part >= 0.6 ? 'Bien. Repasa los puntos que se te resisten y repite el test.'
    : 'Todavía no está asentado. Repasa con calma y repite el test en unos días.';
  bilan.querySelector('.test-conseil').textContent = mensaje + (fallos ? ' Lecciones que conviene repasar:' : '');
  bilan.hidden = false;
}

function masquerBilan(blockId) {
  const bilan = document.getElementById(blockId + '-bilan');
  if (bilan) bilan.hidden = true;
}

function resetExercise(blockId) {
  const block = document.getElementById(blockId);
  if (!block) return;

  const inputs = block.querySelectorAll('.input-profrance[data-answers]');
  inputs.forEach(input => {
    input.value = '';
    noterAccent(input);
    input.classList.remove('is-correct', 'is-incorrect');
  });

  const scoreBadge = document.getElementById(blockId + '-score');
  if (scoreBadge) {
    scoreBadge.style.display = 'none';
  }
  masquerBilan(blockId);

  saveAnswers();
  updateGlobalProgress();
}

// 5. GESTION DE LA PRODUCTION ÉCRITE (EXERCICE 6 & GRADUÉ 5)
function setupEssay(inputId, countSpanId, storageKey) {
  const input = document.getElementById(inputId);
  const span = document.getElementById(countSpanId);
  if (!input) return;

  const saved = localStorage.getItem(storageKey) || '';
  if (saved) {
    input.value = saved;
    updateWordCount(saved, span);
  }

  input.addEventListener('input', (e) => {
    updateWordCount(e.target.value, span);
    localStorage.setItem(storageKey, e.target.value);
  });
}

function updateWordCount(text, span) {
  if (!span) return;
  const trimmed = text.trim();
  const count = trimmed ? trimmed.split(/\s+/).length : 0;
  span.textContent = `${count} mot${count !== 1 ? 's' : ''} rédigé${count !== 1 ? 's' : ''}`;
}

function saveEssay(inputId, storageKey) {
  const input = document.getElementById(inputId);
  if (input) {
    localStorage.setItem(storageKey, input.value);
    alert('Votre texte a été sauvegardé avec succès dans votre navigateur.');
  }
}

document.querySelectorAll('textarea[data-essay-key]').forEach(area => {
  setupEssay(area.id, area.dataset.wordCount, area.dataset.essayKey);
});

// 6. BARRE DE PROGRESSION DE LECTURE SUPÉRIEURE (SCROLL PROGRESS)
window.addEventListener('scroll', () => {
  const scrollTop = window.scrollY || document.documentElement.scrollTop;
  const docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
  const scrollPercent = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
  const bar = document.getElementById('scrollProgressBar');
  if (bar) bar.style.width = scrollPercent + '%';
}, { passive: true });

// Initialiser au chargement
document.addEventListener('DOMContentLoaded', () => {
  restoreAnswers();
  updateGlobalProgress();
});
