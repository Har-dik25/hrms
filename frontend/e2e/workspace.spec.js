import { expect, test } from '@playwright/test'

async function signIn(page, admin) {
  const person = {id: 42, first_name: 'Jamie', last_name: 'Cole', email: 'jamie@example.org', status: 'Active'}
  const week = Array.from({length: 7}, (_, i) => ({date: '2026-04-0' + (i + 1), present: i % 4, away: i % 2}))
  await page.route('https://testing.supabase.co/**', route => route.fulfill({json: {
    access_token: 'test-session', refresh_token: 'test-refresh', expires_in: 3600,
    token_type: 'bearer', user: {id: 'test-user', email: person.email, app_metadata: {}, user_metadata: {}},
  }}))
  await page.route('**/api/**', route => {
    const request = route.request()
    const path = new URL(request.url()).pathname
    if (!path.startsWith('/api/')) return route.continue()
    expect(request.headers().authorization).toBe('Bearer test-session')
    const responses = {
      '/api/session': {admin, employee_id: 42, today: '2026-04-07', timezone: 'Asia/Kolkata'},
      '/api/employees/': [person], '/api/dashboard/stats': {week, total: 12, active: 8, today: '2026-04-07'},
      '/api/leave/': [{emp_id:42,request_id:3,from_date:'2026-04-08',to_date:'2026-04-09',status:'Pending',leave_types:{name:'Sick Leave'}}],
    }
    return route.fulfill({json: responses[path] ?? []})
  })
  await page.goto('/login')
  await page.getByLabel('Work email').fill(person.email)
  await page.getByLabel('Password', {exact:true}).fill('test-only-password')
  await page.getByRole('button',{name:'Sign in'}).click()
  await expect(page.getByText('Hello, Jamie')).toBeVisible()
}

test('desktop administrator workspace and employee dialog', async ({ page }) => {
  await signIn(page, true)
  await expect(page.getByText('Total employees')).toBeVisible()
  await page.screenshot({path:'test-results/dashboard.png'})
  await page.getByRole('link', {name:'People', exact:true}).click()
  await page.getByRole('button',{name:'Add employee'}).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.getByRole('button',{name:'Cancel'}).click()
  for (const label of ['Attendance','Time off','Expenses','Assets','Goals','Learning','Recruitment','Settings']) {
    await page.locator('aside').getByRole('link',{name:label}).click()
    await expect(page.getByRole('heading', {level:1, name:label})).toBeVisible()
  }
})

test('mobile employee sees personal payroll and no admin links', async ({ page }) => {
  await page.setViewportSize({width:390,height:844})
  await signIn(page, false)
  await expect(page.getByText('Total employees')).toHaveCount(0)
  await expect(page.getByText('Check-in', {exact:true})).toBeVisible()
  await page.screenshot({path:'test-results/mobile.png',fullPage:true})
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
  await page.getByRole('button',{name:'Open navigation'}).click()
  await expect(page.getByRole('link',{name:'Recruitment'})).toHaveCount(0)
  const request = page.waitForRequest('**/api/payroll/?employee_id=42')
  await page.locator('aside').getByRole('link',{name:'Payroll'}).click()
  await request
  await expect(page.getByText('No payslips available')).toBeVisible()
})

test('password reset and login error', async ({ page }) => {
  await page.route('https://testing.supabase.co/**', route => route.fulfill({status:400,json:{message:'Invalid login credentials'}}))
  await page.goto('/login')
  await page.screenshot({path:'test-results/login.png'})
  await page.getByRole('button',{name:'Forgot password?'}).click()
  await expect(page.getByRole('button',{name:'Send reset link'})).toBeVisible()
  await page.getByRole('link',{name:'Back to sign in'}).click()
  await page.getByLabel('Work email').fill('test@example.org')
  await page.getByLabel('Password',{exact:true}).fill('test')
  await page.getByRole('button',{name:'Sign in'}).click()
  await expect(page.getByRole('alert')).toHaveText('Invalid login credentials')
})

test('unreachable auth service does not report a bad password', async ({ page }) => {
  await page.route('https://testing.supabase.co/**', route => route.abort('namenotresolved'))
  await page.goto('/login')
  await page.getByLabel('Work email').fill('test@example.org')
  await page.getByLabel('Password',{exact:true}).fill('test')
  await page.getByRole('button',{name:'Sign in'}).click()
  await expect(page.getByRole('alert')).toContainText('sign-in service is unreachable')
  await expect(page.getByRole('button',{name:'Sign in'})).toBeEnabled()
})
