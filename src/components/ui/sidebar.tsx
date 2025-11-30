
"use client"

import * as React from "react"
import { cva } from "class-variance-authority"
import { useIsMobile } from "@/hooks/use-mobile"
import { useSidebar } from "@/hooks/use-sidebar"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent } from "@/components/ui/sheet"
import { Menu } from "lucide-react"

import { cn } from "@/lib/utils"

const sidebarVariants = cva(
  "fixed z-50 h-full transition-all duration-300 ease-in-out",
  {
    variants: {
      variant: {
        drawer: "w-64",
        collapsible:
          "data-[state=closed]:w-14 data-[state=opened]:w-64 data-[state=closed]:data-[collapsible=icon]:w-20",
        minimal: "w-20",
        inset: "left-4 top-4 h-[calc(100vh-2rem)] w-20 rounded-2xl",
      },
    },
    defaultVariants: {
      variant: "collapsible",
    },
  }
)

interface SidebarProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "drawer" | "collapsible" | "minimal" | "inset"
  collapsible?: "icon" | "link"
}

export function SidebarProvider({
  variant: initialVariant = "collapsible",
  collapsible: initialCollapsible = "icon",
  children,
}: React.PropsWithChildren<
  Pick<SidebarProps, "variant" | "collapsible">
>) {
  const isMobile = useIsMobile()
  const {
    isOpened,
    setIsOpened,
    variant,
    setVariant,
    collapsible,
    setCollapsible,
  } = useSidebar()

  React.useEffect(() => {
    if (isMobile) {
      setVariant("drawer")
    } else {
      setVariant(initialVariant)
      setIsOpened(true)
    }
  }, [isMobile, initialVariant, setVariant, setIsOpened])

  React.useEffect(() => {
    setCollapsible(initialCollapsible)
  }, [initialCollapsible, setCollapsible])

  const contextValue = React.useMemo(
    () => ({
      isOpened,
      setIsOpened,
      variant,
      collapsible,
    }),
    [isOpened, setIsOpened, variant, collapsible]
  )
    
  return (
    <div
      data-testid="sidebar-provider"
      data-variant={variant}
      data-collapsible={collapsible}
      data-state={isOpened ? "opened" : "closed"}
      className={cn(isOpened ? 'sidebar-opened' : '')}
    >
      {variant === "drawer" ? (
        <Sheet open={isOpened} onOpenChange={setIsOpened}>
          <SheetContent side="left" className="w-64 p-0">
            {children}
          </SheetContent>
        </Sheet>
      ) : (
        children
      )}
    </div>
  )
}
SidebarProvider.displayName = "SidebarProvider"

export function SidebarTrigger({
  className,
  ...props
}: React.ComponentProps<typeof Button>) {
  const { isOpened, setIsOpened } = useSidebar()

  return (
    <Button
      variant="ghost"
      size="icon"
      className={cn("size-10", className)}
      aria-label={isOpened ? "Close sidebar" : "Open sidebar"}
      onClick={() => setIsOpened(!isOpened)}
      {...props}
    >
      <Menu />
    </Button>
  )
}

const Sidebar = React.forwardRef<HTMLDivElement, SidebarProps>(
  ({ className, variant, collapsible, ...props }, ref) => {
    const { isOpened } = useSidebar()

    return (
      <aside
        ref={ref}
        data-testid="sidebar"
        data-variant={variant}
        data-collapsible={collapsible}
        data-state={isOpened ? "opened" : "closed"}
        className={cn(sidebarVariants({ variant }), className, 'border-r bg-background')}
        {...props}
      />
    )
  }
)
Sidebar.displayName = "Sidebar"

const SidebarHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <header
    ref={ref}
    data-testid="sidebar-header"
    className={cn("h-16 border-b", className)}
    {...props}
  />
))
SidebarHeader.displayName = "SidebarHeader"

const SidebarContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    data-testid="sidebar-content"
    className={cn("h-[calc(100%-8rem)] overflow-auto", className)}
    {...props}
  />
))
SidebarContent.displayName = "SidebarContent"

const SidebarMenu = React.forwardRef<
  HTMLUListElement,
  React.HTMLAttributes<HTMLUListElement>
>(({ className, ...props }, ref) => (
  <ul
    ref={ref}
    data-testid="sidebar-menu"
    className={cn("space-y-2 p-4", className)}
    {...props}
  />
))
SidebarMenu.displayName = "SidebarMenu"

const SidebarMenuItem = React.forwardRef<
  HTMLLIElement,
  React.HTMLAttributes<HTMLLIElement>
>(({ className, ...props }, ref) => (
  <li ref={ref} data-testid="sidebar-menu-item" className={cn(className)} {...props} />
))
SidebarMenuItem.displayName = "SidebarMenuItem"

const SidebarMenuButton = React.forwardRef<
  HTMLButtonElement,
  React.ComponentProps<typeof Button> & {
    isActive?: boolean
    tooltip?: {
      children: React.ReactNode
      props?: React.ComponentProps<typeof import("@/components/ui/tooltip").TooltipContent>
    }
  }
>(({ className, isActive, tooltip, children, ...props }, ref) => {
  const { isOpened, variant, collapsible } = useSidebar()
  const { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } =
    require("@/components/ui/tooltip") as typeof import("@/components/ui/tooltip")

  const buttonContent = (
    <Button
      ref={ref}
      variant={isActive ? "secondary" : "ghost"}
      className={cn("h-12 w-full justify-start gap-4 px-4", className)}
      {...props}
    >
      {children}
    </Button>
  )

  if (
    !isOpened &&
    variant === "collapsible" &&
    collapsible === "icon" &&
    tooltip
  ) {
    return (
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>{buttonContent}</TooltipTrigger>
          <TooltipContent {...tooltip.props}>{tooltip.children}</TooltipContent>
        </Tooltip>
      </TooltipProvider>
    )
  }

  return buttonContent
})
SidebarMenuButton.displayName = "SidebarMenuButton"

const SidebarFooter = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <footer
    ref={ref}
    data-testid="sidebar-footer"
    className={cn(
      "absolute bottom-0 h-16 w-full border-t",
      className
    )}
    {...props}
  />
))
SidebarFooter.displayName = "SidebarFooter"

export {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
}
