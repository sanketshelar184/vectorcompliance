"use client";

import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  CalendarDays,
  ChevronDown,
  LogOut,
  Search,
  Sparkles,
} from "lucide-react";

import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { logout, getToken } from "@/lib/auth";
import { globalSearch } from "@/services/search";
import { useCompany } from "@/context/CompanyContext";

import CompanySwitcher from "./CompanySwitcher";
import NotificationBell from "./NotificationBell";

interface UserProfile {
  name: string;
  role: string;
}

interface SearchItem {
  id: number;
  type: string;
  title?: string;
  name?: string;
}

interface SearchResults {
  documents?: SearchItem[];
  frameworks?: SearchItem[];
  controls?: SearchItem[];
  risks?: SearchItem[];
  audits?: SearchItem[];
}

function SearchSection({
  title,
  items,
}: {
  title: string;
  items: SearchItem[];
}) {
  const router = useRouter();

  function navigate(item: SearchItem) {
    switch (item.type) {
      case "document":
        router.push("/documents");
        break;

      case "framework":
        router.push("/frameworks");
        break;

      case "control":
        router.push("/controls");
        break;

      case "risk":
        router.push("/risks");
        break;

      case "audit":
        router.push("/audits");
        break;

      default:
        break;
    }
  }

  return (
    <div className="border-b border-slate-100 last:border-b-0">
      <div className="bg-slate-50 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
        {title}
      </div>

      {items.map((item) => (
        <button
          key={`${item.type}-${item.id}`}
          type="button"
          onClick={() => navigate(item)}
          className="block w-full px-4 py-3 text-left transition hover:bg-slate-100"
        >
          <p className="text-sm font-medium text-slate-800">
            {item.title || item.name || "Untitled"}
          </p>

          <p className="mt-1 text-xs capitalize text-slate-500">
            {item.type}
          </p>
        </button>
      ))}
    </div>
  );
}

