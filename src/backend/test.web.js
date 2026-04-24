import { Permissions, webMethod } from "wix-web-module";
import { fetch } from 'wix-fetch';
import { getSecret } from 'wix-secrets-backend';

//host
export const signUpHost = webMethod(
  Permissions.Anyone,
  async (data) => {

    const SUPABASE_URL = await getSecret("SUPABASE_URL");
    const SERVICE_KEY = await getSecret("SUPABASE_SERVICE_ROLE_KEY");

    if (!SERVICE_KEY) {
      throw new Error("Missing SERVICE ROLE KEY");
    }

    //Create Auth user
    const authRes = await fetch(`${SUPABASE_URL}/auth/v1/admin/users`, {
      method: "POST",
      headers: {
        "apikey": SERVICE_KEY,
        "Authorization": `Bearer ${SERVICE_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        email: data.email,
        password: data.password,
        email_confirm: true
      })
    });

    const authText = await authRes.text();
    console.log("AUTH RESPONSE:", authText);

    if (!authRes.ok) {
      throw new Error(authText);
    }

    const authUser = JSON.parse(authText);

    //Insert into host table
    const dbRes = await fetch(`${SUPABASE_URL}/rest/v1/hosts`, {
      method: "POST",
      headers: {
        "apikey": SERVICE_KEY,
        "Authorization": `Bearer ${SERVICE_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        id: authUser.id,
        first_name: data.first_name,
        last_name: data.last_name,
      })
    });

    if (!dbRes.ok) {
      throw new Error(await dbRes.text());
    }

    return { success: true };
  }
);

export const loginHost = webMethod(
  Permissions.Anyone,
  async (email, password) => {

    const SUPABASE_URL = await getSecret("SUPABASE_URL");
    const SUPABASE_ANON_KEY = await getSecret("SUPABASE_ANON_KEY");

    const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
      method: "POST",
      headers: {
        "apikey": SUPABASE_ANON_KEY,
        "Authorization": `Bearer ${SUPABASE_ANON_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        email,
        password
      })
    });

    if (!res.ok) {
      throw new Error(await res.text());
    }

    return await res.json();
  }
);

//instructor
export const signUpInstructor = webMethod(
  Permissions.Anyone,
  async (data) => {

    const SUPABASE_URL = await getSecret("SUPABASE_URL");
    const SERVICE_KEY = await getSecret("SUPABASE_SERVICE_ROLE_KEY");

    if (!SERVICE_KEY) {
      throw new Error("Missing SERVICE ROLE KEY");
    }

    //Create Auth user
    const authRes = await fetch(`${SUPABASE_URL}/auth/v1/admin/users`, {
      method: "POST",
      headers: {
        "apikey": SERVICE_KEY,
        "Authorization": `Bearer ${SERVICE_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        email: data.email,
        password: data.password,
        email_confirm: true
      })
    });

    const authText = await authRes.text();
    console.log("AUTH RESPONSE:", authText);

    if (!authRes.ok) {
      throw new Error(authText);
    }

    const authUser = JSON.parse(authText);

    //Insert into instructor table
    const dbRes = await fetch(`${SUPABASE_URL}/rest/v1/instructors`, {
      method: "POST",
      headers: {
        "apikey": SERVICE_KEY,
        "Authorization": `Bearer ${SERVICE_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        id: authUser.id,
        first_name: data.first_name,
        last_name: data.last_name,
      })
    });

    if (!dbRes.ok) {
      throw new Error(await dbRes.text());
    }

    return { success: true };
  }
);

//general
export const signUpGeneral = webMethod(
  Permissions.Anyone,
  async (data) => {

    const SUPABASE_URL = await getSecret("SUPABASE_URL");
    const SERVICE_KEY = await getSecret("SUPABASE_SERVICE_ROLE_KEY");

    if (!SERVICE_KEY) {
      throw new Error("Missing SERVICE ROLE KEY");
    }

    //Create Auth user
    const authRes = await fetch(`${SUPABASE_URL}/auth/v1/admin/users`, {
      method: "POST",
      headers: {
        "apikey": SERVICE_KEY,
        "Authorization": `Bearer ${SERVICE_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        email: data.email,
        password: data.password,
        email_confirm: true
      })
    });

    const authText = await authRes.text();
    console.log("AUTH RESPONSE:", authText);

    if (!authRes.ok) {
      throw new Error(authText);
    }

    const authUser = JSON.parse(authText);

    //Insert into general table
    const dbRes = await fetch(`${SUPABASE_URL}/rest/v1/general`, {
      method: "POST",
      headers: {
        "apikey": SERVICE_KEY,
        "Authorization": `Bearer ${SERVICE_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        id: authUser.id,
        first_name: data.first_name,
        last_name: data.last_name,
      })
    });

    if (!dbRes.ok) {
      throw new Error(await dbRes.text());
    }

    return { success: true };
  }
);