
"use client"

import * as React from "react"
import { type VariantProps } from "class-variance-authority"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"
import { useSidebar } from "@/hooks/use-sidebar"
import { buttonVariants } from "@/components/ui/button"
import { useIsMobile } from "@/hooks/use-mobile"

const SidebarContext = React.createContext<UseSidebarContext>(
  {} as UseSidebarContext
)

type UseSidebarContext = {
  variant: "drawer" | "collapsible" | "minimal" | "inset"
  collapsible: "icon" | "link"
}

function SidebarRoot({
  className,
  variant,
  collapsible = "icon",
  ...props
}: React.ComponentProps<"aside"> & {
  variant: "drawer" | "collapsible" | "minimal" | "inset"
  collapsible?: "icon" | "link"
}) {
  const isMobile = useIsMobile()

  if (isMobile) {
    variant = "drawer"
  }

  return (
    <SidebarContext.Provider value={{ variant, collapsible }}>
      <aside
        className={cn(
          "flex flex-col",
          variant === "inset" && "p-1.5",
          className
        )}
        {...props}
      />
    </SidebarContext.Provider>
  )
}

function SidebarTrigger({
  className,
  ...props
}: React.ComponentProps<"button">) {
  const { isOpened, setIsOpened } = useSidebar()
  const { variant } = React.useContext(SidebarContext)
  if (variant === "collapsible" || variant === "minimal" || variant === "inset")
    return null
  return (
    <button
      onClick={() => {
        setIsOpened(!isOpened)
      }}
      className={cn(
        buttonVariants({
          variant: "ghost",
          size: "icon",
        }),
        className
      )}
      {...props}
    />
  )
}

const Sidebar = React.forwardRef<
  React.ElementRef<"div">,
  React.ComponentProps<"div"> & Partial<UseSidebarContext>
>(({ className, variant, collapsible, ...props }, ref) => {
  const isMobile = useIsMobile()
  const { isOpened, setIsOpened, setVariant, setCollapsible } = useSidebar()
  const value = React.useContext(SidebarContext)

  if (variant) setVariant(variant)
  if (collapsible) setCollapsible(collapsible)

  if (value.variant === "drawer") {
    return (
      <>
        <div
          onClick={() => {
            setIsOpened(false)
          }}
          className={cn(
            "fixed inset-0 z-40 bg-background/50 backdrop-blur-sm",
            isOpened ? "block" : "hidden"
          )}
        />
        <div
          ref={ref}
          className={cn(
            "fixed inset-y-0 left-0 z-50 h-screen w-64 -translate-x-full transition-transform duration-300 ease-in-out",
            isOpened && "translate-x-0",
            className
          )}
          {...props}
        />
      </>
    )
  }

  return (
    <TooltipProvider delayDuration={0}>
      <div
        ref={ref}
        data-collapsible={value.collapsible}
        className={cn(
          "h-full transition-all duration-300 ease-in-out",
          value.variant === "collapsible" &&
            "data-[collapsed=false]:w-64 data-[collapsed=true]:w-14",
          value.variant === "minimal" &&
            "data-[collapsed=false]:w-64 data-[collapsed=true]:w-0 data-[collapsed=true]:p-0",
          value.variant === "inset" &&
            "data-[collapsed=false]:w-64 data-[collapsed=true]:w-[52px]",
          className
        )}
        {...props}
      />
    </TooltipProvider>
  )
})
Sidebar.displayName = "Sidebar"
Sidebar.defaultProps = {
  "data-collapsed": true,
}

const SidebarHeader = React.forwardRef<
  React.ElementRef<"div">,
  React.ComponentProps<"div">
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "border-b border-sidebar-border p-2 group-data-[collapsed=true]:hidden",
      className
    )}
    {...props}
  />
))
SidebarHeader.displayName = "SidebarHeader"

const SidebarContent = React.forwardRef<
  React.ElementRef<"div">,
  React.ComponentProps<"div">
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "flex h-full flex-1 flex-col overflow-y-auto overflow-x-hidden",
      className
    )}
    {...props}
  />
))
SidebarContent.displayName = "SidebarContent"

