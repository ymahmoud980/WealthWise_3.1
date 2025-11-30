
"use client"

import { create } from "zustand"

type SidebarStore = {
  isOpened: boolean
  setIsOpened: (isOpened: boolean) => void
  variant: "drawer" | "collapsible" | "minimal" | "inset"
  setVariant: (variant: "drawer" | "collapsible" | "minimal" | "inset") => void
  collapsible: "icon" | "link"
  setCollapsible: (collapsible: "icon" | "link") => void
}

export const useSidebar = create<SidebarStore>((set) => ({
  isOpened: false,
  setIsOpened: (isOpened) => set({ isOpened }),
  variant: "collapsible",
  setVariant: (variant) => set({ variant }),
  collapsible: "icon",
  setCollapsible: (collapsible) => set({ collapsible }),
}))

    