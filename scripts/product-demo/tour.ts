// Drive the same controls a visitor uses. Stop immediately on real input.
export function runTour(pane: string) {
  let step = 0,
    timer: number | undefined
  const controls = () =>
    Array.from(
      document.querySelectorAll<HTMLElement>(
        'button,tr,[role=button],[role=tab]'
      )
    ).filter((el) => el.getClientRects().length > 0)
  const pick = (test: (el: HTMLElement) => boolean) => {
    const el = controls().find(test)
    if (!el) return false
    el.scrollIntoView({
      block: 'nearest',
      inline: 'nearest',
      container: 'nearest',
    } as ScrollIntoViewOptions)
    if (el.getAttribute('role') === 'tab') {
      el.focus({ preventScroll: true })
      el.dispatchEvent(
        new MouseEvent('mousedown', { bubbles: true, button: 0 })
      )
    }
    el.click()
    return true
  }
  const label = (s: string) => pick((el) => el.textContent?.trim() === s)
  const close = () => label('Close')
  const dealTitle = 'Harbor pump replacement'
  const fillDealField = (labelText: string, value: string) => {
    const dialog = document.querySelector('[role="dialog"]')
    const label = Array.from(dialog?.querySelectorAll('label') ?? []).find(
      element => element.textContent?.trim().startsWith(labelText)
    )
    const input = label?.parentElement?.querySelector('input')
    if (!input) return false
    input.scrollIntoView({ block: 'nearest' })
    // Use the native setter so the product form receives the same input event as typing.
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input, value)
    input.dispatchEvent(new Event('input', { bubbles: true }))
    return true
  }
  const steps =
    pane === 'workorders'
      ? [
          () =>
            pick(
              (el) =>
                el.textContent?.includes('Repair outrigger cylinder seal') ??
                false
            ),
          close,
          () =>
            pick(
              (el) =>
                el.getAttribute('role') === 'tab' &&
                el.textContent?.includes('Completed — Shop') === true
            ),
          () =>
            pick(
              (el) =>
                el.textContent?.includes('Replace cab work light') ?? false
            ),
          close,
        ]
      : pane === 'sales'
      ? [
          () => label('New Lead'),
          () => fillDealField('Title', dealTitle),
          () => fillDealField('Customer / company', 'Harbor Mechanical'),
          () => fillDealField('Equipment needed', '90-ton hydraulic crane'),
          () => label('Create deal'),
          () => {
            const card = controls().find(el => el.textContent?.includes(dealTitle))
            if (!card) return false
            card.scrollIntoView({ block: 'nearest', inline: 'nearest' })
            return true
          },
        ]
      : [
          () =>
            pick((el) => el.getAttribute('aria-label') === 'Operator: Assign'),
          () => pick((el) => el.textContent?.includes('Taylor Reed') ?? false),
          () =>
            pick((el) =>
              /^Send (?:\d+ )?notifications?$/.test(
                el.textContent?.trim() ?? ''
              )
            ),
          () =>
            pick(
              (el) =>
                !el.matches(':disabled') &&
                /^Send to [1-9]/.test(el.textContent?.trim() ?? '')
            ),
          () =>
            pick((el) =>
              /^Dispatched · [1-9]/.test(el.getAttribute('aria-label') ?? '')
            ),
        ]
  const stop = () => window.clearInterval(timer)
  window.addEventListener('message', (event) => {
    if (event.source !== parent || event.data?.type !== 'boomline-tour') return
    stop()
    if (event.data.play)
      timer = window.setInterval(
        () => {
          if (step >= steps.length) {
            stop()
            return
          }
          if (steps[step]()) step++
        },
        pane === 'dispatch' ? 2000 : 1600
      )
  })
  for (const event of ['pointerdown', 'keydown', 'wheel'])
    window.addEventListener(
      event,
      (e) => {
        if (e.isTrusted) {
          stop()
          parent.postMessage('boomline-manual', '*')
        }
      },
      { capture: true, passive: true }
    )
  parent.postMessage('boomline-ready', '*')
}
