// Thème des leçons : clair par défaut, sombre avec le bouton. Le choix est mémorisé pour toutes les leçons.
// À charger dans le <head>, sans defer, pour fixer le thème avant le premier affichage.
(function () {
  const KEY = 'french_grammar_lecon_theme';
  const root = document.documentElement;
  const isDark = () => root.getAttribute('data-theme') === 'dark';

  function apply(theme) {
    root.setAttribute('data-theme', theme);
    const btn = document.getElementById('themeToggleBtn');
    if (!btn) return;
    const label = isDark() ? 'Passer en mode clair' : 'Passer en mode sombre';
    btn.title = label;
    btn.setAttribute('aria-label', label);
    btn.querySelector('.material-symbols-outlined').textContent = isDark() ? 'light_mode' : 'dark_mode';
  }

  apply(localStorage.getItem(KEY) === 'dark' ? 'dark' : 'light');

  document.addEventListener('DOMContentLoaded', () => {
    apply(root.getAttribute('data-theme'));
    document.getElementById('themeToggleBtn').addEventListener('click', () => {
      const next = isDark() ? 'light' : 'dark';
      localStorage.setItem(KEY, next);
      apply(next);
    });
  });
})();
