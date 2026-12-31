// =========================================================================
// MODULE 4: QUO01 (EXACT 6-COL LAYOUT + GST + TERMS + TRANSPORT)
// =========================================================================
let cachedInvoiceTemplate = null;
let cachedQuoItemsMaster = [];

async function loadInvoiceTemplate() {
    if (cachedInvoiceTemplate) return cachedInvoiceTemplate;
    const res = await fetch(`views/format.html?v=${Date.now()}`);
    if (!res.ok) throw new Error('views/format.html file nahi mili.');
    cachedInvoiceTemplate = await res.text();
    return cachedInvoiceTemplate;
}

const _ones = ['', 'One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve','Thirteen','Fourteen','Fifteen','Sixteen','Seventeen','Eighteen','Nineteen'];
const _tens = ['', '', 'Twenty','Thirty','Forty','Fifty','Sixty','Seventy','Eighty','Ninety'];
function _underThousand(n) {
    let s = '';
    if (n >= 100) { s += _ones[Math.floor(n / 100)] + ' Hundred '; n %= 100; }
    if (n >= 20) { s += _tens[Math.floor(n / 10)] + ' '; n %= 10; }
    if (n > 0) s += _ones[n] + ' ';
    return s.trim();
}
function numberToWords(n) {
    n = Math.round(Number(n || 0));
    if (!n) return 'Zero';
    if (n > 999999999) return String(n);
    const parts = [];
    const crore = Math.floor(n / 10000000); n %= 10000000;
    const lakh = Math.floor(n / 100000); n %= 100000;
    const thousand = Math.floor(n / 1000); n %= 1000;
    if (crore) parts.push(_underThousand(crore) + ' Crore');
    if (lakh) parts.push(_underThousand(lakh) + ' Lakh');
    if (thousand) parts.push(_underThousand(thousand) + ' Thousand');
    if (n) parts.push(_underThousand(n));
    return parts.join(' ').trim();
}

function extractMobileOnly(contactStr) {
    if (!contactStr) return '-';
    const match = String(contactStr).match(/(\+?91[\s-]?)?[6-9]\d{9}/);
    return match ? match[0].replace(/\D/g, '').slice(-10) : '-';
}

function extractPanFromGst(gstStr) {
    const clean = (gstStr || '').trim().toUpperCase();
    return clean.length >= 12 ? clean.substring(2, 12) : '-';
}

async function initQUO01() {
    const sel = document.getElementById('q-deal-select');
    const docEl = document.getElementById('printable-doc');
    if (!sel || !docEl) return;

    const [{ data: deals, error: dErr }, { data: parties }, { data: masterItems }] = await Promise.all([
        sb.from('deals').select('*').order('created_at', { ascending: false }),
        sb.from('parties').select('*'),
        sb.from('items_summary').select('name, hsn_code, unit, gst_rate')
    ]);

    if (dErr) {
        docEl.innerHTML = `<div class="text-center py-12 text-rose-600 font-bold">Error loading invoices: ${dErr.message}</div>`;
        return;
    }

    cachedDeals = deals || [];
    cachedParties = parties || [];
    cachedQuoItemsMaster = masterItems || [];

    if (!cachedDeals.length) {
        docEl.innerHTML = `<div class="text-center py-12 text-slate-400">Pehle <b>DEAL01</b> mein jakar ek Invoice / Deal banayein.</div>`;
        return;
    }

    const savedCode = localStorage.getItem('selected_deal_code');
    sel.innerHTML = cachedDeals.map(d =>
        `<option value="${d.deal_code}" ${d.deal_code === savedCode ? 'selected' : ''}>${d.deal_code} - ${d.client_name} (${d.client_po || 'No PO'})</option>`
    ).join('');

    const autoDocType = localStorage.getItem('selected_doc_type');
    if (autoDocType && document.getElementById('q-doc-type')) {
        document.getElementById('q-doc-type').value = autoDocType;
        localStorage.removeItem('selected_doc_type');
    }

    await syncDocNoAndRender();
}

async function syncDocNoAndRender() {
    const sel = document.getElementById('q-deal-select');
    const docNoEl = document.getElementById('q-doc-no');
    if (sel && docNoEl && sel.value) docNoEl.value = sel.value;
    await renderDocument();
}

