import { test, expect } from "../fixtures/pagefixtures";
import { searchBooks, Books } from "../utils/helper";

import dotenv from "dotenv";

dotenv.config();

test.describe("Book Store — UI search title/author/publisher verified against API", () => {
  test("API vs UI search results match for title", async ({
    bookStorePage,
    page,
  }) => {
    const searchTerm = "git";

    const apiResults: Books[] = await searchBooks(searchTerm);

    expect(apiResults.length).toBeGreaterThan(0);

    const apiTitles = apiResults.map((book) => book.title);

    await page.goto(`${process.env.BASE_URL}/books`, {
      waitUntil: "domcontentloaded",
    });

    await bookStorePage.search(searchTerm);

    const uiTitles = await bookStorePage.getAllBookTitles();

    expect(uiTitles.sort()).toEqual(apiTitles.sort());
  });

  test("UI book detail matches API response", async ({
    bookStorePage,
    page,
    bookDetailPage,
  }) => {
    const searchTerm = "git";

    const apiResults: Books[] = await searchBooks(searchTerm);
    expect(apiResults.length).toBeGreaterThan(0);

    const apiTitles = apiResults.map((book) => book.title);

    await page.goto(`${process.env.BASE_URL}/books`, {
      waitUntil: "domcontentloaded",
    });

    await bookStorePage.search(searchTerm);

    const uiTitles = await bookStorePage.getAllBookTitles();
    const bookTitleFromUiSearch = uiTitles.sort()[0];

    if (!bookTitleFromUiSearch) {
      throw new Error("No book title found in UI search results");
    } else {
      await bookStorePage.clickBookByTitle(bookTitleFromUiSearch!);

      await bookDetailPage.page.waitForLoadState("domcontentloaded");

      const expectedBookFromApi = apiResults.find(
        (book) => book.title === bookTitleFromUiSearch,
      );

      expect(expectedBookFromApi).toBeDefined();

      const listOfBooksFromApi = expectedBookFromApi as Books;

      expect(await bookDetailPage.getTitle()).toBe(listOfBooksFromApi.title);
      expect(await bookDetailPage.getAuthor()).toBe(listOfBooksFromApi.author);
      expect(await bookDetailPage.getPublisher()).toBe(
        listOfBooksFromApi.publisher,
      );

      expect(
        await bookDetailPage.backToBookStoreButton.isVisible(),
      ).toBeTruthy();
      await bookDetailPage.backToBookStoreButton.click();
      await expect(bookStorePage.page).toHaveURL(/\/books$/);
    }
  });

  test("Add book to collection and verify in profile", async ({
    bookStorePage,
    page,
    bookDetailPage,
    userProfilePage,
  }) => {
    const searchTerm = "git";

    const apiResults: Books[] = await searchBooks(searchTerm);
    expect(apiResults.length).toBeGreaterThan(0);

    await page.goto(`${process.env.BASE_URL}/books`, {
      waitUntil: "domcontentloaded",
    });

    await bookDetailPage.loginAs();
    await expect(bookDetailPage.page).toHaveURL(/\/profile$/);
    await expect(userProfilePage.profileName).toBeVisible();
    await expect(userProfilePage.profileName).toHaveText(
      process.env.TEST_USERNAME!,
    );

    await userProfilePage.backToBookStoreButton.click();
    await expect(bookStorePage.page).toHaveURL(/\/books$/);

    const expectedBook = apiResults[0];
    if (!expectedBook) {
      throw new Error("No book found in API results");
    } else {
      const bookTitleFromUiSearch = expectedBook!.title;
      await bookStorePage.search(searchTerm);

      await bookStorePage.clickBookByTitle(bookTitleFromUiSearch);

      await bookDetailPage.page.waitForLoadState("domcontentloaded");
      expect(await bookDetailPage.getTitle()).toBe(expectedBook!.title);
      expect(await bookDetailPage.getAuthor()).toBe(expectedBook!.author);
      expect(await bookDetailPage.getPublisher()).toBe(expectedBook!.publisher);

      await bookDetailPage.addToCollection();

      await userProfilePage.profilePage.click();
      await expect(bookDetailPage.page).toHaveURL(/\/profile$/);

      const bookLink = page.getByRole("link", {
        name: `${bookTitleFromUiSearch}`,
      });
      await bookLink.waitFor({ state: "visible", timeout: 10000 });
      expect(bookLink).toBeVisible();
      await expect(userProfilePage.deleteAllBooks).toBeVisible();
      await userProfilePage.deleteAllBooks.click();
      await userProfilePage.confirmDeletion.click();

      await userProfilePage.page.reload();

      expect(bookLink).not.toBeVisible();
    }
  });

  test("UI title search for multiple records and validate against existing list of books", async ({
    bookStorePage,
    page,
  }) => {
    const searchTerm = "media";
    const apiResults: Books[] = await searchBooks(searchTerm);

    expect(apiResults.length).toBeGreaterThan(0);
    const apiTitles = apiResults.map((book) => book.title);
    await page.goto(`${process.env.BASE_URL}/books`, {
      waitUntil: "domcontentloaded",
    });
    await expect(bookStorePage.page).toHaveURL(/\/books$/);

    await expect(bookStorePage.searchInput).toBeVisible();
    await bookStorePage.search(searchTerm);

    const uiTitles = await bookStorePage.getAllBookTitles();
    expect(uiTitles.sort()).toEqual(apiTitles.sort());
  });

  test("term with no API results also shows no results on UI", async ({
    bookStorePage,
    page,
  }) => {
    const searchTerm = "nonExistentBook";
    const apiResults: Books[] = await searchBooks(searchTerm);

    expect(apiResults).toHaveLength(0);
    await page.goto(`${process.env.BASE_URL}/books`, {
      waitUntil: "domcontentloaded",
    });
    await expect(bookStorePage.page).toHaveURL(/\/books$/);

    await expect(bookStorePage.searchInput).toBeVisible();
    await bookStorePage.search(searchTerm);
    const uiTitles = await bookStorePage.getAllBookTitles();
    expect(uiTitles.length).toBe(0);
  });
});
