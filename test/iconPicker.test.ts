import { mount } from '@vue/test-utils'
import { expect, it, vi } from 'vitest'
import Picker from '../src/components/IconifyPicker.vue'

it('opens Skill Icons and preserves selection while extending the list', async () => {
  HTMLDialogElement.prototype.showModal = vi.fn()
  HTMLDialogElement.prototype.close = vi.fn()
  const names = Array.from({ length: 45 }, (_, i) => `icon-${i}`)
  vi.stubGlobal('fetch', vi.fn(async (url: string) => Response.json(url.endsWith('/collections')
    ? { 'skill-icons': { name: 'Skill Icons' }, 'mdi': { name: 'Material Design Icons' }, 'carbon': { name: 'Carbon' } }
    : { uncategorized: names })))
  const wrapper = mount(Picker, { attachTo: document.body, props: { importIcon: vi.fn() }, global: { stubs: { teleport: true, Icon: true } } })
  try {
    await vi.waitFor(() => expect(wrapper.findAll('.tile')).toHaveLength(36))
    const first = wrapper.get('.tile')
    expect(first.attributes('title')).toContain('skill-icons:')
    await first.trigger('click')
    await wrapper.get('[aria-label="Load more icons"]').trigger('click')
    await vi.waitFor(() => expect(wrapper.findAll('.tile')).toHaveLength(45))
    expect(wrapper.get('.tile').attributes('aria-pressed')).toBe('true')
    await wrapper.get('[aria-label="Search collections"]').setValue('material')
    expect(wrapper.findAll('option').map(o => o.text())).toContain('Material Design Icons')
    expect(wrapper.findAll('option').map(o => o.text())).not.toContain('Carbon')
    await wrapper.get('[aria-label="Icon collection"]').setValue('mdi')
    await vi.waitFor(() => expect(wrapper.get('.tile').attributes('title')).toContain('mdi:'))
  }
  finally {
    wrapper.unmount()
    vi.unstubAllGlobals()
  }
})
