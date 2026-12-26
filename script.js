/* =========================================================
 * english-speech - i18n (vi/en/ja)
 * Từ điển mặc định được nhúng trực tiếp (không cần lang.json)
 * ========================================================= */

/* ---------- TỪ ĐIỂN MẶC ĐỊNH (thay cho lang.json) ---------- */
const DEFAULT_TRANSLATIONS = {
  vi: {
    page_title: "Chuyển đổi văn bản và phiên âm tiếng Anh",
    heading: "Chuyển đổi văn bản và phiên âm tiếng Anh",
    lang_label: "Ngôn ngữ",
    button_home: "Về trang chủ",
    placeholder_input: "Nhập văn bản tiếng Anh hoặc IPA",
    accent_us: "Tiếng Anh (Mỹ)",
    accent_uk: "Tiếng Anh (Anh)",
    button_convert: "Chuyển đổi",
    placeholder_output: "Kết quả"
  },
  en: {
    page_title: "English Text and IPA Converter",
    heading: "English Text and IPA Converter",
    lang_label: "Language",
    button_home: "Back to Home",
    placeholder_input: "Enter English text or IPA",
    accent_us: "English (US)",
    accent_uk: "English (UK)",
    button_convert: "Convert",
    placeholder_output: "Result"
  },
  ja: {
    page_title: "英語テキストとIPA変換",
    heading: "英語テキストとIPA変換",
    lang_label: "言語",
    button_home: "ホームに戻る",
    placeholder_input: "英語のテキストまたはIPAを入力",
    accent_us: "英語（アメリカ）",
    accent_uk: "英語（イギリス）",
    button_convert: "変換",
    placeholder_output: "結果"
  }
};

/* ---------- STATE ---------- */
let ipaDict = {};
let reverseIndex = { us: {}, uk: {} }; // IPA → English, cache theo accent
let translations = {};
let currentLang = localStorage.getItem('lang') || 'vi';
let dictReady = false;

/* ====================== i18n ====================== */

function t(key) {
    if (!translations[currentLang]) return key;
    const val = translations[currentLang][key];
    return val != null ? val : key;
}

function loadLang() {
    translations = JSON.parse(JSON.stringify(DEFAULT_TRANSLATIONS));
    if (!translations[currentLang]) currentLang = 'vi';
}

function applyLanguage(lang) {
    if (!translations[lang]) lang = 'vi';
    currentLang = lang;
    localStorage.setItem('lang', lang);
    document.documentElement.lang = lang;

    document.title = t('page_title');

    document.querySelectorAll('[data-i18n]').forEach(el => {
        el.textContent = t(el.getAttribute('data-i18n'));
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
        el.setAttribute('placeholder', t(el.getAttribute('data-i18n-placeholder')));
    });

    const sel = document.getElementById('langSelect');
    if (sel) sel.value = lang;
}

/* ====================== IPA DICTIONARY ====================== */

async function loadDictionary() {
    try {
        const res = await fetch('ipa_dictionary.json');
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        ipaDict = await res.json();

        // Xây reverse index 1 lần: IPA → English cho từng accent
        reverseIndex = { us: {}, uk: {} };
        for (const word in ipaDict) {
            const entry = ipaDict[word];
            if (entry.us) reverseIndex.us[entry.us] = word;
            if (entry.uk) reverseIndex.uk[entry.uk] = word;
        }
        dictReady = true;
    } catch (error) {
        console.error('Error loading IPA dictionary:', error);
    }
}

/* ====================== LOGIC ====================== */

function convert() {
    const input  = document.getElementById('inputText');
    const output = document.getElementById('outputText');
    const accent = document.getElementById('accent').value;

    const text = input.value.trim().toLowerCase();
    if (!text) {
        output.value = '';
        return;
    }

    if (!dictReady) {
        output.value = '...';
        return;
    }

    const words = text.split(/\s+/);
    const resultWords = words.map(word => {
        if (ipaDict[word]) {
            // English → IPA
            return ipaDict[word][accent] || word;
        }
        // IPA → English (reverse lookup, O(1))
        return reverseIndex[accent][word] || word;
    });

    output.value = resultWords.join(' ');
}

/* ====================== INIT ====================== */

function init() {
    loadLang(); // đồng bộ

    document.getElementById('convert-button')
        .addEventListener('click', convert);

    // Enter trong ô input cũng chuyển
    document.getElementById('inputText')
        .addEventListener('keydown', e => {
            if (e.key === 'Enter') { e.preventDefault(); convert(); }
        });

    // Đổi accent → tự chuyển lại nếu đã có kết quả
    document.getElementById('accent')
        .addEventListener('change', () => {
            if (document.getElementById('outputText').value) convert();
        });

    document.getElementById('langSelect')
        .addEventListener('change', e => applyLanguage(e.target.value));

    applyLanguage(currentLang);

    // Load IPA dict song song — convert vẫn chạy được sau khi load xong
    loadDictionary();
}

init();