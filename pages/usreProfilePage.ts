import { Page, Locator } from "@playwright/test";

export class UserProfilePage {
  readonly page: Page;
  readonly bookTitle: Locator;
  readonly successMessage: Locator;
  readonly backToBookStoreButton: Locator;
  readonly profileName: Locator;
  readonly profilePage: Locator;
  readonly deleteAllBooks: Locator;
  readonly confirmDeletion: Locator;

  constructor(page: Page) {
    this.page = page;
    //this.bookTitle = page.getByText('Title :');
    this.bookTitle = page.locator("#title-wrapper #userName-value");
    this.deleteAllBooks = page.getByRole("button", {
      name: "Delete All Books",
    });
    this.confirmDeletion = page.getByRole("button", {
      name: "OK",
      exact: true,
    });
    this.profilePage = page.getByRole("link", { name: "Profile" });
    this.profileName = page.locator("#userName-value");
    this.backToBookStoreButton = page.getByRole("button", {
      name: "Go To Book Store",
    });
    this.successMessage = page.locator("#submitBookForm");
  }


}
