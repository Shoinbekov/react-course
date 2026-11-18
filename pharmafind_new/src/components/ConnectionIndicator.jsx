import useOnlineStatus from '../hooks/useOnlineStatus'

export default function ConnectionIndicator() {
  const online = useOnlineStatus()

  return (
    <div
      role="status"
      className={`connection-indicator ${online ? 'is-online' : 'is-offline'}`}
    >
      {online ? 'Онлайн' : 'Офлайн: показываются сохранённые данные'}
    </div>
  )
}