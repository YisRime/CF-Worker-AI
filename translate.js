// --- 1. CONFIGURATION ---

const PASSWORDS = ['']; // 将密码留空 [] 以禁用密码保护

const ASR_MODELS = [
    { id: '@cf/openai/whisper', name: 'Whisper (通用)' },
    { id: '@cf/openai/whisper-large-v3-turbo', name: 'Whisper v3 (高质量)' },
    { id: '@cf/openai/whisper-tiny-en', name: 'Whisper Tiny (英语)' },
];

const OCR_MODEL = { id: '@cf/llava-hf/llava-1.5-7b-hf', name: 'LLaVA 1.5 (OCR)' };
const TRANSLATE_MODEL = '@cf/meta/m2m100-1.2b';
const TTS_MODEL = '@cf/myshell-ai/melotts';

// --- 2. FRONTEND ---

const html = `
<!DOCTYPE html>
<html lang="zh" class="light">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="description" content="由 AI 驱动的翻译工具，集成语音识别 (ASR)、文字识别 (OCR)、语音合成 (TTS) 功能">
    <title>Yis_Rime's AI Toolkit</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
    <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css" rel="stylesheet">
    <style>
        :root {
            --c-primary: #4f46e5; --c-primary-hover: #4338ca; --c-primary-active: #3730a3;
            --c-success: #10b981; --c-error: #ef4444;
            --bg-body: #f1f5f9; --bg-card: #ffffff; --bg-subtle: #f8fafc;
            --text-main: #0f172a; --text-secondary: #475569; --text-light: #94a3b8;
            --border-main: #e2e8f0; --border-focus: var(--c-primary);
            --shadow-md: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1);
            --radius: 0.75rem;
        }
        .dark {
            --bg-body: #0f172a; --bg-card: #1e293b; --bg-subtle: #1e293b;
            --text-main: #f8fafc; --text-secondary: #cbd5e1; --text-light: #64748b;
            --border-main: #334155;
        }
        * { margin: 0; padding: 0; box-sizing: border-box; }
        html { font-size: 16px; scroll-behavior: smooth; }
        body {
            font-family: 'Inter', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            background-color: var(--bg-body); color: var(--text-main);
            line-height: 1.6; display: flex; flex-direction: column; min-height: 100vh;
            transition: background-color 0.2s, color 0.2s;
        }
        main { flex: 1; padding: 1rem; display: flex; justify-content: center; align-items: flex-start; }
        .app-card {
            width: 100%; max-width: 1200px; background-color: var(--bg-card);
            border-radius: var(--radius); border: 1px solid var(--border-main);
            box-shadow: var(--shadow-md); display: flex; flex-direction: column;
            overflow: hidden; animation: fadeIn 0.5s ease-out;
        }
        .header { padding: 4rem 1rem 2rem; text-align: center; }
        .header h1 { font-size: 2.5rem; font-weight: 700; }
        .header h1 .highlight { color: var(--c-primary); }
        .header p { font-size: 1.1rem; color: var(--text-secondary); max-width: 550px; margin: 0.5rem auto 0; }
        .controls-bar {
            display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center;
            gap: 1rem; padding: 1rem 1.5rem; border-bottom: 1px solid var(--border-main);
        }
        .lang-switcher { display: flex; align-items: center; gap: 0.5rem; }
        .main-actions { display: flex; align-items: center; gap: 0.5rem; }
        .btn {
            display: inline-flex; align-items: center; justify-content: center; gap: 0.5rem;
            font-weight: 500; border-radius: 0.5rem; cursor: pointer;
            transition: all 0.2s ease; border: 1px solid transparent;
            -webkit-user-select: none; user-select: none;
        }
        .btn:focus-visible { outline: 2px solid var(--c-primary); outline-offset: 2px; }
        .btn:disabled { opacity: 0.6; cursor: not-allowed; }
        .btn-primary {
            background-color: var(--c-primary); color: white; padding: 0.6rem 1.25rem; border-color: var(--c-primary);
        }
        .btn-primary:not(:disabled):hover { background-color: var(--c-primary-hover); }
        .btn-primary:not(:disabled):active { background-color: var(--c-primary-active); }
        .btn-icon {
            width: 2.25rem; height: 2.25rem; font-size: 1rem;
            background-color: transparent; color: var(--text-secondary); border-color: var(--border-main);
        }
        .btn-icon:not(:disabled):hover { background-color: var(--bg-body); color: var(--c-primary); }
        .btn-icon.recording { color: var(--c-error); border-color: var(--c-error); animation: pulse 1.5s infinite; }
        select, input[type="password"] {
            font-size: 0.9rem; font-weight: 500; color: var(--text-main);
            background-color: var(--bg-card); border: 1px solid var(--border-main);
            border-radius: 0.5rem; padding: 0.5rem 0.75rem;
            transition: border-color 0.2s, box-shadow 0.2s;
        }
        select:focus, input:focus { border-color: var(--border-focus); outline: none; }
        .text-grid { display: grid; grid-template-columns: 1fr 1px 1fr; }
        .divider { background-color: var(--border-main); }
        .text-panel { display: flex; flex-direction: column; padding: 1rem 1.5rem; }
        .panel-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; }
        .panel-title { font-weight: 600; color: var(--text-secondary); text-transform: uppercase; font-size: 0.8rem; letter-spacing: 0.05em; }
        .panel-actions { display: flex; align-items: center; gap: 0.5rem; }
        textarea {
            flex-grow: 1; width: 100%; min-height: 250px; padding: 0.5rem 0;
            border: none; resize: none; font-family: inherit; font-size: 1.1rem;
            color: var(--text-main); background-color: transparent; outline: none;
        }
        textarea::placeholder { color: var(--text-light); }
        .footer { text-align: center; padding: 2rem 1rem; font-size: 0.9rem; color: var(--text-secondary); }
        .footer a { color: var(--c-primary); text-decoration: none; }
        .footer a:hover { text-decoration: underline; }
        .hidden { display: none; }
        .fa-spinner { animation: spin 1s linear infinite; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes pulse { 0% { box-shadow: 0 0 0 0 var(--c-error); } 70% { box-shadow: 0 0 0 8px rgba(239, 68, 68, 0); } 100% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0); } }
        @media (max-width: 900px) {
            .text-grid { grid-template-columns: 1fr; }
            .divider { display: none; }
            .text-panel { border-top: 1px solid var(--border-main); }
            .text-panel:first-child { border-top: none; }
        }
        @media (max-width: 640px) {
            .controls-bar { flex-direction: column; align-items: stretch; }
            .lang-switcher, .main-actions { justify-content: center; }
        }
    </style>
</head>
<body>
    <header class="header">
        <h1><span class="highlight">Translate</span> AI 翻译</h1>
        <p>翻译、语音识别 (ASR)、文字识别 (OCR) 与语音合成 (TTS)</p>
    </header>
    <main>
        <div class="app-card">
            <div class="controls-bar">
                <div class="lang-switcher">
                    <select id="sourceLang" title="源语言"></select>
                    <button id="swapBtn" class="btn btn-icon" title="交换语言"><i class="fa-solid fa-right-left"></i></button>
                    <select id="targetLang" title="目标语言"></select>
                </div>
                <input type="password" id="password" placeholder="访问密码 (可选)">
                <div class="main-actions">
                    <button id="themeToggle" class="btn btn-icon" title="主题切换"><i class="fa-solid fa-sun"></i></button>
                    <button id="translateBtn" class="btn btn-primary">
                        <i class="fa-solid fa-wand-magic-sparkles"></i><span>翻译</span>
                    </button>
                </div>
            </div>
            <div class="text-grid">
                <div class="text-panel" id="source-panel">
                    <div class="panel-header">
                        <span class="panel-title">原文</span>
                        <div class="panel-actions">
                            <select id="asrModelSelect" title="语音识别模型"></select>
                            <button id="recordBtn" class="btn btn-icon" title="语音识别"><i class="fa-solid fa-microphone"></i></button>
                            <button id="uploadBtn" class="btn btn-icon" title="文件上传"><i class="fa-solid fa-upload"></i></button>
                            <input type="file" id="fileInput" class="hidden" accept="image/*,audio/*">
                            <button id="listenSourceBtn" class="btn btn-icon" title="朗读原文"><i class="fa-solid fa-volume-high"></i></button>
                            <button id="clearSourceBtn" class="btn btn-icon" title="清除"><i class="fa-solid fa-trash-can"></i></button>
                        </div>
                    </div>
                    <textarea id="inputText" placeholder="请输入文本"></textarea>
                </div>
                <div class="divider"></div>
                <div class="text-panel" id="target-panel">
                    <div class="panel-header">
                        <span class="panel-title">译文</span>
                        <div class="panel-actions">
                            <button id="listenTargetBtn" class="btn btn-icon" title="朗读译文"><i class="fa-solid fa-volume-high"></i></button>
                            <button id="clearTargetBtn" class="btn btn-icon" title="清除"><i class="fa-solid fa-trash-can"></i></button>
                        </div>
                    </div>
                    <textarea id="outputText" readonly placeholder="翻译结果"></textarea>
                </div>
            </div>
        </div>
    </main>
    <footer class="footer">
        <p>Copyright © 2025 Yis_Rime | <a href="/api-docs">API 文档</a></p>
    </footer>
    
    <script>
        document.addEventListener('DOMContentLoaded', () => {
            // --- UI Elements & State ---
            const ui = {
                sourceLang: document.getElementById('sourceLang'), targetLang: document.getElementById('targetLang'),
                swapBtn: document.getElementById('swapBtn'), translateBtn: document.getElementById('translateBtn'),
                translateBtnText: document.querySelector('#translateBtn span'),
                password: document.getElementById('password'),
                inputText: document.getElementById('inputText'), outputText: document.getElementById('outputText'),
                clearSourceBtn: document.getElementById('clearSourceBtn'), clearTargetBtn: document.getElementById('clearTargetBtn'),
                listenSourceBtn: document.getElementById('listenSourceBtn'), listenTargetBtn: document.getElementById('listenTargetBtn'),
                uploadBtn: document.getElementById('uploadBtn'), fileInput: document.getElementById('fileInput'),
                recordBtn: document.getElementById('recordBtn'), asrModelSelect: document.getElementById('asrModelSelect'),
                themeToggle: document.getElementById('themeToggle'),
            };

            let isRecording = false;
            let mediaRecorder;

            const LANGUAGES = [{"code":"af","name":"南非语"},{"code":"am","name":"阿姆哈拉语"},{"code":"ar","name":"阿拉伯语"},{"code":"ast","name":"阿斯图里亚斯语"},{"code":"az","name":"阿塞拜疆语"},{"code":"ba","name":"巴什基尔语"},{"code":"be","name":"白俄罗斯语"},{"code":"bg","name":"保加利亚语"},{"code":"bn","name":"孟加拉语"},{"code":"br","name":"布列塔尼语"},{"code":"bs","name":"波斯尼亚语"},{"code":"ca","name":"加泰罗尼亚语"},{"code":"ceb","name":"宿务语"},{"code":"cs","name":"捷克语"},{"code":"cy","name":"威尔士语"},{"code":"da","name":"丹麦语"},{"code":"de","name":"德语"},{"code":"el","name":"希腊语"},{"code":"en","name":"英语"},{"code":"es","name":"西班牙语"},{"code":"et","name":"爱沙尼亚语"},{"code":"fa","name":"波斯语"},{"code":"ff","name":"富拉语"},{"code":"fi","name":"芬兰语"},{"code":"fr","name":"法语"},{"code":"fy","name":"西弗里斯语"},{"code":"ga","name":"爱尔兰语"},{"code":"gd","name":"苏格兰盖尔语"},{"code":"gl","name":"加利西亚语"},{"code":"gu","name":"古吉拉特语"},{"code":"ha","name":"豪萨语"},{"code":"he","name":"希伯来语"},{"code":"hi","name":"印地语"},{"code":"hr","name":"克罗地亚语"},{"code":"ht","name":"海地克里奥尔语"},{"code":"hu","name":"匈牙利语"},{"code":"hy","name":"亚美尼亚语"},{"code":"id","name":"印度尼西亚语"},{"code":"ig","name":"伊博语"},{"code":"ilo","name":"伊洛卡诺语"},{"code":"is","name":"冰岛语"},{"code":"it","name":"意大利语"},{"code":"ja","name":"日语"},{"code":"jv","name":"爪哇语"},{"code":"ka","name":"格鲁吉亚语"},{"code":"kk","name":"哈萨克语"},{"code":"km","name":"高棉语"},{"code":"kn","name":"卡纳达语"},{"code":"ko","name":"韩语"},{"code":"lb","name":"卢森堡语"},{"code":"lg","name":"干达语"},{"code":"ln","name":"林加拉语"},{"code":"lo","name":"老挝语"},{"code":"lt","name":"立陶宛语"},{"code":"lv","name":"拉脱维亚语"},{"code":"mg","name":"马尔加什语"},{"code":"mk","name":"马其顿语"},{"code":"ml","name":"马拉雅拉姆语"},{"code":"mn","name":"蒙古语"},{"code":"mr","name":"马拉地语"},{"code":"ms","name":"马来语"},{"code":"my","name":"缅甸语"},{"code":"ne","name":"尼泊尔语"},{"code":"nl","name":"荷兰语"},{"code":"no","name":"挪威语"},{"code":"ns","name":"北索托语"},{"code":"oc","name":"奥克西坦语"},{"code":"or","name":"奥里亚语"},{"code":"pa","name":"旁遮普语"},{"code":"pl","name":"波兰语"},{"code":"ps","name":"普什图语"},{"code":"pt","name":"葡萄牙语"},{"code":"ro","name":"罗马尼亚语"},{"code":"ru","name":"俄语"},{"code":"sd","name":"信德语"},{"code":"si","name":"僧伽罗语"},{"code":"sk","name":"斯洛伐克语"},{"code":"sl","name":"斯洛文尼亚语"},{"code":"so","name":"索马里语"},{"code":"sq","name":"阿尔巴尼亚语"},{"code":"sr","name":"塞尔维亚语"},{"code":"ss","name":"斯瓦蒂语"},{"code":"su","name":"巽他语"},{"code":"sv","name":"瑞典语"},{"code":"sw","name":"斯瓦希里语"},{"code":"ta","name":"泰米尔语"},{"code":"th","name":"泰语"},{"code":"tl","name":"他加禄语"},{"code":"tn","name":"茨瓦纳语"},{"code":"tr","name":"土耳其语"},{"code":"uk","name":"乌克兰语"},{"code":"ur","name":"乌尔都语"},{"code":"uz","name":"乌兹别克语"},{"code":"vi","name":"越南语"},{"code":"wo","name":"沃洛夫语"},{"code":"xh","name":"科萨语"},{"code":"yi","name":"意第绪语"},{"code":"yo","name":"约鲁巴语"},{"code":"zh","name":"中文"},{"code":"zu","name":"祖鲁语"}];
            const ASR_MODELS = ${JSON.stringify(ASR_MODELS)};
            const OCR_MODEL_ID = '${OCR_MODEL.id}';

            // --- API Layer ---
            const api = {
                async post(endpoint, body, headers) {
                    const response = await fetch(endpoint, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json', ...headers },
                        body: JSON.stringify(body),
                    });
                    const data = await response.json();
                    if (!response.ok) throw new Error(data.msg || \`HTTP \${response.status}\`);
                    return data;
                },
                async postFile(endpoint, file, headers) {
                    const response = await fetch(endpoint, {
                        method: 'POST',
                        headers: { 'Content-Type': file.type, ...headers },
                        body: file,
                    });
                    const data = await response.json();
                    if (!response.ok) throw new Error(data.msg || \`HTTP \${response.status}\`);
                    return data;
                },
            };

            // --- UI & Helper Functions ---
            const populateSelect = (el, data) => {
                el.innerHTML = data.map(item => \`<option value="\${item.code || item.id}">\${item.name}</option>\`).join('');
            };
            
            const handleApiError = (err, prefix) => {
                console.error(prefix, err);
                alert(\`\${prefix}: \${err.message}\`);
            };

            const setButtonLoading = (btn, isLoading) => {
                const icon = btn.querySelector('i');
                if (!icon) return;
                btn.disabled = isLoading;
                if (isLoading) {
                    icon.dataset.originalIcon = icon.className;
                    icon.className = 'fa-solid fa-spinner fa-spin';
                } else if (icon.dataset.originalIcon) {
                    icon.className = icon.dataset.originalIcon;
                }
            };
            
            const stopAllMedia = () => {
                speechSynthesis.cancel();
                if (isRecording && mediaRecorder && mediaRecorder.state !== 'inactive') {
                    mediaRecorder.stop();
                }
            };

            // --- Core Logic Functions ---
            const doTranslate = async () => {
                const text = ui.inputText.value.trim();
                if (!text) return;
                setButtonLoading(ui.translateBtn, true);
                ui.translateBtnText.textContent = '翻译中...';
                try {
                    const data = await api.post('/api/translate', {
                        text,
                        source_lang: ui.sourceLang.value,
                        target_lang: ui.targetLang.value,
                        password: ui.password.value,
                    });
                    ui.outputText.value = data.text;
                } catch (err) {
                    handleApiError(err, '翻译失败');
                } finally {
                    setButtonLoading(ui.translateBtn, false);
                    ui.translateBtnText.textContent = '翻译';
                }
            };

            const doTTS = (text, lang) => {
                if (!text || !('speechSynthesis' in window)) return;
                stopAllMedia();
                const utterance = new SpeechSynthesisUtterance(text);
                utterance.lang = lang;
                speechSynthesis.speak(utterance);
            };

            const handleFileUpload = async (file) => {
                if (!file) return;
                setButtonLoading(ui.uploadBtn, true);
                try {
                    let data;
                    if (file.type.startsWith('image/')) {
                        data = await api.postFile('/api/ocr', file, {
                            'X-Model-Id': OCR_MODEL_ID,
                            'X-Auth-Password': ui.password.value,
                        });
                    } else if (file.type.startsWith('audio/')) {
                        data = await api.postFile('/api/transcribe', file, {
                            'X-Model-Id': ui.asrModelSelect.value,
                            'X-Auth-Password': ui.password.value,
                        });
                    } else {
                        throw new Error('不支持的文件类型。请上传图片或音频文件。');
                    }
                    ui.inputText.value = data.text;
                } catch (err) {
                    handleApiError(err, '文件处理失败');
                } finally {
                    setButtonLoading(ui.uploadBtn, false);
                    ui.fileInput.value = '';
                }
            };

            const toggleRecording = () => {
                if (isRecording) {
                    mediaRecorder.stop();
                } else {
                    navigator.mediaDevices.getUserMedia({ audio: true })
                        .then(stream => {
                            mediaRecorder = new MediaRecorder(stream);
                            const audioChunks = [];
                            mediaRecorder.ondataavailable = e => audioChunks.push(e.data);
                            mediaRecorder.onstop = async () => {
                                stream.getTracks().forEach(track => track.stop());
                                ui.recordBtn.classList.remove('recording');
                                isRecording = false;
                                setButtonLoading(ui.recordBtn, true);
                                try {
                                    const audioBlob = new Blob(audioChunks, { type: 'audio/wav' });
                                    const data = await api.postFile('/api/transcribe', audioBlob, {
                                        'X-Model-Id': ui.asrModelSelect.value,
                                        'X-Auth-Password': ui.password.value,
                                    });
                                    ui.inputText.value = data.text;
                                } catch (err) {
                                    handleApiError(err, '语音识别失败');
                                } finally {
                                    setButtonLoading(ui.recordBtn, false);
                                }
                            };
                            mediaRecorder.start();
                            ui.recordBtn.classList.add('recording');
                            isRecording = true;
                        })
                        .catch(err => handleApiError(err, '无法访问麦克风'));
                }
            };

            // --- Theme Management ---
            const applyTheme = (theme) => {
                const icon = ui.themeToggle.querySelector('i');
                if (theme === 'dark') {
                    document.documentElement.classList.add('dark');
                    icon.className = 'fa-solid fa-moon';
                } else {
                    document.documentElement.classList.remove('dark');
                    icon.className = 'fa-solid fa-sun';
                }
                localStorage.setItem('theme', theme);
            };
            
            // --- Initialization ---
            const init = () => {
                populateSelect(ui.sourceLang, LANGUAGES);
                populateSelect(ui.targetLang, LANGUAGES);
                populateSelect(ui.asrModelSelect, ASR_MODELS);
                ui.sourceLang.value = 'zh';
                ui.targetLang.value = 'en';

                ui.translateBtn.addEventListener('click', doTranslate);
                ui.swapBtn.addEventListener('click', () => {
                    [ui.sourceLang.value, ui.targetLang.value] = [ui.targetLang.value, ui.sourceLang.value];
                    if (ui.inputText.value) doTranslate();
                });
                
                ui.clearSourceBtn.addEventListener('click', () => { ui.inputText.value = ''; });
                ui.clearTargetBtn.addEventListener('click', () => { ui.outputText.value = ''; });
                
                ui.listenSourceBtn.addEventListener('click', () => doTTS(ui.inputText.value, ui.sourceLang.value));
                ui.listenTargetBtn.addEventListener('click', () => doTTS(ui.outputText.value, ui.targetLang.value));
                
                ui.uploadBtn.addEventListener('click', () => ui.fileInput.click());
                ui.fileInput.addEventListener('change', (e) => handleFileUpload(e.target.files[0]));
                
                ui.recordBtn.addEventListener('click', toggleRecording);

                ui.themeToggle.addEventListener('click', () => {
                    const newTheme = document.documentElement.classList.contains('dark') ? 'light' : 'dark';
                    applyTheme(newTheme);
                });

                const savedTheme = localStorage.getItem('theme') || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
                applyTheme(savedTheme);
            };

            init();
        });
    </script>
</body>
</html>
`;

