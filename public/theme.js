// Arranque del tema antes del primer pintado (evita el destello blanco).
(function () {
  try {
    var stored = localStorage.getItem('dd-theme')
    var theme =
      stored === 'light' || stored === 'dark'
        ? stored
        : window.matchMedia('(prefers-color-scheme: dark)').matches
          ? 'dark'
          : 'light'
    document.documentElement.dataset.theme = theme
  } catch (error) {
    document.documentElement.dataset.theme = 'light'
  }
})()
