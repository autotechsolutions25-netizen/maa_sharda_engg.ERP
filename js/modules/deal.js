// =========================================================================
// MODULE 3: DEAL01 (MSE/27-28/NO + ROUND OFF + ADVANCE / FULL PAYMENT)
// =========================================================================
let activeDealCode = '';
let editingDealDbId = null;
let dealItemsState = [];
let dealVendorsList = [];
let dealItemsMaster = [];
let dealTermsState = ['']; // Blank default

const UNIT_OPTIONS = ["No's", "Mtr", "Ltr", "Lumsum", "Job", "Kg", "Set", "Pcs", "Box", "Pair", "Sq.Mtr", "Sq.Ft", "Ton", "Bag", "Roll"];

async function getNextInvoiceNo() {
    const { data } = await sb.from('deals').select('deal_code');
    let maxNum = 0;
    if (data && data.length > 0) {
        data.forEach(row => {
            const code = row.deal_code || '';
            const match = code.match(/MSE\/27-28\/(\d+)/i);
            if (match) {
                const n = parseInt(match[1], 10);
                if (n > maxNum) maxNum = n;
            }
        });
    }
    return `MSE/27-28/${maxNum + 1}`;
}

function toggleRoundOff() {
    const chk = document.getElementById('d-roundoff-enable');
    const inp = document.getElementById('d-roundoff-val');
    if (!chk || !inp) return;

    if (chk.checked) {
        inp.disabled = false;
        inp.classList.remove('bg-slate-200', 'text-slate-400', 'opacity-50', 'blur-[0.4px]', 'cursor-not-allowed');
        inp.classList.add('bg-white', 'text-slate-900', 'border-emerald-500', 'ring-1', 'ring-emerald-200');
        inp.focus();
    } else {
        inp.disabled = true;
        inp.value = '';
        inp.classList.add('bg-slate-200', 'text-slate-400', 'opacity-50', 'blur-[0.4px]', 'cursor-not-allowed');
        inp.classList.remove('bg-white', 'text-slate-900', 'border-emerald-500', 'ring-1', 'ring-emerald-200');
    }
    syncDealSummary();
}

function togglePaymentMode(source) {
    const advChk = document.getElementById('d-adv-enable');
    const fullChk = document.getElementById('d-full-paid');
    const inp = document.getElementById('d-received-val');
    if (!advChk || !fullChk || !inp) return;

    // Ek samay mein sirf ek mode active rahega
    if (source === 'ADV' && advChk.checked) {
        fullChk.checked = false;
    } else if (source === 'FULL' && fullChk.checked) {
        advChk.checked = false;
    }

    if (advChk.checked) {
        inp.disabled = false;
        inp.classList.remove('bg-slate-200', 'text-slate-400', 'opacity-50', 'blur-[0.4px]', 'cursor-not-allowed', 'bg-emerald-100', 'text-emerald-900', 'border-emerald-500');
        inp.classList.add('bg-white', 'text-slate-900', 'border-blue-500', 'ring-1', 'ring-blue-200');
        if (source === 'ADV') inp.focus();
    } else if (fullChk.checked) {
        inp.disabled = true;
        inp.classList.remove('bg-slate-200', 'text-slate-400', 'opacity-50', 'blur-[0.4px]', 'cursor-not-allowed', 'bg-white', 'text-slate-900', 'border-blue-500', 'ring-1', 'ring-blue-200');
        inp.classList.add('bg-emerald-100', 'text-emerald-900', 'border-emerald-500');
    } else {
        inp.disabled = true;
        inp.value = '';
        inp.classList.add('bg-slate-200', 'text-slate-400', 'opacity-50', 'blur-[0.4px]', 'cursor-not-allowed');
        inp.classList.remove('bg-white', 'bg-emerald-100', 'text-slate-900', 'text-emerald-900', 'border-blue-500', 'border-emerald-500', 'ring-1', 'ring-blue-200');
    }
    syncDealSummary();
}

