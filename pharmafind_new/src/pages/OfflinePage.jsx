import { Link } from 'react-router-dom'
import useOnlineStatus from '../hooks/useOnlineStatus'

export default function OfflinePage() {
  const online = useOnlineStatus()

  return (
    <section className="offline-page">
      <h1>Нет подключения к интернету</h1>
      <p>
        Вы можете открыть страницы, которые уже смотрели. Новые данные появятся,
        когда связь вернётся.
      </p>
      <p>Статус: {online ? 'онлайн' : 'офлайн'}</p>
      <div className="offline-page__actions">
        <button type="button" onClick={() => window.location.reload()}>
          Retry Connection
        </button>
        <Link to="/items">Открыть каталог</Link>
      </div>
    </section>
  )
}