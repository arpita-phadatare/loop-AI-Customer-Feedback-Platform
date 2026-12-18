
import { auth } from "@/auth";
import { redirect } from "next/navigation";

import Sidebar from "@/components/dashboard/Sidebar";
import Navbar from "@/components/dashboard/Navbar";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-[#080E1B] text-white selection:bg-violet-500/30">
      <Sidebar />

      <div className="min-h-screen md:ml-64">
        <Navbar
          userName={session.user?.name ?? "User"}
          userEmail={session.user?.email ?? ""}
          userRole={session.user?.role ?? "USER"}
        />

        <main className="min-h-[calc(100vh-80px)] px-4 pt-6 pb-24 sm:px-6 sm:pt-8 md:pb-8 lg:px-8">
         {children}
       </main>
      </div>
    </div>
  );
}
