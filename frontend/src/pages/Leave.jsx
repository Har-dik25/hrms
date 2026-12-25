import { useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { Check, Plus, X } from 'lucide-react'
import api from '../api/axios'
import { useData } from '../api/useData'
import { day } from '../utils/format'
import { Heading, Load, Table } from '../components/ui/Records'
import Badge from '../components/ui/Badge'
import Modal from '../components/ui/Modal'

export default function Leave() {
  const { admin, employees, employee_id, today, person } = useOutletContext()
  const state = useData('/leave/')
  const types = useData('/leave/types')
  const balances = useData(employee_id ? '/leave/balances/' + employee_id : null)
  const [open, setOpen] = useState(false)
  const [review, setReview] = useState(null)
  const [start, setStart] = useState(today)
  return <>
    <Heading title="Time off"><button disabled={!employees.length} onClick={() => {setStart(today); setOpen(true)}}><Plus />Request time off</button></Heading>
    <Load state={balances}>{balances.data?.length > 0 && <div className="balances">
      {balances.data.map(b => <span key={b.balance_id}>{b.leave_types?.name}: <strong>{b.balance} days</strong></span>)}
    </div>}</Load>
    <Load state={state}><Table rows={state.data} searchable={admin} columns={{
      ...(admin && {Employee: r => person(r.emp_id)}), Type: r => r.leave_types?.name,
      From: r => day(r.from_date), To: r => day(r.to_date), Reason: 'reason', Status: r => <Badge value={r.status} />,
      ...(admin && {Review: r => r.status === 'Pending' && <div className="actions">
        <button className="icon" title="Approve" onClick={() => setReview({ r, status: 'Approved' })}><Check /></button>
        <button className="icon" title="Reject" onClick={() => setReview({ r, status: 'Rejected' })}><X /></button>
      </div>}),
    }} /></Load>
    {open && <Modal title="Request time off" close={() => setOpen(false)} action="Submit" submit={async values => {
      await api.post('/leave/apply', values)
      state.reload()
    }}>
      <label>Employee<select required name="emp_id" defaultValue={employee_id ?? employees[0]?.id}>{employees.map(p => <option key={p.id} value={p.id}>{person(p.id)}</option>)}</select></label>
      <Load state={types}><label>Leave type<select name="leave_type_id" required>
        {types.data?.map(t => <option key={t.leave_type_id} value={t.leave_type_id}>{t.name}</option>)}
      </select></label></Load>
      <div className="pair"><label>From<input name="from_date" type="date" required value={start} onChange={e => setStart(e.target.value)} /></label>
      <label>To<input name="to_date" type="date" required min={start} defaultValue={today} /></label></div>
      <label>Reason<textarea name="reason" /></label>
    </Modal>}
    {review && <Modal title="Review time off" close={() => setReview(null)} action={review.status === 'Approved' ? 'Approve' : 'Reject'} submit={async () => {
      await api.put('/leave/' + review.r.request_id + '/status', { status: review.status })
      state.reload()
      balances.reload()
    }}><p>{person(review.r.emp_id)} · {day(review.r.from_date)} to {day(review.r.to_date)}</p></Modal>}
  </>
}
