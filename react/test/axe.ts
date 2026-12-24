import axe from 'axe-core'

/** Returns the ids of the accessibility rules that fail. jsdom has no layout, so contrast is checked in a browser. */
export async function findA11yViolations(container: Element): Promise<string[]> {
  const { violations } = await axe.run(container, {
    rules: { 'color-contrast': { enabled: false } },
  })
  return violations.map(({ id }) => id)
}
