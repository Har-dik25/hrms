import { useState } from 'react'
import { Download, Upload } from 'lucide-react'
import api from '../api/axios'
import { useData } from '../api/useData'
import { usePerson } from '../hooks/usePerson'
import { day, money, errorMessage } from '../utils/format'
import { Heading, Load, Table, PersonSelect } from '../components/ui/Records'
import Modal from '../components/ui/Modal'
import Badge from '../components/ui/Badge'

export default function Payroll() {
  const { id, select } = usePerson()
  const state = useData(id ? '/payroll/?employee_id=' + id : null)
  const [open, setOpen] = useState(false)
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  async function download() {
    setError('')
    try {
      const { data } = await api.post('/payroll/generate-report?employee_id=' + id, null, { responseType: 'blob' })
      const link = document.createElement('a')
      link.href = URL.createObjectURL(data)
      link.download = 'payroll-' + id + '.csv'
      link.click()
      setTimeout(() => URL.revokeObjectURL(link.href), 1000)
    } catch (err) { setError(errorMessage(err)) }
  }
  return <>
    <Heading title="Payroll"><PersonSelect value={id} onChange={value => {select(value); setStatus(''); setError('')}} />
      <button className="secondary" disabled={!id} onClick={() => setOpen(true)}><Upload />Upload proof</button>
      <button disabled={!state.data?.length} onClick={download}><Download />Export CSV</button>
    </Heading>
    {status && <p role="status">{status}</p>}{error && <div role="alert">{error}</div>}
    <Load state={state}><Table rows={state.data} empty="No payslips available" columns={{
      Month: 'month', Basic: r => money(r.basic_salary), Allowances: r => money(r.allowances),
      Deductions: r => money(r.deductions), 'Net pay': r => <strong>{money(r.net_pay)}</strong>,
      Paid: r => day(r.payment_date), Status: r => <Badge value={r.status} />,
    }} /></Load>
    {open && <Modal title="Upload proof" close={() => setOpen(false)} action="Upload" submit={async values => {
      const form = new FormData()
      form.append('file', values.file)
      await api.post('/payroll/submit-proofs?employee_id=' + id, form)
      setStatus('Proof uploaded.')
    }}><label>PDF · up to 5 MB<input type="file" name="file" accept="application/pdf" required /></label></Modal>}
  </>
}
