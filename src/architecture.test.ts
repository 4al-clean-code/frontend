import { projectFiles } from 'archunit'

// Packages are empty for now: allow rules that match zero files.
const options = { allowEmptyTests: true }

describe('Hexagonal architecture', () => {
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