export default function Navbar() {
  const router = useRouter();

  const dropdownRef =
    useRef<HTMLDivElement>(null);

  const searchRef =
    useRef<HTMLDivElement>(null);

  const { company } = useCompany();

  const [greeting, setGreeting] = useState("");
  const [today, setToday] = useState("");

  const [user, setUser] =
    useState<UserProfile>({
      name: "User",
      role: "Member",
    });

  const [menuOpen, setMenuOpen] =
    useState(false);

  const [search, setSearch] = useState("");

  const [results, setResults] =
    useState<SearchResults | null>(null);

  const [searchOpen, setSearchOpen] =
    useState(false);

  useEffect(() => {
    const now = new Date();
    const hour = now.getHours();

    if (hour < 12) {
      setGreeting("Good Morning");
    } else if (hour < 18) {
      setGreeting("Good Afternoon");
    } else {
      setGreeting("Good Evening");
    }

    setToday(
      now.toLocaleDateString("en-US", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    );
  }, []);

  useEffect(() => {
    loadUserProfile();
  }, []);

  useEffect(() => {
    function handleClickOutside(
      event: MouseEvent
    ) {
      const target = event.target as Node;

      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(target)
      ) {
        setMenuOpen(false);
      }

      if (
        searchRef.current &&
        !searchRef.current.contains(target)
      ) {
        setSearchOpen(false);
      }
    }

    document.addEventListener(
      "mousedown",
      handleClickOutside
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleClickOutside
      );
    };
  }, []);

  function loadUserProfile() {
    const storedUser =
      localStorage.getItem("user");

    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);

        setUser({
          name:
            parsedUser.name ??
            parsedUser.full_name ??
            parsedUser.username ??
            parsedUser.email ??
            "User",

          role:
            parsedUser.role ??
            parsedUser.user_role ??
            "Member",
        });

        return;
      } catch (error) {
        console.error(
          "Invalid stored user data:",
          error
        );
      }
    }

    const token = getToken();

    if (!token) {
      setUser({
        name: "User",
        role: "Member",
      });

      return;
    }

    try {
      const payload = decodeJwtPayload(token);

      const name =
        payload.name ??
        payload.full_name ??
        payload.username ??
        payload.email ??
        payload.sub ??
        "User";

      const role =
        payload.role ??
        payload.user_role ??
        "Member";

      const resolvedUser = {
        name: formatUserName(String(name)),
        role: formatRole(String(role)),
      };

      setUser(resolvedUser);

      localStorage.setItem(
        "user",
        JSON.stringify(resolvedUser)
      );
    } catch (error) {
      console.error(
        "Unable to decode user token:",
        error
      );

      setUser({
        name: "User",
        role: "Member",
      });
    }
  }

  function handleLogout() {
    setMenuOpen(false);

    logout();

    toast.success(
      "Logged out successfully"
    );

    router.replace("/login");
  }

  async function handleSearch(
    value: string
  ) {
    setSearch(value);

    if (!company) {
      setResults(null);
      setSearchOpen(false);
      return;
    }

    if (value.trim().length < 2) {
      setSearchOpen(false);
      setResults(null);
      return;
    }

    try {
      const data = await globalSearch(
        company.id,
        value
      );

      setResults(
        data &&
          typeof data === "object"
          ? (data as SearchResults)
          : null
      );

      setSearchOpen(true);
    } catch (error) {
      console.error(
        "Search failed:",
        error
      );

      setResults(null);
      setSearchOpen(false);
    }
  }

  const userInitial =
    user.name.trim().charAt(0).toUpperCase() ||
    "U";

  const hasSearchResults =
    Boolean(results?.documents?.length) ||
    Boolean(results?.frameworks?.length) ||
    Boolean(results?.controls?.length) ||
    Boolean(results?.risks?.length) ||
    Boolean(results?.audits?.length);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur md:px-6">
      <div className="min-w-0">
        <h1 className="truncate text-lg font-semibold leading-tight text-slate-900 md:text-xl">
          {greeting || "\u00A0"},{" "}
          {user.name} 👋
        </h1>

        <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
          <CalendarDays size={13} />

          <span>
            {today || "\u00A0"}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 md:gap-3 xl:justify-end">
        <div
          className="relative hidden xl:block"
          ref={searchRef}
        >
          <Search
            size={16}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="text"
            placeholder={
              company
                ? "Search..."
                : "Select a company to search"
            }
            value={search}
            disabled={!company}
            onChange={(event) =>
              handleSearch(
                event.target.value
              )
            }
            className="w-56 rounded-xl border border-slate-200 bg-slate-50 py-2 pl-10 pr-4 outline-none transition-all duration-200 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:opacity-60 2xl:w-64"
          />

          {searchOpen && results && (
            <div className="absolute left-0 right-0 z-50 mt-2 max-h-96 overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-xl">
              {results.documents &&
                results.documents.length > 0 && (
                  <SearchSection
                    title="Documents"
                    items={results.documents}
                  />
                )}

              {results.frameworks &&
                results.frameworks.length > 0 && (
                  <SearchSection
                    title="Frameworks"
                    items={results.frameworks}
                  />
                )}

              {results.controls &&
                results.controls.length > 0 && (
                  <SearchSection
                    title="Controls"
                    items={results.controls}
                  />
                )}

              {results.risks &&
                results.risks.length > 0 && (
                  <SearchSection
                    title="Risks"
                    items={results.risks}
                  />
                )}

              {results.audits &&
                results.audits.length > 0 && (
                  <SearchSection
                    title="Audits"
                    items={results.audits}
                  />
                )}

              {!hasSearchResults && (
                <div className="p-6 text-center text-sm text-slate-500">
                  No results found
                </div>
              )}
            </div>
          )}
        </div>

        <div className="hidden items-center gap-2 rounded-xl border border-green-200 bg-green-50 px-3 py-1.5 text-sm font-medium text-green-700 lg:flex">
          <Sparkles size={14} />
          AI Active
        </div>

        <CompanySwitcher />

        <NotificationBell />

        <div
          className="relative"
          ref={dropdownRef}
        >
          <button
            type="button"
            onClick={() =>
              setMenuOpen(
                (current) => !current
              )
            }
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5 transition hover:bg-slate-50"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 text-sm font-bold text-white shadow">
              {userInitial}
            </div>

            <div className="hidden text-left md:block">
              <p className="max-w-36 truncate text-sm font-semibold text-slate-800">
                {user.name}
              </p>

              <p className="text-[11px] capitalize text-slate-500">
                {user.role}
              </p>
            </div>

            <ChevronDown
              size={16}
              className="hidden text-slate-400 md:block"
            />
          </button>

          {menuOpen && (
            <div className="absolute right-0 mt-2 w-56 rounded-xl border border-slate-200 bg-white shadow-xl">
              <div className="border-b border-slate-200 p-4">
                <p className="truncate font-semibold text-slate-800">
                  {user.name}
                </p>

                <p className="mt-1 text-xs capitalize text-slate-500">
                  {user.role}
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);

                  router.push(
                    "/protected/settings"
                  );
                }}
                className="block w-full px-4 py-3 text-left text-sm transition hover:bg-slate-100"
              >
                Settings
              </button>

              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-2 px-4 py-3 text-left text-sm text-red-600 transition hover:bg-red-50"
              >
                <LogOut size={16} />
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

function decodeJwtPayload(
  token: string
): Record<string, unknown> {
  const parts = token.split(".");

  if (parts.length !== 3) {
    throw new Error("Invalid JWT token.");
  }

  const base64 = parts[1]
    .replace(/-/g, "+")
    .replace(/_/g, "/");

  const paddedBase64 =
    base64.padEnd(
      base64.length +
        ((4 - (base64.length % 4)) % 4),
      "="
    );

  const decoded = decodeURIComponent(
    Array.from(atob(paddedBase64))
      .map(
        (character) =>
          `%${character
            .charCodeAt(0)
            .toString(16)
            .padStart(2, "0")}`
      )
      .join("")
  );

  return JSON.parse(decoded);
}

function formatUserName(value: string) {
  if (value.includes("@")) {
    return value
      .split("@")[0]
      .replace(/[._-]+/g, " ")
      .replace(/\b\w/g, (letter) =>
        letter.toUpperCase()
      );
  }

  return value;
}

function formatRole(value: string) {
  return value
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (letter) =>
      letter.toUpperCase()
    );
}
