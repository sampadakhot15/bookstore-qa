import { Page, Locator } from "@playwright/test";

export class BookStorePage {
  readonly page: Page;
  readonly searchInput: Locator;
  readonly bookRows: Locator;
  readonly bookTitles: Locator;
  readonly noRowsMessage: Locator;
  readonly loginButton: Locator;
  readonly rowsPerPageSelect: Locator;
  readonly pressEnter: Locator;

  constructor(page: Page) {
    this.page = page;
    this.searchInput = this.page.locator("#searchBox");
    this.pressEnter = page.getByRole("button").filter({ hasText: /^$/ });
    this.bookRows = page.locator(".rt-tr-group").filter({ hasText: /\S/ });
    this.bookTitles = page.locator('span[id^="see-book-"] a');
    this.noRowsMessage = page.getByText("No rows found");
    this.loginButton = page.getByRole("button", { name: "Login" });
    this.rowsPerPageSelect = page.locator('select[aria-label="rows per page"]');
  }

  //Search for books by name
  async search(term: string): Promise<void> {
    await this.searchInput.waitFor({ state: "visible" });
    await this.searchInput.fill(term);
    await this.pressEnter.click();
    await this.page.waitForLoadState("domcontentloaded");
  }

  //get all visible book titles
  async getAllBookTitles(): Promise<string[]> {
    //await expect(this.bookTitles.first()).toBeVisible();
    const titles: string[] = await this.bookTitles.allTextContents();
    return titles.map((t) => t.trim()).filter(Boolean);
  }

  async clickBookByTitle(title: string): Promise<void> {
    const link = this.page.getByRole("link", { name: title });
    await link.waitFor({ state: "visible" });
    await link.click();
  }

  async isTitleVisible(title: string): Promise<boolean> {
    return this.page.getByRole("cell", { name: title }).isVisible();
  }


}
