import { useRegisterSW } from 'virtual:pwa-register/react'

export default function PwaUpdatePrompt() {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    offlineReady: [offlineReady, setOfflineReady],
    updateServiceWorker,
  } = useRegisterSW({ immediate: true })

  if (!needRefresh && !offlineReady) return null

  const close = () => {
    setNeedRefresh(false)
    setOfflineReady(false)
  }

  return (
    <div role="status" className="pwa-banner">
      <span>
        {needRefresh ? 'Доступна новая версия сайта.' : 'Сайт готов работать офлайн.'}
      </span>
      {needRefresh && (
        <button type="button" onClick={() => updateServiceWorker(true)}>
          Обновить
        </button>
      )}
      <button type="button" onClick={close}>Закрыть</button>
    </div>
  )
}