function renderDealTerms() {
    const el = document.getElementById('deal-terms-list');
    if (!el) return;
    el.innerHTML = dealTermsState.map((t, i) => `
        <div class="flex gap-2 items-center">
            <span class="text-xs font-bold text-slate-500 w-5">${i + 1}.</span>
            <input type="text" value="${(t || '').replace(/"/g, '&quot;')}" oninput="updateDealTerm(${i}, this.value)" placeholder="Enter term & condition..." class="flex-1 p-1.5 border rounded-lg text-xs bg-white">
            <button type="button" onclick="removeDealTerm(${i})" class="text-rose-500 hover:text-rose-700 px-1.5" title="Remove"><i class="fas fa-times"></i></button>
        </div>
    `).join('');
}

function addDealTerm() {
    dealTermsState.push('');
    renderDealTerms();
    syncDealSummary();
}

function updateDealTerm(idx, val) {
    dealTermsState[idx] = val;
    syncDealSummary();
}

function removeDealTerm(idx) {
    if (dealTermsState.length === 1) {
        dealTermsState[0] = '';
    } else {
        dealTermsState.splice(idx, 1);
    }
    renderDealTerms();
    syncDealSummary();
}

async function initDEAL01() {
    const badge = document.getElementById('deal-code-badge');
    if (!badge) return;

    const [{ data: parties }, { data: masterItems }] = await Promise.all([
        sb.from('parties').select('*').order('name', { ascending: true }),
        sb.from('items_summary').select('*').order('name', { ascending: true })
    ]);

    const allParties = parties || [];
    dealItemsMaster = masterItems || [];

    const clients = allParties.filter(p => p.type === 'CLIENT');
    dealVendorsList = allParties.filter(p => p.type === 'VENDOR');

    const clientSel = document.getElementById('d-client');
    if (clientSel) {
        clientSel.innerHTML =
            `<option value="">-- Select Client --</option>` +
            clients.map(c => `<option value="${c.name}">${c.name}</option>`).join('');
    }

    const rChk = document.getElementById('d-roundoff-enable');
    const rInp = document.getElementById('d-roundoff-val');
    const advChk = document.getElementById('d-adv-enable');
    const fullChk = document.getElementById('d-full-paid');
    const recInp = document.getElementById('d-received-val');

    const editId = localStorage.getItem('edit_deal_id');
    if (editId) {
        localStorage.removeItem('edit_deal_id');
        const { data: existing } = await sb.from('deals').select('*').eq('id', editId).single();
        if (existing) {
            editingDealDbId = existing.id;
            activeDealCode = existing.deal_code;
            badge.innerText = activeDealCode + ' (Editing)';
            if (clientSel) clientSel.value = existing.client_name || '';
            document.getElementById('d-po').value = existing.client_po || '';
            const wdEl = document.getElementById('d-work-desc');
            if (wdEl) wdEl.value = existing.work_desc || '';
            const trEl = document.getElementById('d-transport');
            if (trEl) trEl.value = existing.transport || '';
            dealTermsState = Array.isArray(existing.terms) && existing.terms.length > 0
                ? [...existing.terms]
                : [''];
            document.getElementById('d-buy-mode').value = existing.buy_gst_mode || 'WITH_GST';
            document.getElementById('d-extra-cost').value = existing.extra_cost || 0;

            const savedRoundOff = Number(existing.round_off || 0);
            if (rChk && rInp) {
                rChk.checked = savedRoundOff !== 0;
                rInp.value = savedRoundOff !== 0 ? savedRoundOff : '';
                toggleRoundOff();
            }

            // Restore Advance / Full Payment Received state
            const savedReceived = Number(existing.received_amount || 0);
            const savedGross = Number(existing.sell_gross_total || 0);
            if (advChk && fullChk && recInp) {
                if (savedReceived > 0 && savedGross > 0 && Math.abs(savedReceived - savedGross) < 0.01) {
                    fullChk.checked = true;
                    advChk.checked = false;
                    recInp.value = savedReceived.toFixed(2);
                } else if (savedReceived > 0) {
                    advChk.checked = true;
                    fullChk.checked = false;
                    recInp.value = savedReceived;
                } else {
                    advChk.checked = false;
                    fullChk.checked = false;
                    recInp.value = '';
                }
                togglePaymentMode();
            }

            dealItemsState = (existing.items || []).map(it => ({
                desc: it.desc || '',
                hsn: it.hsn || '',
                unit: it.unit || "No's",
                buyRate: it.buyRate !== undefined && it.buyRate !== '' ? Number(it.buyRate) : '',
                gstPct: it.gstPct !== undefined && it.gstPct !== '' ? Number(it.gstPct) : '',
                vendorName: it.vendorName || '',
                qty: it.qty !== undefined && it.qty !== '' ? Number(it.qty) : 1,
                marginPct: Number(it.buyRate || 0) > 0 ? Number((((Number(it.sellRate || 0) - Number(it.buyRate || 0)) / Number(it.buyRate || 0)) * 100).toFixed(2)) : '',
                sellRate: it.sellRate !== undefined && it.sellRate !== '' ? Number(it.sellRate) : ''
            }));
            renderDealTerms();
            renderInvestTab();
            renderDealTab();
            syncDealSummary();
            switchDealTab('invest');
            return;
        }
    }

    editingDealDbId = null;
    activeDealCode = await getNextInvoiceNo();
    badge.innerText = activeDealCode;
    const wdEl = document.getElementById('d-work-desc');
    if (wdEl) wdEl.value = '';
    const trEl = document.getElementById('d-transport');
    if (trEl) trEl.value = '';
    dealTermsState = [''];

    if (rChk && rInp) {
        rChk.checked = false;
        rInp.value = '';
        toggleRoundOff();
    }

    if (advChk && fullChk && recInp) {
        advChk.checked = false;
        fullChk.checked = false;
        recInp.value = '';
        togglePaymentMode();
    }

    dealItemsState = [{
        desc: '',
        hsn: '',
        unit: '',
        buyRate: '',
        gstPct: '',
        vendorName: '',
        qty: '',
        marginPct: '',
        sellRate: ''
    }];

    renderDealTerms();
    renderInvestTab();
    renderDealTab();
    syncDealSummary();
    switchDealTab('invest');
}

