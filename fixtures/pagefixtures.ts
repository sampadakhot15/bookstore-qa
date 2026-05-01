import { test as base } from '@playwright/test';
import { BookStorePage } from '../pages/bookstorePage';
import { BookDetailPage } from '../pages/bookDetailPage';
import { UserProfilePage } from '../pages/usreProfilePage';


type BookStoreFixtures = {
  bookStorePage: BookStorePage;
  bookDetailPage: BookDetailPage;
  userProfilePage: UserProfilePage;
};


export const test = base.extend<BookStoreFixtures>({

  bookStorePage: async ({ page }, use) => {
    const bookStorePage = new BookStorePage(page);
    await use(bookStorePage);
  },

  bookDetailPage: async ({ page }, use) => {
    const bookDetailPage = new BookDetailPage(page);
    await use(bookDetailPage);
  },

  userProfilePage: async ({ page }, use) => {
    const userProfilePage = new UserProfilePage(page);
    await use(userProfilePage);
  },

});

export { expect } from '@playwright/test';