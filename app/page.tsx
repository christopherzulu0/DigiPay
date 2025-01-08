import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { UserButton } from "@clerk/nextjs";

// Function to fetch user data from the database
async function getUserData(clerkUserId: string) {
  const user = await prisma.user.findUnique({
    where: {
      clerkUserId,
    },
    select: {
      firstName: true,
      lastName: true,
      email: true,
      memberId: true,
      status: true,
      role: true,
      joinedDate: true,
    },
  });
  return user;
}

export default async function Home() {
  // Get the session using Clerk's auth function
  const session = auth();

  // Redirect to sign-in if the user is not authenticated
  if (!session || !(await session).userId) {
    redirect("/sign-in");
  }

  // Fetch the user's data using their Clerk user ID
  const user = await getUserData((await session).userId);

  // Redirect to complete-profile if the user doesn't exist
  if (!user) {
    redirect("/complete-profile");
  }

  // Redirect based on the user's role
  switch (user.role) {
    case "ADMIN":
      redirect("/Dashboards/Admin");
      break;
    case "KYC_APPROVER":
      redirect("/Dashboards/Admin");
      break;
    case "LOAN_APPROVER":
      redirect("/Dashboards/Admin");
      break;
    case "MEMBER":
      redirect("/Dashboards/Member");
      break;
    default:
      // Redirect to a default page if the role is not recognized
      redirect("/Dashboards/Member");
  }

  // If no redirection happens, render the default dashboard
  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex-shrink-0">
              <h1 className="text-xl font-bold">Dashboard</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-gray-700">{user.email}</span>
              <UserButton afterSignOutUrl="/" />
            </div>
          </div>
        </div>
      </nav>

      <main className="py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <div className="bg-white shadow-sm rounded-lg p-6">
            <div className="pb-5 border-b border-gray-200">
              <h2 className="text-2xl font-semibold text-gray-900">
                Welcome, {user.firstName} {user.lastName}
              </h2>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <h3 className="text-lg font-medium text-gray-900">
                  Account Details
                </h3>
                <dl className="mt-4 space-y-4">
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Member ID
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {user.memberId}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Status
                    </dt>
                    <dd className="mt-1">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          user.status === "ACTIVE"
                            ? "bg-green-100 text-green-800"
                            : "bg-yellow-100 text-yellow-800"
                        }`}
                      >
                        {user.status}
                      </span>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Role</dt>
                    <dd className="mt-1 text-sm text-gray-900">{user.role}</dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">
                      Joined Date
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {new Date(user.joinedDate).toLocaleDateString()}
                    </dd>
                  </div>
                </dl>
              </div>

              <div>
                <h3 className="text-lg font-medium text-gray-900">
                  Quick Actions
                </h3>
                <div className="mt-4 space-y-4">
                  <button className="w-full inline-flex items-center justify-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
                    View Profile
                  </button>
                  <button className="w-full inline-flex items-center justify-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
                    Update Information
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}