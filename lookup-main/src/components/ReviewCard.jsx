import StarRating from "./StarRating";

export default function ReviewCard({ review }) {
  const { userName, rating, comment, createdAt } = review;

  const date = createdAt?.toDate
    ? createdAt.toDate().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })
    : "";

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-4 flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {/* Avatar placeholder */}
          <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-sm font-bold">
            {userName ? userName[0].toUpperCase() : "?"}
          </div>
          <div>
            <p className="text-sm font-medium text-gray-800">{userName || "Anonymous"}</p>
            {date && <p className="text-xs text-gray-400">{date}</p>}
          </div>
        </div>
        <StarRating rating={rating} size="sm" />
      </div>

      {comment && (
        <p className="text-sm text-gray-600 leading-relaxed">{comment}</p>
      )}
    </div>
  );
}