// --- 3. BACKEND ---

const apiDocsHtml = `<!DOCTYPE html><html lang="zh"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>API 文档</title><link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap" rel="stylesheet"><style>body{font-family:'Inter',sans-serif;background-color:#f1f5f9;color:#0f172a;padding:2rem}.container{max-width:800px;margin:auto;background-color:white;padding:2rem;border-radius:0.75rem;box-shadow:0 4px 6px -1px rgba(0,0,0,.1)}.card{margin-top:2rem;border:1px solid #e2e8f0;border-radius:0.75rem;padding:1.5rem}h1,h2{border-bottom:1px solid #e2e8f0;padding-bottom:.5rem;margin-bottom:1rem}h1{font-size:2rem}h2{font-size:1.5rem}p,li{color:#475569;margin-bottom:1rem}code{background-color:#eef2ff;color:#4338ca;padding:.2em .4em;border-radius:4px;font-size:85%}pre{background-color:#f8fafc;padding:1rem;border-radius:8px;white-space:pre-wrap;border:1px solid #e2e8f0}a{color:#4f46e5;text-decoration:none}a:hover{text-decoration:underline}</style></head><body><div class="container"><a href="/">← 返回主页</a><h1>API 调用方法</h1><p>所有需要身份验证的 API 端点都接受 <code>X-Auth-Password</code> 请求头。</p><div class="card"><h2>翻译 (/api/translate)</h2><p>请求体必须为 JSON 格式。</p><h4>参数:</h4><ul><li><code>text</code> (string, required)</li><li><code>source_lang</code> (string, required)</li><li><code>target_lang</code> (string, required)</li><li><code>password</code> (string, optional): 也可以在请求头中提供。</li></ul></div><div class="card"><h2>语音合成 (/api/speak)</h2><p>请求体为 JSON 格式。</p><h4>参数:</h4><ul><li><code>text</code> (string, required)</li><li><code>password</code> (string, optional)</li></ul></div><div class="card"><h2>语音识别 (/api/transcribe)</h2><p>请求体为原始音频文件的二进制数据。</p><h4>Headers:</h4><ul><li><code>Content-Type</code> (required): e.g., <code>audio/wav</code></li><li><code>X-Model-Id</code> (required): ${ASR_MODELS.map(m => `<code>${m.id}</code>`).join(', ')}</li><li><code>X-Auth-Password</code> (optional)</li></ul></div><div class="card"><h2>文字识别 (/api/ocr)</h2><p>请求体为原始图片文件的二进制数据。</p><h4>Headers:</h4><ul><li><code>Content-Type</code> (required): e.g., <code>image/png</code></li><li><code>X-Model-Id</code> (required): <code>${OCR_MODEL.id}</code></li><li><code>X-Auth-Password</code> (optional)</li></ul></div></div></body></html>`;

