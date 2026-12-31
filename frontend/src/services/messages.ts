import { ApiError } from "./api";
export function failure(error: unknown) {
  if (error instanceof ApiError) {
    switch (error.status) {
      case 0:
        return "The switchboard is silent. Check your connection and try again.";
      case 401:
        return "Your pass has expired. Sign in again to continue.";
      case 404:
        return "This quote is missing from the books. Check the link or open Saved quotes.";
      case 409:
        return "That email is already on the books. Try signing in.";
      case 429:
        return "The queue is getting rather long. Wait a few minutes, then try again.";
      case 400:
        return "The paperwork didn’t pass inspection. Check your entries and try again.";
    }
  }
  return "GoldmanStacks is experiencing a minor financial crisis. Please try again.";
}
