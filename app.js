const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const DB_NAME='studio-ai-ultimate', STORE='models';
let db;
function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2400)}
function openDB(){return new Promise((resolve,reject)=>{const r=indexedDB.open(DB_NAME,1);r.onupgradeneeded=()=>r.result.createObjectStore(STORE,{keyPath:'id'});r.onsuccess=()=>{db=r.result;resolve(db)};r.onerror=()=>reject(r.error)})}
function txStore(mode='readonly'){return db.transaction(STORE,mode).objectStore(STORE)}
function saveLocal(key,val){localStorage.setItem(key,JSON.stringify(val))}
function loadLocal(key,fallback){try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}}
let messages=loadLocal('studio_messages',[]);
function renderMessages(){const log=$('#chatLog');log.innerHTML='';messages.forEach(m=>{const el=document.createElement('div');el.className='message '+m.role;const role=document.createElement('div');role.className='role';role.textContent=m.role==='user'?'你':'STUDIO AI';const body=document.createElement('div');body.textContent=m.content;el.append(role,body);log.append(el)});log.scrollTop=log.scrollHeight;$('#welcome').style.display=messages.length?'none':'block'}
function addMessage(role,content){messages.push({role,content,at:Date.now()});saveLocal('studio_messages',messages);renderMessages();renderHistory()}
function showPage(name){$$('.page').forEach(p=>p.classList.toggle('active',p.id==='page-'+name));$$('.nav-item').forEach(b=>b.classList.toggle('active',b.dataset.page===name));const labels={chat:'AI 对话',image:'AI 图片工坊',video:'AI 视频工坊',writing:'AI 写作',coding:'AI 编程',files:'文件分析',models:'模型中心',history:'创作历史',settings:'设置与连接'};$('#pageTitle').textContent=labels[name]||name;$('#sidebar').classList.remove('open')}
$$('.nav-item').forEach(b=>b.onclick=()=>showPage(b.dataset.page));
$$('[data-goto]').forEach(b=>b.onclick=()=>showPage(b.dataset.goto));
$('#menuBtn').onclick=()=>$('#sidebar').classList.toggle('open');
$('#newChat').onclick=()=>{messages=[];saveLocal('studio_messages',messages);renderMessages();showPage('chat')};
$$('.quick-card,.template').forEach(b=>b.onclick=()=>{showPage('chat');$('#chatInput').value=b.dataset.prompt;$('#chatInput').focus()});
async function callCloud(text){
 const base=$('#apiBase').value.trim().replace(/\/$/,''),key=$('#apiKey').value.trim(),model=$('#apiModel').value.trim();
 if(!base||!key||!model)throw Error('请先在「设置与连接」填写服务地址、API Key 和模型名称。');
 const response=await fetch(base+'/chat/completions',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+key},body:JSON.stringify({model,messages:messages.map(m=>({role:m.role,content:m.content})),temperature:.7})});
 if(!response.ok)throw Error('服务请求失败：HTTP '+response.status+'。请检查地址、密钥、模型权限及跨域设置。');
 const data=await response.json();return data.choices?.[0]?.message?.content||'服务已响应，但没有返回文本。';
}
async function sendChat(text){if(!text.trim())return;addMessage('user',text.trim());$('#chatInput').value='';const mode=$('#chatMode').value;const pending={role:'assistant',content:'正在连接模型…',at:Date.now()};messages.push(pending);renderMessages();try{let answer;if(mode==='local')throw Error('本地聊天推理引擎尚未安装。请在支持 WebGPU 的桌面浏览器接入 WebLLM 模型运行时；iOS Safari 支持情况有限。');answer=await callCloud(text);messages.pop();addMessage('assistant',answer)}catch(e){messages.pop();addMessage('assistant','连接提示：'+e.message)}}
$('#chatForm').onsubmit=e=>{e.preventDefault();sendChat($('#chatInput').value)};
$('#chatInput').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();$('#chatForm').requestSubmit()}});
$('#sendCode').onclick=()=>{const p=$('#codePrompt').value.trim();if(p){showPage('chat');sendChat('你是一位资深软件工程师。请帮助完成以下编程任务，并解释关键代码：\\n'+p)}};
$('#analyzeFile').onclick=()=>{const text=$('#fileText').value.trim();if(!text)return toast('请先选择并读取文本文件');showPage('chat');sendChat('请分析以下文件内容，提炼重点、发现问题并给出建议：\\n\\n'+text.slice(0,25000))};
$('#fileInput').onchange=async e=>{const f=e.target.files[0];if(!f)return;$('#fileInfo').textContent=`${f.name} · ${(f.size/1024).toFixed(1)} KB`;if(f.type==='application/pdf'||f.name.toLowerCase().endsWith('.pdf')){$('#fileText').value='PDF 文件已选择。当前版本尚未集成 PDF 文本解析器。';return}try{$('#fileText').value=await f.text()}catch{$('#fileText').value='无法读取此文件格式。'}};
$('#copyImagePrompt').onclick=async()=>{const p=$('#imagePrompt').value.trim(),n=$('#negativePrompt').value.trim();if(!p)return toast('请先填写创作描述');try{await navigator.clipboard.writeText(p+(n?'\\nNegative prompt: '+n:''));toast('提示词已复制')}catch{toast('浏览器不允许访问剪贴板，请手动复制')}};
$('#saveSettings').onclick=()=>{const s={base:$('#apiBase').value.trim(),key:$('#apiKey').value.trim(),model:$('#apiModel').value.trim()};saveLocal('studio_api',s);$('#connectionState').textContent=s.base&&s.key&&s.model?'云端配置已保存':'尚未连接云端';$('#settingsStatus').textContent='设置已保存在当前浏览器。';toast('连接设置已保存')};
function loadSettings(){const s=loadLocal('studio_api',{});$('#apiBase').value=s.base||'';$('#apiKey').value=s.key||'';$('#apiModel').value=s.model||'';if(s.base&&s.key&&s.model)$('#connectionState').textContent='云端配置已保存'}
$('#testConnection').onclick=async()=>{ $('#settingsStatus').textContent='正在测试…';try{const r=await fetch($('#apiBase').value.trim().replace(/\/$/,'')+'/models',{headers:{Authorization:'Bearer '+$('#apiKey').value.trim()}});if(!r.ok)throw Error('HTTP '+r.status);$('#settingsStatus').textContent='连接成功。';toast('服务连接成功')}catch(e){$('#settingsStatus').textContent='连接失败：'+e.message+'。部分服务需要后端代理或允许跨域。'}};
async function refreshModels(){const rows=await new Promise(resolve=>{const r=txStore().getAll();r.onsuccess=()=>resolve(r.result);r.onerror=()=>resolve([])});const box=$('#modelList');box.innerHTML='';if(!rows.length){box.innerHTML='<div class="empty-state">还没有导入模型文件</div>';return}rows.forEach(m=>{const row=document.createElement('div');row.className='model-row';const info=document.createElement('div');const name=document.createElement('b');name.textContent=m.name;const meta=document.createElement('small');meta.textContent=m.kind+' · '+(m.size/1048576).toFixed(2)+' MB · 已存入浏览器';info.append(name,meta);const del=document.createElement('button');del.className='text-btn';del.textContent='删除';del.onclick=()=>{txStore('readwrite').delete(m.id);setTimeout(refreshModels,100)};row.append(info,del);box.append(row)})}
$('#modelInput').onchange=async e=>{for(const f of e.target.files){const record={id:crypto.randomUUID(),name:f.name,size:f.size,kind:/lora/i.test(f.name)?'LoRA / 文件':/safetensors|onnx|gguf|model|bin/i.test(f.name)?'模型文件':'资源文件',blob:f};await new Promise((res,rej)=>{const r=txStore('readwrite').put(record);r.onsuccess=res;r.onerror=()=>rej(r.error)})}toast('文件已导入浏览器存储');refreshModels();e.target.value=''};
function renderHistory(){const box=$('#historyList');box.innerHTML='';if(!messages.length){box.innerHTML='<div class="empty-state">暂无历史记录</div>';return}messages.filter(m=>m.role==='user').slice().reverse().forEach(m=>{const row=document.createElement('div');row.className='history-row';const t=document.createElement('div');t.textContent=m.content.slice(0,90);const d=document.createElement('small');d.textContent=new Date(m.at).toLocaleString();t.append(d);row.append(t);box.append(row)})}
$('#clearHistory').onclick=()=>{if(confirm('确定清空当前浏览器中的聊天记录？')){messages=[];saveLocal('studio_messages',messages);renderMessages();renderHistory()}};
let deferredPrompt;window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredPrompt=e;$('#installBtn').hidden=false});$('#installBtn').onclick=async()=>{if(deferredPrompt){deferredPrompt.prompt();await deferredPrompt.userChoice;deferredPrompt=null}else toast('在 Safari 中使用分享按钮，再选择“添加到主屏幕”。')};
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
openDB().then(refreshModels).catch(()=>toast('浏览器本地数据库不可用'));loadSettings();renderMessages();renderHistory();
