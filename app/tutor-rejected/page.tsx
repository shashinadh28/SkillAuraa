export default function TutorRejected() {
    return (
      <div className="flex items-center justify-center h-screen bg-red-100">
        <div className="p-8 bg-white rounded shadow text-center">
          <h1 className="text-2xl font-bold text-red-600">Account Rejected</h1>
          <p className="mt-4 text-gray-700">
            Your account has been rejected by the admin. Please contact support for further assistance.
          </p>
        </div>
      </div>
    );
  }
  