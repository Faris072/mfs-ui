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

  it('renders cursor mode without first/last, page numbers, ellipsis, or jump form', () => {
    const wrapper = mount(Pagination, {
      props: {
        mode: 'cursor',
        hasPrev: false,
        hasMore: true,
        showJumpTo: true
      }
    })

    expect(wrapper.find('button[aria-label="First page"]').exists()).toBe(false)
    expect(wrapper.find('button[aria-label="Last page"]').exists()).toBe(false)
    expect(wrapper.findAll('.pagination__btn--page')).toHaveLength(0)
    expect(wrapper.find('.pagination__ellipsis').exists()).toBe(false)
    expect(wrapper.find('.pagination__jump').exists()).toBe(false)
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

  it('emits prev, next, cursor-change, and update:rowsPerPage in cursor mode', async () => {
    const wrapper = mount(Pagination, {
      props: {
        mode: 'cursor',
        hasPrev: true,
        hasMore: true,
        rowsPerPage: 10,
        rowsPerPageOptions: [10, 25, 50]
      }
    })

    await wrapper.find('button[aria-label="Previous page"]').trigger('click')
    expect(wrapper.emitted('prev')).toHaveLength(1)
    expect(wrapper.emitted('cursor-change')?.[0]).toEqual([{ direction: 'prev' }])

    await wrapper.find('button[aria-label="Next page"]').trigger('click')
    expect(wrapper.emitted('next')).toHaveLength(1)
    expect(wrapper.emitted('cursor-change')?.[1]).toEqual([{ direction: 'next' }])

    const select = wrapper.findComponent(Select)
    expect(select.exists()).toBe(true)
    select.vm.$emit('update:modelValue', 25)
    await wrapper.vm.$nextTick()
    expect(wrapper.emitted('update:perPage')?.[0]).toEqual([25])
    expect(wrapper.emitted('update:rowsPerPage')?.[0]).toEqual([25])
  })

  it('supports prevLabel/nextLabel props and #prev/#next slots', () => {
    const withLabels = mount(Pagination, {
      props: {
        mode: 'cursor',
        hasPrev: true,
        hasMore: true,
        prevLabel: 'Older',
        nextLabel: 'Newer'
      }
    })
    expect(withLabels.find('button[aria-label="Older"]').text()).toContain('Older')
    expect(withLabels.find('button[aria-label="Newer"]').text()).toContain('Newer')

    const withSlots = mount(Pagination, {
      props: {
        mode: 'cursor',
        hasPrev: true,
        hasMore: true
      },
      slots: {
        prev: '<span class="custom-prev">Back</span>',
        next: '<span class="custom-next">Forward</span>'
      }
    })
    expect(withSlots.find('.custom-prev').text()).toBe('Back')
    expect(withSlots.find('.custom-next').text()).toBe('Forward')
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

  it('forwards prev, next, cursor-change, and #prev/#next slots in cursor mode', async () => {
    const wrapper = mount(DataTable, {
      props: {
        columns,
        value: rows.slice(0, 2),
        paginator: true,
        paginationMode: 'cursor',
        rowsPerPage: 2,
        hasPrev: true,
        hasMore: true,
        prevLabel: 'Prev',
        nextLabel: 'Next'
      },
      slots: {
        prev: '<span class="dt-prev">Custom Prev</span>',
        next: '<span class="dt-next">Custom Next</span>'
      }
    })

    expect(wrapper.find('.dt-prev').text()).toBe('Custom Prev')
    expect(wrapper.find('.dt-next').text()).toBe('Custom Next')

    await wrapper.find('button[aria-label="Prev"]').trigger('click')
    await wrapper.find('button[aria-label="Next"]').trigger('click')

    expect(wrapper.emitted('prev')).toHaveLength(1)
    expect(wrapper.emitted('next')).toHaveLength(1)
    expect(wrapper.emitted('cursor-change')).toEqual([
      [{ direction: 'prev' }],
      [{ direction: 'next' }]
    ])
  })
})
