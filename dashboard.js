const Dashboard = (() => {
  const grid = document.getElementById("itemGrid");

  function formatExpiry(dateStr) {
    const expiry = new Date(dateStr);
    if (isNaN(expiry)) return "Invalid date";
    return expiry.toLocaleDateString();
  }

  function getStatus(expiry) {
    const today = new Date();
    const exp = new Date(expiry);
    const diff = Math.ceil((exp - today) / (1000 * 60 * 60 * 24));
    if (isNaN(diff)) return `<span class="status unknown">Unknown</span>`;
    if (diff < 0) return `<span class="status expired">Expired (${Math.abs(diff)} days ago)</span>`;
    if (diff <= 7) return `<span class="status warning">Expiring Soon (${diff} days left)</span>`;
    return `<span class="status good">Good (${diff} days left)</span>`;
  }

  function render(items) {
    if (!grid) return;
    grid.innerHTML = "";

    if (!items || !items.length) {
      grid.innerHTML = `<p style="text-align:center;opacity:0.6;">No items found. Add one to get started!</p>`;
      return;
    }

    items.forEach((item) => {
      const expiryDate = formatExpiry(item.expiry);
      const status = getStatus(item.expiry);
      const card = document.createElement("div");
      card.className = "item-card";
      card.dataset.id = item.id;

      card.innerHTML = `
        <div class="item-content">
          <h3>${escapeHTML(item.name || "")}</h3>
          <p>Quantity: ${escapeHTML(String(item.quantity || ""))}</p>
          <p>Expiry: ${escapeHTML(expiryDate)}</p>
          <p>${status}</p>
        </div>
        <button class="delete-btn">🗑 Delete</button>
      `;

      grid.appendChild(card);
    });
  }

  async function load() {
    Loader.show("Loading items...");
    // require authenticated client
    if (!Auth?.supabaseClient) {
      Loader.hide();
      Toast.show("Supabase client not available", "error");
      return;
    }

    // Ensure we use correct user's rows — if you use per-user RLS, your RLS will filter automatically.
    const { data, error } = await Auth.supabaseClient
      .from("items")
      .select("*")
      .order("expiry", { ascending: true });

    Loader.hide();

    if (error) {
      console.error("Error loading items:", error);
      Toast.show("⚠️ Failed to load items. Please refresh.", "error");
      return;
    }
    render(data);
  }

  async function deleteItemById(id, cardEl) {
    const { error } = await Auth.supabaseClient.from("items").delete().eq("id", id);

    if (error) {
      Toast.show(`❌ Delete failed: ${error.message}`, "error");
      return false;
    }

    // animate removal
    if (cardEl) {
      cardEl.style.transition = "opacity 0.4s ease, transform 0.4s ease";
      cardEl.style.opacity = "0";
      cardEl.style.transform = "scale(0.95)";
      setTimeout(() => cardEl.remove(), 400);
    }
    return true;
  }

  async function handleDeleteClick(e) {
    if (!e.target.classList.contains("delete-btn")) return;
    const card = e.target.closest(".item-card");
    const id = card.dataset.id;
    if (!id) return;

    // confirmation
    if (!confirm("Are you sure you want to delete this item?")) return;

    Loader.show("Deleting...");
    const ok = await deleteItemById(id, card);
    Loader.hide();

    if (ok) {
      Toast.show("✅ Item deleted successfully", "success");
      // Optionally reload to ensure consistent state
      setTimeout(() => load(), 500);
    }
  }

  function mount(selector) {
    document.addEventListener("click", handleDeleteClick);
    load();
  }

  return { mount, load };
})();
