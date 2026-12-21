import type { Locator } from '@playwright/test'

/**
 * How far off is still centred: browsers draw words on whole pixels, which is up to 0.5, and smooth
 * their edges. The fault that R-196 mends was 0.98.
 */
export const CENTRED = 0.7

/**
 * How far the words' ink is below (or, negative, above) the middle of the icon's, in CSS pixels, as
 * drawn. The words become an H and the icon a square, whose middles are where they seem to be.
 * `row` holds both, on a plain ground.
 */
export async function wordsOffIcon(
  row: Locator,
  words: string,
  icon: string,
  font = '',
): Promise<number> {
  await row.evaluate(
    (element, [words, icon, font]) => {
      element.querySelector(words!)!.textContent = 'H'
      const picture = element.querySelector(icon!)!
      if (picture instanceof SVGElement) {
        picture.setAttribute('viewBox', '0 0 24 24')
        picture.innerHTML =
          '<rect x="4" y="4" width="16" height="16" fill="currentColor" />'
      }
      const row = element as HTMLElement
      row.style.fontFamily = font!
      // At a fraction of a pixel, Chromium rounds the words and not the icon, by up to one: that is
      // where the page puts the row, not how the kit centres it.
      const { top } = row.getBoundingClientRect()
      const off = Math.round(top) - top
      if (Math.abs(off) > 0.01) {
        row.style.position = 'relative'
        row.style.top = `${off}px`
      }
    },
    [words, icon, font],
  )
  const image = (await row.screenshot()).toString('base64')
  return row.evaluate(
    async (element, [words, icon, image]) => {
      const picture = new Image()
      picture.src = `data:image/png;base64,${image}`
      await picture.decode()
      const canvas = document.createElement('canvas')
      canvas.width = picture.width
      canvas.height = picture.height
      const context = canvas.getContext('2d')!
      context.drawImage(picture, 0, 0)
      const row = element.getBoundingClientRect()
      const scale = picture.width / row.width
      // Inside the row's own edge.
      const top = Math.round(4 * scale)
      const height = canvas.height - 2 * top
      const middle = (part: Element) => {
        const box = part.getBoundingClientRect()
        const width = Math.round(box.width * scale)
        const { data } = context.getImageData(
          Math.round((box.left - row.left) * scale),
          top,
          width,
          height,
        )
        let sum = 0
        let moment = 0
        for (let index = 0; index < data.length; index += 4) {
          // The strongest channel, as a coloured dot may match the ground in one of them.
          const ink = Math.max(
            ...[0, 1, 2].map((c) => Math.abs(data[index + c]! - data[c]!)),
          )
          sum += ink
          moment += ink * (Math.floor(index / 4 / width) + 0.5)
        }
        return moment / sum / scale
      }
      return (
        middle(element.querySelector(words!)!) -
        middle(element.querySelector(icon!)!)
      )
    },
    [words, icon, image],
  )
}
