import { projectFiles } from 'archunit'

const options = { allowEmptyTests: true }
const ARCHITECTURE_SCAN_TIMEOUT_MS = 30_000

describe('Hexagonal architecture', { timeout: ARCHITECTURE_SCAN_TIMEOUT_MS }, () => {
  it('domain does not depend on application', async () => {
    const rule = projectFiles().inFolder('src/domain/**').shouldNot().dependOnFiles().inFolder('src/application/**')
    await expect(rule).toPassAsync(options)
  })

  it('domain does not depend on infrastructure', async () => {
    const rule = projectFiles().inFolder('src/domain/**').shouldNot().dependOnFiles().inFolder('src/infrastructure/**')
    await expect(rule).toPassAsync(options)
  })

  it('application does not depend on infrastructure', async () => {
    const rule = projectFiles().inFolder('src/application/**').shouldNot().dependOnFiles().inFolder('src/infrastructure/**')
    await expect(rule).toPassAsync(options)
  })
})
