import { Link, useOutletContext } from 'react-router-dom'
import { ArrowUpRight, CalendarDays, Clock3, Users, UserCheck, Target, Wallet } from 'lucide-react'
import { useData } from '../api/useData'
import { clock, day } from '../utils/format'
import { Load, Heading } from '../components/ui/Records'
import Badge from '../components/ui/Badge'

export default function Dashboard() {
  const { admin, name, timezone, person } = useOutletContext()
  const stats = useData('/dashboard/stats')
  const requests = useData('/leave/')
  const data = stats.data
  const today = data?.week.at(-1)
  const metrics = admin ? [
    [Users, 'Total employees', data?.total, 'employees'],
    [UserCheck, 'Active employees', data?.active, 'employees'],
    [Clock3, 'Checked in', today?.present, 'attendance'],
    [CalendarDays, 'On leave', today?.away, 'leave'],
  ] : [
    [Clock3, 'Check-in', clock(data?.check_in?.check_in, timezone), 'attendance'],
    [UserCheck, 'Check-out', clock(data?.check_in?.check_out, timezone), 'attendance'],
    [CalendarDays, 'Days present · 7d', data?.week.filter(d => d.present).length, 'attendance'],
    [CalendarDays, 'Days off · 7d', data?.week.filter(d => d.away).length, 'leave'],
  ]
  const max = Math.max(1, ...data?.week.flatMap(d => [d.present, d.away]) ?? [])
  return <>
    <Heading title={'Hello, ' + name.split(/[ @]/)[0]}>{day(data?.today, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</Heading>
    <Load state={stats}>
      <section className="metrics">{metrics.map(([Icon, title, value, to]) => <Link to={'/' + to} key={title}>
        <span><Icon />{title}</span><strong>{value}</strong>
      </Link>)}</section>
      <div className="dashboard">
        <section><div className="heading"><h2>Attendance</h2><small>Last 7 days</small></div>
          <div className="legend"><span>Present</span><span>On leave</span></div>
          <div className="chart">{data?.week.map(d => <div key={d.date}>
            <div className="bars">{['present', 'away'].map(k => <div key={k} style={{ height: 82 * d[k] / max + '%' }} title={day(d.date) + ': ' + d[k] + ' ' + k}>
              {d[k] > 0 && <span>{d[k]}</span>}</div>)}</div>
            <small>{day(d.date, {weekday:'short'})}</small>
          </div>)}</div>
        </section>
        <section><div className="heading"><h2>Recent time off</h2><Link to="/leave">View all<ArrowUpRight /></Link></div>
          <Load state={requests}>
            {requests.data?.slice(0, 4).map(row => <div className="item" key={row.request_id}>
              <div><strong>{admin ? person(row.emp_id) : row.leave_types?.name}</strong>
              <small>{day(row.from_date)} to {day(row.to_date)}</small></div>
              <Badge value={row.status} /></div>)}
            {!requests.data?.length && <div className="empty">No time off requested</div>}
          </Load>
        </section>
      </div>
    </Load>
    <h2>Quick access</h2><div className="shortcuts">
      {[[CalendarDays,'Time off','leave'],[Target,'Goals','performance'],[Wallet,'Payroll','payroll']].map(([Icon, label, to]) =>
        <Link key={to} to={'/' + to}><Icon />{label}<ArrowUpRight /></Link>)}
    </div>
  </>
}
