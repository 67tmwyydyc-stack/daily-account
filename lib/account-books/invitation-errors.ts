const messages = {
  zh: {
    INVALID_INVITATION: "邀请码无效、已使用或已过期。",
    INVITATION_RATE_LIMIT: "尝试次数过多，请稍后再试，最长需等待15分钟。",
    ALREADY_BOOK_OWNER: "您已经是此账本的拥有者。",
    ALREADY_BOOK_MEMBER: "您已经加入此账本。",
    BOOK_MEMBER_LIMIT_REACHED: "此账本的成员人数已达上限。",
    BOOK_INVITATIONS_DISABLED: "此账本暂时不接受新成员。",
    BOOK_UNAVAILABLE: "此账本暂时无法使用。",
    BOOK_ACCESS_DENIED: "您没有访问此账本的权限。",
    AUTH_REQUIRED: "请重新登录。",
    DEFAULT: "加入账本失败，请稍后再试。",
  },
  en: {
    INVALID_INVITATION: "Invalid, used or expired invitation.",
    INVITATION_RATE_LIMIT: "Too many attempts. Please try again within 15 minutes.",
    ALREADY_BOOK_OWNER: "You already own this book.",
    ALREADY_BOOK_MEMBER: "You have already joined this book.",
    BOOK_MEMBER_LIMIT_REACHED: "The member limit has been reached.",
    BOOK_INVITATIONS_DISABLED: "This book is not accepting new members.",
    BOOK_UNAVAILABLE: "This book is unavailable.",
    BOOK_ACCESS_DENIED: "You do not have access to this book.",
    AUTH_REQUIRED: "Please sign in again.",
    DEFAULT: "Unable to join the book. Please try again.",
  },
  ms: {
    INVALID_INVITATION: "Kod jemputan tidak sah, telah digunakan atau tamat tempoh.",
    INVITATION_RATE_LIMIT: "Terlalu banyak percubaan. Sila cuba lagi dalam masa 15 minit.",
    ALREADY_BOOK_OWNER: "Anda sudah memiliki buku akaun ini.",
    ALREADY_BOOK_MEMBER: "Anda sudah menyertai buku akaun ini.",
    BOOK_MEMBER_LIMIT_REACHED: "Had bilangan ahli telah dicapai.",
    BOOK_INVITATIONS_DISABLED: "Buku akaun ini tidak menerima ahli baharu.",
    BOOK_UNAVAILABLE: "Buku akaun ini tidak tersedia.",
    BOOK_ACCESS_DENIED: "Anda tidak mempunyai akses.",
    AUTH_REQUIRED: "Sila log masuk semula.",
    DEFAULT: "Gagal menyertai buku akaun. Sila cuba lagi.",
  },
};

export function getInvitationErrorMessage(
  error: unknown,
  language: "zh" | "en" | "ms"
): string {
  const code = error instanceof Error
    ? error.message
    : "";

  const dictionary: Record<string, string> =
    messages[language];

  return dictionary[code] ?? dictionary.DEFAULT;
}