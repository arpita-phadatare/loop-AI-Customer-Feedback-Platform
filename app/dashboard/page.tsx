import { auth } from "@/auth";
import { redirect } from "next/navigation";

export default async function DashboardPage() {

  const session = await auth();

  if (!session) {
    redirect("/login");
  }

  return (
    <div>
      <h1>Dashboard</h1>

      <p>
        Welcome {session.user?.name}
      </p>

      <p>
        Role: {session.user?.role}
      </p>

      <p>
        Workspace ID: {session.user?.workspaceId}
      </p>

    </div>
  );
}