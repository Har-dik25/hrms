import { useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { Clock3 } from 'lucide-react'
import api from '../api/axios'
import { useData } from '../api/useData'
import { usePerson } from '../hooks/usePerson'
import { day, clock, errorMessage } from '../utils/format'
import { Heading, Load, PersonSelect, Table } from '../components/ui/Records'
import Badge from '../components/ui/Badge'

export default function Attendance() {
  const { id, select } = usePerson()
  const { today, timezone } = useOutletContext()
  const state = useData(id ? '/attendance/' + id : null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const current = state.data?.find(r => r.attendance_date === today)
  async function punch() {
    setBusy(true)
    setError('')
    try {
      if (current) await api.post('/attendance/check-out?emp_id=' + id)
      else await api.post('/attendance/check-in', { emp_id: id })
      state.reload()
    } catch (err) {
      setError(errorMessage(err))
      state.reload()
    } finally { setBusy(false) }
  }
  return <>
    <Heading title="Attendance"><PersonSelect value={id} onChange={select} />
      <button disabled={!state.data || busy || Boolean(current?.check_out)} onClick={punch}><Clock3 />
        {current?.check_out ? 'Checked out' : current ? 'Check out' : 'Check in'}</button>
    </Heading>
    {error && <div role="alert">{error}</div>}
    <Load state={state}><Table rows={state.data} columns={{
      Date: r => day(r.attendance_date), 'Check in': r => clock(r.check_in, timezone),
      'Check out': r => clock(r.check_out, timezone), Status: r => <Badge value={r.status} />,
    }} /></Load>
  </>
}
