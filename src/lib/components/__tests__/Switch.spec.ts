import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import Switch from '../Switch.vue'

describe('Switch', () => {
  it('renders with label, track, thumb, and checked state', () => {
    const wrapper = mount(Switch, {
      props: {
        modelValue: true,
        label: 'Enable notifications'
      }
    })

    const input = wrapper.find('input[type="checkbox"]')
    expect(input.exists()).toBe(true)
    expect((input.element as HTMLInputElement).checked).toBe(true)
    expect(wrapper.find('.switch__track').exists()).toBe(true)
    expect(wrapper.find('.switch__thumb').exists()).toBe(true)
    expect(wrapper.find('.switch__label').text()).toBe('Enable notifications')
  })

  it('emits update:modelValue and change when toggled', async () => {
    const wrapper = mount(Switch, {
      props: {
        modelValue: false
      }
    })

    await wrapper.find('input[type="checkbox"]').setValue(true)
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([true])
    expect(wrapper.emitted('change')?.[0]).toEqual([true])

    await wrapper.find('input[type="checkbox"]').setValue(false)
    expect(wrapper.emitted('update:modelValue')?.[1]).toEqual([false])
    expect(wrapper.emitted('change')?.[1]).toEqual([false])
  })

  it('respects disabled state and applies disabled classes', () => {
    const wrapper = mount(Switch, {
      props: {
        modelValue: false,
        disabled: true
      }
    })

    const input = wrapper.find('input[type="checkbox"]')
    expect(wrapper.classes()).toContain('switch--disabled')
    expect(wrapper.classes()).toContain('mfs-disabled')
    expect((input.element as HTMLInputElement).disabled).toBe(true)
  })
})
