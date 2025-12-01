import { redirect } from "next/navigation"
import { auth } from "@/lib/auth"
import { AdminSidebar } from "@/components/admin/sidebar"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Menu } from "lucide-react"

export default async function AdminLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const session = await auth()

    // Verificar autenticación
    if (!session) {
        redirect("/auth/login?callbackUrl=/admin")
    }

    const userRole = session.user.role

    // Verificar que sea ADMIN, SUPER_ADMIN u ORGANIZER
    if (!["ADMIN", "SUPER_ADMIN", "ORGANIZER"].includes(userRole)) {
        redirect("/")
    }

    return (
        <div className="flex min-h-screen bg-background">
            {/* Desktop Sidebar */}
            <aside className="hidden md:flex w-64 flex-col fixed inset-y-0 z-50">
                <AdminSidebar userRole={userRole} />
            </aside>

            {/* Mobile Header & Content */}
            <div className="flex-1 flex flex-col md:pl-64 transition-all duration-300">
                {/* Mobile Header */}
                <header className="md:hidden sticky top-0 z-40 flex h-16 items-center gap-4 border-b bg-background px-6 shadow-sm">
                    <Sheet>
                        <SheetTrigger asChild>
                            <Button variant="outline" size="icon" className="md:hidden">
                                <Menu className="h-5 w-5" />
                                <span className="sr-only">Toggle Menu</span>
                            </Button>
                        </SheetTrigger>
                        <SheetContent side="left" className="p-0 w-64 border-r">
                            <AdminSidebar userRole={userRole} />
                        </SheetContent>
                    </Sheet>
                    <div className="flex items-center gap-2 font-bold text-lg">
                        <img
                            src="/copa-unc-logo-original.png"
                            alt="Logo"
                            className="h-8 w-8 object-contain"
                        />
                        Copa UNC Admin
                    </div>
                </header>

                <main className="flex-1 p-4 md:p-8 overflow-y-auto">
                    {children}
                </main>
            </div>
        </div>
    )
}
