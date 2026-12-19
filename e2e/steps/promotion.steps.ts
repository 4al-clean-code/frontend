import { expect } from '@playwright/test'
import { createBdd } from 'playwright-bdd'

const { Given, When, Then } = createBdd()

Given("je suis connecté à l'application", async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Cartes', level: 1 })).toBeVisible()
})

Given(
  "j'ai créé une fiche pour le module {string} avec la métrique {string} et un seuil de {int}",
  async ({ page }, module: string, metric: string, threshold: number) => {
    const form = page.getByRole('form', { name: 'Nouvelle fiche' })
    await form.getByLabel('Module').fill(module)
    await form.getByLabel('Métrique').selectOption({ label: metric })
    await form.getByLabel('Seuil').fill(String(threshold))
    await form.getByRole('button', { name: 'Créer la fiche' }).click()
    await expect(page.getByRole('article', { name: module })).toBeVisible()
  },
)

Given('la fiche {string} est au {string}', async ({ page }, module: string, level: string) => {
  await expect(page.getByRole('article', { name: module })).toContainText(level)
})

When('je démarre la session du jour', async ({ page }) => {
  await page.getByRole('navigation', { name: 'Navigation principale' }).getByRole('link', { name: 'Session' }).click()
  await page.getByRole('button', { name: 'Démarrer la session du jour' }).click()
  await expect(page.getByRole('list', { name: 'Fiches de la session' })).toBeVisible()
})

When('je revois la fiche {string} avec une mesure de {int}', async ({ page }, module: string, measure: number) => {
  await page.getByRole('article', { name: module }).getByRole('link', { name: 'Revoir' }).click()
  await page.getByLabel(/Mesure obtenue/).fill(String(measure))
  await page.getByRole('button', { name: 'Évaluer' }).click()
  await page.getByRole('button', { name: 'Valider la revue' }).click()
})

Then(
  'la revue indique que la fiche passe du {string} au {string}',
  async ({ page }, previousLevel: string, newLevel: string) => {
    await expect(page.getByRole('region', { name: 'Résultat de la revue' })).toContainText(
      `${previousLevel} → ${newLevel}`,
    )
  },
)

Then(
  'la fiche {string} est au {string} dans la liste des fiches',
  async ({ page }, module: string, level: string) => {
    await page.getByRole('navigation', { name: 'Navigation principale' }).getByRole('link', { name: 'Cartes' }).click()
    await expect(page.getByRole('article', { name: module })).toContainText(level)
  },
)
