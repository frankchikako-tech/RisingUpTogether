import { Permissions, webMethod } from "wix-web-module";
import { fetch } from "wix-fetch";
import { getSecret } from "wix-secrets-backend";

export const signUpGeneral = webMethod(
  Permissions.Anyone,
  async (firstName, lastName, email, password) => {

    // 1. Get secrets using the NAMES you set in Wix Secrets Manager
    const SUPABASE_URL = await getSecret("SUPABASE_URL");
    const SERVICE_KEY = await getSecret("SUPABASE_SERVICE_ROLE_KEY"); 

    // 2. Create Auth User using the Admin API (avoids email confirmation blocks for the DB insert)
    const authRes = await fetch(`${SUPABASE_URL}/auth/v1/admin/users`, {
      method: "POST",
      headers: {
        "apikey": SERVICE_KEY,
        "Authorization": `Bearer ${SERVICE_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        email,
        password,
        email_confirm: true // Automatically confirms the user
      })
    });

    const authData = await authRes.json();

    if (!authRes.ok) {
      throw new Error(authData.msg || authData.error_description || "Auth Signup failed");
    }

    const userId = authData.id;

    // 3. Insert into your database table
    const dbRes = await fetch(`${SUPABASE_URL}/rest/v1/general`, {
      method: "POST",
      headers: {
        "apikey": SERVICE_KEY,
        "Authorization": `Bearer ${SERVICE_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        id: userId,
        first_name: firstName,
        last_name: lastName,
      })
    });

    if (!dbRes.ok) {
        const errorText = await dbRes.text();
        throw new Error(`Auth success, but DB insert failed: ${errorText}`);
    }

    return { success: true, userId: userId };
  }
);