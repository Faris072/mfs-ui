import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import DatePicker from '../DatePicker.vue'
import { DatePicker as ExportedDatePicker, DateTimePicker } from '../../index'
import { MfsUiResolver } from '../../resolver'

const globalStubs = { stubs: { Teleport: true } }

describe('DatePicker DateTime & TimePicker', () => {
  it('preserves default date-only behavior and closes on day select', async () => {
    const wrapper = mount(DatePicker, {
      props: { modelValue: new Date(2026, 4, 10, 15, 45) },
      global: globalStubs
    })

    expect(wrapper.find('.dp-value').text()).toBe('2026-05-10')
    await wrapper.find('.dp-trigger').trigger('click')
    expect(wrapper.find('.dp-popover').exists()).toBe(true)
    expect(wrapper.find('.dp-time').exists()).toBe(false)

    const dayBtn = wrapper.findAll('.dp-day').find((b) => !b.classes().includes('dp-day--muted') && b.text() === '15')
    await dayBtn!.trigger('click')

    const emitted = wrapper.emitted('update:modelValue')?.[0]?.[0] as Date
    expect(emitted).toBeInstanceOf(Date)
    expect(emitted.getDate()).toBe(15)
    expect(emitted.getHours()).toBe(0)
    expect(wrapper.find('.dp-popover').exists()).toBe(false)
  })

  it('supports showTime (24h), keeps popover open on day select, and updates time', async () => {
    const wrapper = mount(DatePicker, {
      props: { modelValue: null, showTime: true },
      global: globalStubs
    })

    expect(wrapper.find('.dp-value').text()).toBe('Select date & time')
    await wrapper.find('.dp-trigger').trigger('click')
    expect(wrapper.find('.dp-time').exists()).toBe(true)

    await wrapper.find('[aria-label="Increment hour"]').trigger('click')
    await wrapper.find('[aria-label="Increment minute"]').trigger('click')

    const dayBtn = wrapper.findAll('.dp-day').find((b) => !b.classes().includes('dp-day--muted') && b.text() === '12')
    await dayBtn!.trigger('click')

    expect(wrapper.find('.dp-popover').exists()).toBe(true)
    const emitted = wrapper.emitted('update:modelValue')?.[0]?.[0] as Date
    expect(emitted.getDate()).toBe(12)
    expect(emitted.getHours()).toBe(1)
    expect(emitted.getMinutes()).toBe(1)

    await wrapper.setProps({ modelValue: emitted })
    expect(wrapper.find('.dp-value').text()).toMatch(/^\d{4}-\d{2}-12 01:01$/)
  })

  it('supports 12-hour format with AM/PM toggle and showSeconds', async () => {
    const initial = new Date(2026, 4, 10, 9, 5, 30)
    const wrapper = mount(DatePicker, {
      props: { modelValue: initial, showTime: true, hourFormat: '12', showSeconds: true },
      global: globalStubs
    })

    expect(wrapper.find('.dp-value').text()).toBe('2026-05-10 09:05:30 AM')
    await wrapper.find('.dp-trigger').trigger('click')

    expect(wrapper.find('[data-testid="dp-second"]').text()).toBe('30')
    await wrapper.find('[aria-label="Increment second"]').trigger('click')

    const pmBtn = wrapper.findAll('.dp-period-btn').find((b) => b.text() === 'PM')
    await pmBtn!.trigger('click')

    const emissions = wrapper.emitted('update:modelValue')!
    const latest = emissions[emissions.length - 1][0] as Date
    expect(latest.getHours()).toBe(21)
    expect(latest.getSeconds()).toBe(31)

    await wrapper.setProps({ modelValue: latest })
    expect(wrapper.find('.dp-value').text()).toBe('2026-05-10 09:05:31 PM')
  })

  it('supports timeOnly mode with clock icon and no calendar grid', async () => {
    const wrapper = mount(DatePicker, {
      props: { modelValue: null, timeOnly: true, minuteStep: 5 },
      global: globalStubs
    })

    expect(wrapper.find('.dp-value').text()).toBe('Select time')
    expect(wrapper.find('.dp-icon circle').exists()).toBe(true)

    await wrapper.find('.dp-trigger').trigger('click')
    expect(wrapper.find('.dp-grid').exists()).toBe(false)
    expect(wrapper.find('.dp-time').exists()).toBe(true)

    await wrapper.find('[aria-label="Increment hour"]').trigger('click')
    await wrapper.find('[aria-label="Increment minute"]').trigger('click')

    const emissions = wrapper.emitted('update:modelValue')!
    const latest = emissions[emissions.length - 1][0] as Date
    expect(latest.getHours()).toBe(1)
    expect(latest.getMinutes()).toBe(5)

    await wrapper.setProps({ modelValue: latest })
    expect(wrapper.find('.dp-value').text()).toBe('01:05')
  })

  it('supports Now and Done actions', async () => {
    const wrapper = mount(DatePicker, {
      props: { modelValue: null, showTime: true },
      global: globalStubs
    })

    await wrapper.find('.dp-trigger').trigger('click')
    await wrapper.find('.dp-action-btn').trigger('click')

    const emitted = wrapper.emitted('update:modelValue')?.[0]?.[0] as Date
    expect(emitted).toBeInstanceOf(Date)
    expect(wrapper.find('.dp-popover').exists()).toBe(true)

    await wrapper.find('.dp-done-btn').trigger('click')
    expect(wrapper.find('.dp-popover').exists()).toBe(false)
  })

  it('exports DateTimePicker alias and resolves via MfsUiResolver', () => {
    expect(DateTimePicker).toBe(ExportedDatePicker)
    const resolve = MfsUiResolver()
    expect(resolve('DateTimePicker')).toEqual({
      name: 'default',
      from: '@mfs-atomic/ui/components/DatePicker'
    })
  })
})
