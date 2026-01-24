import { test, expect } from '@playwright/test'

test.describe('Autenticação', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test.describe('Sign Up (Cadastro)', () => {
    test('deve permitir criar nova conta com sucesso', async ({ page }) => {
      const timestamp = Date.now()
      const email = `test${timestamp}@example.com`
      const password = 'Password123!'
      const name = 'Test User'

      await expect(page).toHaveURL(/\/signin/)

      await page.click('text=Sign Up')
      await expect(page).toHaveURL(/\/signup/)

      await page.fill('input[name="name"]', name)
      await page.fill('input[type="email"]', email)
      await page.fill('input[type="password"]', password)

      await page.click('button[type="submit"]')

      await expect(page).toHaveURL(/\/dashboard/, { timeout: 10000 })
      await expect(page.locator('h1')).toContainText('Dashboard')
      await expect(page.locator('text=Welcome back')).toBeVisible()
    })

    test('deve validar campo nome obrigatório', async ({ page }) => {
      await page.goto('/signup')

      const email = `test${Date.now()}@example.com`
      const password = 'Password123!'

      await page.fill('input[type="email"]', email)
      await page.fill('input[type="password"]', password)

      await page.click('button[type="submit"]')

      const nameInput = page.locator('input[name="name"]')
      const validationMessage = await nameInput.evaluate((el: HTMLInputElement) => 
        el.validationMessage
      )
      expect(validationMessage).toBeTruthy()
    })

    test('deve validar email obrigatório', async ({ page }) => {
      await page.goto('/signup')

      await page.fill('input[name="name"]', 'Test User')
      await page.fill('input[type="password"]', 'Password123!')

      await page.click('button[type="submit"]')

      const emailInput = page.locator('input[type="email"]')
      const validationMessage = await emailInput.evaluate((el: HTMLInputElement) => 
        el.validationMessage
      )
      expect(validationMessage).toBeTruthy()
    })

    test('deve validar senha mínima de 8 caracteres', async ({ page }) => {
      await page.goto('/signup')

      await page.fill('input[name="name"]', 'Test User')
      await page.fill('input[type="email"]', `test${Date.now()}@example.com`)
      await page.fill('input[type="password"]', '123') // Senha curta

      await page.click('button[type="submit"]')

      const passwordInput = page.locator('input[type="password"]')
      const validationMessage = await passwordInput.evaluate((el: HTMLInputElement) => 
        el.validationMessage
      )
      expect(validationMessage).toBeTruthy()
    })

    test('deve mostrar erro ao tentar criar conta com email existente', async ({ page }) => {
      const email = 'duplicate@example.com'
      const password = 'Password123!'
      const name = 'Test User'

      await page.goto('/signup')
      await page.fill('input[name="name"]', name)
      await page.fill('input[type="email"]', email)
      await page.fill('input[type="password"]', password)
      await page.click('button[type="submit"]')
      
      await page.waitForURL(/\/dashboard/, { timeout: 10000 })

      await page.click('text=Logout')
      await page.waitForURL(/\/signin/)

      await page.click('text=Sign Up')
      await page.fill('input[name="name"]', name)
      await page.fill('input[type="email"]', email)
      await page.fill('input[type="password"]', password)
      await page.click('button[type="submit"]')

      await expect(page.locator('text=/error|exists|already/i')).toBeVisible({ timeout: 5000 })
    })
  })

  test.describe('Sign In (Login)', () => {
    test('deve fazer login com credenciais válidas', async ({ page }) => {
      const timestamp = Date.now()
      const email = `signin${timestamp}@example.com`
      const password = 'Password123!'
      const name = 'Sign In User'

      await page.goto('/signup')
      await page.fill('input[name="name"]', name)
      await page.fill('input[type="email"]', email)
      await page.fill('input[type="password"]', password)
      await page.click('button[type="submit"]')
      await page.waitForURL(/\/dashboard/)

      await page.click('text=Logout')
      await page.waitForURL(/\/signin/)

      await page.fill('input[type="email"]', email)
      await page.fill('input[type="password"]', password)
      await page.click('button[type="submit"]')

      await expect(page).toHaveURL(/\/dashboard/, { timeout: 10000 })
      await expect(page.locator('text=Welcome back')).toBeVisible()
    })

    test('deve mostrar erro com senha incorreta', async ({ page }) => {
      const timestamp = Date.now()
      const email = `wrongpass${timestamp}@example.com`
      const password = 'CorrectPassword123!'

      await page.goto('/signup')
      await page.fill('input[name="name"]', 'Test User')
      await page.fill('input[type="email"]', email)
      await page.fill('input[type="password"]', password)
      await page.click('button[type="submit"]')
      await page.waitForURL(/\/dashboard/)

      await page.click('text=Logout')
      await page.waitForURL(/\/signin/)

      await page.fill('input[type="email"]', email)
      await page.fill('input[type="password"]', 'WrongPassword123!')
      await page.click('button[type="submit"]')

      await expect(page.locator('text=/error|invalid|incorrect/i')).toBeVisible({ timeout: 5000 })
    })

    test('deve mostrar erro com email não cadastrado', async ({ page }) => {
      await page.goto('/signin')

      await page.fill('input[type="email"]', 'naoexiste@example.com')
      await page.fill('input[type="password"]', 'SenhaQualquer123!')
      await page.click('button[type="submit"]')

      await expect(page.locator('text=/error|not found|invalid/i')).toBeVisible({ timeout: 5000 })
    })

    test('deve validar campos obrigatórios', async ({ page }) => {
      await page.goto('/signin')

      await page.click('button[type="submit"]')

      const emailInput = page.locator('input[type="email"]')
      const validationMessage = await emailInput.evaluate((el: HTMLInputElement) => 
        el.validationMessage
      )
      expect(validationMessage).toBeTruthy()
    })
  })

  test.describe('Logout', () => {
    test('deve fazer logout com sucesso', async ({ page }) => {
      const timestamp = Date.now()
      const email = `logout${timestamp}@example.com`
      const password = 'Password123!'

      await page.goto('/signup')
      await page.fill('input[name="name"]', 'Logout User')
      await page.fill('input[type="email"]', email)
      await page.fill('input[type="password"]', password)
      await page.click('button[type="submit"]')
      await page.waitForURL(/\/dashboard/)

      await expect(page.locator('text=Dashboard')).toBeVisible()

      await page.click('text=Logout')

      await expect(page).toHaveURL(/\/signin/, { timeout: 5000 })
    })

    test('após logout não deve acessar páginas protegidas', async ({ page }) => {
      const timestamp = Date.now()
      const email = `protected${timestamp}@example.com`
      const password = 'Password123!'

      await page.goto('/signup')
      await page.fill('input[name="name"]', 'Protected User')
      await page.fill('input[type="email"]', email)
      await page.fill('input[type="password"]', password)
      await page.click('button[type="submit"]')
      await page.waitForURL(/\/dashboard/)

      await page.click('text=Logout')
      await page.waitForURL(/\/signin/)

      await page.goto('/dashboard')

      await expect(page).toHaveURL(/\/signin/, { timeout: 5000 })
    })
  })

  test.describe('Proteção de Rotas', () => {
    test('usuário não autenticado deve ser redirecionado para signin', async ({ page }) => {
      await page.goto('/dashboard')
      await expect(page).toHaveURL(/\/signin/, { timeout: 5000 })
    })

    test('não deve acessar /dashboard/tasks sem autenticação', async ({ page }) => {
      await page.goto('/dashboard/tasks')
      await expect(page).toHaveURL(/\/signin/, { timeout: 5000 })
    })

    test('não deve acessar /dashboard/users sem autenticação', async ({ page }) => {
      await page.goto('/dashboard/users')
      await expect(page).toHaveURL(/\/signin/, { timeout: 5000 })
    })

    test('página raiz (/) deve redirecionar usuário não autenticado', async ({ page }) => {
      await page.goto('/')
      await expect(page).toHaveURL(/\/signin/, { timeout: 5000 })
    })

    test('usuário autenticado deve acessar dashboard', async ({ page }) => {
      const timestamp = Date.now()
      const email = `access${timestamp}@example.com`
      const password = 'Password123!'

      await page.goto('/signup')
      await page.fill('input[name="name"]', 'Access User')
      await page.fill('input[type="email"]', email)
      await page.fill('input[type="password"]', password)
      await page.click('button[type="submit"]')
      
      await expect(page).toHaveURL(/\/dashboard/)
      await expect(page.locator('text=Dashboard')).toBeVisible()
    })
  })

  test.describe('Persistência de Sessão', () => {
    test('sessão deve persistir após reload', async ({ page }) => {
      const timestamp = Date.now()
      const email = `persist${timestamp}@example.com`
      const password = 'Password123!'

      await page.goto('/signup')
      await page.fill('input[name="name"]', 'Persist User')
      await page.fill('input[type="email"]', email)
      await page.fill('input[type="password"]', password)
      await page.click('button[type="submit"]')
      await page.waitForURL(/\/dashboard/)

      await page.reload()

      await expect(page).toHaveURL(/\/dashboard/)
      await expect(page.locator('text=Dashboard')).toBeVisible()
    })

    test('sessão deve persistir entre navegações', async ({ page }) => {
      const timestamp = Date.now()
      const email = `nav${timestamp}@example.com`
      const password = 'Password123!'

      await page.goto('/signup')
      await page.fill('input[name="name"]', 'Nav User')
      await page.fill('input[type="email"]', email)
      await page.fill('input[type="password"]', password)
      await page.click('button[type="submit"]')
      await page.waitForURL(/\/dashboard/)

      await page.click('text=Tasks')
      await expect(page).toHaveURL(/\/dashboard\/tasks/)

      await page.click('text=Users')
      await expect(page).toHaveURL(/\/dashboard\/users/)

      await page.click('text=Dashboard')
      await expect(page).toHaveURL(/dashboard$/)

      await expect(page.locator('text=Logout')).toBeVisible()
    })
  })
})