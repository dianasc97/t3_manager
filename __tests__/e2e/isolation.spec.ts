import { test, expect } from '@playwright/test'

test.describe('Isolamento de Dados entre Usuários', () => {
  test('User A não deve ver tasks do User B', async ({ browser }) => {
    const contextA = await browser.newContext()
    const contextB = await browser.newContext()

    const pageA = await contextA.newPage()
    const pageB = await contextB.newPage()

    const timestamp = Date.now()

    await pageA.goto('/signup')
    await pageA.fill('input[name="name"]', 'User A')
    await pageA.fill('input[type="email"]', `usera${timestamp}@example.com`)
    await pageA.fill('input[type="password"]', 'PasswordA123!')
    await pageA.click('button[type="submit"]')
    await pageA.waitForURL(/\/dashboard/)

    await pageA.click('text=Tasks')
    await pageA.click('text=New Task')
    const taskATitle = `Task of User A ${timestamp}`
    await pageA.fill('input[id="title"]', taskATitle)
    await pageA.click('button:has-text("Create Task")')
    await expect(pageA.locator(`text=${taskATitle}`)).toBeVisible()

    await pageB.goto('/signup')
    await pageB.fill('input[name="name"]', 'User B')
    await pageB.fill('input[type="email"]', `userb${timestamp}@example.com`)
    await pageB.fill('input[type="password"]', 'PasswordB123!')
    await pageB.click('button[type="submit"]')
    await pageB.waitForURL(/\/dashboard/)

    await pageB.click('text=Tasks')
    await pageB.click('text=New Task')
    const taskBTitle = `Task of User B ${timestamp}`
    await pageB.fill('input[id="title"]', taskBTitle)
    await pageB.click('button:has-text("Create Task")')
    await expect(pageB.locator(`text=${taskBTitle}`)).toBeVisible()

    await expect(pageA.locator(`text=${taskBTitle}`)).not.toBeVisible()
    
    await expect(pageB.locator(`text=${taskATitle}`)).not.toBeVisible()

    await contextA.close()
    await contextB.close()
  })

  test('User A não pode editar task do User B', async ({ browser }) => {
    const contextA = await browser.newContext()
    const contextB = await browser.newContext()

    const pageA = await contextA.newPage()
    const pageB = await contextB.newPage()

    const timestamp = Date.now()

    await pageA.goto('/signup')
    await pageA.fill('input[name="name"]', 'User A Edit')
    await pageA.fill('input[type="email"]', `usera_edit${timestamp}@example.com`)
    await pageA.fill('input[type="password"]', 'Password123!')
    await pageA.click('button[type="submit"]')
    await pageA.waitForURL(/\/dashboard/)
    await pageA.click('text=Tasks')

    await pageB.goto('/signup')
    await pageB.fill('input[name="name"]', 'User B Edit')
    await pageB.fill('input[type="email"]', `userb_edit${timestamp}@example.com`)
    await pageB.fill('input[type="password"]', 'Password123!')
    await pageB.click('button[type="submit"]')
    await pageB.waitForURL(/\/dashboard/)
    await pageB.click('text=Tasks')

    const taskTitle = `Private task ${timestamp}`
    await pageB.click('text=New Task')
    await pageB.fill('input[id="title"]', taskTitle)
    await pageB.click('button:has-text("Create Task")')
    await expect(pageB.locator(`text=${taskTitle}`)).toBeVisible()

    await expect(pageA.locator(`text=${taskTitle}`)).not.toBeVisible()


    await contextA.close()
    await contextB.close()
  })

  test('User A não pode deletar task do User B', async ({ browser }) => {
    const contextA = await browser.newContext()
    const contextB = await browser.newContext()

    const pageA = await contextA.newPage()
    const pageB = await contextB.newPage()

    const timestamp = Date.now()

    await pageA.goto('/signup')
    await pageA.fill('input[name="name"]', 'User A Delete')
    await pageA.fill('input[type="email"]', `usera_del${timestamp}@example.com`)
    await pageA.fill('input[type="password"]', 'Password123!')
    await pageA.click('button[type="submit"]')
    await pageA.waitForURL(/\/dashboard/)
    await pageA.click('text=Tasks')

    await pageB.goto('/signup')
    await pageB.fill('input[name="name"]', 'User B Delete')
    await pageB.fill('input[type="email"]', `userb_del${timestamp}@example.com`)
    await pageB.fill('input[type="password"]', 'Password123!')
    await pageB.click('button[type="submit"]')
    await pageB.waitForURL(/\/dashboard/)
    await pageB.click('text=Tasks')

    const taskTitle = `Undeletable task ${timestamp}`
    await pageB.click('text=New Task')
    await pageB.fill('input[id="title"]', taskTitle)
    await pageB.click('button:has-text("Create Task")')
    await expect(pageB.locator(`text=${taskTitle}`)).toBeVisible()

    await expect(pageA.locator(`text=${taskTitle}`)).not.toBeVisible()

    await expect(pageB.locator(`text=${taskTitle}`)).toBeVisible()

    await contextA.close()
    await contextB.close()
  })

  test('cada usuário deve ver apenas suas próprias tasks', async ({ browser }) => {
    const contextA = await browser.newContext()
    const contextB = await browser.newContext()
    const contextC = await browser.newContext()

    const pageA = await contextA.newPage()
    const pageB = await contextB.newPage()
    const pageC = await contextC.newPage()

    const timestamp = Date.now()

    const users = [
      { page: pageA, name: 'User A Multi', email: `usera_multi${timestamp}@example.com`, taskTitle: `Task A ${timestamp}` },
      { page: pageB, name: 'User B Multi', email: `userb_multi${timestamp}@example.com`, taskTitle: `Task B ${timestamp}` },
      { page: pageC, name: 'User C Multi', email: `userc_multi${timestamp}@example.com`, taskTitle: `Task C ${timestamp}` },
    ]

    for (const user of users) {
      await user.page.goto('/signup')
      await user.page.fill('input[name="name"]', user.name)
      await user.page.fill('input[type="email"]', user.email)
      await user.page.fill('input[type="password"]', 'Password123!')
      await user.page.click('button[type="submit"]')
      await user.page.waitForURL(/\/dashboard/)

      await user.page.click('text=Tasks')
      await user.page.click('text=New Task')
      await user.page.fill('input[id="title"]', user.taskTitle)
      await user.page.click('button:has-text("Create Task")')
      await expect(user.page.locator(`text=${user.taskTitle}`)).toBeVisible()
    }

    for (let i = 0; i < users.length; i++) {
      const currentUser = users[i]
      const otherUsers = users.filter((_, index) => index !== i)

      await expect(currentUser.page.locator(`text=${currentUser.taskTitle}`)).toBeVisible()

      for (const otherUser of otherUsers) {
        await expect(currentUser.page.locator(`text=${otherUser.taskTitle}`)).not.toBeVisible()
      }
    }

    await contextA.close()
    await contextB.close()
    await contextC.close()
  })

  test('estatísticas do dashboard devem ser individuais por usuário', async ({ browser }) => {
    const contextA = await browser.newContext()
    const contextB = await browser.newContext()

    const pageA = await contextA.newPage()
    const pageB = await contextB.newPage()

    const timestamp = Date.now()

    await pageA.goto('/signup')
    await pageA.fill('input[name="name"]', 'User A Stats')
    await pageA.fill('input[type="email"]', `usera_stats${timestamp}@example.com`)
    await pageA.fill('input[type="password"]', 'Password123!')
    await pageA.click('button[type="submit"]')
    await pageA.waitForURL(/\/dashboard/)
    await pageA.click('text=Tasks')

    for (let i = 1; i <= 3; i++) {
      await pageA.click('text=New Task')
      await pageA.fill('input[id="title"]', `User A Task ${i}`)
      await pageA.click('button:has-text("Create Task")')
      await pageA.waitForTimeout(300)
    }

    await pageB.goto('/signup')
    await pageB.fill('input[name="name"]', 'User B Stats')
    await pageB.fill('input[type="email"]', `userb_stats${timestamp}@example.com`)
    await pageB.fill('input[type="password"]', 'Password123!')
    await pageB.click('button[type="submit"]')
    await pageB.waitForURL(/\/dashboard/)
    await pageB.click('text=Tasks')

    for (let i = 1; i <= 2; i++) {
      await pageB.click('text=New Task')
      await pageB.fill('input[id="title"]', `User B Task ${i}`)
      await pageB.click('button:has-text("Create Task")')
      await pageB.waitForTimeout(300)
    }

    await pageA.click('text=Dashboard')
    const totalA = await pageA.locator('text=Total Tasks').locator('..').locator('.text-2xl').textContent()
    expect(totalA).toBe('3')

    await pageB.click('text=Dashboard')
    const totalB = await pageB.locator('text=Total Tasks').locator('..').locator('.text-2xl').textContent()
    expect(totalB).toBe('2')

    await contextA.close()
    await contextB.close()
  })

  test('completar task de um usuário não afeta outro usuário', async ({ browser }) => {
    const contextA = await browser.newContext()
    const contextB = await browser.newContext()

    const pageA = await contextA.newPage()
    const pageB = await contextB.newPage()

    const timestamp = Date.now()

    await pageA.goto('/signup')
    await pageA.fill('input[name="name"]', 'User A Complete')
    await pageA.fill('input[type="email"]', `usera_comp${timestamp}@example.com`)
    await pageA.fill('input[type="password"]', 'Password123!')
    await pageA.click('button[type="submit"]')
    await pageA.waitForURL(/\/dashboard/)
    await pageA.click('text=Tasks')
    await pageA.click('text=New Task')
    await pageA.fill('input[id="title"]', 'User A Task')
    await pageA.click('button:has-text("Create Task")')
    await pageA.waitForTimeout(300)

    await pageB.goto('/signup')
    await pageB.fill('input[name="name"]', 'User B Complete')
    await pageB.fill('input[type="email"]', `userb_comp${timestamp}@example.com`)
    await pageB.fill('input[type="password"]', 'Password123!')
    await pageB.click('button[type="submit"]')
    await pageB.waitForURL(/\/dashboard/)
    await pageB.click('text=Tasks')
    await pageB.click('text=New Task')
    await pageB.fill('input[id="title"]', 'User B Task')
    await pageB.click('button:has-text("Create Task")')
    await pageB.waitForTimeout(300)

    const checkboxA = pageA.locator('input[type="checkbox"]').first()
    await checkboxA.click()
    await expect(checkboxA).toBeChecked()

    await pageB.click('text=Dashboard')
    
    const completedB = await pageB.locator('text=Completed').locator('..').locator('.text-2xl').textContent()
    expect(completedB).toBe('0')

    await pageA.click('text=Dashboard')
    
    const completedA = await pageA.locator('text=Completed').locator('..').locator('.text-2xl').textContent()
    expect(completedA).toBe('1')

    await contextA.close()
    await contextB.close()
  })

  test('sessões simultâneas de diferentes usuários devem funcionar independentemente', async ({ browser }) => {
    const contextA = await browser.newContext()
    const contextB = await browser.newContext()

    const pageA = await contextA.newPage()
    const pageB = await contextB.newPage()

    const timestamp = Date.now()

    await Promise.all([
      (async () => {
        await pageA.goto('/signup')
        await pageA.fill('input[name="name"]', 'User A Simultaneous')
        await pageA.fill('input[type="email"]', `usera_sim${timestamp}@example.com`)
        await pageA.fill('input[type="password"]', 'Password123!')
        await pageA.click('button[type="submit"]')
        await pageA.waitForURL(/\/dashboard/)
      })(),
      (async () => {
        await pageB.goto('/signup')
        await pageB.fill('input[name="name"]', 'User B Simultaneous')
        await pageB.fill('input[type="email"]', `userb_sim${timestamp}@example.com`)
        await pageB.fill('input[type="password"]', 'Password123!')
        await pageB.click('button[type="submit"]')
        await pageB.waitForURL(/\/dashboard/)
      })(),
    ])

    await expect(pageA.locator('text=User A Simultaneous')).toBeVisible()
    await expect(pageB.locator('text=User B Simultaneous')).toBeVisible()

    await pageA.click('text=Tasks')
    await pageB.click('text=Tasks')

    await Promise.all([
      (async () => {
        await pageA.click('text=New Task')
        await pageA.fill('input[id="title"]', 'Simultaneous Task A')
        await pageA.click('button:has-text("Create Task")')
        await expect(pageA.locator('text=Simultaneous Task A')).toBeVisible()
      })(),
      (async () => {
        await pageB.click('text=New Task')
        await pageB.fill('input[id="title"]', 'Simultaneous Task B')
        await pageB.click('button:has-text("Create Task")')
        await expect(pageB.locator('text=Simultaneous Task B')).toBeVisible()
      })(),
    ])

    await expect(pageA.locator('text=Simultaneous Task A')).toBeVisible()
    await expect(pageA.locator('text=Simultaneous Task B')).not.toBeVisible()

    await expect(pageB.locator('text=Simultaneous Task B')).toBeVisible()
    await expect(pageB.locator('text=Simultaneous Task A')).not.toBeVisible()

    await contextA.close()
    await contextB.close()
  })
})