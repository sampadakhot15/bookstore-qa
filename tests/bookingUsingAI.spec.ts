import {test, expect } from "@playwright/test";
import { BookingAPI } from "../pages/bookingApi_AI";

test.describe("Create Booking API", () => {
  const bookingApi = new BookingAPI();

  test("should create a booking successfully", async () => {
    const payload = {
      firstname: "Sampada",
      lastname: "Khot",
      totalprice: 150,
      depositpaid: true,
      bookingdates: {
        checkin: "2026-05-01",
        checkout: "2026-05-05",
      },
      additionalneeds: "Breakfast",
    };

    const response = await bookingApi.createBooking(payload);

    expect(response.status).toBe(200);
    expect(response.data.booking.firstname).toBe("Sampada");
  });
});