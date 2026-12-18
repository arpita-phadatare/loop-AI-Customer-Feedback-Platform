
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface Props {
  id: string;
  content: string;
  status: "NEW" | "REVIEWED" | "ACTIONED";
}

export default function EditFeedbackButton({
  id,
  content,
  status,
}: Props) {
  const router = useRouter();

  const [isEditing, setIsEditing] = useState(false);
  const [updatedContent, setUpdatedContent] = useState(content);
  const [updatedStatus, setUpdatedStatus] = useState(status);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleUpdate() {
    if (!updatedContent.trim()) {
      setError("Feedback content cannot be empty.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const res = await fetch(`/api/feedback/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          content: updatedContent,
          status: updatedStatus,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Update failed");
      }

      setIsEditing(false);
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mb-6">
      {!isEditing ? (
        <button
          type="button"
          onClick={() => setIsEditing(true)}
          className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-medium text-white hover:bg-indigo-500 transition"
        >
          Edit Feedback
        </button>
      ) : (
        <div className="space-y-4 rounded-xl border border-gray-700 bg-gray-900 p-5">
          <h3 className="text-lg font-semibold text-white">
            Edit Feedback
          </h3>

          <div>
            <label className="mb-2 block text-sm text-gray-400">
              Feedback Content
            </label>

            <textarea
              value={updatedContent}
              onChange={(e) => setUpdatedContent(e.target.value)}
              rows={5}
              className="w-full rounded-lg border border-gray-700 bg-[#111827] p-3 text-white outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-gray-400">
              Status
            </label>

            <select
              value={updatedStatus}
              onChange={(e) =>
                setUpdatedStatus(
                  e.target.value as "NEW" | "REVIEWED" | "ACTIONED"
                )
              }
              className="w-full rounded-lg border border-gray-700 bg-[#111827] p-3 text-white outline-none focus:border-indigo-500"
            >
              <option value="NEW">NEW</option>
              <option value="REVIEWED">REVIEWED</option>
              <option value="ACTIONED">ACTIONED</option>
            </select>
          </div>

          {error && (
            <p className="text-sm text-red-400">{error}</p>
          )}

          <div className="flex gap-3">
            <button
              type="button"
              onClick={handleUpdate}
              disabled={loading}
              className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-medium text-white hover:bg-indigo-500 disabled:opacity-50"
            >
              {loading ? "Saving..." : "Save Changes"}
            </button>

            <button
              type="button"
              onClick={() => {
                setUpdatedContent(content);
                setUpdatedStatus(status);
                setError("");
                setIsEditing(false);
              }}
              disabled={loading}
              className="rounded-lg border border-gray-600 px-5 py-2 text-sm text-gray-300 hover:bg-gray-800"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
