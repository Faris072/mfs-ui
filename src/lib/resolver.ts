export interface MfsUiResolverOptions {
  prefix?: string
}

export interface MfsComponentResolveResult {
  name: string
  from: string
}

export type MfsComponentResolver = (
  componentName: string
) => MfsComponentResolveResult | undefined

const COMPONENT_ALIASES: Record<string, string> = {
  InputText: 'Input',
  ToggleSwitch: 'Switch',
  InputSwitch: 'Switch',
  Dialog: 'Modal',
  Dropdown: 'Select',
  Calendar: 'DatePicker',
  DateTimePicker: 'DatePicker',
  Tag: 'Chip',
  Message: 'Alert',
  Sidebar: 'Drawer',
  OverlayPanel: 'Popover',
  Menubar: 'Navbar',
  TabView: 'Tabs',
  Paginator: 'Pagination',
  Stepper: 'Steps',
  CascadeSelect: 'Cascader',
  DeferredContent: 'Deferred',
  Draggable: 'SortableList',
  InputChips: 'Chips'
}

const CANONICAL_COMPONENTS = new Set<string>([
  'Accordion',
  'Alert',
  'AutoComplete',
  'Avatar',
  'AvatarGroup',
  'Badge',
  'BlockUI',
  'Breadcrumb',
  'Button',
  'ButtonGroup',
  'Card',
  'Carousel',
  'Cascader',
  'Chart',
  'Checkbox',
  'CheckboxGroup',
  'Chip',
  'Chips',
  'CodeEditor',
  'ColorPicker',
  'Column',
  'CommandPalette',
  'ConfirmDialog',
  'ConfirmPopup',
  'ContextMenu',
  'DataTable',
  'DataView',
  'DatePicker',
  'Deferred',
  'Divider',
  'Dock',
  'Drawer',
  'DynamicDialog',
  'Editor',
  'Fieldset',
  'FileUpload',
  'FloatLabel',
  'Fluid',
  'Form',
  'FormField',
  'Galleria',
  'IconField',
  'IftaLabel',
  'Image',
  'ImageCompare',
  'ImageCropper',
  'InfiniteScroll',
  'InlineMessage',
  'Inplace',
  'Input',
  'InputGroup',
  'InputGroupAddon',
  'InputIcon',
  'InputMask',
  'InputNumber',
  'InputOtp',
  'Knob',
  'Listbox',
  'Loader',
  'MegaMenu',
  'Mentions',
  'Menu',
  'MeterGroup',
  'Modal',
  'MultiSelect',
  'Navbar',
  'OrderList',
  'OrganizationChart',
  'OverlayBadge',
  'PageTransition',
  'Pagination',
  'Panel',
  'PanelMenu',
  'Password',
  'PickList',
  'Popover',
  'Portal',
  'ProgressBar',
  'ProgressSpinner',
  'RadioButton',
  'RadioButtonGroup',
  'Rating',
  'ScrollPanel',
  'ScrollTop',
  'Select',
  'SelectButton',
  'SignaturePad',
  'Skeleton',
  'SlideMenu',
  'Slider',
  'SortableList',
  'SpeedDial',
  'SplitButton',
  'Splitter',
  'Steps',
  'Switch',
  'TabMenu',
  'Tabs',
  'Terminal',
  'Textarea',
  'TieredMenu',
  'Timeline',
  'Toast',
  'ToggleButton',
  'Toolbar',
  'Tooltip',
  'Tree',
  'TreeSelect',
  'TreeTable',
  'VirtualScroller'
])

export function MfsUiResolver(options: MfsUiResolverOptions = {}): MfsComponentResolver {
  const prefix = options.prefix ?? ''

  return (componentName: string): MfsComponentResolveResult | undefined => {
    if (prefix && !componentName.startsWith(prefix)) {
      return undefined
    }

    const baseName = prefix ? componentName.slice(prefix.length) : componentName
    if (!baseName) {
      return undefined
    }

    const resolvedName = COMPONENT_ALIASES[baseName] ?? (CANONICAL_COMPONENTS.has(baseName) ? baseName : undefined)
    if (!resolvedName) {
      return undefined
    }

    return {
      name: 'default',
      from: `@mfs-atomic/ui/components/${resolvedName}`
    }
  }
}
