import { useState } from 'react'
import { Pencil, Plus } from 'lucide-react'
import api from '../api/axios'
import { useData } from '../api/useData'
import { usePerson } from '../hooks/usePerson'
import { day } from '../utils/format'
import { Heading, Load, Table, PersonSelect } from '../components/ui/Records'
import Modal from '../components/ui/Modal'
import Badge from '../components/ui/Badge'

export default function Performance({ learning = false }) {
  const { id, select } = usePerson()
  const path = learning ? '/training/' : '/performance/goals'
  const state = useData(id ? path + '?employee_id=' + id : null)
  const [edit, setEdit] = useState(null)
  const title = r => learning ? r.training_courses?.title : r.title
  return <>
    <Heading title={learning ? 'Learning' : 'Goals'}><PersonSelect value={id} onChange={select} />
      {!learning && <button disabled={!id} onClick={() => setEdit({})}><Plus />Add goal</button>}
    </Heading>
    <Load state={state}><Table rows={state.data} columns={{
      [learning ? 'Course' : 'Goal']: r => <div><strong>{title(r)}</strong><small>{learning ? r.training_courses?.description : r.description}</small></div>,
      ...(learning ? {Assigned: r => day(r.assigned_date)} : {Priority: 'priority', Due: r => day(r.due_date)}),
      Progress: r => <div className="progress"><progress max="100" value={r.progress_percent} />{r.progress_percent}%</div>,
      Status: r => <Badge value={r.status} />,
      Update: r => <button className="icon" title="Update progress" onClick={() => setEdit(r)}><Pencil /></button>,
    }} /></Load>
    {edit && <Modal title={edit.id ? 'Update progress' : 'Add goal'} close={() => setEdit(null)} submit={async values => {
      if (edit.id) await api.put(path.replace(/\/$/, '') + '/' + edit.id, values)
      else await api.post(path, { ...values, employee_id: id, due_date: values.due_date || null })
      state.reload()
    }}>
      {edit.id ? <><strong>{title(edit)}</strong><label>Progress (%)<input name="progress_percent" type="number" min="0" max="100" required defaultValue={edit.progress_percent} /></label></> :
      <><label>Title<input name="title" required /></label>
      <label>Description<textarea name="description" /></label>
      <label>Priority<select name="priority" defaultValue="Medium"><option>Low</option><option>Medium</option><option>High</option><option>Critical</option></select></label>
      <label>Due date<input type="date" name="due_date" /></label></>}
    </Modal>}
  </>
}
