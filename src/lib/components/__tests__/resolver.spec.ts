import { describe, expect, it } from 'vitest'
import { MfsUiResolver } from '../../resolver'

describe('MfsUiResolver', () => {
  it('resolves canonical component names', () => {
    const resolve = MfsUiResolver()

    expect(resolve('Button')).toEqual({
      name: 'default',
      from: '@mfs-atomic/ui/components/Button'
    })
    expect(resolve('DataTable')).toEqual({
      name: 'default',
      from: '@mfs-atomic/ui/components/DataTable'
    })
    expect(resolve('Column')).toEqual({
      name: 'default',
      from: '@mfs-atomic/ui/components/Column'
    })
  })

  it('resolves all 18 PrimeVue-style aliases to canonical component paths', () => {
    const resolve = MfsUiResolver()
    const aliases: Array<[string, string]> = [
      ['InputText', 'Input'],
      ['ToggleSwitch', 'Switch'],
      ['InputSwitch', 'Switch'],
      ['Dialog', 'Modal'],
      ['Dropdown', 'Select'],
      ['Calendar', 'DatePicker'],
      ['Tag', 'Chip'],
      ['Message', 'Alert'],
      ['Sidebar', 'Drawer'],
      ['OverlayPanel', 'Popover'],
      ['Menubar', 'Navbar'],
      ['TabView', 'Tabs'],
      ['Paginator', 'Pagination'],
      ['Stepper', 'Steps'],
      ['CascadeSelect', 'Cascader'],
      ['DeferredContent', 'Deferred'],
      ['Draggable', 'SortableList'],
      ['InputChips', 'Chips']
    ]

    for (const [alias, canonical] of aliases) {
      expect(resolve(alias)).toEqual({
        name: 'default',
        from: `@mfs-atomic/ui/components/${canonical}`
      })
    }
  })

  it('handles custom prefix option', () => {
    const resolve = MfsUiResolver({ prefix: 'Mfs' })

    expect(resolve('MfsButton')).toEqual({
      name: 'default',
      from: '@mfs-atomic/ui/components/Button'
    })
    expect(resolve('MfsDialog')).toEqual({
      name: 'default',
      from: '@mfs-atomic/ui/components/Modal'
    })
    expect(resolve('Button')).toBeUndefined()
    expect(resolve('Mfs')).toBeUndefined()
  })

  it('returns undefined for unknown components', () => {
    const resolve = MfsUiResolver()

    expect(resolve('UnknownWidget')).toBeUndefined()
    expect(resolve('')).toBeUndefined()
  })
})
