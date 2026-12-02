import { chromium } from 'playwright'

const baseURL = process.env.HOMEOSTASIS_TEST_URL ?? 'http://127.0.0.1:4173'
const browser = await chromium.launch()
for (const viewport of [{ width: 1366, height: 768 }, { width: 390, height: 844 }]) {
  const context = await browser.newContext({ viewport })
  const page = await context.newPage()
  const session = await context.newCDPSession(page)
  await session.send('Network.enable')
  await session.send('Network.emulateNetworkConditions', {
    offline: false, latency: 100, downloadThroughput: 187_500, uploadThroughput: 93_750,
  })
  await session.send('Emulation.setCPUThrottlingRate', { rate: 4 })
  await page.addInitScript(() => {
    localStorage.setItem('homeostasis.preferences.v1', JSON.stringify({ diagnostics: true, graphics: 'low' }))
    window.profileLongTasks = []
    if (PerformanceObserver.supportedEntryTypes.includes('longtask')) {
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) window.profileLongTasks.push(entry.duration)
      }).observe({ type: 'longtask', buffered: true })
    }
  })
  await page.goto(baseURL + '/', { waitUntil: 'networkidle' })
  await page.screenshot({ path: 'test-results/home-profile-' + viewport.width + '.png' })
  const landing = await page.evaluate(() => ({
    transferBytes: performance.getEntriesByType('navigation')[0].transferSize +
      performance.getEntriesByType('resource').reduce((sum, entry) => sum + entry.transferSize, 0),
    jsHeap: performance.memory?.usedJSHeapSize,
    longTasks: window.profileLongTasks,
    contentPaintMs: performance.getEntriesByName('first-contentful-paint')[0]?.startTime,
    horizontalOverflow: document.documentElement.scrollWidth > innerWidth,
  }))
  await page.getByRole('button', { name: 'Circulation', exact: true }).click()
  await page.getByRole('heading', { name: 'Follow the flow.' }).waitFor()
  await page.waitForFunction(() =>
    /fps/.test(document.querySelector('.exhibit-stat')?.textContent ?? '') ||
    document.querySelector('.exhibit')?.getAttribute('data-renderer') === 'static',
  )
  console.log(viewport, landing, await page.locator('.exhibit-stat').textContent({ timeout: 1500 }).catch(() => 'Static exhibit'))
  await page.screenshot({ path: 'test-results/circulation-profile-' + viewport.width + '.png' })
  await context.close()
}
await browser.close()
