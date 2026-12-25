export function day(value, options = { day: 'numeric', month: 'short', year: 'numeric' }) {
  return value ? new Intl.DateTimeFormat('en-GB', options).format(new Date(value + 'T12:00:00')) : '–'
}

export function clock(value, timeZone) {
  return value ? new Intl.DateTimeFormat('en-US', { timeZone, hour: 'numeric', minute: '2-digit' }).format(new Date(value)) : '–'
}

export function money(value) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(value)
}

export function fullName(person) {
  return [person?.first_name, person?.last_name].filter(Boolean).join(' ') || person?.email || 'Unassigned'
}

export function initials(name) {
  return name.split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase()
}

export function errorMessage(error) {
  if (error.config?.url === '/session' && error.response?.status === 404) {
    return 'The HRMS API is missing its session endpoint. Please contact your administrator.'
  }
  const detail = error.response?.data?.detail
  if (Array.isArray(detail)) return detail.map(item => item.msg).join('. ')
  return typeof detail === 'string' ? detail : 'Could not reach the service. Please try again.'
}
