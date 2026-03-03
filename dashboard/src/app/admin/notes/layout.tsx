import AdminSidebar from "@/components/AdminSidebar";

export default function NotesLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="flex min-h-screen bg-[#030303] text-white">
            <AdminSidebar />
            <main className="flex-1">
                {children}
            </main>
        </div>
    );
}