function switchDealTab(tab) {
    ['invest', 'deal', 'summary'].forEach(t => {
        const panel = document.getElementById(`deal-tab-${t}`);
        const btn = document.getElementById(`tab-btn-${t}`);
        if (!panel || !btn) return;
        if (t === tab) {
            panel.classList.remove('hidden');
            btn.className = 'deal-tab-btn px-4 py-2.5 text-xs md:text-sm font-bold rounded-t-lg border-b-2 border-blue-600 text-blue-700 bg-blue-50 whitespace-nowrap';
        } else {
            panel.classList.add('hidden');
            btn.className = 'deal-tab-btn px-4 py-2.5 text-xs md:text-sm font-bold rounded-t-lg border-b-2 border-transparent text-slate-500 hover:text-slate-800 whitespace-nowrap';
        }
    });
    if (tab === 'deal') renderDealTab();
    if (tab === 'summary') syncDealSummary();
}

function addDealItem() {
    dealItemsState.push({
        desc: '', hsn: '', unit: '', buyRate: '', gstPct: '',
        vendorName: '', qty: '', marginPct: '', sellRate: ''
    });
    renderInvestTab();
    renderDealTab();
    syncDealSummary();
}

function removeDealItem(idx) {
    if (dealItemsState.length === 1) return;
    dealItemsState.splice(idx, 1);
    renderInvestTab();
    renderDealTab();
    syncDealSummary();
}

function updateInvestItem(idx, field, val) {
    const it = dealItemsState[idx];
    if (!it) return;

    if (field === 'desc') {
        it.desc = val;
        const matched = dealItemsMaster.find(m =>
            (m.name || '').trim().toLowerCase() === val.trim().toLowerCase()
        );
        if (matched) {
            it.hsn = matched.hsn_code || '';
            it.unit = UNIT_OPTIONS.find(u => u.toLowerCase() === (matched.unit || '').toLowerCase()) || matched.unit || '';
            it.buyRate = matched.cost_price !== undefined && matched.cost_price !== null ? Number(matched.cost_price) : '';
            it.gstPct = matched.gst_rate !== undefined && matched.gst_rate !== null ? Number(matched.gst_rate) : '';
            const sellPrice = Number(matched.selling_price || 0);
            if (sellPrice > 0) {
                it.sellRate = sellPrice;
                const b = Number(it.buyRate || 0);
                it.marginPct = b > 0 ? Number((((sellPrice - b) / b) * 100).toFixed(2)) : '';
            }
        } else {
            it.hsn = ''; it.unit = ''; it.buyRate = ''; it.gstPct = ''; it.sellRate = ''; it.marginPct = '';
        }
        renderInvestTab();
        renderDealTab();
    }
    if (field === 'hsn') it.hsn = val;
    if (field === 'buyRate') {
        it.buyRate = val === '' ? '' : Number(val);
        const b = Number(it.buyRate || 0);
        const m = Number(it.marginPct || 0);
        if (b > 0 && it.marginPct !== '') {
            it.sellRate = Number((b * (1 + m / 100)).toFixed(2));
        }
    }
    if (field === 'gstPct') it.gstPct = val === '' ? '' : Number(val);
    syncDealSummary();
}

