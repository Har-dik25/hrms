import { NavLink } from 'react-router-dom'
import { LayoutDashboard, Users, Clock3, CalendarDays, Wallet, ReceiptText, Target, BriefcaseBusiness,
  GraduationCap, Laptop, Settings, LogOut, X } from 'lucide-react'
import { Brand } from './ui/Brand'
import { supabase } from '../api/supabase'

const groups = {
  Workspace: [['dashboard', 'Overview', LayoutDashboard], ['employees', 'People', Users],
    ['attendance', 'Attendance', Clock3], ['leave', 'Time off', CalendarDays]],
  Management: [['payroll', 'Payroll', Wallet], ['finance', 'Expenses', ReceiptText],
    ['assets', 'Assets', Laptop]],
  Growth: [['performance', 'Goals', Target], ['training', 'Learning', GraduationCap],
    ['recruitment', 'Recruitment', BriefcaseBusiness]],
}

export default function Sidebar({ open, admin, close }) {
  return <aside className={open ? 'open' : ''}>
    <div className="side-top"><Brand /><button aria-label="Close menu" className="icon mobile" onClick={close}><X /></button></div>
    <nav>{Object.entries(groups).map(([group, items]) => <section key={group}>
      <small>{group}</small>{items.map(([path, label, Icon]) =>
        !admin && ['recruitment', 'employees'].includes(path) ? null :
        <NavLink key={path} to={'/' + path} onClick={close}><Icon />{label}</NavLink>)}
    </section>)}</nav>
    <footer><NavLink to="/settings" onClick={close}><Settings />Settings</NavLink>
      <button onClick={() => supabase.auth.signOut({ scope: 'local' })}><LogOut />Sign out</button>
    </footer>
  </aside>
}
