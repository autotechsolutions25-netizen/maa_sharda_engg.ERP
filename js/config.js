// =========================================================================
// 1. SUPABASE CONFIGURATION & GLOBAL STATE
// =========================================================================
const SUPABASE_URL = 'https://sasxxfmvqwdeaqtucxti.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_eTB0PqFfh5oBG7Cyl_x6uA_iqUf1OfF';
const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Global State
let currentTCode = 'DASH01';
let cachedDeals = [];
let cachedParties = [];

// Common Helper: Format Indian Rupee
const formatINR = (num) => {
    return '₹' + Number(num || 0).toLocaleString('en-IN', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
};
