import { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import { errorMessage } from '../../utils/format'

export default function Modal({ title, close, submit, children, action = 'Save', danger = false }) {
  const ref = useRef()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])
  async function save(event) {
    event.preventDefault()
    setError(null)
    setBusy(true)
    try {
      await submit(Object.fromEntries(new FormData(event.currentTarget)))
      close()
    } catch (e) {
      setError(errorMessage(e))
      setBusy(false)
    }
  }
  return <dialog aria-labelledby="dialog-heading" ref={ref} onCancel={e => busy ? e.preventDefault() : close()}>
    <div className="heading"><h2 id="dialog-heading">{title}</h2><button className="icon" aria-label="Close" onClick={close} disabled={busy}><X /></button></div>
    <form onSubmit={save}>
      {children}
      {error && <div role="alert">{error}</div>}
      <div className="actions"><button type="button" disabled={busy} className="secondary" onClick={close}>Cancel</button>
        <button className={danger ? 'danger' : ''} disabled={busy}>{busy ? 'Saving…' : action}</button></div>
    </form>
  </dialog>
}
