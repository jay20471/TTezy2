async function importERPFromDatabase() {
    const status = document.getElementById('importStatus');
    status.textContent = "⏳ Fetching ERP data from database...";

    try {
        const response = await fetch("http://localhost:3000/api/erp/import");
        if (!response.ok) throw new Error("Server error: " + response.status);

        const data = await response.json();

        // Save to localStorage
        localStorage.setItem("users", JSON.stringify(data.users || []));
        localStorage.setItem("tickets", JSON.stringify(data.tickets || []));
        localStorage.setItem("comments", JSON.stringify([])); // empty

        status.textContent = "✅ ERP database imported successfully!";
        location.href = "index.html"; // go to dashboard where tickets are displayed

    } catch (err) {
        console.error("Import Error:", err);
        status.textContent = `❌ Import failed: ${err.message}`;
    }
}