const CORS_HEADERS = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, X-Auth-Password, X-Model-Id',
};

// --- Helper Functions ---
const jsonResponse = (data, status = 200) => 
    new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json', ...CORS_HEADERS } });

const authenticate = async (request) => {
    if (PASSWORDS.length === 0) return null; // No password configured

    let password = request.headers.get('X-Auth-Password');
    
    if (!password && request.headers.get('Content-Type')?.includes('application/json')) {
        try {
            const body = await request.clone().json();
            password = body.password;
        } catch (e) { /* Ignore parsing errors */ }
    }

    if (!password || !PASSWORDS.includes(password)) {
        return jsonResponse({ msg: "访问密码不正确或缺失。" }, 403);
    }
    
    return null; // Authentication successful
};

// --- API Handlers ---
const handleTranslate = async (request, env) => {
    try {
        const body = await request.json();
        const { text, source_lang, target_lang } = body;
        if (!text || !source_lang || !target_lang) {
            return jsonResponse({ msg: "请求参数缺失。" }, 400);
        }
        const response = await env.AI.run(TRANSLATE_MODEL, { text, source_lang, target_lang });
        return jsonResponse({ text: response.translated_text });
    } catch (e) {
        return jsonResponse({ msg: `翻译服务错误: ${e.message}` }, 500);
    }
};