async function renderDocument() {
    const sel = document.getElementById('q-deal-select');
    const docEl = document.getElementById('printable-doc');
    if (!sel || !docEl || !cachedDeals.length) return;

    const deal = cachedDeals.find(d => d.deal_code === sel.value) || cachedDeals[0];
    const docType = document.getElementById('q-doc-type')?.value || 'TAX INVOICE';
    const docNo = document.getElementById('q-doc-no')?.value || deal.deal_code;
    const clientObj = cachedParties.find(p => p.name === deal.client_name) || { addr: '', gst: '', contact: '' };

const gstStr = (clientObj.gst || '').trim().toUpperCase();
    const gstStateCode = /^\d{2}/.test(gstStr) ? gstStr.substring(0, 2) : '';

    // Priority 1: CLI01 mein select kiya hua State Code (aapki choice)
    // Priority 2: GSTIN ke first 2 digits (agar State select na ho)
    // Priority 3: Default Jharkhand ('20')
    const stateCode = String(clientObj.state_code || '').trim() || gstStateCode || '20';

    const SUPPLIER_STATE_CODE = '20'; // Maa Sharda Engineering (Jharkhand)
    const isInterstate = stateCode !== SUPPLIER_STATE_CODE;

    const clientMobile = extractMobileOnly(clientObj.contact);
    const clientPan = extractPanFromGst(gstStr);

    const STATE_NAME_MAP = {
        '01':'Jammu & Kashmir', '02':'Himachal Pradesh', '03':'Punjab', '04':'Chandigarh',
        '05':'Uttarakhand', '06':'Haryana', '07':'Delhi', '08':'Rajasthan', '09':'Uttar Pradesh',
        '10':'Bihar', '11':'Sikkim', '12':'Arunachal Pradesh', '13':'Nagaland', '14':'Manipur',
        '15':'Mizoram', '16':'Tripura', '17':'Meghalaya', '18':'Assam', '19':'West Bengal',
        '20':'Jharkhand', '21':'Odisha', '22':'Chhattisgarh', '23':'Madhya Pradesh', '24':'Gujarat',
        '26':'Dadra & Nagar Haveli and Daman & Diu', '27':'Maharashtra', '29':'Karnataka',
        '30':'Goa', '31':'Lakshadweep', '32':'Kerala', '33':'Tamil Nadu', '34':'Puducherry',
        '35':'Andaman & Nicobar', '36':'Telangana', '37':'Andhra Pradesh', '38':'Ladakh'
    };

    const resolvedStateName = STATE_NAME_MAP[stateCode] || clientObj.state || '';
    const placeOfSupply = resolvedStateName
        ? `${resolvedStateName} (${stateCode})`
        : (clientObj.addr ? clientObj.addr.split(',').slice(-2).join(',').trim() : '-');

    let rowsHtml = '', taxableTotal = 0, totalTax = 0, totalQty = 0;
    const items = deal.items || [];

    items.forEach((it) => {
        const qty = Number(it.qty || 0);
        const rate = Number(it.sellRate || 0);
        const gstPct = Number(it.gstPct ?? 18);
        const baseAmt = qty * rate;
        const taxAmt = (baseAmt * gstPct) / 100;
        const lineTotal = baseAmt + taxAmt;

        totalQty += qty;
        taxableTotal += baseAmt;
        totalTax += taxAmt;

        let descText = (it.desc || 'Material Item').trim();
        let hsnText = (it.hsn || '').trim() || '-';
        if (hsnText === '-') {
            const matched = cachedQuoItemsMaster.find(m => (m.name || '').trim().toLowerCase() === descText.toLowerCase());
            if (matched && matched.hsn_code) hsnText = matched.hsn_code;
        }
        const unitText = (it.unit || 'PCS').toUpperCase();

        rowsHtml += `
            <tr>
                <td>${descText}</td>
                <td class="center">${hsnText}</td>
                <td class="center">${qty} ${unitText}</td>
                <td class="right">${rate.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</td>
                <td class="right">${taxAmt.toLocaleString('en-IN', { maximumFractionDigits: 2 })}<span class="tax-pct">(${gstPct}%)</span></td>
                <td class="right bold">${lineTotal.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</td>
            </tr>
        `;
    });

const roundOffVal = Number(deal.round_off || 0);
    const grandTotal = taxableTotal + totalTax + roundOffVal;

    let taxBreakupRows = '';
    if (totalTax > 0) {
        if (isInterstate) {
            taxBreakupRows += `
                <tr>
                    <td>IGST</td>
                    <td style="text-align:right; font-weight:600;">₹ ${totalTax.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                </tr>`;
        } else {
            const half = totalTax / 2;
            taxBreakupRows += `
                <tr>
                    <td>CGST</td>
                    <td style="text-align:right; font-weight:600;">₹ ${half.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                </tr>
                <tr>
                    <td>SGST</td>
                    <td style="text-align:right; font-weight:600;">₹ ${half.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                </tr>`;
        }
    }

    // Round Off row (sirf tab dikhega jab Round Off 0 na ho)
    if (roundOffVal !== 0) {
        const sign = roundOffVal > 0 ? '+' : '-';
        taxBreakupRows += `
            <tr>
                <td>Round Off</td>
                <td style="text-align:right; font-weight:600;">${sign} ₹ ${Math.abs(roundOffVal).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
            </tr>`;
    }

    const termsArr = Array.isArray(deal.terms) && deal.terms.length > 0
        ? deal.terms
        : ['Goods once sold will not be taken back or exchanged.'];
    const termsHtml = termsArr.map(t => `<li>${t}</li>`).join('');

    try {
        let template = await loadInvoiceTemplate();
        const replacements = {
            '{{DOC_TYPE}}': docType,
            '{{DOC_NO}}': docNo,
            '{{DOC_DATE}}': new Date().toLocaleDateString('en-IN'),
            '{{CLIENT_PO}}': deal.client_po || '-',
            '{{TRANSPORT_TEXT}}': deal.transport || 'material delivered',
            '{{CLIENT_NAME}}': deal.client_name || '',
            '{{CLIENT_ADDR}}': clientObj.addr || '',
            '{{CLIENT_MOBILE}}': clientMobile,
            '{{CLIENT_GST}}': gstStr || 'N/A',
            '{{CLIENT_PAN}}': clientPan,
            '{{PLACE_OF_SUPPLY}}': placeOfSupply,
            '{{ITEMS_ROWS}}': rowsHtml,
            '{{TOTAL_QTY}}': totalQty,
            '{{TOTAL_TAX}}': totalTax.toLocaleString('en-IN', { maximumFractionDigits: 2 }),
            '{{TAXABLE_TOTAL}}': taxableTotal.toLocaleString('en-IN', { maximumFractionDigits: 2 }),
            '{{TAX_BREAKUP_ROWS}}': taxBreakupRows,
            '{{TERMS_LIST}}': termsHtml,
            '{{NET_TOTAL}}': grandTotal.toLocaleString('en-IN', { maximumFractionDigits: 2 }),
            '{{RECEIVED_AMOUNT}}': Number(deal.received_amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
            '{{AMOUNT_WORDS}}': numberToWords(grandTotal) + ' Rupees'
        };

        Object.keys(replacements).forEach(key => {
            template = template.split(key).join(replacements[key]);
        });

        docEl.className = 'bg-white mx-auto shadow-sm';
        docEl.innerHTML = template;
    } catch (err) {
        docEl.innerHTML = `<div class="bg-rose-50 border border-rose-200 text-rose-700 p-4 rounded-xl text-xs font-bold">${err.message}</div>`;
    }
}

function printDocumentOnly() {
    window.print();
}

async function downloadDocumentPDF() {
    const element = document.querySelector('#printable-doc .ats-inv') || document.getElementById('printable-doc');
    if (!element) return;
    if (typeof html2pdf === 'undefined') {
        alert('PDF library load nahi hui hai. Print button se "Save as PDF" chunein.');
        return;
    }
    const docType = (document.getElementById('q-doc-type')?.value || 'DOCUMENT').replace(/\s+/g, '_');
    const docNo = (document.getElementById('q-doc-no')?.value || 'MSE').replace(/[\/\\]/g, '-');
    const btn = document.getElementById('btn-save-pdf');
    if (btn) { btn.innerText = 'Saving...'; btn.disabled = true; }

    await html2pdf().set({
        margin: 0,
        filename: `${docType}_${docNo}.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    }).from(element).save();

    if (btn) { btn.innerHTML = '<i class="fas fa-file-pdf mr-2"></i> Save PDF'; btn.disabled = false; }
}
