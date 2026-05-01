export class BaseClient {
  constructor(private baseUrl: string) {}

  async post(endpoint: string, body: any, headers: any = {}) {
    const res = await fetch(`${this.baseUrl}${endpoint}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...headers,
      },
      body: JSON.stringify(body),   
    });

    const data = await res.json();
    return { status: res.status, data };
  }
}