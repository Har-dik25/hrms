import { useState } from 'react'
import { useOutletContext } from 'react-router-dom'

export function usePerson() {
  const { employee_id, employees } = useOutletContext()
  const [selected, select] = useState(null)
  const id = employees.find(p => p.id === (selected ?? employee_id))?.id ?? employees[0]?.id
  return { id, select }
}
