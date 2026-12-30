// js/contact.js
// ------------------------------------------
// お問い合わせ送信ページ (contact.html)
// 共通機能（postData など）は js/common.js にあるため、必ず common.js の後に読み込む
// ------------------------------------------

// URL の template で呼び出せる、内容の欄のひな形。
// 内容は Discord の通知にも載るため、パスワードそのものを書かせる文面にしないこと
const CONTENT_TEMPLATES = {
    password: [
        "【パスワード忘れの申請】",
        "キャラの名前：",
        "忘れたこと：",
        "登録した時期（だいたいで構いません。覚えていなければ「覚えていない」）：",
        "本人であることの説明（任意）：",
        "",
        "※パスワードそのものは書かないでください。"
    ].join('\n')
};

document.addEventListener('DOMContentLoaded', () => {
    const categorySelect = document.getElementById('category');
    const toolArea = document.getElementById('tool_area');
    const envArea = document.getElementById('env_area');
    const form = document.getElementById('contact-form');
    const contentInput = document.getElementById('content');

    // ツール選択肢を tools.js のリストから生成
    buildToolOptions(document.getElementById('tool_name'));

    // カテゴリ変更時の表示切り替え
    const updateAreas = () => {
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
    };
    categorySelect.addEventListener('change', updateAreas);

    // URL の指定（種類・ツール・ひな形）を入力欄へ反映
    const template = applyUrlParams(categorySelect, document.getElementById('tool_name'), contentInput);
    updateAreas();

    // 送信処理
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        // ひな形のまま何も書き足されていないときは送らない
        if (template && contentInput.value.trim() === template) {
            alert("お問い合わせ内容に必要なことを書き足してから、送信してください。");
            contentInput.focus();
            return;
        }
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

// URL の指定を入力欄へ反映し、使ったひな形の文（無ければ空文字）を返す
// 例: contact.html?category=使い方等の質問&tool=オリウマDB&template=password
// どれも省略でき、選択肢やひな形に無い値は無視する。
// 再読み込みでブラウザが入力を復元したときは、種類と内容を上書きしない
function applyUrlParams(categorySelect, toolSelect, contentInput) {
    const params = new URLSearchParams(location.search);
    const selectIfExists = (selectEl, value) => {
        if (value && [...selectEl.options].some(opt => opt.value === value)) selectEl.value = value;
    };

    if (!categorySelect.value) selectIfExists(categorySelect, params.get('category'));
    selectIfExists(toolSelect, params.get('tool'));

    const key = params.get('template');
    const template = Object.hasOwn(CONTENT_TEMPLATES, key) ? CONTENT_TEMPLATES[key] : "";
    if (template && !contentInput.value) contentInput.value = template;
    // スマホの幅でも、ひな形の最後の注意書きまでスクロールせずに読める高さにする
    if (template) contentInput.style.height = "280px";
    return template;
}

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
