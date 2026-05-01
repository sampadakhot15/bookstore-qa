export interface Books {
  isbn: string;
  title: string;
  subTitle: string;
  author: string;
  publish_date: string;
  publisher: string;
  pages: number;
  description: string;
  website: string;
}

export interface BookSearchParams {
  title?: string;
  author?: string;
  publisher?: string;
}

export interface BookingPayload {
  firstname: string;
  lastname: string;
  totalprice: number;
  depositpaid: boolean;
  bookingdates: {
    checkin: string;
    checkout: string;
  };
  additionalneeds: string;
}

export async function getBooks(): Promise<any> {
  const myHeaders = new Headers();
  myHeaders.append("Accept", "application/json");
  myHeaders.append("Content-Type", "application/json");

  const requestOptions: RequestInit = {
    method: "GET",
    headers: myHeaders,
    redirect: "follow",
  };

  const response = await fetch(
    `${process.env.GET_BOOKS_ENDPOINT}/Books`,
    requestOptions,
  );

  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }

  const data = await response.json();
  return data.books as Books[];
}

export async function searchBooks(searchTerm: string): Promise<Books[]> {
  if (!searchTerm?.trim()) {
    throw new Error("Search term must be provided");
  }

  const books = await getBooks();
  const term = searchTerm.trim().toLowerCase();

  return books.filter(
    (book: Books) =>
      book.title.toLowerCase().includes(term) ||
      book.author.toLowerCase().includes(term) ||
      book.publisher.toLowerCase().includes(term),
  );
}

export function generateBookingPayload(): BookingPayload {
  const { faker } = require("@faker-js/faker");

  const checkinDate = faker.date.future();
  const checkoutDate = new Date(checkinDate);
  checkoutDate.setDate(
    checkoutDate.getDate() + faker.number.int({ min: 1, max: 30 }),
  );

  return {
    firstname: faker.person.firstName() || "John",
    lastname: faker.person.lastName() || "Doe",
    totalprice: faker.number.int({ min: 50, max: 500 }),
    depositpaid: faker.datatype.boolean(),
    bookingdates: {
      checkin: checkinDate.toISOString().split("T")[0]!,
      checkout: checkoutDate.toISOString().split("T")[0]!,
    },
    additionalneeds: faker.lorem.word() || "Breakfast",
  };
}

export async function delay(milliseconds: number = 3000): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}
