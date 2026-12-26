import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import Pagination from '../Pagination.vue'
import Select from '../Select.vue'
import DataTable, { type DataTableColumn } from '../DataTable.vue'

describe('Pagination', () => {
  it('renders offset mode with page numbers, first/last, and jump form', () => {
    const wrapper = mount(Pagination, {
      props: {
        modelValue: 2,
        total: 50,
        perPage: 10,
        showJumpTo: true
      }
    })

    expect(wrapper.find('button[aria-label="First page"]').exists()).toBe(true)
    expect(wrapper.find('button[aria-label="Last page"]').exists()).toBe(true)
    expect(wrapper.findAll('.pagination__btn--page').length).toBeGreaterThan(0)
    expect(wrapper.find('.pagination__jump').exists()).toBe(true)
  })

  it('emits update:modelValue and change in offset mode', async () => {
    const wrapper = mount(Pagination, {
      props: {
        modelValue: 1,
        total: 30,
        perPage: 10
      }
    })

    await wrapper.find('button[aria-label="Next page"]').trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([2])
    expect(wrapper.emitted('change')?.[0]).toEqual([{ page: 2, perPage: 10 }])
  })

  it('renders cursor mode with first/last by default and hides page numbers, ellipsis, and jump form', () => {
    const wrapper = mount(Pagination, {
      props: {
        mode: 'cursor',
        hasPrev: false,
        hasMore: true,
        showJumpTo: true
      }
    })

    expect(wrapper.find('button[aria-label="First page"]').exists()).toBe(true)
    expect(wrapper.find('button[aria-label="Last page"]').exists()).toBe(true)
    expect(wrapper.findAll('.pagination__btn--page')).toHaveLength(0)
    expect(wrapper.find('.pagination__ellipsis').exists()).toBe(false)
    expect(wrapper.find('.pagination__jump').exists()).toBe(false)

    const hiddenFirstLast = mount(Pagination, {
      props: {
        mode: 'cursor',
        showFirstLast: false,
        hasPrev: true,
        hasMore: true
      }
    })
    expect(hiddenFirstLast.find('button[aria-label="First page"]').exists()).toBe(false)
    expect(hiddenFirstLast.find('button[aria-label="Last page"]').exists()).toBe(false)
  })

  it('respects hasFirst/hasLast overrides and falls back to hasPrev/hasMore in cursor mode', () => {
    const fallbackWrapper = mount(Pagination, {
      props: {
        mode: 'cursor',
        hasPrev: false,
        hasMore: true
      }
    })
    expect((fallbackWrapper.find('button[aria-label="First page"]').element as HTMLButtonElement).disabled).toBe(true)
    expect((fallbackWrapper.find('button[aria-label="Last page"]').element as HTMLButtonElement).disabled).toBe(false)

    const overrideWrapper = mount(Pagination, {
      props: {
        mode: 'cursor',
        hasPrev: true,
        hasMore: true,
        hasFirst: false,
        hasLast: false
      }
    })
    expect((overrideWrapper.find('button[aria-label="First page"]').element as HTMLButtonElement).disabled).toBe(true)
    expect((overrideWrapper.find('button[aria-label="Last page"]').element as HTMLButtonElement).disabled).toBe(true)
  })

  it('respects hasPrev, hasMore, and loading disabled states in cursor mode', () => {
    const wrapper = mount(Pagination, {
      props: {
        mode: 'cursor',
        hasPrev: false,
        hasMore: true,
        loading: false
      }
    })

    const prevBtn = wrapper.find('button[aria-label="Previous page"]')
    const nextBtn = wrapper.find('button[aria-label="Next page"]')
    expect((prevBtn.element as HTMLButtonElement).disabled).toBe(true)
    expect((nextBtn.element as HTMLButtonElement).disabled).toBe(false)

    const loadingWrapper = mount(Pagination, {
      props: {
        mode: 'cursor',
        hasPrev: true,
        hasMore: true,
        loading: true
      }
    })
    expect((loadingWrapper.find('button[aria-label="Previous page"]').element as HTMLButtonElement).disabled).toBe(true)
    expect((loadingWrapper.find('button[aria-label="Next page"]').element as HTMLButtonElement).disabled).toBe(true)
  })

  it('emits first, prev, next, last, cursor-change, and update:rowsPerPage in cursor mode', async () => {
    const wrapper = mount(Pagination, {
      props: {
        mode: 'cursor',
        hasPrev: true,
        hasMore: true,
        rowsPerPage: 10,
        rowsPerPageOptions: [10, 25, 50]
      }
    })

    await wrapper.find('button[aria-label="First page"]').trigger('click')
    expect(wrapper.emitted('first')).toHaveLength(1)
    expect(wrapper.emitted('cursor-change')?.[0]).toEqual([{ direction: 'first' }])

    await wrapper.find('button[aria-label="Previous page"]').trigger('click')
    expect(wrapper.emitted('prev')).toHaveLength(1)
    expect(wrapper.emitted('cursor-change')?.[1]).toEqual([{ direction: 'prev' }])

    await wrapper.find('button[aria-label="Next page"]').trigger('click')
    expect(wrapper.emitted('next')).toHaveLength(1)
    expect(wrapper.emitted('cursor-change')?.[2]).toEqual([{ direction: 'next' }])

    await wrapper.find('button[aria-label="Last page"]').trigger('click')
    expect(wrapper.emitted('last')).toHaveLength(1)
    expect(wrapper.emitted('cursor-change')?.[3]).toEqual([{ direction: 'last' }])

    const select = wrapper.findComponent(Select)
    expect(select.exists()).toBe(true)
    select.vm.$emit('update:modelValue', 25)
    await wrapper.vm.$nextTick()
    expect(wrapper.emitted('update:perPage')?.[0]).toEqual([25])
    expect(wrapper.emitted('update:rowsPerPage')?.[0]).toEqual([25])
  })

  it('supports firstLabel/prevLabel/nextLabel/lastLabel props and #first/#prev/#next/#last slots', () => {
    const withLabels = mount(Pagination, {
      props: {
        mode: 'cursor',
        hasPrev: true,
        hasMore: true,
        firstLabel: 'Start',
        prevLabel: 'Older',
        nextLabel: 'Newer',
        lastLabel: 'End'
      }
    })
    expect(withLabels.find('button[aria-label="Start"]').text()).toContain('Start')
    expect(withLabels.find('button[aria-label="Older"]').text()).toContain('Older')
    expect(withLabels.find('button[aria-label="Newer"]').text()).toContain('Newer')
    expect(withLabels.find('button[aria-label="End"]').text()).toContain('End')

    const withSlots = mount(Pagination, {
      props: {
        mode: 'cursor',
        hasPrev: true,
        hasMore: true
      },
      slots: {
        first: '<span class="custom-first">Top</span>',
        prev: '<span class="custom-prev">Back</span>',
        next: '<span class="custom-next">Forward</span>',
        last: '<span class="custom-last">Bottom</span>'
      }
    })
    expect(withSlots.find('.custom-first').text()).toBe('Top')
    expect(withSlots.find('.custom-prev').text()).toBe('Back')
    expect(withSlots.find('.custom-next').text()).toBe('Forward')
    expect(withSlots.find('.custom-last').text()).toBe('Bottom')
  })
})

