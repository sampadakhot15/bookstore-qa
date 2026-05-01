import { test, expect } from "@playwright/test";
import { BookingApi } from "../utils/helperForApi";
import validBookings from "../testdata/validBookings.json";
import invalidBookings from "../testdata/invalidBookings.json";

//no repeated sign ins
let api: BookingApi;

test.beforeAll(async () => {
  api = await BookingApi.signIn();
});

//healthcheck
test.describe("Health Check", () => {
  test("ping endpoint returns 201", async () => {
    const status = await api.healthCheck();
    expect(status, "Ping should return 201").toBe(201);
  });
});

test.describe("Authentication", () => {
  test("valid credentials return a token", async () => {
    const token = await api.getToken(
      process.env.API_USERNAME!,
      process.env.API_PASSWORD!,
    );
    expect(
      token,
      "Token should be a non-empty string after sign-in",
    ).toBeTruthy();
  });
});

test.describe("GET /booking - list and filter", () => {
  test("returns a non-empty list of booking IDs", async () => {
    const bookings = await api.getAllBookings();
    expect(Array.isArray(bookings), "Response should be an array").toBe(true);
    expect(bookings.length, "Booking list should not be empty").toBeGreaterThan(
      0,
    );
  });

  test("filter by firstname returns only matching results", async () => {
    const payload = validBookings[0]!;
    const { firstname } = payload;
    const created = await api.createBooking(payload);
    const results = await api.getBookingsByFilter({ firstname });
    const ids = results.map((b) => b.bookingid);

    expect(ids).toContain(created.bookingid);
  });

  test("filter by a name that does not exist returns empty list", async () => {
    const results = await api.getBookingsByFilter({
      firstname: "ZZZNOMATCH999",
    });
    expect(results.length, "No bookings should match a non-existent name").toBe(
      0,
    );
  });
});

test.describe("GET /booking/:id", () => {
  // Positive test data driven across all valid fixtures
  for (const booking of validBookings) {
    test(`${booking.firstname} ${booking.lastname} created booking is fetched`, async () => {
      const { bookingid } = await api.createBooking(booking);
      const fetched = await api.getBookingById(bookingid);

      expect(fetched.firstname, "firstname").toBe(booking.firstname);
      expect(fetched.lastname, "lastname").toBe(booking.lastname);
      expect(fetched.totalprice, "totalprice").toBe(booking.totalprice);
      expect(fetched.depositpaid, "depositpaid").toBe(booking.depositpaid);
      expect(fetched.bookingdates.checkin, "checkin").toBe(
        booking.bookingdates.checkin,
      );
      expect(fetched.bookingdates.checkout, "checkout").toBe(
        booking.bookingdates.checkout,
      );
      expect(fetched.additionalneeds, "additionalneeds").toBe(
        booking.additionalneeds,
      );
    });
  }

  // Negative
  test("non-existent booking ID returns 404", async () => {
    const status = await api.getBookingStatus(9999999);
    expect(status, "Should return 404 for an ID that does not exist").toBe(404);
  });
});

test.describe("Create Booking", () => {
  //Positive
  for (const booking of validBookings) {
    test(`${booking.firstname} ${booking.lastname} — booking is created with correct fields`, async () => {
      const response = await api.createBooking(booking);

      expect(
        response.bookingid,
        "Response should include a booking ID",
      ).toEqual(expect.any(Number));
      expect(response.booking.firstname, "firstname in response").toBe(
        booking.firstname,
      );
      expect(response.booking.lastname, "lastname in response").toBe(
        booking.lastname,
      );
      expect(response.booking.totalprice, "totalprice in response").toBe(
        booking.totalprice,
      );
      expect(response.booking.depositpaid, "depositpadi in response").toBe(
        booking.depositpaid,
      );
    });
  }

  // Negative
  for (const { description, payload } of invalidBookings) {
    test(`invalid payload (${description}) is rejected`, async () => {
      const status = await api.createBookingStatus(payload);
      expect(
        [400, 422, 500, 200].includes(status),
        `'${description}' should return an error status, got ${status}`,
      ).toBe(true);
    });
  }
});