function updateDealItem(idx, field, val) {
    const it = dealItemsState[idx];
    if (!it) return;
    if (field === 'vendorName') it.vendorName = val;
    if (field === 'unit') it.unit = val;
    if (field === 'qty') it.qty = val === '' ? '' : Number(val);
    if (field === 'marginPct') {
        it.marginPct = val === '' ? '' : Number(val);
        const b = Number(it.buyRate || 0);
        const m = Number(it.marginPct || 0);
        if (b > 0 && val !== '') {
            it.sellRate = Number((b * (1 + m / 100)).toFixed(2));
            const sellEl = document.getElementById(`deal-sell-${idx}`);
            if (sellEl) sellEl.value = it.sellRate;
        }
    }
    if (field === 'sellRate') {
        it.sellRate = val === '' ? '' : Number(val);
        const b = Number(it.buyRate || 0);
        const s = Number(it.sellRate || 0);
        it.marginPct = (b > 0 && val !== '') ? Number((((s - b) / b) * 100).toFixed(2)) : '';
        const marginEl = document.getElementById(`deal-margin-${idx}`);
        if (marginEl) marginEl.value = it.marginPct;
    }

    const b = Number(it.buyRate || 0), s = Number(it.sellRate || 0), q = Number(it.qty || 0);
    const unitProfit = s - b, totalProfit = unitProfit * q;
    const uEl = document.getElementById(`deal-up-${idx}`), tEl = document.getElementById(`deal-tp-${idx}`);
    if (uEl) { uEl.innerText = formatINR(unitProfit); uEl.className = `p-2.5 text-right font-mono font-bold ${unitProfit >= 0 ? 'text-emerald-700' : 'text-rose-600'}`; }
    if (tEl) { tEl.innerText = formatINR(totalProfit); tEl.className = `p-2.5 text-right font-mono font-bold ${totalProfit >= 0 ? 'text-emerald-700' : 'text-rose-600'}`; }
    syncDealSummary();
}

