import type { CheckOptions } from 'archunit'

// archunit registers toPassAsync at runtime but does not type it for Vitest.
declare module 'vitest' {
  interface Matchers<R extends void | Promise<void> = void | Promise<void>, T = unknown> {
    toPassAsync(options?: CheckOptions): Promise<void>
  }
}
