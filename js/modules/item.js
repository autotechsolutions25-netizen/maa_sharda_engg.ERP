// =========================================================================
// MODULE: ITEM01 - ITEMS SUMMARY (6-DIGIT HSN + UNIT DROPDOWN + AUTO LAST SELL)
// =========================================================================
let cachedItems = [];

// Engineering & Industrial Common 6-Digit HSN/SAC Master List
const HSN_MASTER = [
    // Wires & Cables
    { code: '854449', desc: 'Insulated Electric Wire, Power & Control Cable', gst: 18, tags: 'wire cable electrical copper pvc armored flexible' },
    { code: '854411', desc: 'Winding Wire of Copper', gst: 18, tags: 'copper wire winding enamel' },
    { code: '854419', desc: 'Other Winding Wire (Aluminium etc.)', gst: 18, tags: 'aluminium wire winding' },
    { code: '740811', desc: 'Refined Copper Wire (Bare)', gst: 18, tags: 'copper wire bare' },
    { code: '760511', desc: 'Aluminium Wire (Non-alloyed)', gst: 18, tags: 'aluminium aluminum wire' },
    { code: '721710', desc: 'Iron or Non-Alloy Steel Wire (GI / Binding)', gst: 18, tags: 'steel iron gi binding wire' },
    { code: '731210', desc: 'Stranded Wire, Ropes & Cables (Steel)', gst: 18, tags: 'wire rope steel sling cable' },
    { code: '831110', desc: 'Coated Welding Electrodes & Rods', gst: 18, tags: 'welding rod electrode' },
    { code: '831120', desc: 'Cored Welding Wire (MIG / Flux)', gst: 18, tags: 'welding wire mig tig flux' },
    // Pipes & Fittings
    { code: '730419', desc: 'Seamless Steel Pipes & Tubes', gst: 18, tags: 'pipe tube seamless ms cs steel' },
    { code: '730630', desc: 'Welded Iron/Steel Pipes & Tubes (MS/GI)', gst: 18, tags: 'pipe tube ms gi welded' },
    { code: '730791', desc: 'Steel Pipe Flanges', gst: 18, tags: 'flange pipe fitting' },
    { code: '730792', desc: 'Threaded Elbows, Bends & Sleeves', gst: 18, tags: 'elbow bend sleeve coupling fitting' },
    { code: '730799', desc: 'Other Tube/Pipe Fittings (Tee, Reducer)', gst: 18, tags: 'tee reducer union fitting' },
    { code: '391723', desc: 'PVC Pipes & Rigid Tubes', gst: 18, tags: 'pvc pipe plastic' },
    { code: '391721', desc: 'HDPE Pipes & Tubes', gst: 18, tags: 'hdpe pipe polythene' },
    { code: '400921', desc: 'Rubber Hydraulic Hoses (Metal Reinforced)', gst: 18, tags: 'rubber hydraulic hose pipe' },
    // Fasteners & Hardware
    { code: '731815', desc: 'Screws, Bolts & Studs (Iron/Steel)', gst: 18, tags: 'bolt screw stud fastener' },
    { code: '731816', desc: 'Nuts (Iron/Steel)', gst: 18, tags: 'nut fastener' },
    { code: '731822', desc: 'Washers (Plain/Spring)', gst: 18, tags: 'washer fastener' },
    { code: '731512', desc: 'Industrial Roller / Transmission Chain', gst: 18, tags: 'chain roller industrial' },
    { code: '732020', desc: 'Helical Coil Springs', gst: 18, tags: 'spring coil' },
    // Electrical & Switchgear
    { code: '850152', desc: 'AC Multi-Phase Electric Motors', gst: 18, tags: 'motor electric induction ac' },
    { code: '850440', desc: 'Inverters, SMPS, VFD & Power Supplies', gst: 18, tags: 'inverter vfd smps power supply' },
    { code: '853620', desc: 'Automatic Circuit Breakers (MCB/MCCB)', gst: 18, tags: 'mcb mccb breaker switch' },
    { code: '853649', desc: 'Relays & Contactors', gst: 18, tags: 'relay contactor switchgear' },
    { code: '853669', desc: 'Plugs, Sockets & Terminal Connectors', gst: 18, tags: 'plug socket connector terminal' },
    { code: '853710', desc: 'Control Panels & Distribution Boards (<=1000V)', gst: 18, tags: 'panel control board plc starter' },
    { code: '903289', desc: 'Automatic Control & Measuring Instruments', gst: 18, tags: 'controller sensor regulator instrument' },
    // Mechanical & Machines
    { code: '841360', desc: 'Hydraulic / Gear / Rotary Pumps', gst: 18, tags: 'pump hydraulic gear rotary' },
    { code: '841370', desc: 'Centrifugal & Submersible Water Pumps', gst: 18, tags: 'pump water centrifugal submersible' },
    { code: '841480', desc: 'Air Compressors, Blowers & Industrial Fans', gst: 18, tags: 'compressor blower fan air pump' },
    { code: '848180', desc: 'Valves, Gate/Ball/Butterfly & Taps', gst: 18, tags: 'valve gate ball check butterfly' },
    { code: '848120', desc: 'Hydraulic / Pneumatic Control Valves', gst: 18, tags: 'valve hydraulic pneumatic control' },
    { code: '848210', desc: 'Ball Bearings', gst: 18, tags: 'bearing ball' },
    { code: '848220', desc: 'Tapered Roller Bearings', gst: 18, tags: 'bearing roller taper' },
    { code: '848340', desc: 'Gears, Gearing & Gearboxes', gst: 18, tags: 'gear gearbox transmission' },
    { code: '848360', desc: 'Clutches, Shaft Couplings & Pulleys', gst: 18, tags: 'coupling pulley clutch shaft' },
    { code: '848410', desc: 'Gaskets & Mechanical Seals', gst: 18, tags: 'gasket seal o-ring packing' },
    { code: '401031', desc: 'Endless V-Belts & Transmission Belts', gst: 18, tags: 'belt v-belt conveyor timing' },
    // Tools & Consumables
    { code: '820750', desc: 'Drill Bits & Boring Tools', gst: 18, tags: 'drill bit tool' },
    { code: '820299', desc: 'Hacksaw & Cutting Blades', gst: 18, tags: 'blade saw hacksaw cutting' },
    { code: '680422', desc: 'Grinding Wheels & Cutting Discs', gst: 18, tags: 'grinding wheel cutting disc abrasive' },
    { code: '271019', desc: 'Lubricating Oils, Hydraulic Oil & Grease', gst: 18, tags: 'oil grease hydraulic lubricant coolant' },
    { code: '320890', desc: 'Industrial Paints & Primers', gst: 18, tags: 'paint primer enamel coating' },
    // Services (6-Digit SAC)
    { code: '998719', desc: 'Repair & Maintenance of Industrial Machinery (SAC)', gst: 18, tags: 'repair maintenance service labour jobwork' },
    { code: '998898', desc: 'Fabrication / Machining Job Work Services (SAC)', gst: 18, tags: 'fabrication machining welding jobwork service' },
    { code: '995461', desc: 'Electrical Installation & Erection Service (SAC)', gst: 18, tags: 'installation erection commissioning electrical service' }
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
    const query = encodeURIComponent(`${hsnVal || nameVal} 6 digit HSN code GST rate India`);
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

    listEl.innerHTML = items.map(item => {
        const lastSell = Number(item.last_selling_price || 0);
        return `
        <tr class="hover:bg-slate-50">
            <td class="p-3 font-bold text-slate-800">
                ${item.name}
                <span class="block text-[11px] font-normal text-slate-400">Unit: ${item.unit || "No's"}</span>
            </td>
            <td class="p-3">
                <span class="font-mono text-xs font-bold text-blue-700">${item.hsn_code || '-'}</span>
                <span class="block text-[10px] text-emerald-700 font-semibold">GST: ${item.gst_rate ?? 18}%</span>
            </td>
            <td class="p-3 text-right font-mono text-slate-700">₹${Number(item.cost_price || 0).toFixed(2)}</td>
            <td class="p-3 text-right font-mono font-bold text-emerald-700">₹${Number(item.selling_price || 0).toFixed(2)}</td>
            <td class="p-3 text-right font-mono ${lastSell > 0 ? 'font-bold text-blue-700' : 'text-slate-400 text-xs'}">
                ${lastSell > 0 ? '₹' + lastSell.toFixed(2) : 'No Invoice'}
            </td>
            <td class="p-3 text-center whitespace-nowrap">
                <button onclick="editItem('${item.id}')" class="text-blue-600 hover:text-blue-800 mr-3" title="Edit">
                    <i class="fas fa-edit"></i>
                </button>
                <button onclick="deleteItem('${item.id}')" class="text-rose-500 hover:text-rose-700" title="Delete">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        </tr>
    `}).join('') || `<tr><td colspan="6" class="p-6 text-center text-slate-400">No items added yet.</td></tr>`;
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
    const hsn = document.getElementById('item-hsn').value.trim();

    // Enforce minimum 6-digit numeric HSN/SAC code
    if (!/^\d{6,8}$/.test(hsn)) {
        alert('Kripya minimum 6 digit (6 ya 8 digits) ka valid HSN/SAC code dalein.');
        document.getElementById('item-hsn').focus();
        return;
    }

    const btn = document.getElementById('btn-save-item');
    btn.innerText = 'Saving...';
    btn.disabled = true;

    const payload = {
        name: document.getElementById('item-name').value.trim(),
        hsn_code: hsn,
        unit: document.getElementById('item-unit').value || "No's",
        gst_rate: parseFloat(document.getElementById('item-gst').value) || 0,
        cost_price: parseFloat(document.getElementById('item-cost').value) || 0,
        selling_price: parseFloat(document.getElementById('item-sell').value) || 0
        // Note: last_selling_price intentionally NOT touched here; it auto-updates on invoice generation
    };

    let error;
    if (id) {
        const res = await sb.from('items_summary').update(payload).eq('id', id);
        error = res.error;
    } else {
        payload.last_selling_price = 0; // Default 0 until first invoice is generated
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
    document.getElementById('item-unit').value = item.unit || "No's";
    document.getElementById('item-gst').value = String(item.gst_rate ?? 18);
    document.getElementById('item-cost').value = item.cost_price || 0;
    document.getElementById('item-sell').value = item.selling_price || 0;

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
    document.getElementById('item-unit').value = "No's";
    document.getElementById('item-gst').value = '18';
    document.getElementById('item-cost').value = '';
    document.getElementById('item-sell').value = '';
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