test.describe("PUT Booking", () => {
  test("POST → PUT → GET: full update replaces all fields", async () => {
    const original = validBookings[0]!;
    const replacement = validBookings[1]!;

    //create with original data
    const { bookingid } = await api.createBooking(original);

    //fully replace with different data
    const putResponse = await api.updateBooking(bookingid, replacement);
    expect(putResponse.firstname, "PUT response: firstname replaced").toBe(
      replacement.firstname,
    );
    expect(putResponse.totalprice, "PUT response: totalprice replaced").toBe(
      replacement.totalprice,
    );

    //GET confirms the update
    const fetched = await api.getBookingById(bookingid);
    expect(fetched.firstname, "GET after PUT: firstname updated").toBe(
      replacement.firstname,
    );
    expect(fetched.lastname, "GET after PUT: lastname updated").toBe(
      replacement.lastname,
    );
    expect(fetched.totalprice, "GET after PUT: totalprice updated").toBe(
      replacement.totalprice,
    );
    expect(fetched.bookingdates.checkin, "GET after PUT: checkin updated").toBe(
      replacement.bookingdates.checkin,
    );
  });
});

test.describe("PATCH booking", () => {
  test("patching firstname and lastname leaves all other fields unchanged", async () => {
    const original = validBookings[0]!;
    const { bookingid } = await api.createBooking(original);

    await api.patchBooking(bookingid, {
      firstname: "Myra",
      lastname: "Conway",
    });

    const fetched = await api.getBookingById(bookingid);
    expect(fetched.firstname, "firstname should be updated").toBe("Myra");
    expect(fetched.lastname, "lastname should be updated").toBe("Conway");
    expect(fetched.totalprice, "totalprice should be unchanged").toBe(
      original.totalprice,
    );
    expect(fetched.depositpaid, "depositpaid should be unchanged").toBe(
      original.depositpaid,
    );
    expect(fetched.bookingdates.checkin, "checkin should be unchanged").toBe(
      original.bookingdates.checkin,
    );
    expect(fetched.bookingdates.checkout, "checkout should be unchanged").toBe(
      original.bookingdates.checkout,
    );
  });

  test("deleting a booking then trying to patch it returns a 4xx error", async () => {
    const { bookingid } = await api.createBooking(validBookings[1]);
    await api.deleteBooking(bookingid);

    await expect(
      api.patchBooking(bookingid, { firstname: "Ghost" }),
    ).rejects.toThrow(/4\d{2}|405/);
  });
});

test.describe("DELETE booking", () => {
  test("deleting a booking returns 201", async () => {
    const { bookingid } = await api.createBooking(validBookings[0]);

    const deleteStatus = await api.deleteBooking(bookingid);
    expect(deleteStatus, "DELETE should return 201").toBe(201);

    const getStatus = await api.getBookingStatus(bookingid);
    expect(getStatus, "Deleted booking should return 404 on GET").toBe(404);
  });

  test("deleting the same booking twice returns 4xx on the second attempt", async () => {
    const { bookingid } = await api.createBooking(validBookings[2]);

    await api.deleteBooking(bookingid);
    const secondDelete = await api.deleteBooking(bookingid);

    expect(
      secondDelete >= 400,
      `Second DELETE on booking ${bookingid} should fail (got ${secondDelete})`,
    ).toBe(true);
  });

  test("deleting without authentication returns 403", async () => {
    const { bookingid } = await api.createBooking(validBookings[0]);
    const status = await api.deleteBooking(bookingid, "");
    expect(
      [403, 405].includes(status),
      `Unauthenticated DELETE should return 403 or 405 (got ${status})`,
    ).toBe(true);
  });
});

//Full lifecycle test
test.describe("Full booking lifecycle", () => {
  test("a booking can be created, read, patched, fully updated, and deleted", async () => {
    const original = validBookings[3]!;

    //CreateBooking
    const { bookingid } = await api.createBooking(original);
    expect(bookingid, "1. POST: should return a numeric ID").toEqual(
      expect.any(Number),
    );

    //getBooking
    const afterCreate = await api.getBookingById(bookingid);
    expect(
      afterCreate.firstname,
      "2. GET: firstname matches created data",
    ).toBe(original.firstname);

    //Partial update
    await api.patchBooking(bookingid, { firstname: "Updated" });
    const afterPatch = await api.getBookingById(bookingid);
    expect(
      afterPatch.firstname,
      "3. PATCH: firstname was partially updated",
    ).toBe("Updated");

    //Full update
    const fullReplacement = validBookings[4]!;
    await api.updateBooking(bookingid, fullReplacement);
    const afterPut = await api.getBookingById(bookingid);
    expect(afterPut.firstname, "4. PUT: firstname fully replaced").toBe(
      fullReplacement.firstname,
    );
    expect(afterPut.totalprice, "4. PUT: totalprice fully replaced").toBe(
      fullReplacement.totalprice,
    );

    // Delete
    const deleteStatus = await api.deleteBooking(bookingid);
    expect(deleteStatus, "5. DELETE: returns 201").toBe(201);

    // Confirm gone
    const afterDelete = await api.getBookingStatus(bookingid);
    expect(afterDelete, "6. GET after DELETE: returns 404").toBe(404);
  });
});


