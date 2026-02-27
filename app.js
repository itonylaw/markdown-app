// 1. 抓取所有畫面元素
const editor = document.getElementById('editor');
const preview = document.getElementById('preview');
const copyBtn = document.getElementById('copy-btn');
const clearBtn = document.getElementById('clear-btn');
const pdfBtn = document.getElementById('pdf-btn');
const resizer = document.getElementById('resizer');
const editorContainer = document.getElementById('editor-container');

// 手機版上下分隔條拖曳功能
let isResizing = false;

function startResize(clientY) {
    isResizing = true;
    document.body.style.userSelect = 'none';
    document.body.style.cursor = 'row-resize';
}

function doResize(clientY) {
    if (!isResizing) return;
    const containerTop = document.body.getBoundingClientRect().top;
    const newHeight = clientY - containerTop;
    const minHeight = 80;
    const maxHeight = window.innerHeight - 80 - resizer.offsetHeight;
    editorContainer.style.flex = `0 0 ${Math.min(Math.max(newHeight, minHeight), maxHeight)}px`;
}

function stopResize() {
    isResizing = false;
    document.body.style.userSelect = '';
    document.body.style.cursor = '';
}

// 滑鼠事件
resizer.addEventListener('mousedown', (e) => { startResize(e.clientY); e.preventDefault(); });
document.addEventListener('mousemove', (e) => doResize(e.clientY));
document.addEventListener('mouseup', stopResize);

// 觸控事件
resizer.addEventListener('touchstart', (e) => { startResize(e.touches[0].clientY); }, { passive: true });
document.addEventListener('touchmove', (e) => { if (isResizing) { doResize(e.touches[0].clientY); e.preventDefault(); } }, { passive: false });
document.addEventListener('touchend', stopResize);

// 2. 初始化讀取存檔
const savedDraft = localStorage.getItem('md_draft');
if (savedDraft) {
    editor.value = savedDraft;
} else {
    // 預設文字改一下，慶祝你完成重構！
    editor.value = "# 🎉 恭喜完成程式碼重構！\n\n現在你的專案結構已經是專業工程師的標準了！\n\n- `index.html` 負責骨架\n- `style.css` 負責皮膚\n- `app.js` 負責大腦";
}

// 3. 更新畫面邏輯
function updatePreview() {
    preview.innerHTML = marked.parse(editor.value);
}
updatePreview();

// 4. 自動存檔事件
editor.addEventListener('input', () => {
    updatePreview();
    localStorage.setItem('md_draft', editor.value); 
});

// 5. 清空按鈕事件
clearBtn.addEventListener('click', () => {
    if (confirm('確定要清空所有內容嗎？')) {
        editor.value = '';
        updatePreview();
        localStorage.removeItem('md_draft');
    }
});

// 6. 複製 HTML 按鈕事件
copyBtn.addEventListener('click', () => {
    navigator.clipboard.writeText(preview.innerHTML).then(() => {
        const originalText = copyBtn.innerText;
        copyBtn.innerText = '✅ 已複製！';
        copyBtn.style.backgroundColor = '#1d7034';
        setTimeout(() => {
            copyBtn.innerText = originalText;
            copyBtn.style.backgroundColor = '#2da44e';
        }, 2000);
    }).catch(() => alert('複製失敗，請手動複製。'));
});

// 7. 匯出 PDF 按鈕事件 (改用 html2pdf.js)
pdfBtn.addEventListener('click', () => {
    // A. 取得要轉換的目標元素 (這裡我們指定只抓取右邊的預覽區)
    const element = document.getElementById('preview');

    // B. 設定 PDF 的專屬參數 (Options)
    const opt = {
        margin:       10, // 設定 PDF 的邊界空白 (單位: mm)
        filename:     '我的Markdown筆記.pdf', // 下載時的預設檔名
        image:        { type: 'jpeg', quality: 0.98 }, // 圖片品質
        html2canvas:  { scale: 2 }, // 將解析度放大 2 倍，讓文字更清晰不模糊
        jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' } // 設定為 A4 直式
    };

    // C. UX 優化：因為產出 PDF 需要幾秒鐘，我們把按鈕變成「處理中」並禁用，防止使用者狂按
    const originalText = pdfBtn.innerText;
    pdfBtn.innerText = '⏳ 產生中...';
    pdfBtn.style.backgroundColor = '#57606a'; // 變成灰色
    pdfBtn.disabled = true; // 禁用按鈕

    // D. 執行非同步轉換與下載 (Promise 觀念)
    html2pdf().set(opt).from(element).save().then(() => {
        // 當下載視窗跳出來後，把按鈕恢復原狀
        pdfBtn.innerText = originalText;
        pdfBtn.style.backgroundColor = '#0969da'; // 變回原來的藍色
        pdfBtn.disabled = false; // 解除禁用
    });
});