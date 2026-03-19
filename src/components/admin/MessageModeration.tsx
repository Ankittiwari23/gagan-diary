"use client";

import React, { useEffect, useState, useCallback, useRef } from "react";
import { AnonMessage } from "@/lib/store/types";

interface Pagination {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

type SortBy = "createdAt" | "status";
type SortDir = "asc" | "desc";
type StatusFilter = "all" | "unread" | "read";

export default function MessageModeration() {
  const [messages, setMessages] = useState<AnonMessage[]>([]);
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

  const fetchMessages = useCallback(async (page = 1) => {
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

      const res = await fetch(`/api/admin/messages?${params}`);
      const data = await res.json();
      const fetched = data.messages || [];
      const pag: Pagination = data.pagination || { page: 1, pageSize: 10, total: 0, totalPages: 0 };

      if (fetched.length === 0 && pag.page > 1) {
        return fetchMessages(pag.page - 1);
      }

      setMessages(fetched);
      setPagination(pag);
      setSelected(new Set());
    } catch {
      setMessages([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMessages(1);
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
    fetchMessages(page);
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
    if (selected.size === messages.length) {
      setSelected(new Set());
    } else {
      setSelected(new Set(messages.map((m) => m.id)));
    }
  };

  const handleMarkRead = async (id: string) => {
    setActionLoading(true);
    try {
      await fetch("/api/messages", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      await fetchMessages(pagination.page);
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    setActionLoading(true);
    try {
      await fetch("/api/admin/messages", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      await fetchMessages(pagination.page);
    } finally {
      setActionLoading(false);
    }
  };

  const handleBulkDelete = async () => {
    if (selected.size === 0) return;
    if (!window.confirm(`Delete ${selected.size} message(s)?`)) return;
    setActionLoading(true);
    try {
      await Promise.all(
        Array.from(selected).map((id) =>
          fetch("/api/admin/messages", {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id }),
          })
        )
      );
      await fetchMessages(pagination.page);
    } finally {
      setActionLoading(false);
    }
  };

  const handleBulkMarkRead = async () => {
    if (selected.size === 0) return;
    setActionLoading(true);
    try {
      await Promise.all(
        Array.from(selected).map((id) =>
          fetch("/api/messages", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id }),
          })
        )
      );
      await fetchMessages(pagination.page);
    } finally {
      setActionLoading(false);
    }
  };

  const allSelected = messages.length > 0 && selected.size === messages.length;
  const someSelected = selected.size > 0;
  const unreadInSelection = messages.filter(
    (m) => selected.has(m.id) && !m.read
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
            Anonymous Messages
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
              <option value="unread">Unread</option>
              <option value="read">Read</option>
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
          {unreadInSelection > 0 && (
            <button
              onClick={handleBulkMarkRead}
              disabled={actionLoading}
              className="px-2.5 py-1 text-[11px] font-body rounded bg-blue-100 text-blue-700 hover:bg-blue-200 transition-colors disabled:opacity-40"
            >
              Mark Read ({unreadInSelection})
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
              <th className="px-3 py-3 text-[11px] font-body font-semibold text-diary-ink/50 uppercase tracking-wider">
                Message
              </th>
              <th
                onClick={() => toggleSort("status")}
                className="px-3 py-3 text-[11px] font-body font-semibold text-diary-ink/50 uppercase tracking-wider cursor-pointer hover:text-diary-ink/80 select-none whitespace-nowrap"
              >
                Status <SortIcon col="status" />
              </th>
              <th
                onClick={() => toggleSort("createdAt")}
                className="px-3 py-3 text-[11px] font-body font-semibold text-diary-ink/50 uppercase tracking-wider cursor-pointer hover:text-diary-ink/80 select-none hidden sm:table-cell whitespace-nowrap"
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
                <td colSpan={5} className="px-4 py-8 text-center">
                  <p className="font-body text-sm text-diary-ink/40 italic">Loading...</p>
                </td>
              </tr>
            ) : messages.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center">
                  <p className="font-body text-sm text-diary-ink/40 italic">No messages found</p>
                </td>
              </tr>
            ) : (
              messages.map((msg) => (
                <tr
                  key={msg.id}
                  className={`hover:bg-gray-50/50 transition-colors ${
                    selected.has(msg.id)
                      ? "bg-blue-50/40"
                      : !msg.read
                      ? "bg-amber-50/30"
                      : ""
                  }`}
                >
                  <td className="pl-4 pr-1 py-3 w-8">
                    <input
                      type="checkbox"
                      checked={selected.has(msg.id)}
                      onChange={() => toggleSelect(msg.id)}
                      className="w-3.5 h-3.5 rounded border-gray-300 text-amber-600 focus:ring-amber-300 cursor-pointer"
                    />
                  </td>
                  <td className="px-3 py-3 max-w-[350px]">
                    <p className="font-body text-sm text-diary-ink/80 leading-relaxed line-clamp-2">
                      {msg.message}
                    </p>
                  </td>
                  <td className="px-3 py-3">
                    <span
                      className={`inline-flex items-center text-[10px] font-body font-medium px-2 py-0.5 rounded-full ${
                        msg.read
                          ? "bg-gray-100 text-diary-ink/40"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {msg.read ? "Read" : "Unread"}
                    </span>
                  </td>
                  <td className="px-3 py-3 hidden sm:table-cell">
                    <span className="font-body text-xs text-diary-ink/40 whitespace-nowrap">
                      {new Date(msg.createdAt).toLocaleDateString()}{" "}
                      {new Date(msg.createdAt).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex items-center justify-end gap-1.5">
                      {!msg.read && (
                        <button
                          onClick={() => handleMarkRead(msg.id)}
                          disabled={actionLoading}
                          className="px-2 py-1 text-[10px] font-body rounded bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors disabled:opacity-40 whitespace-nowrap"
                          title="Mark as Read"
                        >
                          Mark Read
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(msg.id)}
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