const handleTTS = async (request, env) => {
    try {
        const { text } = await request.json();
        if (!text) return jsonResponse({ msg: "请求参数 'text' 缺失。" }, 400);
        
        const response = await env.AI.run(TTS_MODEL, { text });
        return new Response(response, { headers: { 'Content-Type': 'audio/wav', ...CORS_HEADERS } });
    } catch (e) {
        return jsonResponse({ msg: `语音合成服务错误: ${e.message}` }, 500);
    }
};

const handleFileApi = async (request, env, allowedModels, inputType) => {
    const modelId = request.headers.get('X-Model-Id');
    if (!modelId || !allowedModels.some(m => m.id === modelId)) {
        return jsonResponse({ msg: `无效或缺失的模型ID。` }, 400);
    }
    
    try {
        const fileData = await request.arrayBuffer();
        if (!fileData || fileData.byteLength === 0) return jsonResponse({ msg: "请求体中缺少文件数据。" }, 400);

        const inputs = {};
        if (inputType === 'audio') {
            inputs.audio = [...new Uint8Array(fileData)];
        } else if (inputType === 'ocr') {
            inputs.image = [...new Uint8Array(fileData)];
            inputs.prompt = "Perform OCR. Extract all text from the image. Only return the transcribed text.";
        }
        
        const response = await env.AI.run(modelId, inputs);
        return jsonResponse({ text: response.text ?? "未能生成有效结果。" });
    } catch (e) {
        return jsonResponse({ msg: `${inputType.toUpperCase()} 服务错误: ${e.message}` }, 500);
    }
};

// --- Main Fetch Handler ---
export default {
    async fetch(request, env) {
        if (!env.AI) return jsonResponse({ msg: "未绑定 Worker AI。" }, 500);
        if (request.method === 'OPTIONS') return new Response(null, { headers: CORS_HEADERS });

        const { pathname } = new URL(request.url);

        if (pathname === '/api-docs') return new Response(apiDocsHtml, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
        if (pathname === '/') return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });

        const authError = await authenticate(request);
        if (authError) return authError;

        switch (pathname) {
            case '/api/translate':
                return handleTranslate(request, env);
            case '/api/speak':
                return handleTTS(request, env);
            case '/api/transcribe':
                return handleFileApi(request, env, ASR_MODELS, 'audio');
            case '/api/ocr':
                return handleFileApi(request, env, [OCR_MODEL], 'ocr');
            default:
                return jsonResponse({ msg: "请求的端点不存在。" }, 404);
        }
    }
};