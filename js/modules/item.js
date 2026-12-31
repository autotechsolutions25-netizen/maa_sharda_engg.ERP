// =========================================================================
// MODULE: ITEM01 - ITEMS SUMMARY WITH HSN DROPDOWN (SUPABASE)
// =========================================================================
let cachedItems = [];

// Engineering & Industrial Common HSN/SAC Master List
const HSN_MASTER = [
    // Wires & Cables
    { code: '8544', desc: 'Insulated Wire, Cable & Electrical Conductors', gst: 18, tags: 'wire cable electrical copper pvc armored' },
    { code: '7408', desc: 'Copper Wire (Bare)', gst: 18, tags: 'copper wire bare winding' },
    { code: '7605', desc: 'Aluminium Wire', gst: 18, tags: 'aluminium aluminum wire' },
    { code: '7217', desc: 'Iron or Non-Alloy Steel Wire', gst: 18, tags: 'steel iron gi binding wire' },
    { code: '7312', desc: 'Stranded Wire, Ropes & Cables (Steel)', gst: 18, tags: 'wire rope steel sling cable' },
    { code: '8311', desc: 'Welding Electrodes, Rods & Flux Wire', gst: 18, tags: 'welding rod electrode wire mig tig' },
    { code: '854449', desc: 'Other Electric Conductors (Control/Power Cable)', gst: 18, tags: 'wire cable control power flexible' },
    // Pipes & Fittings
    { code: '7304', desc: 'Seamless Steel Pipes & Tubes', gst: 18, tags: 'pipe tube seamless ms cs steel' },
    { code: '7306', desc: 'Welded Iron/Steel Pipes & Tubes', gst: 18, tags: 'pipe tube ms gi welded' },
    { code: '7307', desc: 'Tube or Pipe Fittings (Flanges, Elbows, Tees)', gst: 18, tags: 'fitting flange elbow tee coupling reducer' },
    { code: '3917', desc: 'Plastic / PVC / HDPE Pipes & Hoses', gst: 18, tags: 'pvc hdpe plastic pipe hose' },
    { code: '4009', desc: 'Rubber Hydraulic Hoses & Tubes', gst: 18, tags: 'rubber hydraulic hose pipe' },
    // Fasteners & Hardware
    { code: '7318', desc: 'Screws, Bolts, Nuts, Washers & Rivets', gst: 18, tags: 'bolt nut screw washer fastener stud' },
    { code: '7315', desc: 'Chain & Parts of Iron/Steel', gst: 18, tags: 'chain roller industrial' },
    { code: '7320', desc: 'Springs & Leaves for Springs', gst: 18, tags: 'spring coil' },
    // Electrical & Switchgear
    { code: '8501', desc: 'Electric Motors & Generators', gst: 18, tags: 'motor electric induction generator' },
    { code: '8504', desc: 'Transformers, Inverters & Power Supplies', gst: 18, tags: 'transformer inverter smps choke' },
    { code: '8536', desc: 'Switches, Relays, MCB, Fuse & Connectors', gst: 18, tags: 'switch mcb relay fuse plug socket connector contactor' },
    { code: '8537', desc: 'Control Panels, Distribution Boards & Consoles', gst: 18, tags: 'panel control board plc starter' },
    { code: '9032', desc: 'Automatic Regulating / Control Instruments', gst: 18, tags: 'controller sensor thermostat regulator' },
    // Mechanical & Machines
    { code: '8413', desc: 'Pumps for Liquids (Centrifugal, Hydraulic, Submersible)', gst: 18, tags: 'pump hydraulic water submersible gear' },
    { code: '8414', desc: 'Air/Vacuum Pumps, Compressors & Fans', gst: 18, tags: 'compressor blower fan air pump' },
    { code: '8481', desc: 'Valves, Taps, Cocks & Pressure Reducers', gst: 18, tags: 'valve gate ball check butterfly hydraulic' },
    { code: '8482', desc: 'Ball or Roller Bearings', gst: 18, tags: 'bearing ball roller thrust pillow block' },
    { code: '8483', desc: 'Transmission Shafts, Gears, Pulleys & Couplings', gst: 18, tags: 'gear shaft pulley coupling gearbox' },
    { code: '8484', desc: 'Gaskets & Mechanical Seals', gst: 18, tags: 'gasket seal o-ring packing' },
    { code: '4010', desc: 'Conveyor & Transmission Belts (V-Belt)', gst: 18, tags: 'belt v-belt conveyor timing' },
    // Tools & Consumables
    { code: '8207', desc: 'Interchangeable Tools (Drills, Taps, Dies)', gst: 18, tags: 'drill bit tap die cutter tool' },
    { code: '8202', desc: 'Hand Saws & Blades', gst: 18, tags: 'blade saw hacksaw cutting' },
    { code: '6804', desc: 'Grinding Wheels, Cutting Discs & Abrasives', gst: 18, tags: 'grinding wheel cutting disc abrasive' },
    { code: '2710', desc: 'Lubricating Oils, Hydraulic Oil & Grease', gst: 18, tags: 'oil grease hydraulic lubricant coolant' },
    { code: '3208', desc: 'Industrial Paints & Primers', gst: 18, tags: 'paint primer enamel coating' },
    // Services (SAC)
    { code: '998719', desc: 'Repair & Maintenance of Industrial Machinery (SAC)', gst: 18, tags: 'repair maintenance service labour jobwork' },
    { code: '9988', desc: 'Fabrication / Manufacturing Job Work Services (SAC)', gst: 18, tags: 'fabrication machining welding jobwork service' },
    { code: '9954', desc: 'Erection, Commissioning & Installation Service (SAC)', gst: 18, tags: 'installation erection commissioning service' }
];

