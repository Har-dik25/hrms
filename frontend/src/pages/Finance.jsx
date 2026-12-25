import { useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { Plus } from 'lucide-react'
import api from '../api/axios'
import { useData } from '../api/useData'
import { day, money } from '../utils/format'
import { Heading, Load, Table } from '../components/ui/Records'
import Modal from '../components/ui/Modal'
import Badge from '../components/ui/Badge'

export default function Finance() {
  const { today, employees, employee_id, admin, person } = useOutletContext()
  const state = useData('/finance/expenses')
  const [open, setOpen] = useState(false)
  return <>
    <Heading title="Expenses"><button disabled={!employees.length} onClick={() => setOpen(true)}><Plus />New claim</button></Heading>
    <Load state={state}><Table rows={state.data} searchable columns={{
      Date: r => day(r.claim_date), ...(admin && {Employee: r => person(r.employee_id)}),
      Category: 'category', Description: 'description', Amount: r => money(r.amount), Status: r => <Badge value={r.status} />,
    }} /></Load>
    {open && <Modal title="New expense claim" close={() => setOpen(false)} action="Submit claim" submit={async values => {
      await api.post('/finance/expenses', values)
      state.reload()
    }}>
      <label>Employee<select name="employee_id" defaultValue={employee_id ?? employees[0]?.id}>{employees.map(p => <option key={p.id} value={p.id}>{person(p.id)}</option>)}</select></label>
      <label>Category<select name="category">{['Travel','Meals','Internet','Office Supplies','Other'].map(c => <option key={c}>{c}</option>)}</select></label>
      <div className="pair"><label>Amount (INR)<input type="number" name="amount" min="0.01" step="0.01" required /></label>
      <label>Claim date<input type="date" name="claim_date" defaultValue={today} required /></label></div>
      <label>Description<textarea name="description" /></label>
    </Modal>}
  </>
}
