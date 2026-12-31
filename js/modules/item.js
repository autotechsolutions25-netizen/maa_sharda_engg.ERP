// =========================================================================
// MODULE: ITEM01 - ITEMS SUMMARY (SUPABASE)
// =========================================================================
let cachedItems = [];

async function renderItems() {
    const listEl = document.getElementById('item-list');
    if (!listEl) return;

    const { data, error } = await sb
        .from('items_summary')
        .select('*')
        .order('created_at', { ascending: false });

    if (error) {
        listEl.innerHTML = `<tr><td colspan="5" class="p-6 text-center text-rose-600 font-bold">Error loading items: ${error.message}</td></tr>`;
        return;
    }

    cachedItems = data || [];
    displayItemsTable(cachedItems);
}

function displayItemsTable(items) {
    const listEl = document.getElementById('item-list');
    if (!listEl) return;

    listEl.innerHTML = items.map(item => `
        <tr class="hover:bg-slate-50">
            <td class="p-3 font-bold text-slate-800">
                ${item.name}
                <span class="block text-[11px] font-normal text-slate-400">Unit: ${item.unit || 'PCS'}</span>
            </td>
            <td class="p-3 text-right font-mono text-slate-700">₹${Number(item.cost_price || 0).toFixed(2)}</td>
            <td class="p-3 text-right font-mono font-bold text-emerald-700">₹${Number(item.selling_price || 0).toFixed(2)}</td>
            <td class="p-3 text-right font-mono text-blue-700">₹${Number(item.last_selling_price || 0).toFixed(2)}</td>
            <td class="p-3 text-center whitespace-nowrap">
                <button onclick="editItem('${item.id}')" class="text-blue-600 hover:text-blue-800 mr-3" title="Edit">
                    <i class="fas fa-edit"></i>
                </button>
                <button onclick="deleteItem('${item.id}')" class="text-rose-500 hover:text-rose-700" title="Delete">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        </tr>
    `).join('') || `<tr><td colspan="5" class="p-6 text-center text-slate-400">No items added yet.</td></tr>`;
}

function filterItems() {
    const q = (document.getElementById('item-search')?.value || '').toLowerCase();
    const filtered = cachedItems.filter(i => (i.name || '').toLowerCase().includes(q));
    displayItemsTable(filtered);
}

async function saveItem(e) {
    e.preventDefault();
    const id = document.getElementById('item-id').value;
    const btn = document.getElementById('btn-save-item');
    btn.innerText = 'Saving...';
    btn.disabled = true;

    const payload = {
        name: document.getElementById('item-name').value.trim(),
        unit: document.getElementById('item-unit').value.trim().toUpperCase() || 'PCS',
        cost_price: parseFloat(document.getElementById('item-cost').value) || 0,
        selling_price: parseFloat(document.getElementById('item-sell').value) || 0,
        last_selling_price: parseFloat(document.getElementById('item-last-sell').value) || 0
    };

    let error;
    if (id) {
        // Update existing item
        const res = await sb.from('items_summary').update(payload).eq('id', id);
        error = res.error;
    } else {
        // Insert new item
        const res = await sb.from('items_summary').insert([payload]);
        error = res.error;
    }

    btn.disabled = false;
    if (error) {
        btn.innerText = id ? 'Update Item' : 'Save Item';
        alert('Save Failed: ' + error.message);
        return;
    }

    resetItemForm();
    renderItems();
}

function editItem(id) {
    const item = cachedItems.find(i => i.id === id);
    if (!item) return;

    document.getElementById('item-id').value = item.id;
    document.getElementById('item-name').value = item.name;
    document.getElementById('item-unit').value = item.unit || 'PCS';
    document.getElementById('item-cost').value = item.cost_price || 0;
    document.getElementById('item-sell').value = item.selling_price || 0;
    document.getElementById('item-last-sell').value = item.last_selling_price || 0;

    document.getElementById('item-form-title').innerHTML = `<i class="fas fa-edit text-amber-600 mr-2"></i>Edit Item`;
    document.getElementById('btn-save-item').innerText = 'Update Item';
    document.getElementById('btn-save-item').classList.replace('bg-blue-600', 'bg-amber-600');
    document.getElementById('btn-save-item').classList.replace('hover:bg-blue-700', 'hover:bg-amber-700');
    document.getElementById('btn-cancel-item').classList.remove('hidden');
}

function resetItemForm() {
    document.getElementById('item-id').value = '';
    document.getElementById('item-name').value = '';
    document.getElementById('item-unit').value = 'PCS';
    document.getElementById('item-cost').value = '';
    document.getElementById('item-sell').value = '';
    document.getElementById('item-last-sell').value = '';

    document.getElementById('item-form-title').innerHTML = `<i class="fas fa-box text-blue-600 mr-2"></i>Add New Item`;
    document.getElementById('btn-save-item').innerText = 'Save Item';
    document.getElementById('btn-save-item').classList.replace('bg-amber-600', 'bg-blue-600');
    document.getElementById('btn-save-item').classList.replace('hover:bg-amber-700', 'hover:bg-blue-700');
    document.getElementById('btn-cancel-item').classList.add('hidden');
}

async function deleteItem(id) {
    if (confirm('Delete this item?')) {
        const { error } = await sb.from('items_summary').delete().eq('id', id);
        if (error) alert('Delete Failed: ' + error.message);
        renderItems();
    }
}
