### 1. Authentication API
**Seed:** `seed.spec.ts`

**Environment Variables Required:**
- `API_USERNAME` (from .env file)
- `API_PASSWORD` (from .env file)

#### 1.1 Get Auth Token with Valid Credentials
**Starting State:** Fresh test run. No cached token. Network access to `https://restful-booker.herokuapp.com` is available. Environment variables loaded from .env file.

**Objective:** Verify that the auth endpoint accepts valid credentials from environment variables and returns a token that can be printed to the test output.

**Steps:**
1. Load environment variables from .env file using dotenv or similar.
2. Read `API_USERNAME` and `API_PASSWORD` from environment variables.
3. Send a `POST` request to `https://restful-booker.herokuapp.com/auth`.
4. Set the request header `Content-Type: application/json`.
5. Send the following JSON body using environment variables:
   ```json
   {
     "username": "<value from process.env.API_USERNAME>",
     "password": "<value from process.env.API_PASSWORD>"
   }