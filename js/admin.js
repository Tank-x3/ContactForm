// js/admin.js
// ------------------------------------------
// 管理者ページ (admin.html)
// 共通機能（postData など）は js/common.js にあるため、必ず common.js の後に読み込む
// ------------------------------------------

document.addEventListener('DOMContentLoaded', () => {
    let adminPass = "";

    const loadData = async () => {
        adminPass = document.getElementById('admin_pass').value;
        const btn = document.getElementById('admin-login-btn');
        changeBtnState(btn, true, "取得中...");

        const result = await postData({
            action: "admin_get_all",
            admin_pass: adminPass
        });

        if (result.success) {
            document.getElementById('admin-login-container').classList.add('hidden');
            document.getElementById('dashboard-container').classList.remove('hidden');
            renderList(result.list);
        } else {
            alert(result.message);
        }
        changeBtnState(btn, false, "データ取得");
    };

    document.getElementById('admin-login-btn').addEventListener('click', loadData);
    document.getElementById('reload-btn').addEventListener('click', loadData);

    function renderList(list) {
        const container = document.getElementById('message-list');
        container.innerHTML = "";

        list.forEach(item => {
            const div = document.createElement('div');
            div.className = "card message-item";
            div.innerHTML = `
                <div style="margin-bottom:10px;">
                    <span class="status-badge status-${escapeHtml(item.status)}">${escapeHtml(item.status)}</span>
                    <small>${formatDate(item.timestamp)}</small>
                    <strong>[${escapeHtml(item.category)}]</strong> ${item.tool ? '('+escapeHtml(item.tool)+')' : ''}
                </div>
                <div style="background:var(--input-bg); padding:10px; margin-bottom:10px; white-space:pre-wrap; border:1px solid var(--border-color);">${escapeHtml(item.content)}</div>
                ${item.env ? '<div style="font-size:0.8em; color:#888;">端末: ' + escapeHtml(item.env) + '</div>' : ''}
                <div style="font-size:0.8em; color:#aaa; margin-top:5px;">User: ${escapeHtml(item.name)} (ID: ${escapeHtml(item.id)})</div>
                
                ${item.userReply ? '<div style="margin-top:10px; border-top:1px dashed #555; padding-top:5px; color:var(--text-color); white-space: pre-wrap;"><strong>ユーザー追記:</strong><br>' + escapeHtml(item.userReply) + '</div>' : ''}

                <hr style="border-color:var(--border-color); margin:15px 0;">
                
                <label>ステータス更新</label>
                <select id="status-${item.rowIndex}" style="margin-bottom:10px; width:auto; padding:5px;">
                    <option value="未対応" ${item.status==='未対応'?'selected':''}>未対応</option>
                    <option value="確認中" ${item.status==='確認中'?'selected':''}>確認中</option>
                    <option value="対応完了" ${item.status==='対応完了'?'selected':''}>対応完了</option>
                </select>
                
                <label>返信内容 (HTML可)</label>
                <textarea id="reply-${item.rowIndex}" style="height:80px;">${escapeHtml(item.adminReply)}</textarea>
                
                <button onclick="updateTicket(${item.rowIndex})" class="btn" style="padding:8px; font-size:14px;">更新・返信</button>
            `;
            container.appendChild(div);
        });
    }

    window.updateTicket = async (rowIndex) => {
        const newStatus = document.getElementById(`status-${rowIndex}`).value;
        const newReply = document.getElementById(`reply-${rowIndex}`).value;
        
        if(!confirm("この内容で更新・送信しますか？")) return;

        const result = await postData({
            action: "admin_update",
            admin_pass: adminPass,
            rowIndex: rowIndex,
            status: newStatus,
            reply: newReply
        });

        if(result.success) {
            alert("更新しました");
            loadData();
        } else {
            alert("エラー: " + result.message);
        }
    };
});
