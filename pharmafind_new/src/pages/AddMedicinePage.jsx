import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import MedicineForm from '../components/MedicineForm'
import { useCreateMedicine } from '../hooks/useMedicineQueries'

export default function AddMedicinePage() {
  const navigate = useNavigate()
  const createMutation = useCreateMedicine()
  const [error, setError] = useState(null)

  async function handleCreate(data) {
    setError(null)
    try {
      // On success the hook clears the medicine caches, so the catalog shows the new item.
      const created = await createMutation.mutateAsync(data)
      navigate(`/items/${created.id}`, { state: { created: true } })
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <section className="add-page">
      <h1>Add a medicine</h1>
      <p className="muted">Fields marked with * are required. The new item is saved and appears in the catalog.</p>
      {error && <div className="notice notice--error">{error}</div>}
      <div className="panel">
        <MedicineForm onSubmit={handleCreate} submitting={createMutation.isPending} />
      </div>
    </section>
  )
}
