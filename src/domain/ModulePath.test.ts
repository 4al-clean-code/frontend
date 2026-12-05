import { ModulePath } from './ModulePath'

describe('ModulePath', () => {
  it('accepts and trims a valid module path', () => {
    expect(new ModulePath('  src/order/OrderService.ts  ').value).toBe('src/order/OrderService.ts')
  })

  it.each(['', ' ', '   ', '\t', '\n'])('rejects empty or blank path "%s"', (invalid) => {
    expect(() => new ModulePath(invalid)).toThrow()
  })
})
