// В Node 26 глобальное хранилище перекрывает реализацию браузера из jsdom.
declare const jsdom: { window: Window }
if (typeof jsdom !== 'undefined') {
  Object.defineProperty(window, 'localStorage', {
    configurable: true,
    get: () => jsdom.window.localStorage,
  })
}
