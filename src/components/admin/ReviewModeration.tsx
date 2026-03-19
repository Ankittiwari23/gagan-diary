"use client";

import React, { useEffect, useState, useCallback, useRef } from "react";
import { Review } from "@/lib/store/types";

interface Pagination {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

type SortBy = "createdAt" | "author" | "status";
type SortDir = "asc" | "desc";
type StatusFilter = "all" | "pending" | "approved";

export default function ReviewModeration() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState<Pagination>({
    page: 1, pageSize: 10, total: 0, totalPages: 0,
  });
  const [sortBy, setSortBy] = useState<SortBy>("createdAt");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [actionLoading, setActionLoading] = useState<boolean>(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const latestParams = useRef({ sortBy, sortDir, statusFilter, search, pageSize: 10 });
  latestParams.current = { sortBy, sortDir, statusFilter, search, pageSize: pagination.pageSize };

  const fetchReviews = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const p = latestParams.current;
      const params = new URLSearchParams({
        page: String(page),
        pageSize: String(p.pageSize),
        sortBy: p.sortBy,
        sortDir: p.sortDir,
        status: p.statusFilter,
      });
      if (p.search) params.set("search", p.search);

      const res = await fetch(`/api/admin/reviews?${params}`);
      const data = await res.json();
      const fetched = data.reviews || [];
      const pag: Pagination = data.pagination || { page: 1, pageSize: 10, total: 0, totalPages: 0 };

      if (fetched.length === 0 && pag.page > 1) {
        return fetchReviews(pag.page - 1);
      }

      setReviews(fetched);
      setPagination(pag);
      setSelected(new Set());
    } catch {
      setReviews([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReviews(1);
  }, [sortBy, sortDir, statusFilter, search]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearch(searchInput);
  };

  const clearSearch = () => {
    setSearchInput("");
    setSearch("");
  };

  const goToPage = (page: number) => {
    if (page < 1 || page > pagination.totalPages) return;
    fetchReviews(page);
  };

  const toggleSort = (col: SortBy) => {
    if (sortBy === col) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(col);
      setSortDir("desc");
    }
  };