const SidebarMenu = React.forwardRef<
  React.ElementRef<"div">,
  React.ComponentProps<"div">
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "flex flex-col gap-1 p-2 [&_a]:w-full",
      "group-data-[collapsible=icon]:group-data-[collapsed=true]:flex group-data-[collapsible=icon]:group-data-[collapsed=true]:items-center group-data-[collapsible=icon]:group-data-[collapsed=true]:justify-center",
      className
    )}
    {...props}
  />
))
SidebarMenu.displayName = "SidebarMenu"

const SidebarMenuItem = React.forwardRef<
  React.ElementRef<"div">,
  React.ComponentProps<"div">
>(({ className, ...props }, ref) => {
  const { variant } = React.useContext(SidebarContext)
  return (
    <div
      ref={ref}
      className={cn(
        "relative",
        variant === "inset" &&
          "before:absolute before:left-[calc(50%-18px)] before:top-1/2 before:h-1.5 before:w-1.5 before:-translate-y-1/2 before:rounded-full before:bg-sidebar-primary before:opacity-0 before:transition-opacity before:duration-300 before:ease-in-out",
        "data-[active=true]:before:opacity-100",
        className
      )}
      {...props}
    />
  )
})
SidebarMenuItem.displayName = "SidebarMenuItem"

const SidebarMenuButton = React.forwardRef<
  React.ElementRef<"button">,
  React.ComponentProps<"button"> &
    VariantProps<typeof buttonVariants> & {
      isActive?: boolean
      tooltip?:
        | {
            side?: "top" | "bottom" | "left" | "right"
            align?: "start" | "center" | "end"
          } & Omit<React.ComponentProps<typeof TooltipContent>, "content">
    }
>(
  (
    {
      className,
      variant,
      size,
      isActive,
      children,
      tooltip,
      ...props
    }: React.ComponentProps<"button"> &
      VariantProps<typeof buttonVariants> & {
        isActive?: boolean
        tooltip?:
          | {
              side?: "top" | "bottom" | "left" | "right"
              align?: "start" | "center" | "end"
            } & Omit<React.ComponentProps<typeof TooltipContent>, "content">
      },
    ref
  ) => {
    const { isOpened } = useSidebar()
    const { variant: sidebarVariant, collapsible } =
      React.useContext(SidebarContext)
    const Comp = (
      <button
        ref={ref}
        data-active={isActive}
        className={cn(
          buttonVariants({
            variant: variant || "ghost",
            size:
              sidebarVariant === "collapsible" && !isOpened
                ? "icon"
                : size || "default",
          }),
          "group-data-[collapsible=icon]:group-data-[collapsed=true]:h-10 group-data-[collapsible=icon]:group-data-[collapsed=true]:w-10 group-data-[collapsible=icon]:group-data-[collapsed=true]:p-0",
          "group-data-[collapsible=link]:group-data-[collapsed=true]:h-auto group-data-[collapsible=link]:group-data-[collapsed=true]:w-auto group-data-[collapsible=link]:group-data-[collapsed=true]:p-0 group-data-[collapsible=link]:group-data-[collapsed=true]:text-sm group-data-[collapsible=link]:group-data-[collapsed=true]:font-normal group-data-[collapsible=link]:group-data-[collapsed=true]:leading-none group-data-[collapsible=link]:group-data-[collapsed=true]:no-underline group-data-[collapsible=link]:group-data-[collapsed=true]:[--badge-size:0px]",
          "group-data-[collapsible=link]:group-data-[collapsed=true]:[--icon-margin:0px]",
          "data-[active=true]:bg-sidebar-accent data-[active=true]:text-sidebar-accent-foreground",
          "group-data-[variant=inset]:data-[active=true]:bg-transparent group-data-[variant=inset]:data-[active=true]:font-semibold group-data-[variant=inset]:data-[active=true]:text-sidebar-primary",
          className
        )}
        {...props}
      >
        {children}
      </button>
    )

    if (sidebarVariant !== "drawer" && !isOpened && tooltip) {
      const { children, ...tooltipProps } = tooltip
      return (
        <Tooltip {...tooltipProps}>
          <TooltipTrigger asChild>{Comp}</TooltipTrigger>
          <TooltipContent>{children}</TooltipContent>
        </Tooltip>
      )
    }

    return Comp
  }
)
SidebarMenuButton.displayName = "SidebarMenuButton"

