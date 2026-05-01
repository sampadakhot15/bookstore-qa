import { BaseClient } from "../utils/baseClient_AI";

export class BookingAPI {
  private client: BaseClient;

  constructor() {
    this.client = new BaseClient("https://restful-booker.herokuapp.com");
  }

  async createBooking(payload: any) {
    return this.client.post("/booking", payload);
  }
}