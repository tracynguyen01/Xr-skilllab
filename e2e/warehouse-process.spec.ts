import { expect, test } from '@playwright/test'

const stages = [
  { title: 'Receiving', text: 'Goods arrive and are checked against delivery information.', enter: 'Enter Receiving' },
  { title: 'Inspection and check-in', text: 'Loads and packaging are checked before entering storage.', enter: 'Enter Inspection' },
  { title: 'Put-away and storage', text: 'Goods are moved into designated storage locations.', enter: 'Enter Storage' },
  { title: 'Picking', text: 'Items are retrieved to fulfil an order.', enter: 'Enter Picking' },
  { title: 'Packing and consolidation', text: 'Items are checked, packed, and prepared for dispatch.', enter: 'Enter Packing' },
  { title: 'Dispatch', text: 'Orders are staged, loaded, and sent to their destination.', enter: 'Enter Dispatch' },
]

test('Warehouse end-to-end process journey opens the matching 3D stage', async ({ page }) => {
  test.setTimeout(90000)
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto('/samples/xr-skilllab/')
  await expect(page.getByRole('heading', { level: 1, name: /Learn by doing/i })).toBeVisible({ timeout: 20000 })
  await expect(page.getByRole('button', { name: 'Start Immersive Experience' }).first()).toBeVisible()

  const section = page.locator('#process')
  const demo = page.locator('#demo')
  await expect(section.getByRole('heading', { level: 2, name: 'End-to-end process' })).toBeVisible()
  await expect(section.getByText(/not a real warehouse procedure, a certification, AI coaching, or a live digital twin/i)).toBeVisible()
  await expect(page.getByText(/four hazards/i)).toHaveCount(0)
  await expect(page.getByText(/not playable stages/i)).toHaveCount(0)

  const items = section.getByRole('listitem')
  await expect(items).toHaveCount(6)
  for (const [index, stage] of stages.entries()) {
    const item = items.nth(index)
    await expect(item.getByRole('heading', { level: 3, name: stage.title })).toBeVisible()
    await expect(item.getByText(stage.text)).toBeVisible()
    await expect(item.getByText('In this 3D warehouse')).toBeVisible()
    await expect(item.getByRole('button', { name: stage.enter })).toBeVisible()
  }

  const img = section.locator('img')
  await expect(img).toHaveAttribute('alt', /Fictional illustrative warehouse process overview/i)
  await expect(img).toHaveAttribute('loading', 'lazy')
  const src = await img.getAttribute('src')
  const srcset = await section.locator('source').getAttribute('srcset')
  expect(src, 'PNG fallback must stay relative for GitHub Pages /Xr-skilllab/').toBe('../../assets/process/01-warehouse-safety.png')
  expect(srcset, 'WebP must stay relative for GitHub Pages /Xr-skilllab/').toBe('../../assets/process/01-warehouse-safety.webp')
  expect(src!.startsWith('/')).toBe(false)
  expect(srcset!.startsWith('/')).toBe(false)

  const processTop = await section.evaluate((el) => el.getBoundingClientRect().top)
  const demoTop = await demo.evaluate((el) => el.getBoundingClientRect().top)
  expect(processTop).toBeLessThan(demoTop)

  await page.evaluate(() => sessionStorage.setItem('xr-scene-briefing:xr-skilllab', '1'))
  await items.nth(4).getByRole('button', { name: 'Enter Packing' }).click()
  await expect(page.getByRole('heading', { name: 'Warehouse Safety Challenge' })).toBeVisible({ timeout: 20000 })
  await page.getByRole('button', { name: /Begin in 3D|Begin in 2D|Use 2D Inspector/i }).first().click()
  await expect(page.getByRole('button', { name: '5. Packing' })).toHaveAttribute('aria-pressed', 'true', { timeout: 15000 })
})

test('Warehouse process journey has no page overflow and stacks below 768', async ({ page }) => {
  test.setTimeout(90000)
  await page.goto('/samples/xr-skilllab/')
  await expect(page.locator('#process')).toBeVisible({ timeout: 20000 })

  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    const box = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
      columns: getComputedStyle(document.querySelector('#process .process-journey')!).gridTemplateColumns,
    }))
    expect(box.scrollWidth, `${width}: ${box.scrollWidth}px inside ${box.clientWidth}px`).toBeLessThanOrEqual(box.clientWidth)
    const tracks = box.columns.split(' ').filter(Boolean)
    expect(tracks.length, `${width} tracks: ${box.columns}`).toBe(width < 768 ? 1 : 6)
  }
})

test('Warehouse process chevrons stay static under reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto('/samples/xr-skilllab/')
  await expect(page.locator('#process')).toBeVisible({ timeout: 20000 })
  const motion = await page.locator('#process .process-stage').first().evaluate((el) => {
    const cs = getComputedStyle(el, '::after')
    return { name: cs.animationName, duration: cs.animationDuration, transition: cs.transitionDuration }
  })
  expect(motion.name === 'none' || motion.duration === '0s' || motion.duration === '0.01ms').toBe(true)
})

test('Warehouse equipment hotspot shows process role and safety notes', async ({ page }) => {
  test.setTimeout(120000)
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto('/samples/xr-skilllab/')
  await page.evaluate(() => sessionStorage.setItem('xr-scene-briefing:xr-skilllab', '1'))
  await page.getByRole('button', { name: 'Start Immersive Experience' }).first().click()
  await page.getByRole('button', { name: /Use 2D Inspector|Begin in 2D/i }).click()
  const list = page.locator('[data-screen-label="2D Inspector"]')
  await expect(page.getByRole('button', { name: '1. Receiving' })).toHaveAttribute('aria-pressed', 'true')
  await list.getByRole('heading', { name: 'Objects to inspect' }).locator('..').getByRole('button', { name: /Inbound delivery truck/ }).click()
  const dialog = page.locator('[role="dialog"][aria-labelledby="panelTitle"]')
  await expect(dialog.getByRole('heading', { name: 'Inbound delivery truck' })).toBeVisible()
  await expect(dialog.getByText('Role in the process')).toBeVisible()
  await expect(dialog.getByText('Typical safety considerations')).toBeVisible()
  await expect(dialog.getByText(/live digital twin/i)).toHaveCount(0)
})
