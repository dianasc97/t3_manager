import { test, expect } from '@playwright/test'

test.describe('CRUD de Tasks', () => {
  test.beforeEach(async ({ page }) => {
    const timestamp = Date.now()
    const email = `taskuser${timestamp}@example.com`
    const password = 'Password123!'

    await page.goto('/signup')
    await page.fill('input[name="name"]', 'Task User')
    await page.fill('input[type="email"]', email)
    await page.fill('input[type="password"]', password)
    await page.click('button[type="submit"]')
    await page.waitForURL(/\/dashboard/)

    await page.click('text=Tasks')
    await page.waitForURL(/\/dashboard\/tasks/)
  })

  test.describe('Criar Task', () => {
    test('deve criar task com título e descrição', async ({ page }) => {
      const taskTitle = `Task ${Date.now()}`
      const taskDescription = 'Esta é uma task de teste'

      await page.click('text=New Task')

      await expect(page.locator('text=Create New Task')).toBeVisible()

      await page.fill('input[id="title"]', taskTitle)
      await page.fill('textarea[id="description"]', taskDescription)

      await page.click('button:has-text("Create Task")')

      await expect(page.locator(`text=${taskTitle}`)).toBeVisible({ timeout: 5000 })
      await expect(page.locator(`text=${taskDescription}`)).toBeVisible()
    })

    test('deve criar task sem descrição (opcional)', async ({ page }) => {
      const taskTitle = `Task sem descrição ${Date.now()}`

      await page.click('text=New Task')
      await page.fill('input[id="title"]', taskTitle)
      await page.click('button:has-text("Create Task")')

      await expect(page.locator(`text=${taskTitle}`)).toBeVisible({ timeout: 5000 })
    })

    test('deve fechar dialog após criar', async ({ page }) => {
      const taskTitle = `Close dialog ${Date.now()}`

      await page.click('text=New Task')
      await page.fill('input[id="title"]', taskTitle)
      await page.click('button:has-text("Create Task")')

      await expect(page.locator('text=Create New Task')).not.toBeVisible({ timeout: 5000 })
    })

    test('deve cancelar criação de task', async ({ page }) => {
      const taskTitle = `Canceled task ${Date.now()}`

      await page.click('text=New Task')
      await page.fill('input[id="title"]', taskTitle)
      await page.click('button:has-text("Cancel")')

      await expect(page.locator(`text=${taskTitle}`)).not.toBeVisible()
      
      await expect(page.locator('text=Create New Task')).not.toBeVisible()
    })

    test('deve mostrar mensagem quando não há tasks', async ({ page }) => {
      await expect(page.locator('text=No tasks yet')).toBeVisible()
      await expect(page.locator('text=Create your first task')).toBeVisible()
    })
  })

  test.describe('Listar Tasks', () => {
    test('deve exibir todas as tasks criadas', async ({ page }) => {
      const tasks = [
        { title: `Task 1 ${Date.now()}`, description: 'Desc 1' },
        { title: `Task 2 ${Date.now()}`, description: 'Desc 2' },
        { title: `Task 3 ${Date.now()}`, description: 'Desc 3' },
      ]

      for (const task of tasks) {
        await page.click('text=New Task')
        await page.fill('input[id="title"]', task.title)
        await page.fill('textarea[id="description"]', task.description)
        await page.click('button:has-text("Create Task")')
        await page.waitForTimeout(500)
      }

      for (const task of tasks) {
        await expect(page.locator(`text=${task.title}`)).toBeVisible()
      }
    })

    test('deve exibir data de criação', async ({ page }) => {
      const taskTitle = `Task com data ${Date.now()}`

      await page.click('text=New Task')
      await page.fill('input[id="title"]', taskTitle)
      await page.click('button:has-text("Create Task")')

      await expect(page.locator('text=/Created:/i')).toBeVisible()
    })

    test('tasks devem ter checkbox não marcado por padrão', async ({ page }) => {
      const taskTitle = `Unchecked task ${Date.now()}`

      await page.click('text=New Task')
      await page.fill('input[id="title"]', taskTitle)
      await page.click('button:has-text("Create Task")')

      const taskCard = page.locator(`text=${taskTitle}`).locator('..')
      const checkbox = taskCard.locator('input[type="checkbox"]').first()
      
      await expect(checkbox).not.toBeChecked()
    })
  })

  test.describe('Editar Task', () => {
    test('deve editar título da task', async ({ page }) => {
      const originalTitle = `Original ${Date.now()}`
      const newTitle = `Edited ${Date.now()}`

      await page.click('text=New Task')
      await page.fill('input[id="title"]', originalTitle)
      await page.click('button:has-text("Create Task")')
      await expect(page.locator(`text=${originalTitle}`)).toBeVisible()

      const taskCard = page.locator(`text=${originalTitle}`).locator('..')
      await taskCard.locator('button').first().click() // Primeiro botão é edit

      await expect(page.locator('text=Edit Task')).toBeVisible()

      await page.fill('input[id="title"]', newTitle)
      await page.click('button:has-text("Update Task")')

      await expect(page.locator(`text=${newTitle}`)).toBeVisible({ timeout: 5000 })
      await expect(page.locator(`text=${originalTitle}`)).not.toBeVisible()
    })

    test('deve editar descrição da task', async ({ page }) => {
      const title = `Task to edit ${Date.now()}`
      const originalDesc = 'Original description'
      const newDesc = 'New description'

      await page.click('text=New Task')
      await page.fill('input[id="title"]', title)
      await page.fill('textarea[id="description"]', originalDesc)
      await page.click('button:has-text("Create Task")')
      await page.waitForTimeout(500)

      const taskCard = page.locator(`text=${title}`).locator('..')
      await taskCard.locator('button').first().click()

      await page.fill('textarea[id="description"]', newDesc)
      await page.click('button:has-text("Update Task")')

      await expect(page.locator(`text=${newDesc}`)).toBeVisible({ timeout: 5000 })
    })

    test('deve cancelar edição', async ({ page }) => {
      const title = `Task cancel edit ${Date.now()}`
      const originalDesc = 'Original description'

      await page.click('text=New Task')
      await page.fill('input[id="title"]', title)
      await page.fill('textarea[id="description"]', originalDesc)
      await page.click('button:has-text("Create Task")')
      await page.waitForTimeout(500)

      const taskCard = page.locator(`text=${title}`).locator('..')
      await taskCard.locator('button').first().click()

      await page.fill('input[id="title"]', 'Should not save')
      await page.click('button:has-text("Cancel")')

      await expect(page.locator(`text=${title}`)).toBeVisible()
      await expect(page.locator('text=Should not save')).not.toBeVisible()
    })
  })

  test.describe('Deletar Task', () => {
    test('deve deletar task após confirmação', async ({ page }) => {
      const taskTitle = `Task to delete ${Date.now()}`

      await page.click('text=New Task')
      await page.fill('input[id="title"]', taskTitle)
      await page.click('button:has-text("Create Task")')
      await expect(page.locator(`text=${taskTitle}`)).toBeVisible()

      page.on('dialog', dialog => dialog.accept())

      const taskCard = page.locator(`text=${taskTitle}`).locator('..')
      await taskCard.locator('button').nth(1).click() // Segundo botão é delete

      await expect(page.locator(`text=${taskTitle}`)).not.toBeVisible({ timeout: 5000 })
    })

    test('não deve deletar se cancelar confirmação', async ({ page }) => {
      const taskTitle = `Task not delete ${Date.now()}`

      await page.click('text=New Task')
      await page.fill('input[id="title"]', taskTitle)
      await page.click('button:has-text("Create Task")')
      await expect(page.locator(`text=${taskTitle}`)).toBeVisible()

      page.on('dialog', dialog => dialog.dismiss())

      const taskCard = page.locator(`text=${taskTitle}`).locator('..')
      await taskCard.locator('button').nth(1).click()

      await expect(page.locator(`text=${taskTitle}`)).toBeVisible()
    })
  })

  test.describe('Marcar como Completo', () => {
    test('deve marcar task como completa', async ({ page }) => {
      const taskTitle = `Task to complete ${Date.now()}`

      await page.click('text=New Task')
      await page.fill('input[id="title"]', taskTitle)
      await page.click('button:has-text("Create Task")')
      await page.waitForTimeout(500)

      const taskCard = page.locator(`text=${taskTitle}`).locator('..')
      const checkbox = taskCard.locator('input[type="checkbox"]').first()
      await checkbox.click()

      await expect(checkbox).toBeChecked({ timeout: 2000 })

      const title = taskCard.locator(`text=${taskTitle}`)
      await expect(title).toHaveClass(/line-through/)
    })

    test('deve desmarcar task completa', async ({ page }) => {
      const taskTitle = `Task toggle ${Date.now()}`

      await page.click('text=New Task')
      await page.fill('input[id="title"]', taskTitle)
      await page.click('button:has-text("Create Task")')
      await page.waitForTimeout(500)

      const taskCard = page.locator(`text=${taskTitle}`).locator('..')
      const checkbox = taskCard.locator('input[type="checkbox"]').first()

      await checkbox.click()
      await expect(checkbox).toBeChecked()

      await checkbox.click()
      await expect(checkbox).not.toBeChecked({ timeout: 2000 })
    })
  })

  test.describe('Persistência', () => {
    test('tasks devem persistir após reload', async ({ page }) => {
      const taskTitle = `Persistent task ${Date.now()}`

      await page.click('text=New Task')
      await page.fill('input[id="title"]', taskTitle)
      await page.click('button:has-text("Create Task")')
      await expect(page.locator(`text=${taskTitle}`)).toBeVisible()

      await page.reload()

      await expect(page.locator(`text=${taskTitle}`)).toBeVisible()
    })

    test('status completo deve persistir após reload', async ({ page }) => {
      const taskTitle = `Status persist ${Date.now()}`

      await page.click('text=New Task')
      await page.fill('input[id="title"]', taskTitle)
      await page.click('button:has-text("Create Task")')
      await page.waitForTimeout(500)

      const taskCard = page.locator(`text=${taskTitle}`).locator('..')
      const checkbox = taskCard.locator('input[type="checkbox"]').first()
      await checkbox.click()
      await expect(checkbox).toBeChecked()

      await page.reload()

      const newCheckbox = page.locator(`text=${taskTitle}`).locator('..').locator('input[type="checkbox"]').first()
      await expect(newCheckbox).toBeChecked()
    })
  })

  test.describe('Fluxo Completo', () => {
    test('deve executar CRUD completo: Criar → Editar → Completar → Deletar', async ({ page }) => {
      const originalTitle = `Full CRUD ${Date.now()}`
      const editedTitle = `Edited CRUD ${Date.now()}`

      await page.click('text=New Task')
      await page.fill('input[id="title"]', originalTitle)
      await page.fill('textarea[id="description"]', 'Original description')
      await page.click('button:has-text("Create Task")')
      await expect(page.locator(`text=${originalTitle}`)).toBeVisible()

      let taskCard = page.locator(`text=${originalTitle}`).locator('..')
      await taskCard.locator('button').first().click()
      await page.fill('input[id="title"]', editedTitle)
      await page.click('button:has-text("Update Task")')
      await expect(page.locator(`text=${editedTitle}`)).toBeVisible()

      taskCard = page.locator(`text=${editedTitle}`).locator('..')
      let checkbox = taskCard.locator('input[type="checkbox"]').first()
      await checkbox.click()
      await expect(checkbox).toBeChecked()

      page.on('dialog', dialog => dialog.accept())
      await taskCard.locator('button').nth(1).click()
      await expect(page.locator(`text=${editedTitle}`)).not.toBeVisible({ timeout: 5000 })
    })
  })

  test.describe('Dashboard Integration', () => {
    test('estatísticas do dashboard devem atualizar ao criar task', async ({ page }) => {
      await page.click('text=Dashboard')
      await page.waitForURL(/\/dashboard$/)

      const initialTotal = await page.locator('text=Total Tasks').locator('..').locator('.text-2xl').textContent()

      await page.click('text=Tasks')
      await page.click('text=New Task')
      await page.fill('input[id="title"]', `Dashboard task ${Date.now()}`)
      await page.click('button:has-text("Create Task")')
      await page.waitForTimeout(500)

      await page.click('text=Dashboard')

      const newTotal = await page.locator('text=Total Tasks').locator('..').locator('.text-2xl').textContent()
      expect(parseInt(newTotal!)).toBeGreaterThan(parseInt(initialTotal!))
    })
  })
})