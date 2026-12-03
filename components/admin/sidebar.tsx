"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
    LayoutDashboard,
    Trophy,
    Calendar,
    Medal,
    Users,
    LogOut,
    Home,
    Megaphone,
    MessageSquare,
    Zap
} from "lucide-react"
import { logout } from "@/app/actions/auth"

const sidebarItems = [
    {
        title: "Dashboard",
        href: "/admin/dashboard",
        icon: LayoutDashboard
    },
    {
        title: "Organizaciones",
        href: "/admin/organizations",
        icon: Users
    },
    {
        title: "Deportes",
        href: "/admin/sports",
        icon: Trophy
    },
    {
        title: "Generador de Grupos",
        href: "/admin/generator",
        icon: Zap
    },
    {
        title: "Fixture",
        href: "/admin/fixtures",
        icon: Calendar
    },
    {
        title: "Fase Final",
        href: "/admin/finals",
        icon: Trophy
    },
    {
        title: "Resultados",
        href: "/admin/results",
        icon: Medal
    },
    {
        title: "Sponsors",
        href: "/admin/sponsors",
        icon: Megaphone
    },
    {
        title: "Mensajes Hinchada",
        href: "/admin/messages",
        icon: MessageSquare
    }
]

export function AdminSidebar({ userRole = "ADMIN" }: { userRole?: string }) {
    const pathname = usePathname()

    // Filter items based on role
    const filteredItems = sidebarItems.filter(item => {
        if (userRole === "SUPER_ADMIN" || userRole === "ADMIN") return true
        if (userRole === "ORGANIZER") {
            return ["/admin/dashboard", "/admin/results"].includes(item.href)
        }
        return false
    })

    return (
        <div className="flex flex-col h-full w-full border-r bg-card">
            <div className="p-6 border-b">
                <div className="flex items-center gap-2">
                    <img
                        src="/copa-unc-logo-original.png"
                        alt="Copa UNC Logo"
                        className="h-10 w-10 rounded-md object-contain"
                    />
                    <div className="flex flex-col">
                        <span className="text-lg font-bold leading-none">Copa UNC</span>
                        <span className="text-xs text-muted-foreground font-medium mt-1">
                            {userRole === "SUPER_ADMIN" ? "Super Admin" : userRole === "ORGANIZER" ? "Organizador" : "Admin"}
                        </span>
                    </div>
                </div>
            </div>

            <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
                {filteredItems.map((item) => {
                    const Icon = item.icon
                    const isActive = pathname === item.href

                    return (
                        <Link key={item.href} href={item.href}>
                            <Button
                                variant={isActive ? "secondary" : "ghost"}
                                className={cn(
                                    "w-full justify-start",
                                    isActive && "bg-secondary font-medium"
                                )}
                            >
                                <Icon className="mr-2 h-4 w-4" />
                                {item.title}
                            </Button>
                        </Link>
                    )
                })}
            </nav>

            <div className="p-4 border-t space-y-2 mt-auto">
                <Link href="/">
                    <Button variant="outline" className="w-full justify-start">
                        <Home className="mr-2 h-4 w-4" />
                        Ver Sitio Público
                    </Button>
                </Link>
                <form action={logout}>
                    <Button
                        type="submit"
                        variant="outline"
                        className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                        <LogOut className="mr-2 h-4 w-4" />
                        Cerrar Sesión
                    </Button>
                </form>
            </div>
        </div>
    )
}
