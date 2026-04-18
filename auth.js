/* auth.js – Smart Shelf (Sanitized + improved)
 * NOTE: Keep your SUPABASE URL & KEY as configured locally in this file.
 * This file expects the Supabase SDK to be loaded before it runs.
 */

const Auth = (() => {
  // Replace with your values locally if needed (already set in your file)
  const supabaseUrl = "https://yaknxljrewkjpxqswulh.supabase.co";
  const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inlha254bGpyZXdranB4cXN3dWxoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjA0MjM1NDksImV4cCI6MjA3NTk5OTU0OX0.tgyVfJiN1Y64dIR8odlwFojWju6hHDSrBqu8BptH3jY";

  if (typeof supabase === "undefined") {
    console.error("Supabase SDK not found. Ensure <script src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2'></script> is loaded before auth.js");
    window.supabase = null;
  } else {
    // Create global client
    window.supabase = supabase.createClient(supabaseUrl, supabaseKey);
  }

  const supabaseClient = window.supabase;
  let currentUser = null;

  function getUser() {
    // first check stored user
    try {
      const u = JSON.parse(localStorage.getItem("user"));
      if (u && u.id) return u;
    } catch (e) { /* ignore */ }
    return currentUser;
  }

  async function getCurrentUserFromClient() {
    // robustly fetch current user from Supabase auth if available
    if (!supabaseClient) return null;
    try {
      const res = await supabaseClient.auth.getUser();
      if (res?.data?.user) {
        saveUser(res.data.user);
        return res.data.user;
      }
    } catch (e) {
      // ignore
    }
    return getUser();
  }

  function saveUser(user) {
    try {
      localStorage.setItem("user", JSON.stringify(user));
    } catch (e) {}
    currentUser = user;
  }

  function clearUser() {
    try { localStorage.removeItem("user"); } catch(e) {}
    currentUser = null;
  }

  async function signup(email, password) {
    if (!supabaseClient) { Toast.show("Supabase not initialized.", "error"); return { error: { message: "Supabase not initialized" } }; }
    Loader.show("Creating account...");
    try {
      const res = await supabaseClient.auth.signUp({ email, password });
      Loader.hide();
      if (res.error) { Toast.show(res.error.message || "Signup failed", "error"); return { error: res.error }; }
      if (res.data?.user) {
        saveUser(res.data.user);
        Toast.show("Account created successfully!", "success");
      } else {
        Toast.show("Check your email to confirm the account (if required).", "info");
      }
      return { data: res.data };
    } catch (err) {
      Loader.hide();
      Toast.show(err.message || "Signup failed", "error");
      return { error: err };
    }
  }

  async function login(email, password) {
    if (!supabaseClient) { Toast.show("Supabase not initialized.", "error"); return { error: { message: "Supabase not initialized" } }; }
    Loader.show("Logging in...");
    try {
      const res = await supabaseClient.auth.signInWithPassword({ email, password });
      Loader.hide();
      if (res.error) { Toast.show(res.error.message || "Login failed", "error"); return { error: res.error }; }
      // res.data contains { user, session } typically
      const user = res.data?.user || res.data?.session?.user;
      if (user) {
        saveUser(user);
        Toast.show("Login successful!", "success");
      } else {
        Toast.show("Login response received.", "info");
      }
      return { data: res.data };
    } catch (err) {
      Loader.hide();
      Toast.show(err.message || "Login failed", "error");
      return { error: err };
    }
  }

  async function logout() {
    if (!supabaseClient) { Toast.show("Supabase not initialized.", "error"); return; }
    try {
      const { error } = await supabaseClient.auth.signOut();
      if (error) { Toast.show("Logout failed. Try again.", "error"); return; }
      clearUser();
      Toast.show("Logged out successfully.", "info");
      setTimeout(() => (window.location.href = "index.html"), 600);
    } catch (err) {
      Toast.show("Logout failed.", "error");
    }
  }

  function guardProtected() {
    const user = getUser();
    if (!user) {
      Toast.show("Please log in first.", "warn");
      setTimeout(() => (window.location.href = "index.html"), 1000);
    }
  }

  return {
    login,
    signup,
    logout,
    guardProtected,
    getUser,
    getCurrentUserFromClient,
    supabaseClient
  };
})();
