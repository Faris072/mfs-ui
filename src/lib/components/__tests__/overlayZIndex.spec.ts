import { nextTick } from 'vue'
import { afterEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import Drawer from '../Drawer.vue'
import Modal from '../Modal.vue'
import Image from '../Image.vue'
import { acquireOverlayZIndex, releaseOverlayZIndex } from '../../utils/overlayZIndex'

describe('overlayZIndex', () => {
  const wrappers: Array<{ unmount: () => void }> = []

  afterEach(() => {
    while (wrappers.length) wrappers.pop()?.unmount()
    document.body.innerHTML = ''
    document.body.style.overflow = ''
  })

  it('increments, caps at 10039, and resets when all overlays close', () => {
    const z1 = acquireOverlayZIndex()
    const z2 = acquireOverlayZIndex()
    expect(z1).toBe(10001)
    expect(z2).toBe(10002)

    for (let i = 0; i < 50; i++) {
      expect(acquireOverlayZIndex()).toBeLessThanOrEqual(10039)
    }

    for (let i = 0; i < 52; i++) {
      releaseOverlayZIndex()
    }

    expect(acquireOverlayZIndex()).toBe(10001)
    releaseOverlayZIndex()
  })

  it('stacks Modal and Image preview above an open Drawer', async () => {
    const drawer = mount(Drawer, { props: { modelValue: true }, attachTo: document.body })
    const modal = mount(Modal, { props: { modelValue: true }, attachTo: document.body })
    const image = mount(Image, { props: { src: 'test.png', preview: true }, attachTo: document.body })
    wrappers.push(drawer, modal, image)

    await image.find('img').trigger('load')
    await image.find('.mfs-image').trigger('click')

    const drawerEl = document.body.querySelector('.mfs-drawer-backdrop') as HTMLElement
    const modalEl = document.body.querySelector('.modal-backdrop') as HTMLElement
    const imageEl = document.body.querySelector('.mfs-image__modal') as HTMLElement

    const drawerZ = Number(drawerEl.style.zIndex)
    const modalZ = Number(modalEl.style.zIndex)
    const imageZ = Number(imageEl.style.zIndex)

    expect(modalZ).toBeGreaterThan(drawerZ)
    expect(imageZ).toBeGreaterThan(modalZ)
    expect(imageZ).toBeLessThan(10040)
  })

  it('stacks a newly opened Drawer above an already open Modal', async () => {
    const modal = mount(Modal, { props: { modelValue: true }, attachTo: document.body })
    const drawer = mount(Drawer, { props: { modelValue: true }, attachTo: document.body })
    wrappers.push(modal, drawer)

    await nextTick()

    const modalZ = Number((document.body.querySelector('.modal-backdrop') as HTMLElement).style.zIndex)
    const drawerZ = Number((document.body.querySelector('.mfs-drawer-backdrop') as HTMLElement).style.zIndex)

    expect(drawerZ).toBeGreaterThan(modalZ)
    expect(drawerZ).toBeLessThan(10040)
  })
})
