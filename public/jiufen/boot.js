const aboutPanel = document.getElementById('about')
document.getElementById('credits').onclick = () => aboutPanel.showModal()
window.addEventListener(
  'keydown',
  (event) => {
    if (aboutPanel.open) event.stopImmediatePropagation()
  },
  true,
)

function unavailable() {
  document.getElementById('splash').hidden = false
  const retry = document.createElement('a')
  retry.href = './'
  retry.textContent = '重新載入遊戲'
  document.getElementById('loading').replaceChildren('無法啟動 3D 街景，請用 Safari 或 Chrome 開啟。', retry)
}
window.addEventListener(
  'error',
  () => {
    if (!window.ready) unavailable()
  },
  true,
)
document.querySelector('canvas').addEventListener('webglcontextlost', unavailable)
