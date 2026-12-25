import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { useData } from '../api/useData'
import { supabase } from '../api/supabase'
import { useSession } from '../context/session'
import { fullName } from '../utils/format'
import Sidebar from '../components/Sidebar'
import Navbar from '../components/Navbar'
import { Load } from '../components/ui/Records'

export default function MainLayout() {
  const { user } = useSession()
  const session = useData('/session')
  const people = useData(session.data ? '/employees/' : null)
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  if (!session.data || !people.data) return <div className="center">
    <Load state={session}><Load state={people} /></Load>
    <button className="secondary" onClick={() => supabase.auth.signOut({ scope: 'local' })}>Sign out</button>
  </div>
  const employees = people.data
  const profile = employees.find(p => p.id === session.data.employee_id)
  const name = fullName(profile ?? user)
  const context = { ...session.data, employees, profile, name, refreshPeople: people.reload,
    person: id => fullName(employees.find(p => p.id === id)) }
  return <div className="shell">
    {open && <button className="overlay" aria-label="Close navigation" onClick={() => setOpen(false)} />}
    <Sidebar open={open} admin={context.admin} close={() => setOpen(false)} />
    <div className="workspace">
      <Navbar name={name} menu={() => setOpen(true)} admin={context.admin} />
      <main key={pathname}><Outlet context={context} /></main>
    </div>
  </div>
}
