import { Link } from 'react-router-dom'
import { Menu } from 'lucide-react'
import { initials } from '../utils/format'

export default function Navbar({ menu, name, admin }) {
  return <header>
    <button className="icon mobile" aria-label="Open navigation" onClick={menu}><Menu /></button>
    <span>People workspace</span>
    <Link className="account" to="/settings">
      <div><strong>{name}</strong><small>{admin ? 'Administrator' : 'Employee'}</small></div>
      <span className="avatar">{initials(name)}</span>
    </Link>
  </header>
}