  const toggleSelect = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (selected.size === reviews.length) {
      setSelected(new Set());
    } else {
      setSelected(new Set(reviews.map((r) => r.id)));
    }
  };

  const handleApprove = async (id: string) => {
    setActionLoading(true);
    try {
      await fetch(`/api/reviews/${id}`, { method: "PUT" });
      await fetchReviews(pagination.page);
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    setActionLoading(true);
    try {
      await fetch(`/api/reviews/${id}`, { method: "DELETE" });
      await fetchReviews(pagination.page);
    } finally {
      setActionLoading(false);
    }
  };

  const handleBulkApprove = async () => {
    if (selected.size === 0) return;
    setActionLoading(true);
    try {
      await Promise.all(
        Array.from(selected).map((id) =>
          fetch(`/api/reviews/${id}`, { method: "PUT" })
        )
      );
      await fetchReviews(pagination.page);
    } finally {
      setActionLoading(false);
    }
  };

  const handleBulkDelete = async () => {
    if (selected.size === 0) return;
    if (!window.confirm(`Delete ${selected.size} review(s)?`)) return;
    setActionLoading(true);
    try {
      await Promise.all(
        Array.from(selected).map((id) =>
          fetch(`/api/reviews/${id}`, { method: "DELETE" })
        )
      );
      await fetchReviews(pagination.page);
    } finally {
      setActionLoading(false);
    }
  };

  const allSelected = reviews.length > 0 && selected.size === reviews.length;
  const someSelected = selected.size > 0;
  const pendingInSelection = reviews.filter(
    (r) => selected.has(r.id) && !r.approved
  ).length;

  const SortIcon = ({ col }: { col: SortBy }) => {
    if (sortBy !== col) return <span className="text-diary-ink/20 ml-1">↕</span>;
    return <span className="text-amber-600 ml-1">{sortDir === "asc" ? "↑" : "↓"}</span>;
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-100">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <h2 className="font-heading text-lg text-diary-ink flex items-center gap-2">
            Reviews
            {pagination.total > 0 && (
              <span className="text-xs bg-gray-100 text-diary-ink/60 px-2 py-0.5 rounded-full font-body">
                {pagination.total}
              </span>
            )}
          </h2>

          <div className="flex items-center gap-2 flex-wrap">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
              className="text-xs font-body border border-gray-200 rounded-lg px-2 py-1.5 bg-white text-diary-ink/70 focus:outline-none focus:ring-1 focus:ring-amber-300"
            >
              <option value="all">All</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
            </select>

            <form onSubmit={handleSearch} className="flex">
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search..."
                className="text-xs font-body border border-gray-200 rounded-l-lg px-3 py-1.5 w-36 sm:w-48 focus:outline-none focus:ring-1 focus:ring-amber-300"
              />
              <button
                type="submit"
                className="text-xs font-body bg-gray-100 border border-l-0 border-gray-200 rounded-r-lg px-2 py-1.5 text-diary-ink/50 hover:bg-gray-200 transition-colors"
              >
                Go
              </button>
            </form>
            {search && (
              <button
                onClick={clearSearch}
                className="text-[10px] font-body text-red-500 hover:text-red-700 transition-colors px-1"
                title="Clear search"
              >
                ✕ Clear
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Bulk action bar */}
      {someSelected && (
        <div className="px-6 py-2.5 bg-blue-50 border-b border-blue-100 flex items-center gap-3">
          <span className="text-xs font-body text-blue-700 font-medium">
            {selected.size} selected
          </span>
          {pendingInSelection > 0 && (
            <button
              onClick={handleBulkApprove}
              disabled={actionLoading}
              className="px-2.5 py-1 text-[11px] font-body rounded bg-green-100 text-green-700 hover:bg-green-200 transition-colors disabled:opacity-40"
            >
              Approve ({pendingInSelection})
            </button>
          )}
          <button
            onClick={handleBulkDelete}
            disabled={actionLoading}
            className="px-2.5 py-1 text-[11px] font-body rounded bg-red-100 text-red-600 hover:bg-red-200 transition-colors disabled:opacity-40"
          >
            Delete ({selected.size})
          </button>
          <button
            onClick={() => setSelected(new Set())}
            className="text-[10px] font-body text-blue-500 hover:text-blue-700 ml-auto transition-colors"
          >
            Deselect all
          </button>
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-gray-50/80 border-b border-gray-100">
            <tr>
              <th className="pl-4 pr-1 py-3 w-8">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={toggleSelectAll}
                  className="w-3.5 h-3.5 rounded border-gray-300 text-amber-600 focus:ring-amber-300 cursor-pointer"
                />
              </th>
              <th
                onClick={() => toggleSort("author")}
                className="px-3 py-3 text-[11px] font-body font-semibold text-diary-ink/50 uppercase tracking-wider cursor-pointer hover:text-diary-ink/80 select-none"
              >
                Author <SortIcon col="author" />
              </th>
              <th className="px-3 py-3 text-[11px] font-body font-semibold text-diary-ink/50 uppercase tracking-wider">
                Review
              </th>
              <th className="px-3 py-3 text-[11px] font-body font-semibold text-diary-ink/50 uppercase tracking-wider hidden md:table-cell">
                Diary
              </th>
              <th
                onClick={() => toggleSort("status")}
                className="px-3 py-3 text-[11px] font-body font-semibold text-diary-ink/50 uppercase tracking-wider cursor-pointer hover:text-diary-ink/80 select-none"
              >
                Status <SortIcon col="status" />
              </th>
              <th
                onClick={() => toggleSort("createdAt")}
                className="px-3 py-3 text-[11px] font-body font-semibold text-diary-ink/50 uppercase tracking-wider cursor-pointer hover:text-diary-ink/80 select-none hidden sm:table-cell"
              >
                Date <SortIcon col="createdAt" />
              </th>
              <th className="px-3 py-3 text-[11px] font-body font-semibold text-diary-ink/50 uppercase tracking-wider text-right">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {loading ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center">
                  <p className="font-body text-sm text-diary-ink/40 italic">Loading...</p>
                </td>
              </tr>
            ) : reviews.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center">
                  <p className="font-body text-sm text-diary-ink/40 italic">No reviews found</p>
                </td>
              </tr>
            ) : (
              reviews.map((review) => (
                <tr
                  key={review.id}
                  className={`hover:bg-gray-50/50 transition-colors ${
                    selected.has(review.id)
                      ? "bg-blue-50/40"
                      : !review.approved
                      ? "bg-amber-50/30"
                      : ""
                  }`}
                >
                  <td className="pl-4 pr-1 py-3 w-8">
                    <input
                      type="checkbox"
                      checked={selected.has(review.id)}
                      onChange={() => toggleSelect(review.id)}
                      className="w-3.5 h-3.5 rounded border-gray-300 text-amber-600 focus:ring-amber-300 cursor-pointer"
                    />
                  </td>
                  <td className="px-3 py-3">
                    <span className="font-body text-sm text-diary-ink/80 font-medium">
                      {review.author}
                    </span>
                  </td>
                  <td className="px-3 py-3 max-w-[250px]">
                    <p className="font-body text-sm text-diary-ink/70 truncate">
                      {review.text}
                    </p>
                  </td>
                  <td className="px-3 py-3 hidden md:table-cell">
                    <span className="font-body text-xs text-diary-ink/40">
                      {review.diarySlug}
                    </span>
                  </td>
                  <td className="px-3 py-3">
                    <span
                      className={`inline-flex items-center text-[10px] font-body font-medium px-2 py-0.5 rounded-full ${
                        review.approved
                          ? "bg-green-50 text-green-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {review.approved ? "Approved" : "Pending"}
                    </span>
                  </td>
                  <td className="px-3 py-3 hidden sm:table-cell">
                    <span className="font-body text-xs text-diary-ink/40">
                      {new Date(review.createdAt).toLocaleDateString()}
                    </span>
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex items-center justify-end gap-1.5">
                      {!review.approved && (
                        <button
                          onClick={() => handleApprove(review.id)}
                          disabled={actionLoading}
                          className="px-2 py-1 text-[10px] font-body rounded bg-green-50 text-green-700 hover:bg-green-100 transition-colors disabled:opacity-40"
                          title="Approve"
                        >
                          Approve
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(review.id)}
                        disabled={actionLoading}
                        className="px-2 py-1 text-[10px] font-body rounded bg-red-50 text-red-600 hover:bg-red-100 transition-colors disabled:opacity-40"
                        title="Delete"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination footer */}
      {pagination.totalPages > 1 && (
        <div className="px-6 py-3 border-t border-gray-100 flex items-center justify-between">
          <p className="font-body text-[11px] text-diary-ink/40">
            Showing {(pagination.page - 1) * pagination.pageSize + 1}–
            {Math.min(pagination.page * pagination.pageSize, pagination.total)} of{" "}
            {pagination.total}
          </p>
          <div className="flex items-center gap-1">
            <button
              onClick={() => goToPage(1)}
              disabled={pagination.page === 1}
              className="px-2 py-1 text-xs font-body rounded border border-gray-200 text-diary-ink/50 hover:bg-gray-100 disabled:opacity-30 transition-colors"
            >
              «
            </button>
            <button
              onClick={() => goToPage(pagination.page - 1)}
              disabled={pagination.page === 1}
              className="px-2 py-1 text-xs font-body rounded border border-gray-200 text-diary-ink/50 hover:bg-gray-100 disabled:opacity-30 transition-colors"
            >
              ‹
            </button>
            <span className="px-3 py-1 text-xs font-body text-diary-ink/60">
              {pagination.page} / {pagination.totalPages}
            </span>
            <button
              onClick={() => goToPage(pagination.page + 1)}
              disabled={pagination.page === pagination.totalPages}
              className="px-2 py-1 text-xs font-body rounded border border-gray-200 text-diary-ink/50 hover:bg-gray-100 disabled:opacity-30 transition-colors"
            >
              ›
            </button>
            <button
              onClick={() => goToPage(pagination.totalPages)}
              disabled={pagination.page === pagination.totalPages}
              className="px-2 py-1 text-xs font-body rounded border border-gray-200 text-diary-ink/50 hover:bg-gray-100 disabled:opacity-30 transition-colors"
            >
              »
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
