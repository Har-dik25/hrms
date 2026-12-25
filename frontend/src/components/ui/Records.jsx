import { useState } from 'react'
import { Inbox, RefreshCw, Search } from 'lucide-react'
import { useOutletContext } from 'react-router-dom'
import { fullName } from '../../utils/format'

export function Heading({ title, children }) {
  return <div className="heading"><h1>{title}</h1><div className="actions">{children}</div></div>
}

export function Load({ state, children }) {
  if (state.error) return <div className="empty"><div role="alert">{state.error}</div>
    <button className="secondary" onClick={state.reload}><RefreshCw />Try again</button></div>
  if (state.loading) return <div className="empty" role="status">Loading…</div>
  return children
}

export function Table({ columns, rows = [], empty = 'No records yet', searchable = false }) {
  const [query, setQuery] = useState('')
  const items = query ? rows.filter(row => JSON.stringify(Object.values(row)).toLowerCase().includes(query.toLowerCase().trim())) : rows
  return <>
    {searchable && <div className="search"><Search /><input type="search" aria-label="Search records" placeholder="Search records" value={query} onChange={e => setQuery(e.target.value)} /></div>}
    {items.length ? <div className="scroll"><table>
      <thead><tr>{Object.keys(columns).map(title => <th key={title}>{title}</th>)}</tr></thead>
      <tbody>{items.map(row => <tr key={row.id ?? row.request_id ?? row.attendance_id}>{Object.entries(columns).map(([title, render]) =>
        <td key={title}>{typeof render === 'function' ? render(row) : row[render] ?? '–'}</td>)}</tr>)}</tbody>
    </table></div> : <div className="empty"><Inbox />{query ? 'No matching records' : empty}</div>}
  </>
}

export function PersonSelect({ value, onChange }) {
  const { admin, employees } = useOutletContext()
  if (!admin) return null
  return <select aria-label="Employee" value={value ?? ''} onChange={e => onChange(Number(e.target.value))}>
    {!employees.length && <option value="">No employees</option>}
    {employees.map(p => <option key={p.id} value={p.id}>{fullName(p)} · #{p.id}</option>)}
  </select>
}
