import { useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import api from '../api/axios'
import { useData } from '../api/useData'
import { Heading, Load, Table } from '../components/ui/Records'
import Modal from '../components/ui/Modal'
import Badge from '../components/ui/Badge'

export default function Assets() {
  const { employees, admin, person } = useOutletContext()
  const state = useData('/assets/')
  const [edit, setEdit] = useState(null)
  const [remove, setRemove] = useState(null)
  return <>
    <Heading title="Assets">{admin && <button onClick={() => setEdit({})}><Plus />Add asset</button>}</Heading>
    <Load state={state}><Table rows={state.data} searchable columns={{
      Asset: 'name', Category: 'category', Serial: 'serial_number', 'Assigned to': r => person(r.assigned_to),
      Status: r => <Badge value={r.status} />, ...(admin && {Actions: r => <div className="actions">
        <button className="icon" title="Edit asset" onClick={() => setEdit(r)}><Pencil /></button>
        <button className="icon" title="Delete asset" onClick={() => setRemove(r)}><Trash2 /></button></div>}),
    }} /></Load>
    {edit && <Modal title={edit.id ? 'Edit asset' : 'Add asset'} close={() => setEdit(null)} submit={async values => {
      values.assigned_to ||= null
      values.purchase_date ||= null
      values.serial_number ||= null
      if (values.assigned_to) values.status = 'Assigned'
      if (edit.id) await api.put('/assets/' + edit.id, values)
      else await api.post('/assets/', values)
      state.reload()
    }}>
      <label>Asset name<input required name="name" defaultValue={edit.name} /></label>
      <label>Category<select name="category" defaultValue={edit.category}>{['Laptop','Monitor','Phone','Accessory','Furniture','Other'].map(c => <option key={c}>{c}</option>)}</select></label>
      <label>Serial number<input name="serial_number" defaultValue={edit.serial_number} /></label>
      <label>Purchase date<input name="purchase_date" type="date" defaultValue={edit.purchase_date} /></label>
      <label>Assigned to<select name="assigned_to" defaultValue={edit.assigned_to ?? ''}>
        <option value="">Unassigned</option>{employees.map(p => <option key={p.id} value={p.id}>{person(p.id)}</option>)}
      </select></label>
      <label>Status when unassigned<select name="status" defaultValue={edit.status === 'Assigned' ? 'Available' : edit.status}>
        <option>Available</option><option>Maintenance</option><option>Retired</option></select></label>
    </Modal>}
    {remove && <Modal title="Delete asset?" close={() => setRemove(null)} action="Delete" danger submit={async () => {
      await api.delete('/assets/' + remove.id)
      state.reload()
    }}>{remove.name}</Modal>}
  </>
}
