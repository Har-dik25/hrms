import { useState } from 'react'
import { Navigate, useNavigate, useOutletContext, useParams } from 'react-router-dom'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import api from '../api/axios'
import { useData } from '../api/useData'
import { Heading, Load, Table } from '../components/ui/Records'
import Modal from '../components/ui/Modal'
import Badge from '../components/ui/Badge'

export default function Recruitment() {
  const { admin } = useOutletContext()
  const navigate = useNavigate()
  const { id } = useParams()
  const state = useData(admin ? '/recruitment/candidates' : null)
  const [remove, setRemove] = useState(null)
  const edit = id === 'new' ? {} : state.data?.find(r => r.id === id)
  if (!admin) return <Navigate to="/dashboard" replace />
  return <>
    <Heading title="Recruitment"><button onClick={() => navigate('/recruitment/new')}><Plus />Add candidate</button></Heading>
    <Load state={state}>
      {id && !edit && <div role="alert">Candidate not found</div>}
      <Table rows={state.data} searchable columns={{
        Name: 'full_name', Role: 'role', Email: 'email', Rating: r => r.rating + '/5',
        Stage: r => <Badge value={r.status} />,
        Actions: r => <div className="actions"><button className="icon" title="Edit candidate" onClick={() => navigate('/recruitment/' + r.id)}><Pencil /></button>
        <button className="icon" title="Delete candidate" onClick={() => setRemove(r)}><Trash2 /></button></div>,
      }} />
    </Load>
    {edit && <Modal title={edit.id ? 'Edit candidate' : 'Add candidate'} close={() => navigate('/recruitment')} submit={async values => {
      values.resume_url ||= null
      if (edit.id) await api.put('/recruitment/candidates/' + edit.id, values)
      else await api.post('/recruitment/candidates', values)
      state.reload()
    }}>
      <label>Full name<input required name="full_name" defaultValue={edit.full_name} /></label>
      <label>Email<input required name="email" type="email" defaultValue={edit.email} /></label>
      <label>Role<input required name="role" defaultValue={edit.role} /></label>
      <label>Resume URL<input name="resume_url" type="url" defaultValue={edit.resume_url} /></label>
      <div className="pair"><label>Stage<select name="status" defaultValue={edit.status}>{['Applied','Interview','Offer','Hired','Rejected'].map(s => <option key={s}>{s}</option>)}</select></label>
      <label>Rating<input type="number" required name="rating" min="0" max="5" defaultValue={edit.rating ?? 0} /></label></div>
    </Modal>}
    {remove && <Modal title="Delete candidate?" close={() => setRemove(null)} danger action="Delete" submit={async () => {
      await api.delete('/recruitment/candidates/' + remove.id)
      state.reload()
    }}>{remove.full_name}</Modal>}
  </>
}
