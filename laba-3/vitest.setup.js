import '@testing-library/jest-dom/vitest'
import React from 'react'
import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'

afterEach(() => {
  cleanup()
})

vi.mock('next/link', () => ({
  default: ({ href, children, ...props }) =>
    React.createElement(
      'a',
      {
        href: typeof href === 'string' ? href : '#',
        ...props,
      },
      children,
    ),
}))