function filterHsnDropdown(query) {
    const dd = document.getElementById('hsn-dropdown');
    if (!dd) return;

    const q = (query || '').trim().toLowerCase();
    const matches = HSN_MASTER.filter(h =>
        !q ||
        h.code.toLowerCase().includes(q) ||
        h.desc.toLowerCase().includes(q) ||
        h.tags.toLowerCase().includes(q)
    ).slice(0, 12);

    if (matches.length === 0) {
        dd.innerHTML = `
            <div class="p-3 text-slate-500 text-center">
                No match in list.
                <button type="button" onclick="searchHsnOnGoogle()" class="text-blue-600 font-bold hover:underline ml-1">
                    Search "${query}" on Google
                </button>
            </div>
        `;
    } else {
        dd.innerHTML = matches.map(h => `
            <button type="button" onclick="selectHsn('${h.code}', ${h.gst})" class="w-full text-left px-3 py-2 hover:bg-blue-50 transition flex justify-between items-start gap-2">
                <div>
                    <span class="font-mono font-bold text-blue-700">${h.code}</span>
                    <span class="block text-[11px] text-slate-600">${h.desc}</span>
                </div>
                <span class="shrink-0 text-[10px] font-bold bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded">${h.gst}%</span>
            </button>
        `).join('');
    }

    dd.classList.remove('hidden');
}

function selectHsn(code, gst) {
    const hsnInput = document.getElementById('item-hsn');
    const gstInput = document.getElementById('item-gst');
    const dd = document.getElementById('hsn-dropdown');

    if (hsnInput) hsnInput.value = code;
    if (gstInput && gst !== undefined) gstInput.value = String(gst);
    if (dd) dd.classList.add('hidden');
}

function syncHsnSearchHint(itemName) {
    const hsnInput = document.getElementById('item-hsn');
    if (hsnInput && !hsnInput.value.trim() && itemName.trim().length >= 3) {
        filterHsnDropdown(itemName.trim());
    }
}

function searchHsnOnGoogle() {
    const hsnVal = (document.getElementById('item-hsn')?.value || '').trim();
    const nameVal = (document.getElementById('item-name')?.value || '').trim();
    const query = encodeURIComponent(`${hsnVal || nameVal} HSN code GST rate India`);
    window.open(`https://www.google.com/search?q=${query}`, '_blank');
}

// Bahar click karne par dropdown band karein
document.addEventListener('click', (e) => {
    const dd = document.getElementById('hsn-dropdown');
    const input = document.getElementById('item-hsn');
    if (dd && input && !dd.contains(e.target) && e.target !== input) {
        dd.classList.add('hidden');
    }
});

async function renderItems() {
    const listEl = document.getElementById('item-list');
    if (!listEl) return;

    const { data, error } = await sb
        .from('items_summary')
        .select('*')
        .order('created_at', { ascending: false });

    if (error) {
        listEl.innerHTML = `<tr><td colspan="6" class="p-6 text-center text-rose-600 font-bold">Error loading items: ${error.message}</td></tr>`;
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
            <td class="p-3">
                <span class="font-mono text-xs font-bold text-blue-700">${item.hsn_code || '-'}</span>
                <span class="block text-[10px] text-emerald-700 font-semibold">GST: ${item.gst_rate ?? 18}%</span>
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
    `).join('') || `<tr><td colspan="6" class="p-6 text-center text-slate-400">No items added yet.</td></tr>`;
}

function filterItems() {
    const q = (document.getElementById('item-search')?.value || '').toLowerCase();
    const filtered = cachedItems.filter(i =>
        (i.name || '').toLowerCase().includes(q) ||
        (i.hsn_code || '').toLowerCase().includes(q)
    );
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
        hsn_code: document.getElementById('item-hsn').value.trim().toUpperCase(),
        unit: document.getElementById('item-unit').value.trim().toUpperCase() || 'PCS',
        gst_rate: parseFloat(document.getElementById('item-gst').value) || 0,
        cost_price: parseFloat(document.getElementById('item-cost').value) || 0,
        selling_price: parseFloat(document.getElementById('item-sell').value) || 0,
        last_selling_price: parseFloat(document.getElementById('item-last-sell').value) || 0
    };

    let error;
    if (id) {
        const res = await sb.from('items_summary').update(payload).eq('id', id);
        error = res.error;
    } else {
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
    document.getElementById('item-name').value = item.name || '';
    document.getElementById('item-hsn').value = item.hsn_code || '';
    document.getElementById('item-unit').value = item.unit || 'PCS';
    document.getElementById('item-gst').value = String(item.gst_rate ?? 18);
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
    document.getElementById('item-hsn').value = '';
    document.getElementById('item-unit').value = 'PCS';
    document.getElementById('item-gst').value = '18';
    document.getElementById('item-cost').value = '';
    document.getElementById('item-sell').value = '';
    document.getElementById('item-last-sell').value = '';
    document.getElementById('hsn-dropdown')?.classList.add('hidden');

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
