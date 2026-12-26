import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import DataTable, { type DataTableColumn } from '../DataTable.vue'

const columns: DataTableColumn[] = [
  { key: 'name', label: 'Name' },
  { key: 'role', label: 'Role' }
]

const sampleRows = [
  { id: 1, name: 'Alya', role: 'Design' },
  { id: 2, name: 'Bima', role: 'Frontend' },
  { id: 3, name: 'Citra', role: 'QA' },
  { id: 4, name: 'Dimas', role: 'Backend' }
]

describe('DataTable row reordering', () => {
  it('renders reorder handle column when reorderableRows is true and updates empty colspan', () => {
    const wrapper = mount(DataTable, {
      props: {
        columns,
        value: sampleRows,
        reorderableRows: true
      }
    })

    expect(wrapper.find('th.data-table__th--reorder').exists()).toBe(true)
    const handles = wrapper.findAll('button.data-table__reorder-handle')
    expect(handles).toHaveLength(4)

    const emptyWrapper = mount(DataTable, {
      props: {
        columns,
        value: [],
        reorderableRows: true
      }
    })
    expect(emptyWrapper.find('td.data-table__empty').attributes('colspan')).toBe('3')
  })

  it('reorders rows via HTML5 drag and drop and emits update:value and row-reorder', async () => {
    const wrapper = mount(DataTable, {
      props: {
        columns,
        value: sampleRows,
        reorderableRows: true
      }
    })

    const rows = wrapper.findAll('tbody tr.data-table__row')
    await rows[0].trigger('dragstart')
    await rows[2].trigger('dragover', { clientY: 100 })
    await rows[2].trigger('drop', { clientY: 100 })
    await rows[0].trigger('dragend')

    const expected = [sampleRows[1], sampleRows[2], sampleRows[0], sampleRows[3]]
    expect(wrapper.emitted('update:value')?.[0]).toEqual([expected])
    expect(wrapper.emitted('row-reorder')?.[0]).toEqual([
      { dragIndex: 0, dropIndex: 2, value: expected }
    ])
  })

  it('accounts for offset pagination slice when computing dragIndex and dropIndex', async () => {
    const wrapper = mount(DataTable, {
      props: {
        columns,
        value: sampleRows,
        reorderableRows: true,
        paginator: true,
        rowsPerPage: 2,
        page: 2
      }
    })

    const rows = wrapper.findAll('tbody tr.data-table__row')
    expect(rows).toHaveLength(2)

    await rows[0].trigger('dragstart')
    await rows[1].trigger('dragover', { clientY: 100 })
    await rows[1].trigger('drop', { clientY: 100 })

    const expected = [sampleRows[0], sampleRows[1], sampleRows[3], sampleRows[2]]
    expect(wrapper.emitted('update:value')?.[0]).toEqual([expected])
    expect(wrapper.emitted('row-reorder')?.[0]).toEqual([
      { dragIndex: 2, dropIndex: 3, value: expected }
    ])
  })

  it('reorders rows via ArrowDown and ArrowUp on the handle button', async () => {
    const wrapper = mount(DataTable, {
      props: {
        columns,
        value: sampleRows,
        reorderableRows: true
      }
    })

    const handles = wrapper.findAll('button.data-table__reorder-handle')
    await handles[0].trigger('keydown', { key: 'ArrowDown' })

    const afterDown = [sampleRows[1], sampleRows[0], sampleRows[2], sampleRows[3]]
    expect(wrapper.emitted('update:value')?.[0]).toEqual([afterDown])
    expect(wrapper.emitted('row-reorder')?.[0]).toEqual([
      { dragIndex: 0, dropIndex: 1, value: afterDown }
    ])

    await handles[2].trigger('keydown', { key: 'ArrowUp' })
    const afterUp = [sampleRows[0], sampleRows[2], sampleRows[1], sampleRows[3]]
    expect(wrapper.emitted('update:value')?.[1]).toEqual([afterUp])
    expect(wrapper.emitted('row-reorder')?.[1]).toEqual([
      { dragIndex: 2, dropIndex: 1, value: afterUp }
    ])
  })

  it('disables reordering when loading is true', async () => {
    const wrapper = mount(DataTable, {
      props: {
        columns,
        value: sampleRows,
        reorderableRows: true,
        loading: true
      }
    })

    const handle = wrapper.find('button.data-table__reorder-handle')
    expect((handle.element as HTMLButtonElement).disabled).toBe(true)

    await handle.trigger('keydown', { key: 'ArrowDown' })
    expect(wrapper.emitted('update:value')).toBeUndefined()
    expect(wrapper.emitted('row-reorder')).toBeUndefined()
  })
})
