/* add-item.js — adds items to Supabase using Auth.supabaseClient */
(function () {
  // Ensure dependencies exist
  if (typeof Auth === "undefined" || !Auth.supabaseClient) {
    console.error("Auth or Supabase client not available. Ensure scripts load in correct order.");
  }

  function isoDateFromInput(val) {
    if (!val) return null;
    // Convert dd-mm-yyyy → yyyy-mm-dd if user types it manually
    if (/^\d{2}-\d{2}-\d{4}$/.test(val)) {
      const [d, m, y] = val.split("-");
      return `${y}-${m}-${d}`;
    }
    return val; // assume yyyy-mm-dd
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const f = e.target;
    const submitBtn = document.getElementById("submitBtn");
    const spinner = submitBtn?.querySelector(".spinner");
    const label = submitBtn?.querySelector(".btn-label");

    const name = (f.name.value || "").trim();
    const quantity = (f.quantity.value || "").trim(); // ✅ no parseInt
    const expiryRaw = f.expiry.value;
    const expiry = isoDateFromInput(expiryRaw);

    // ✅ Validation updated for text-based quantity
    if (!name || !quantity || !expiry) {
      Toast.show("Please fill all fields correctly.", "warn");
      return;
    }

    try {
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.classList.add("loading");
        if (spinner) spinner.style.display = "inline-block";
        if (label) label.textContent = "Adding...";
      }

      // Get user id robustly
      let user = Auth.getUser();
      if (!user) {
        const fetched = await Auth.getCurrentUserFromClient();
        user = fetched || Auth.getUser();
      }
      const userId = user?.id;
      if (!userId) {
        Toast.show("User not found. Please log in again.", "error");
        return;
      }

      // ✅ Send quantity as text (no casting)
      const payload = {
        name,
        quantity,
        expiry,
        user_id: userId
      };

      const { data, error } = await Auth.supabaseClient
        .from("items")
        .insert([payload])
        .select()
        .single();

      if (error) {
        console.error("Insert error:", error);
        Toast.show(error.message || "Failed to add item", "error");
        return;
      }

      Toast.show("Item added successfully.", "success");
      setTimeout(() => (window.location.href = "dashboard.html"), 600);
    } catch (err) {
      console.error(err);
      Toast.show("Unexpected error. Check console.", "error");
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.classList.remove("loading");
        if (label) label.textContent = "Add Item";
        if (spinner) spinner.style.display = "none";
      }
    }
  }

  function mount(formSelector = "#addForm") {
    const f = document.querySelector(formSelector);
    if (!f) return;
    f.addEventListener("submit", handleSubmit);
  }

  // auto-mount if form exists
  document.addEventListener("DOMContentLoaded", () => {
    mount("#addForm");
  });

  window.AddItem = { mount };
})();
