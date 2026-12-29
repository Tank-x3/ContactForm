// js/status.js
// ------------------------------------------
// ユーザー確認ページ (status.html)
// 共通機能（postData など）は js/common.js にあるため、必ず common.js の後に読み込む
// ------------------------------------------

document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('login-form');
    let currentId = "";
    let currentPass = "";

    // ログイン（ステータス確認）
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = document.getElementById('login-btn');
        changeBtnState(btn, true, "確認中...");

        currentId = document.getElementById('query_id').value.trim();
        currentPass = document.getElementById('query_pass').value.trim();

        const result = await postData({
            action: "check_status",
            id: currentId,
            pass: currentPass
        });

        if (result.success && result.data) {
            // 画面表示
            document.getElementById('login-container').classList.add('hidden');
            document.getElementById('status-container').classList.remove('hidden');

            const d = result.data;
            document.getElementById('disp_time').textContent = formatDate(d.timestamp);
            document.getElementById('disp_category').textContent = d.category;
            document.getElementById('disp_content').textContent = d.content;
            
            // ステータスバッジ
            const badge = document.getElementById('status_badge');
            badge.textContent = d.status;
            badge.className = 'status-badge status-' + d.status;

            // 管理者返信
            const adminArea = document.getElementById('admin_reply_area');
            if (d.adminReply) {
                adminArea.innerHTML = String(d.adminReply).replace(/\n/g, '<br>'); // 改行対応
                adminArea.classList.remove('hidden');
                document.getElementById('no_reply_msg').classList.add('hidden');
            } else {
                adminArea.classList.add('hidden');
                document.getElementById('no_reply_msg').classList.remove('hidden');
            }

            // ユーザー追記履歴
            if (d.userReply) {
                document.getElementById('user_reply_history').textContent = "【あなたの追記】\n" + d.userReply;
            }
        } else {
            alert(result.message || "IDまたはパスワードが違います");
        }
        changeBtnState(btn, false, "確認する");
    });

    // 追記送信
    document.getElementById('reply-btn').addEventListener('click', async () => {
        const content = document.getElementById('reply_content').value;
        if (!content) return;

        const btn = document.getElementById('reply-btn');
        changeBtnState(btn, true, "送信中...");

        const result = await postData({
            action: "user_reply",
            id: currentId,
            pass: currentPass,
            reply: content
        });

        if (result.success) {
            alert("追記を送信しました。");
            location.reload(); // 再読み込みして反映
        } else {
            alert("エラー: " + result.message);
            changeBtnState(btn, false, "追記を送信");
        }
    });

    document.getElementById('logout-btn').addEventListener('click', () => {
        location.reload();
    });
});
