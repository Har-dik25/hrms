import { useState } from 'react'
import { Navigate, useOutletContext } from 'react-router-dom'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import api from '../api/axios'
import { Heading, Table } from '../components/ui/Records'
import { day, fullName, initials } from '../utils/format'
import Badge from '../components/ui/Badge'
import Modal from '../components/ui/Modal'

export default function Employees() {
  const { admin, employees, refreshPeople, today } = useOutletContext()
  const [edit, setEdit] = useState(null)
  const [remove, setRemove] = useState(null)
  if (!admin) return <Navigate to="/settings" replace />
  async function submit(values) {
    values.auth_user_id ||= null
    values.joining_date ||= null
    if (edit.id) await api.put('/employees/' + edit.id, values)
    else await api.post('/employees/', values)
    refreshPeople()
  }
  return <>
    <Heading title="People"><button onClick={() => setEdit({})}><Plus />Add employee</button></Heading>
    <Table searchable rows={employees} columns={{
      Employee: p => <div className="person"><span className="avatar">{initials(fullName(p))}</span><div><strong>{fullName(p)}</strong><small>{p.email}</small></div></div>,
      ID: p => '#' + p.id, Department: 'department', Role: 'designation', Joined: p => day(p.joining_date),
      Status: p => <Badge value={p.status} />,
      Actions: p => <div className="actions"><button className="icon" title="Edit employee" onClick={() => setEdit(p)}><Pencil /></button>
        <button className="icon" title="Delete employee" onClick={() => setRemove(p)}><Trash2 /></button></div>,
    }} />
    {edit && <Modal title={edit.id ? 'Edit employee' : 'Add employee'} close={() => setEdit(null)} submit={submit}>
      <div className="pair"><label>First name<input required name="first_name" defaultValue={edit.first_name} /></label>
      <label>Last name<input required name="last_name" defaultValue={edit.last_name} /></label></div>
      <label>Work email<input required type="email" name="email" defaultValue={edit.email} /></label>
      <label>Supabase Auth user ID<input name="auth_user_id" defaultValue={edit.auth_user_id} /></label>
      <div className="pair"><label>Department<input name="department" defaultValue={edit.department} /></label>
      <label>Role<input name="designation" defaultValue={edit.designation} /></label></div>
      <label>Phone<input name="phone" type="tel" defaultValue={edit.phone} /></label>
      <div className="pair"><label>Joining date<input type="date" required name="joining_date" defaultValue={edit.joining_date ?? today} /></label>
      <label>Status<select name="status" defaultValue={edit.status}><option>Active</option><option>Inactive</option><option>On Leave</option></select></label></div>
    </Modal>}
    {remove && <Modal title="Delete employee?" close={() => setRemove(null)} action="Delete" danger
      submit={async () => { await api.delete('/employees/' + remove.id); refreshPeople() }}>
      <p>Delete {fullName(remove)}? This may also delete attendance and leave history. Set their status to Inactive to retain their records.</p>
    </Modal>}
  </>
}