describe('DataTable cursor pagination', () => {
  const columns: DataTableColumn[] = [
    { key: 'id', label: 'ID' },
    { key: 'name', label: 'Name' }
  ]
  const rows = [
    { id: 1, name: 'Row 1' },
    { id: 2, name: 'Row 2' },
    { id: 3, name: 'Row 3' },
    { id: 4, name: 'Row 4' }
  ]

  it('does not slice rows in cursor mode even when rows.length > rowsPerPage', () => {
    const wrapper = mount(DataTable, {
      props: {
        columns,
        value: rows,
        paginator: true,
        paginationMode: 'cursor',
        rowsPerPage: 2,
        hasPrev: true,
        hasMore: true
      }
    })

    expect(wrapper.findAll('tbody tr.data-table__row')).toHaveLength(4)
  })

  it('forwards first, prev, next, last, cursor-change, and #first/#prev/#next/#last slots in cursor mode', async () => {
    const wrapper = mount(DataTable, {
      props: {
        columns,
        value: rows.slice(0, 2),
        paginator: true,
        paginationMode: 'cursor',
        rowsPerPage: 2,
        hasPrev: true,
        hasMore: true,
        firstLabel: 'First',
        prevLabel: 'Prev',
        nextLabel: 'Next',
        lastLabel: 'Last'
      },
      slots: {
        first: '<span class="dt-first">Custom First</span>',
        prev: '<span class="dt-prev">Custom Prev</span>',
        next: '<span class="dt-next">Custom Next</span>',
        last: '<span class="dt-last">Custom Last</span>'
      }
    })

    expect(wrapper.find('.dt-first').text()).toBe('Custom First')
    expect(wrapper.find('.dt-prev').text()).toBe('Custom Prev')
    expect(wrapper.find('.dt-next').text()).toBe('Custom Next')
    expect(wrapper.find('.dt-last').text()).toBe('Custom Last')

    await wrapper.find('button[aria-label="First"]').trigger('click')
    await wrapper.find('button[aria-label="Prev"]').trigger('click')
    await wrapper.find('button[aria-label="Next"]').trigger('click')
    await wrapper.find('button[aria-label="Last"]').trigger('click')

    expect(wrapper.emitted('first')).toHaveLength(1)
    expect(wrapper.emitted('prev')).toHaveLength(1)
    expect(wrapper.emitted('next')).toHaveLength(1)
    expect(wrapper.emitted('last')).toHaveLength(1)
    expect(wrapper.emitted('cursor-change')).toEqual([
      [{ direction: 'first' }],
      [{ direction: 'prev' }],
      [{ direction: 'next' }],
      [{ direction: 'last' }]
    ])
  })
})
