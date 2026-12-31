// =========================================================================
// MODULE 2: CLI01 - CLIENTS & VENDORS MASTER (WITH EDIT & DELETE)
// =========================================================================
async function renderParties() {
    const listEl = document.getElementById('party-list');
    if (!listEl) return;

    const { data, error } = await sb.from('parties').select('*').order('created_at', { ascending: false });
    if (error) {
        listEl.innerHTML = `<tr><td colspan="5" class="p-6 text-center text-rose-600 font-bold">Error loading parties: ${error.message}</td></tr>`;
        return;
    }

    cachedParties = data || [];
    listEl.innerHTML = cachedParties.map(p => `
        <tr class="hover:bg-slate-50">
            <td class="p-3"><span class="px-2 py-0.5 rounded text-xs font-bold ${p.type === 'CLIENT' ? 'bg-blue-100 text-blue-700' : 'bg-amber-100 text-amber-700'}">${p.type}</span></td>
            <td class="p-3 font-bold">${p.name}<br><span class="text-xs text-slate-400 font-normal">${p.contact || ''}</span></td>
            <td class="p-3 font-mono text-xs">${p.gst || 'Unregistered'}</td>
            <td class="p-3 text-xs text-slate-600">${p.addr || ''}</td>
            <td class="p-3 text-center whitespace-nowrap">
                <button onclick="editParty('${p.id}')" class="text-blue-600 hover:text-blue-800 mr-3" title="Edit">
                    <i class="fas fa-edit"></i>
                </button>
                <button onclick="deleteParty('${p.id}')" class="text-rose-500 hover:text-rose-700" title="Delete">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        </tr>
    `).join('') || `<tr><td colspan="5" class="p-6 text-center text-slate-400">No parties added yet.</td></tr>`;
}

async function saveParty(e) {
    e.preventDefault();
    const id = document.getElementById('p-id').value;
    const btn = document.getElementById('btn-save-party');
    btn.innerText = 'Saving...';
    btn.disabled = true;

    const payload = {
        type: document.getElementById('p-type').value,
        name: document.getElementById('p-name').value.trim(),
        gst: document.getElementById('p-gst').value.trim().toUpperCase(),
        addr: document.getElementById('p-addr').value.trim(),
        contact: document.getElementById('p-contact').value.trim()
    };

    let error;
    if (id) {
        // Update existing party
        const res = await sb.from('parties').update(payload).eq('id', id);
        error = res.error;
    } else {
        // Insert new party
        const res = await sb.from('parties').insert([payload]);
        error = res.error;
    }

    btn.disabled = false;
    if (error) {
        btn.innerText = id ? 'Update Party' : 'Save';
        alert('Save Failed: ' + error.message);
        return;
    }

    resetPartyForm();
    renderParties();
}

function editParty(id) {
    const p = cachedParties.find(item => item.id === id);
    if (!p) return;

    document.getElementById('p-id').value = p.id;
    document.getElementById('p-type').value = p.type || 'CLIENT';
    document.getElementById('p-name').value = p.name || '';
    document.getElementById('p-gst').value = p.gst || '';
    document.getElementById('p-addr').value = p.addr || '';
    document.getElementById('p-contact').value = p.contact || '';

    document.getElementById('party-form-title').innerHTML = `<i class="fas fa-user-edit text-amber-600 mr-2"></i>Edit Client / Vendor`;
    document.getElementById('btn-save-party').innerText = 'Update Party';
    document.getElementById('btn-save-party').classList.replace('bg-blue-600', 'bg-amber-600');
    document.getElementById('btn-save-party').classList.replace('hover:bg-blue-700', 'hover:bg-amber-700');
    document.getElementById('btn-cancel-party').classList.remove('hidden');
}

function resetPartyForm() {
    document.getElementById('p-id').value = '';
    document.getElementById('p-type').value = 'CLIENT';
    document.getElementById('p-name').value = '';
    document.getElementById('p-gst').value = '';
    document.getElementById('p-addr').value = '';
    document.getElementById('p-contact').value = '';

    document.getElementById('party-form-title').innerHTML = `<i class="fas fa-user-plus text-blue-600 mr-2"></i>Add Client / Vendor`;
    document.getElementById('btn-save-party').innerText = 'Save';
    document.getElementById('btn-save-party').classList.replace('bg-amber-600', 'bg-blue-600');
    document.getElementById('btn-save-party').classList.replace('hover:bg-amber-700', 'hover:bg-blue-700');
    document.getElementById('btn-cancel-party').classList.add('hidden');
}

async function deleteParty(id) {
    if (confirm('Delete this party?')) {
        const { error } = await sb.from('parties').delete().eq('id', id);
        if (error) alert('Delete Failed: ' + error.message);
        renderParties();
    }
}
