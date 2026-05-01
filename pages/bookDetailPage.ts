import { Page, Locator } from "@playwright/test";
import dotenv from "dotenv";

dotenv.config();
export class BookDetailPage {
  readonly page: Page;
  readonly bookTitle: Locator;
  readonly addToCollectionButton: Locator;
  readonly successMessage: Locator;
  readonly login: Locator;
  readonly userName: Locator;
  readonly password: Locator;
  readonly loginButton: Locator;
  readonly bookAuthor: Locator;
  readonly bookPublisher: Locator;
  readonly backToBookStoreButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.bookTitle = page.locator("#title-wrapper #userName-value");
    this.bookAuthor = page.locator("#author-wrapper #userName-value");
    this.bookPublisher = page.locator("#publisher-wrapper #userName-value");
    this.login = page.getByRole("button", { name: "Login" });
    this.userName = page.getByRole("textbox", { name: "UserName" });
    this.password = page.getByRole("textbox", { name: "Password" });
    this.loginButton = page.getByRole("button", { name: "Login" });
    this.addToCollectionButton = page.getByRole("button", {
      name: "Add To Your Collection",
    });
    this.backToBookStoreButton = page.getByRole("button", {
      name: "Back To Book Store",
    });
    this.successMessage = page.locator("#submitBookForm");
  }

  async loginAs(): Promise<void> {
    await this.login.click();
    await this.userName.fill(process.env.TEST_USERNAME!);
    await this.password.fill(process.env.TEST_PASSWORD!);
    await this.loginButton.click();
  }

  async getTitle(): Promise<string> {
    return (await this.bookTitle.textContent())?.trim() ?? "";
  }

  async getAuthor(): Promise<string> {
    return (await this.bookAuthor.textContent())?.trim() ?? "";
  }

  async getPublisher(): Promise<string> {
    return (await this.bookPublisher.textContent())?.trim() ?? "";
  }

  async addToCollection(): Promise<void> {
    this.page.once("dialog", async (dialog) => {
      await dialog.accept();
    });

    await this.addToCollectionButton.click();
  }
}
