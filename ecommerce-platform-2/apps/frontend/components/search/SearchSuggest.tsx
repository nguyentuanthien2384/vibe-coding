"use client";

import { useState, useEffect, useRef } from "react";
import { SearchSuggestDropdown } from "./SearchSuggestDropdown";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { fetchSearchSuggest } from "@/lib/api";
import debounce from "lodash/debounce";

export const SearchSuggest = () => {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  const debouncedSetQuery = useRef(
    debounce((value: string) => {
      setDebouncedQuery(value);
    }, 500),
  ).current;

  useEffect(() => {
    debouncedSetQuery(query);
  }, [query, debouncedSetQuery]);

  useEffect(() => {
    return () => {
      debouncedSetQuery.cancel();
    };
  }, [debouncedSetQuery]);

  const { data: results = [], isLoading } = useQuery({
    queryKey: ["search-suggest", debouncedQuery],
    queryFn: () => fetchSearchSuggest(debouncedQuery),
    enabled: debouncedQuery.trim().length > 0,
  });

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (query.trim().length > 0) {
      setIsOpen(true);
    } else {
      setIsOpen(false);
    }
  }, [query]);

  const handleSeeAll = () => {
    const trimmed = query.trim();
    if (!trimmed) return;
    router.push(`/products?search=${encodeURIComponent(trimmed)}`);
    setIsOpen(false);
  };

  const isDebouncing = query.trim() !== debouncedQuery.trim();

  return (
    <div ref={containerRef} className="flex-1 max-w-lg relative group">
      <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px] z-10">
        search
      </span>
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onFocus={() => query.trim().length > 0 && setIsOpen(true)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            handleSeeAll();
          } else if (e.key === "Escape") {
            setIsOpen(false);
          }
        }}
        placeholder="Nhập món bạn đang thèm..."
        className={`w-full rounded-full bg-surface-container-high pl-10 pr-4 py-1.5 transition-all outline-none text-sm border ${
          isOpen
            ? "bg-white border-primary ring-4 ring-primary/10 shadow-sm"
            : "border-transparent focus:bg-white focus:border-primary/20"
        }`}
      />

      {isOpen && (
        <SearchSuggestDropdown
          items={results}
          isLoading={isLoading || isDebouncing}
          onSeeAll={handleSeeAll}
          onItemClick={() => setIsOpen(false)}
        />
      )}
    </div>
  );
};
