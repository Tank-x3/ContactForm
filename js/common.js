// js/common.js
// ==========================================
// 【設定】GASのデプロイURLをここに貼り付けてください
const GAS_URL = "https://script.google.com/macros/s/AKfycbyJlP544cdQa387ZslSB0i2TnPAZ8Xs6h7NpxLlTbVEsSAu3vv7VwDYbA8tLsOgjCX9/exec"; 
// ==========================================

document.addEventListener('DOMContentLoaded', () => {
    // ------------------------------------------
    // 0. テーマ切り替え機能 (全ページ共通)
    // ------------------------------------------
    setupThemeToggle();
});

// ------------------------------------------
// 共通機能
// ------------------------------------------

// テーマ切り替え (自動挿入)
function setupThemeToggle() {
    // ボタンを作成して挿入
    const container = document.querySelector('.container');
    if (!container) return;

    const btn = document.createElement('button');
    btn.id = 'theme-toggle-btn';
    btn.innerHTML = '🌙'; // 初期アイコン
    container.insertBefore(btn, container.firstChild);

    // 保存されたテーマを適用
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'light') {
        document.body.classList.add('light-mode');
        btn.innerHTML = '☀️';
    }

    // クリックイベント
    btn.addEventListener('click', () => {
        document.body.classList.toggle('light-mode');
        const isLight = document.body.classList.contains('light-mode');
        btn.innerHTML = isLight ? '☀️' : '🌙';
        localStorage.setItem('theme', isLight ? 'light' : 'dark');
    });
}

// GASへのPOST通信
async function postData(data) {
    try {
        const response = await fetch(GAS_URL, {
            method: 'POST',
            body: JSON.stringify(data)
        });
        return await response.json();
    } catch (err) {
        return { success: false, message: err.toString() };
    }
}

// ボタンの状態切り替え
function changeBtnState(btn, isDisabled, text) {
    if(!btn) return;
    btn.disabled = isDisabled;
    btn.textContent = text;
}

// ラジオボタン値取得
function getRadioVal(name) {
    const radios = document.getElementsByName(name);
    for (const r of radios) {
        if (r.checked) return r.value;
    }
    return "";
}

// 日付フォーマット
function formatDate(dateStr) {
    if (!dateStr) return "";
    const d = new Date(dateStr);
    return d.toLocaleString('ja-JP');
}

// HTMLエスケープ
function escapeHtml(str) {
    if(!str) return "";
    // 数字だけの内容は、保存先から数値として返ってくることがあるため、文字列にそろえる
    return String(str).replace(/[&<>"']/g, function(match) {
        const escape = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        };
        return escape[match];
    });
}