const SidebarFooter = React.forwardRef<
  React.ElementRef<"div">,
  React.ComponentProps<"div">
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "border-t border-sidebar-border p-2 group-data-[collapsed=true]:hidden",
      className
    )}
    {...props}
  />
))
SidebarFooter.displayName = "SidebarFooter"

const SidebarSeparator = React.forwardRef<
  React.ElementRef<"hr">,
  React.ComponentProps<"hr">
>(({ className, ...props }, ref) => (
  <hr
    ref={ref}
    className={cn("border-sidebar-border", className)}
    {...props}
  />
))
SidebarSeparator.displayName = "SidebarSeparator"

const SidebarCollapsibleContext = React.createContext<{
  isCollapsible: boolean
}>({ isCollapsible: false })

const SidebarCollapsible = React.forwardRef<
  React.ElementRef<typeof Collapsible>,
  React.ComponentProps<typeof Collapsible>
>((props, ref) => {
  const { isOpened } = useSidebar()
  const { variant } = React.useContext(SidebarContext)

  if (variant === "drawer") {
    return (
      <SidebarCollapsibleContext.Provider value={{ isCollapsible: true }}>
        <Collapsible defaultOpen ref={ref} {...props} />
      </SidebarCollapsibleContext.Provider>
    )
  }
  return (
    <SidebarCollapsibleContext.Provider
      value={{ isCollapsible: isOpened || false }}
    >
      <Collapsible open={isOpened} ref={ref} {...props} />
    </SidebarCollapsibleContext.Provider>
  )
})
SidebarCollapsible.displayName = "SidebarCollapsible"

const SidebarCollapsibleTrigger = React.forwardRef<
  React.ElementRef<typeof CollapsibleTrigger>,
  React.ComponentProps<typeof CollapsibleTrigger>
>((props, ref) => <CollapsibleTrigger ref={ref} {...props} />)
SidebarCollapsibleTrigger.displayName = "SidebarCollapsibleTrigger"

const SidebarCollapsibleContent = React.forwardRef<
  React.ElementRef<typeof CollapsibleContent>,
  React.ComponentProps<typeof CollapsibleContent>
>((props, ref) => {
  const { isCollapsible } = React.useContext(SidebarCollapsibleContext)
  return isCollapsible ? <CollapsibleContent ref={ref} {...props} /> : null
})
SidebarCollapsibleContent.displayName = "SidebarCollapsibleContent"

const SidebarInset = React.forwardRef<
  React.ElementRef<"div">,
  React.ComponentProps<"div">
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("p-1.5 group-data-[collapsed=true]:hidden", className)}
    {...props}
  />
))
SidebarInset.displayName = "SidebarInset"

function SidebarProvider({ children }: { children: React.ReactNode }) {
  const isMobile = useIsMobile()
  const [isOpened, setIsOpened] = React.useState(!isMobile)
  const [variant, setVariant] = React.useState<
    "drawer" | "collapsible" | "minimal" | "inset"
  >("collapsible")
  const [collapsible, setCollapsible] = React.useState<"icon" | "link">("icon")

  return (
    <useSidebar.Provider
      value={{
        isOpened,
        setIsOpened,
        variant,
        setVariant,
        collapsible,
        setCollapsible,
      }}
    >
      {children}
    </useSidebar.Provider>
  )
}

export {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarSeparator,
  SidebarCollapsible,
  SidebarCollapsibleTrigger,
  SidebarCollapsibleContent,
  SidebarRoot,
  SidebarTrigger,
  SidebarInset,
  SidebarProvider,
}
