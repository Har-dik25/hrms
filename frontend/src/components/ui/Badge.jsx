export default function Badge({ value }) {
  const tone = ['Active', 'Approved', 'Completed', 'Present', 'Paid', 'Hired', 'Available'].includes(value) ? 'green'
    : ['Rejected', 'Inactive', 'Retired', 'Cancelled'].includes(value) ? 'red'
    : ['Pending', 'Draft', 'Maintenance', 'On Leave'].includes(value) ? 'amber' : 'blue'
  return <span className={'badge ' + tone}>{value ?? 'Unknown'}</span>
}
