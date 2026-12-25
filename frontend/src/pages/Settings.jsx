import { useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { Pencil } from 'lucide-react'
import { useSession } from '../context/session'
import api from '../api/axios'
import Modal from '../components/ui/Modal'
import { Heading } from '../components/ui/Records'
import { day, initials } from '../utils/format'

export default function Settings() {
  const { profile, name, admin, refreshPeople, timezone } = useOutletContext()
  const { user } = useSession()
  const [open, setOpen] = useState(false)
  return <>
    <Heading title="Settings">{profile && <button onClick={() => setOpen(true)}><Pencil />Edit phone</button>}</Heading>
    <div className="person"><span className="avatar">{initials(name)}</span><div><h2>{name}</h2><small>{admin ? 'Administrator' : 'Employee'}</small></div></div>
    <dl>{Object.entries({Email: user.email, Phone: profile?.phone, Department: profile?.department,
      Role: profile?.designation, Joined: day(profile?.joining_date), 'Work timezone': timezone}).map(([key, value]) =>
      <div key={key}><dt>{key}</dt><dd>{value || '–'}</dd></div>)}</dl>
    {open && <Modal title="Edit phone" close={() => setOpen(false)} submit={async values => {
      await api.patch('/employees/me', values)
      refreshPeople()
    }}><label>Phone<input name="phone" type="tel" maxLength={40} defaultValue={profile?.phone} /></label></Modal>}
  </>
}