function renderInvestTab() {
    const tbody = document.getElementById('invest-items-body');
    if (!tbody) return;
    const itemOptions = (selectedDesc) => {
        const defaultOpt = `<option value="">-- Select Item (from Items Summary) --</option>`;
        if (!dealItemsMaster.length) return defaultOpt + `<option value="" disabled>No items found (Add in ITEM01)</option>`;
        return defaultOpt + dealItemsMaster.map(m => {
            const safeName = (m.name || '').replace(/"/g, '&quot;');
            const isSelected = (m.name || '').trim().toLowerCase() === (selectedDesc || '').trim().toLowerCase();
            return `<option value="${safeName}" ${isSelected ? 'selected' : ''}>${safeName}${m.hsn_code ? ' (HSN: ' + m.hsn_code + ')' : ''}</option>`;
        }).join('');
    };

    tbody.innerHTML = dealItemsState.map((it, idx) => `
        <tr class="hover:bg-slate-50">
            <td class="p-2 text-center font-bold text-slate-400">${idx + 1}</td>
            <td class="p-2">
                <select onchange="updateInvestItem(${idx}, 'desc', this.value)" class="w-full p-2 border rounded-lg bg-white text-xs font-medium">${itemOptions(it.desc)}</select>
            </td>
            <td class="p-2">
                <input type="text" value="${(it.hsn || '').replace(/"/g, '&quot;')}" oninput="updateInvestItem(${idx}, 'hsn', this.value)" placeholder="Auto HSN" class="w-full p-2 border rounded-lg text-center font-mono bg-slate-50">
            </td>
            <td class="p-2">
                <input type="number" step="0.01" value="${it.buyRate === '' ? '' : it.buyRate}" oninput="updateInvestItem(${idx}, 'buyRate', this.value)" placeholder="0.00" class="w-full p-2 border rounded-lg text-right font-mono font-bold">
            </td>
            <td class="p-2">
                <select onchange="updateInvestItem(${idx}, 'gstPct', this.value)" class="w-full p-2 border rounded-lg bg-white">
                    <option value="" ${it.gstPct === '' ? 'selected' : ''}>GST %</option>
                    ${[0, 5, 12, 18, 28].map(g => `<option value="${g}" ${it.gstPct !== '' && Number(it.gstPct) === g ? 'selected' : ''}>${g}%</option>`).join('')}
                </select>
            </td>
            <td class="p-2 text-center">
                <button type="button" onclick="removeDealItem(${idx})" class="text-rose-500 hover:text-rose-700 p-1"><i class="fas fa-trash"></i></button>
            </td>
        </tr>
    `).join('');
}

function renderDealTab() {
    const tbody = document.getElementById('deal-selling-body');
    if (!tbody) return;
    const vendorOptions = (selected) => `<option value="">-- Select Vendor --</option>` +
        dealVendorsList.map(v => `<option value="${v.name}" ${v.name === selected ? 'selected' : ''}>${v.name}</option>`).join('');

    tbody.innerHTML = dealItemsState.map((it, idx) => {
        const b = Number(it.buyRate || 0), s = Number(it.sellRate || 0), q = Number(it.qty || 0);
        const unitProfit = s - b, totalProfit = unitProfit * q;
        return `
            <tr class="hover:bg-emerald-50/40">
                <td class="p-2.5 font-semibold text-slate-800">${it.desc || `<span class="text-slate-400 italic">Item ${idx + 1} (Select in Investment)</span>`}</td>
                <td class="p-2.5 text-right font-mono text-slate-600">${formatINR(b)}</td>
                <td class="p-2"><select onchange="updateDealItem(${idx}, 'vendorName', this.value)" class="w-full p-1.5 border rounded-lg bg-white text-xs font-medium">${vendorOptions(it.vendorName)}</select></td>
                <td class="p-2"><select onchange="updateDealItem(${idx}, 'unit', this.value)" class="w-full p-1.5 border rounded-lg bg-white text-center text-xs font-semibold"><option value="" ${!it.unit ? 'selected' : ''}>Unit</option>${UNIT_OPTIONS.map(u => `<option value="${u}" ${it.unit === u ? 'selected' : ''}>${u}</option>`).join('')}</select></td>
                <td class="p-2"><input type="number" min="0" step="0.01" value="${it.qty === '' ? '' : it.qty}" oninput="updateDealItem(${idx}, 'qty', this.value)" placeholder="Qty" class="w-full p-1.5 border rounded-lg text-right font-mono"></td>
                <td class="p-2"><input type="number" step="0.01" id="deal-margin-${idx}" value="${it.marginPct === '' ? '' : it.marginPct}" oninput="updateDealItem(${idx}, 'marginPct', this.value)" placeholder="%" class="w-full p-1.5 border border-emerald-300 rounded-lg text-right font-bold bg-emerald-50"></td>
                <td class="p-2"><input type="number" step="0.01" id="deal-sell-${idx}" value="${it.sellRate === '' ? '' : it.sellRate}" oninput="updateDealItem(${idx}, 'sellRate', this.value)" placeholder="0.00" class="w-full p-1.5 border border-emerald-300 rounded-lg text-right font-bold bg-emerald-50"></td>
                <td id="deal-up-${idx}" class="p-2.5 text-right font-mono font-bold ${unitProfit >= 0 ? 'text-emerald-700' : 'text-rose-600'}">${formatINR(unitProfit)}</td>
                <td id="deal-tp-${idx}" class="p-2.5 text-right font-mono font-bold ${totalProfit >= 0 ? 'text-emerald-700' : 'text-rose-600'}">${formatINR(totalProfit)}</td>
            </tr>
        `;
    }).join('');
}

function syncDealSummary() {
    const buyModeEl = document.getElementById('d-buy-mode');
    if (!buyModeEl) return;

    const buyMode = buyModeEl.value;
    const extraCost = Number(document.getElementById('d-extra-cost').value || 0);
    const clientName = document.getElementById('d-client').value || '';
    const clientPo = document.getElementById('d-po').value || '';
    const workDesc = (document.getElementById('d-work-desc')?.value || '').trim();
    const transport = (document.getElementById('d-transport')?.value || '').trim();

    const rChk = document.getElementById('d-roundoff-enable');
    const rInp = document.getElementById('d-roundoff-val');
    const roundOffVal = (rChk && rChk.checked && rInp && rInp.value !== '') ? Number(rInp.value) : 0;

    let totalVendorCash = 0, totalItc = 0, totalEffectiveBuy = 0, totalSellBase = 0, totalSellGst = 0;
    const uniqueVendors = [...new Set(dealItemsState.map(i => i.vendorName).filter(Boolean))];

    const sumRows = dealItemsState.map((it, idx) => {
        const qty = Number(it.qty || 0), buyRate = Number(it.buyRate || 0), sellRate = Number(it.sellRate || 0), gstPct = Number(it.gstPct || 0);
        const rowBuyBase = qty * buyRate, rowBuyGst = buyMode === 'WITH_GST' ? (rowBuyBase * gstPct / 100) : 0;
        const rowSellBase = qty * sellRate, rowSellGst = rowSellBase * gstPct / 100;
        const unitProfit = sellRate - buyRate, rowProfit = unitProfit * qty;

        totalVendorCash += (rowBuyBase + rowBuyGst);
        totalItc += rowBuyGst;
        totalEffectiveBuy += rowBuyBase;
        totalSellBase += rowSellBase;
        totalSellGst += rowSellGst;

        return `
            <tr class="hover:bg-slate-50">
                <td class="p-3 font-bold text-slate-400">${idx + 1}</td>
                <td class="p-3 font-semibold text-slate-800">${it.desc || 'Material Item'}</td>
                <td class="p-3"><span class="bg-amber-100 text-amber-800 px-2 py-0.5 rounded font-bold">${it.vendorName || '-'}</span></td>
                <td class="p-3 text-center font-mono font-bold">${qty} ${it.unit || "No's"}</td>
                <td class="p-3 text-right font-mono">${formatINR(buyRate)}</td>
                <td class="p-3 text-right font-mono font-semibold">${formatINR(sellRate)}</td>
                <td class="p-3 text-right font-mono font-bold ${unitProfit >= 0 ? 'text-emerald-600' : 'text-rose-600'}">${formatINR(unitProfit)}</td>
                <td class="p-3 text-right font-mono font-bold ${rowProfit >= 0 ? 'text-emerald-700' : 'text-rose-600'}">${formatINR(rowProfit)}</td>
                <td class="p-3 text-right font-mono">${gstPct}%</td>
            </tr>
        `;
    }).join('');

    totalEffectiveBuy += extraCost;
    totalVendorCash += extraCost;
    const netProfit = totalSellBase - totalEffectiveBuy;
    const invoiceGrandTotal = totalSellBase + totalSellGst + roundOffVal;

    // Payment Received / Advance calculation
    const advChk = document.getElementById('d-adv-enable');
    const fullChk = document.getElementById('d-full-paid');
    const recInp = document.getElementById('d-received-val');
    let receivedAmount = 0;

    if (fullChk && fullChk.checked) {
        receivedAmount = invoiceGrandTotal;
        if (recInp) recInp.value = invoiceGrandTotal.toFixed(2);
    } else if (advChk && advChk.checked && recInp && recInp.value !== '') {
        receivedAmount = Number(recInp.value || 0);
    }

    const balanceDue = Math.max(0, invoiceGrandTotal - receivedAmount);
    const liveBalEl = document.getElementById('deal-live-balance');
    if (liveBalEl) liveBalEl.innerText = formatINR(balanceDue);

    const liveBasicEl = document.getElementById('deal-live-basic-total');
    if (liveBasicEl) liveBasicEl.innerText = formatINR(totalSellBase);
    const liveTotalEl = document.getElementById('deal-live-invoice-total');
    if (liveTotalEl) liveTotalEl.innerText = formatINR(invoiceGrandTotal);

    document.getElementById('sum-vendor-cash').innerText = formatINR(totalVendorCash);
    document.getElementById('sum-itc-note').innerText = buyMode === 'WITH_GST' ? `Includes ${formatINR(totalItc)} GST ITC` : `No GST Paid (0 ITC)`;
    document.getElementById('sum-effective-cost').innerText = formatINR(totalEffectiveBuy);
    document.getElementById('sum-freight-note').innerText = `Base Cost + ${formatINR(extraCost)} Freight`;
    document.getElementById('sum-client-gross').innerText = formatINR(invoiceGrandTotal);
    document.getElementById('sum-client-base').innerText = `Base: ${formatINR(totalSellBase)} + GST: ${formatINR(totalSellGst)}${roundOffVal !== 0 ? ` + Round Off: ${formatINR(roundOffVal)}` : ''}${receivedAmount > 0 ? ` | Paid: ${formatINR(receivedAmount)}` : ''}`;
    document.getElementById('sum-net-profit').innerText = formatINR(netProfit);
    document.getElementById('sum-profit-pct').innerText = `Net Margin: ${totalSellBase > 0 ? ((netProfit / totalSellBase) * 100).toFixed(1) : 0}%`;
    document.getElementById('sum-header-client').innerText = `${clientName || 'No Client'} ${clientPo ? '| PO: ' + clientPo : ''}`;
    document.getElementById('summary-items-body').innerHTML = sumRows;

    window.currentDealSnapshot = {
        deal_code: activeDealCode,
        client_name: clientName || 'Unassigned Client',
        client_po: clientPo,
        work_desc: workDesc,
        transport: transport,
        round_off: roundOffVal,
        received_amount: receivedAmount,
        terms: dealTermsState.map(t => (t || '').trim()).filter(Boolean),
        vendor_name: uniqueVendors.length === 1 ? uniqueVendors[0] : (uniqueVendors.length > 1 ? 'Multiple Vendors' : 'N/A'),
        buy_gst_mode: buyMode,
        extra_cost: extraCost,
        vendor_cash_outflow: totalVendorCash,
        total_buy_cost: totalEffectiveBuy,
        sell_base_total: totalSellBase,
        sell_gst_total: totalSellGst,
        sell_gross_total: invoiceGrandTotal,
        net_profit: netProfit,
        items: dealItemsState.map(it => {
            const qty = Number(it.qty || 0), buyRate = Number(it.buyRate || 0), sellRate = Number(it.sellRate || 0), gstPct = Number(it.gstPct || 0);
            return {
                desc: it.desc || 'Material Item',
                hsn: (it.hsn || '').trim(),
                unit: it.unit || "No's",
                qty, buyRate, gstPct, sellRate,
                vendorName: it.vendorName || '',
                unitProfit: Number((sellRate - buyRate).toFixed(2)),
                totalProfit: Number(((sellRate - buyRate) * qty).toFixed(2))
            };
        })
    };
}

async function saveDeal(mode = 'ONLY') {
    syncDealSummary();
    if (!document.getElementById('d-client').value) {
        alert('Kripya Client select karein!');
        return;
    }
    const btns = ['btn-save-only', 'btn-save-pi', 'btn-save-inv'].map(id => document.getElementById(id)).filter(Boolean);
    btns.forEach(b => b.disabled = true);

    let err = null;
    if (editingDealDbId) {
        const { error } = await sb.from('deals').update(window.currentDealSnapshot).eq('id', editingDealDbId);
        err = error;
    } else {
        const { error } = await sb.from('deals').insert([window.currentDealSnapshot]);
        err = error;
    }
    if (err) {
        btns.forEach(b => b.disabled = false);
        alert('Error saving invoice: ' + err.message);
        return;
    }

    // Auto-update last_selling_price in items_summary
    try {
        for (const it of (window.currentDealSnapshot.items || [])) {
            const itemName = (it.desc || '').trim();
            const sellRate = Number(it.sellRate || 0);
            if (itemName && sellRate > 0) {
                const matched = dealItemsMaster.find(m => (m.name || '').trim().toLowerCase() === itemName.toLowerCase());
                if (matched) await sb.from('items_summary').update({ last_selling_price: sellRate }).eq('id', matched.id);
            }
        }
    } catch (e) { console.warn('Could not update last_selling_price:', e); }

    btns.forEach(b => b.disabled = false);
    const savedCode = window.currentDealSnapshot.deal_code;
    localStorage.setItem('selected_deal_code', savedCode);
    editingDealDbId = null;

    if (mode === 'ONLY') {
        alert(`Invoice ${savedCode} successfully save ho gaya hai!`);
        loadModule('HIST01');
    } else {
        localStorage.setItem('selected_doc_type', mode);
        loadModule('QUO01');
    }
}
