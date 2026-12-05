import {
  BOOK_SORT_OPTIONS,
  BOOK_VIEW_OPTIONS,
  DEFAULT_BOOK_SORT,
  DEFAULT_BOOK_VIEW,
  type AccountBook,
  type BookSort,
  type BookView,
} from "./config";

export interface BookPreferences {
  sort: BookSort;
  view: BookView;
}

const DEFAULT_PREFERENCES: BookPreferences = {
  sort: DEFAULT_BOOK_SORT,
  view: DEFAULT_BOOK_VIEW,
};

function getStorageKey(userId: string): string {
  return `daily-account-book-preferences-${userId}`;
}

export function getBookPreferences(
  userId: string
): BookPreferences {
  if (typeof window === "undefined" || !userId) {
    return { ...DEFAULT_PREFERENCES };
  }

  try {
    const saved = window.localStorage.getItem(
      getStorageKey(userId)
    );

    if (!saved) {
      return { ...DEFAULT_PREFERENCES };
    }

    const parsed = JSON.parse(saved);

    return {
      sort: BOOK_SORT_OPTIONS.includes(parsed.sort)
        ? parsed.sort
        : DEFAULT_BOOK_SORT,

      view: BOOK_VIEW_OPTIONS.includes(parsed.view)
        ? parsed.view
        : DEFAULT_BOOK_VIEW,
    };
  } catch {
    return { ...DEFAULT_PREFERENCES };
  }
}

export function saveBookPreferences(
  userId: string,
  preferences: BookPreferences
): void {
  if (typeof window === "undefined" || !userId) {
    return;
  }

  if (
    !BOOK_SORT_OPTIONS.includes(preferences.sort) ||
    !BOOK_VIEW_OPTIONS.includes(preferences.view)
  ) {
    return;
  }

  try {
    window.localStorage.setItem(
      getStorageKey(userId),
      JSON.stringify(preferences)
    );
  } catch {
    // The page remains usable if storage is unavailable.
  }
}

export function filterAndSortBooks(
  books: AccountBook[],
  search: string,
  sort: BookSort,
  showArchived = false,
  language: "en" | "zh" | "ms" = "en"
): AccountBook[] {
  const query = search
    .trim()
    .normalize("NFKC")
    .toLocaleLowerCase(language);

  const collator = new Intl.Collator(language, {
    numeric: true,
    sensitivity: "base",
  });

  return books
    .filter((book) => {
      if (book.is_archived !== showArchived) {
        return false;
      }

      if (!query) {
        return true;
      }

      return book.name
        .normalize("NFKC")
        .toLocaleLowerCase(language)
        .includes(query);
    })
    .sort((a, b) => {
      // Favorite books always appear first.
      const favoriteOrder =
        Number(b.is_favorite) -
        Number(a.is_favorite);

      if (favoriteOrder !== 0) {
        return favoriteOrder;
      }

      let result = 0;

      switch (sort) {
        case "name-desc":
          result = collator.compare(b.name, a.name);
          break;

        case "created-desc":
          result =
            Date.parse(b.created_at) -
            Date.parse(a.created_at);
          break;

        case "created-asc":
          result =
            Date.parse(a.created_at) -
            Date.parse(b.created_at);
          break;

        case "name-asc":
        default:
          result = collator.compare(a.name, b.name);
          break;
      }

      return (
        result ||
        collator.compare(a.name, b.name) ||
        a.id.localeCompare(b.id)
      );
    });
}