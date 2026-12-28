// js/contact.js
// ------------------------------------------
// お問い合わせ送信ページ (contact.html)
// 共通機能（postData など）は js/common.js にあるため、必ず common.js の後に読み込む
// ------------------------------------------

document.addEventListener('DOMContentLoaded', () => {
    const categorySelect = document.getElementById('category');
    const toolArea = document.getElementById('tool_area');
    const envArea = document.getElementById('env_area');
    const form = document.getElementById('contact-form');

    // ツール選択肢を tools.js のリストから生成
    buildToolOptions(document.getElementById('tool_name'));

    // カテゴリ変更時の表示切り替え
    categorySelect.addEventListener('change', () => {
        const val = categorySelect.value;
        
        // ツール選択を表示するカテゴリ
        if (["不具合報告", "使い方等の質問", "機能リクエスト"].includes(val)) {
            toolArea.classList.remove('hidden');
        } else {
            toolArea.classList.add('hidden');
        }

        // 環境情報を表示するカテゴリ
        if (val === "不具合報告") {
            envArea.classList.remove('hidden');
        } else {
            envArea.classList.add('hidden');
        }
    });

    // 送信処理
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const submitBtn = document.getElementById('submit-btn');
        changeBtnState(submitBtn, true, "送信中...");

        const formData = {
            action: "create",
            category: document.getElementById('category').value,
            tool: document.getElementById('tool_name').value,
            name: document.getElementById('user_name').value,
            content: document.getElementById('content').value,
            env: getRadioVal('os') + ' / ' + getRadioVal('browser')
        };

        const result = await postData(formData);
        if (result.success) {
            document.getElementById('form-container').classList.add('hidden');
            document.getElementById('result-container').classList.remove('hidden');
            document.getElementById('new-id').textContent = result.id;
            document.getElementById('new-pass').textContent = result.pass;
        } else {
            alert("送信エラー: " + result.message);
            changeBtnState(submitBtn, false, "送信する");
        }
    });
});

// ツール選択肢の生成
// tools.js の TOOL_LIST_TEXT（1 行 1 ツール名）を読み取り、
// 先頭に「指定なし / 全体」、末尾に「その他」を自動付与して <option> を組み立てる。
// tools.js が読み込めなかった場合でも、最低限の 2 択（指定なし / その他）で送信は可能にする。
function buildToolOptions(selectEl) {
    if (!selectEl) return;
    const listText = (typeof TOOL_LIST_TEXT !== 'undefined') ? TOOL_LIST_TEXT : "";
    const tools = listText.split('\n').map(s => s.trim()).filter(s => s !== "");

    const addOption = (value, label) => {
        const opt = document.createElement('option');
        opt.value = value;
        opt.textContent = label;
        selectEl.appendChild(opt);
    };

    selectEl.innerHTML = "";
    addOption("", "指定なし / 全体");
    tools.forEach(name => addOption(name, name));
    addOption("その他", "その他");
}
