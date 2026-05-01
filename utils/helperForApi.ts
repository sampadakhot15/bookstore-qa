import dotenv from "dotenv";
dotenv.config();

export interface BookingDates {
  checkin: string;
  checkout: string;
}

export interface Booking {
  firstname: string;
  lastname: string;
  totalprice: number;
  depositpaid: boolean;
  bookingdates: BookingDates;
  additionalneeds?: string;
}

export interface BookingCreatedResponse {
  bookingid: number;
  booking: Booking;
}

//return token

export class BookingApi {
  private token: string;

  private constructor(token: string) {
    this.token = token;
  }

  static async signIn(): Promise<BookingApi> {
    const username = process.env.API_USERNAME;
    const password = process.env.API_PASSWORD;
    if (!username || !password) {
      throw new Error("API_USERNAME and API_PASSWORD must be set in .env");
    }
    const api = new BookingApi("");
    api.token = await api.getToken(username, password);
    return api;
  }

  //Build headers
  private headers(overrideToken?: string): Headers {
    const token = overrideToken ?? this.token;
    const headers = new Headers({
      "Content-Type": "application/json",
      Accept: "application/json",
    });
    if (token) {
      headers.append("Cookie", `token=${token}`);
    }
    return headers;
  }

  private async parseJson<T>(res: Response): Promise<T> {
    try {
      return await res.json();
    } catch {
      const text = await res.text();
      throw new Error(`Invalid JSON (${res.status}): ${text}`);
    }
  }

  //return token

  async getToken(username: string, password: string): Promise<string> {
    const res = await fetch(`${process.env.BOOKING_API_URL}/auth`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });

    const data = await res.json();

    if (!res.ok || !data.token) {
      throw new Error(data.reason || "Bad credentials");
    }

    return data.token;
  }

  //heathCheck

  async healthCheck(): Promise<number> {
    const res = await fetch(`${process.env.BOOKING_API_URL}/ping`);
    return res.status;
  }

  //bookngs

  async getAllBookings(): Promise<{ bookingid: number }[]> {
    const res = await fetch(`${process.env.BOOKING_API_URL}/booking`, { headers: this.headers() });
    return this.parseJson(res);
  }

  async getBookingsByFilter(
    filter: Partial<{
      firstname: string;
      lastname: string;
      checkin: string;
      checkout: string;
    }>,
  ): Promise<{ bookingid: number }[]> {
    const query = new URLSearchParams(filter as Record<string, string>);
    const res = await fetch(`${process.env.BOOKING_API_URL}/booking?${query}`, {
      headers: this.headers(),
    });
    return this.parseJson(res);
  }

  async getBookingById(id: number): Promise<Booking> {
    const res = await fetch(`${process.env.BOOKING_API_URL}/booking/${id}`, {
      headers: this.headers(),
    });
    if (!res.ok) throw new Error(`GET /booking/${id} returned ${res.status}`);
    return this.parseJson(res);
  }

  //for a negative tests ,returns the status code, never throws
  async getBookingStatus(id: number | string): Promise<number> {
    const res = await fetch(`${process.env.BOOKING_API_URL}/booking/${id}`, {
      headers: this.headers(),
    });
    return res.status;
  }

  async createBooking(payload: unknown): Promise<BookingCreatedResponse> {
    const res = await fetch(`${process.env.BOOKING_API_URL}/booking`, {
      method: "POST",
      headers: this.headers(),
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error(`POST /booking returned ${res.status}`);
    return this.parseJson(res);
  }

  //for a negative tests ,returns the status code, never throws
  async createBookingStatus(payload: unknown): Promise<number> {
    const res = await fetch(`${process.env.BOOKING_API_URL}/booking`, {
      method: "POST",
      headers: this.headers(),
      body: JSON.stringify(payload),
    });
    return res.status;
  }

  async updateBooking(id: number, payload: Booking): Promise<Booking> {
    const res = await fetch(`${process.env.BOOKING_API_URL}/booking/${id}`, {
      method: "PUT",
      headers: this.headers(),
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error(`PUT /booking/${id} returned ${res.status}`);
    return this.parseJson(res);
  }

  async patchBooking(id: number, patch: Partial<Booking>): Promise<Booking> {
    const res = await fetch(`${process.env.BOOKING_API_URL}/booking/${id}`, {
      method: "PATCH",
      headers: this.headers(),
      body: JSON.stringify(patch),
    });
    if (!res.ok) throw new Error(`PATCH /booking/${id} returned ${res.status}`);
    return this.parseJson(res);
  }

  async deleteBooking(id: number, overrideToken?: string): Promise<number> {
    const res = await fetch(`${process.env.BOOKING_API_URL}/booking/${id}`, {
      method: "DELETE",
      headers: this.headers(overrideToken),
    });
    return res.status;
  }
}
