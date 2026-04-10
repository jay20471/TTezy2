// ================= SAFE PARSER =================
function getLocalData(key) {
    try {
        return JSON.parse(localStorage.getItem(key)) || [];
    } catch {
        return [];
    }
}

// ================= BUILD PAYLOAD =================
function buildERPPayload() {
    return {
        tickets: getLocalData('tickets'),
        users: getLocalData('users') || getLocalData('mockUsers'),
        comments: getLocalData('comments'),
        exportedAt: new Date().toISOString()
    };
}

// ================= EXPORT =================
async function exportERPToDatabase() {
    const statusEl = document.getElementById('exportStatus');
    statusEl.textContent = '⏳ Preparing data...';

    const payload = buildERPPayload();
    console.log('EXPORT PAYLOAD:', payload);

    try {
        const response = await fetch('http://localhost:3000/api/erp/export', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        });

        if (!response.ok) throw new Error('Server error');

        statusEl.textContent = '✅ Data exported to database';
    } catch (err) {
        console.error(err);
        statusEl.textContent = '❌ Export failed (check backend)';
    }
}