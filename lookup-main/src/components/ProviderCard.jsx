import { Link } from "react-router-dom";
import VerifiedBadge from "./VerifiedBadge";
import StarRating from "./StarRating";

export default function ProviderCard({ provider }) {
  const { id, name, description, imageUrl, address, isVerified, avgRating, reviewCount } = provider;

  return (
    <Link
      to={`/providers/${id}`}
      className="bg-white rounded-xl border border-gray-200 hover:shadow-md hover:border-indigo-300 transition-all duration-200 flex flex-col overflow-hidden group"
    >
      {/* Image */}
      <div className="h-36 bg-gray-100 overflow-hidden">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
            onError={(e) => { e.target.style.display = "none"; }}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-4xl text-gray-300">
            🏢
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-4 flex flex-col gap-2 flex-1">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold text-gray-800 text-sm leading-tight">{name}</h3>
          {isVerified && <VerifiedBadge />}
        </div>

        {description && (
          <p className="text-xs text-gray-500 line-clamp-2">{description}</p>
        )}

        {address && (
          <p className="text-xs text-gray-400 flex items-center gap-1">
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M17.657 16.657L13.414 20.9a1.998 1.998 0 0 1-2.827 0l-4.244-4.243a8 8 0 1 1 11.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M15 11a3 3 0 1 1-6 0 3 3 0 0 1 6 0z" />
            </svg>
            {address}
          </p>
        )}

        {/* Rating */}
        <div className="flex items-center gap-1 mt-auto pt-2">
          <StarRating rating={Math.round(avgRating || 0)} size="sm" />
          <span className="text-xs text-gray-400">
            {avgRating ? avgRating.toFixed(1) : "No ratings"}{" "}
            {reviewCount ? `(${reviewCount})` : ""}
          </span>
        </div>
      </div>
    </Link>
  );
}
