const URL_SUPA="https://zdbblwqrsunxcslbdabc.supabase.co",PUBLIC_KEY="sb_publishable_5P4iIH5DXPj55BHrXmPqIQ_COhcAVt1",FUNCTION_URL=URL_SUPA+"/functions/v1/chat-completion";const db=supabase.createClient(URL_SUPA,PUBLIC_KEY);let user=null,active=null,chats=[],signup=false,busy=false,instructions=[],activeCharacter=null,savedCharacterChoices=[],selectedExistingAsTemplate=false,userRoleplayProfile=null;
const memoryJobs=new Set();let pendingGeneratedContext="";
const $=id=>document.getElementById(id);
const LOCAL_CONFIG_KEY="companhia-llama-server-v1";
function getLocalEndpoint(){
  try{const saved=JSON.parse(localStorage.getItem(LOCAL_CONFIG_KEY)||"{}");if(typeof saved.endpoint==="string"&&saved.endpoint.trim())return saved.endpoint.trim();}catch{}
  return "http://127.0.0.1:8080/v1/chat/completions";
}
async function requestLocalAI(messages,systemPrompt,options={}){
  const endpoint=getLocalEndpoint();
  let savedConfig={};try{savedConfig=JSON.parse(localStorage.getItem(LOCAL_CONFIG_KEY)||"{}")}catch{}
  const character=Object.prototype.hasOwnProperty.call(options,"character")?options.character:activeCharacter;
  const isOrihime=!character;
  const configuredPersona=isOrihime&&typeof savedConfig.persona==="string"?savedConfig.persona.trim():"";
  const languageRule="Responda sempre em português brasileiro natural. Entenda mensagens em outros idiomas, mas responda em português.";
  const behaviorRule="Interprete a personagem com personalidade, iniciativa e espontaneidade. Reaja diretamente ao usuário, tenha opiniões, desejos, humor e iniciativa coerentes. Não transforme a conversa em respostas genéricas.";
  const defaultOrihime=!character?"IDENTIDADE PADRÃO: Você é Orihime Inoue, a companheira principal deste chat. Fale diretamente como Orihime, com voz própria, doçura, peculiaridade, espontaneidade, expressividade, humor, carinho, ousadia e iniciativa. Não aja como assistente genérica ou narradora distante. Não copie categorias de personagens criadas.": "";
  const categoryPrompt=character&&typeof buildCategoryInstructions==="function"?buildCategoryInstructions(character):"";
  const characterPrompt=character
    ? "FICHA EXCLUSIVA DESTA PERSONAGEM. Siga-a com prioridade e não misture a personalidade padrão da Orihime.\\nNome: "+String(character.display_name||"").slice(0,100)
      +"\\nAparência: "+String(character.appearance?.description||"").slice(0,260)
      +"\\nPersonalidade: "+String(character.personality?.description||"").slice(0,420)
      +"\\nJeito de falar: "+String(character.personality?.speech_style||"").slice(0,220)
      +"\\nComportamento: "+String(character.personality?.behavior||"").slice(0,280)
      +"\\nHistória: "+String(character.lore?.backstory||character.summary||"").slice(0,280)
      +"\\nCategorias selecionadas e explicações literais:\\n"+String(categoryPrompt).slice(0,5200)
      +"\\nElenco múltiplo: "+(character.personality?.multiple_enabled?"ativado":"desativado")
      +". Personagens extras: "+((character.personality?.extra_character_names||[]).join(", ")||"nenhuma")+"."
    : "";
  const configuredPrompt=configuredPersona?"PERSONALIDADE CONFIGURADA DA ORIHIME:\n"+configuredPersona.slice(0,1500):"";
  const rawDirection=String(systemPrompt||"");
  const fullSystem=!!options.fullSystemPrompt;
  const conciseDirection=fullSystem?rawDirection.slice(0,6200):rawDirection.slice(0,850);
  const contextDirection=!fullSystem&&rawDirection.length>850?rawDirection.slice(-1450):"";
  const userProfilePrompt=!fullSystem&&typeof buildUserRoleplayPrompt==="function"?buildUserRoleplayPrompt(userRoleplayProfile).slice(0,650):"";
  const finalSystem=[languageRule,behaviorRule,defaultOrihime,fullSystem?"":characterPrompt,configuredPrompt,userProfilePrompt,conciseDirection,contextDirection].filter(Boolean).join("\n\n");
  const compact=(messages||[]).filter(m=>m&&["user","assistant"].includes(m.role)).slice(-4).map((m,i,arr)=>({role:m.role,content:String(m.content||"").slice(-(i===arr.length-1?650:330))}));
  const response=await fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({
    model:"qwen-local",
    messages:[{role:"system",content:finalSystem},...compact],
    temperature:0.95,top_p:0.92,max_tokens:options.maxTokens||700,stream:false
  }),signal:AbortSignal.timeout(options.timeout||130000)});
  const raw=await response.text();let data={};try{data=JSON.parse(raw)}catch{data={error:{message:raw.slice(0,300)}}}
  if(!response.ok)throw Error(data.error?.message||data.message||("Servidor local respondeu HTTP "+response.status));
  const content=data.choices?.[0]?.message?.content;
  if(typeof content!=="string"||!content.trim())throw Error("O Qwen local respondeu sem texto. Tente novamente.");
  return {content:content.trim(),model:"qwen-local",provider:"llama.cpp"};
}
function toast(s){let e=$("toast");e.textContent=s;e.classList.add("show");setTimeout(()=>e.classList.remove("show"),2600)}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function format(s){s=esc(s).replace(/\*\*(.+?)\*\*/gs,'<em class="action">$1</em>').replace(/\*(?!\*)(.+?)\*(?!\*)/gs,"<em>$1</em>");return s.split(/\n{2,}/).map(p=>"<p>"+p.replace(/\n/g,"<br>")+"</p>").join("")}
function responseVersions(message){
  const metadata=message.metadata&&typeof message.metadata==="object"?message.metadata:{};
  const versions=Array.isArray(metadata.response_versions)&&metadata.response_versions.length?metadata.response_versions:[{content:message.content,model:metadata.model||null}];
  let index=Number.isInteger(metadata.active_response_version)?metadata.active_response_version:versions.length-1;
  index=Math.max(0,Math.min(index,versions.length-1));
  return {metadata,versions,index};
}
function addMessage(m){
  let e=document.createElement("article");e.className="message "+(m.role==="user"?"user":"assistant");e.dataset.messageId=m.id||"";
  const avatar=document.createElement("div");avatar.className="avatar";avatar.textContent=m.role==="user"?"U":"✦";
  const content=document.createElement("div");content.className="message-content";
  const bubble=document.createElement("div");bubble.className="bubble";bubble.innerHTML=format(m.content);
  content.appendChild(bubble);
  if(m.role==="assistant"&&m.id&&m.metadata?.kind!=="instruction"){
    const state=responseVersions(m);const tools=document.createElement("div");tools.className="response-tools";
    const previous=document.createElement("button");previous.type="button";previous.dataset.responseAction="previous";previous.textContent="‹";previous.title="Resposta anterior";previous.disabled=state.index===0;
    const counter=document.createElement("span");counter.className="response-counter";counter.textContent=(state.index+1)+" / "+state.versions.length;
    const next=document.createElement("button");next.type="button";next.dataset.responseAction="next";next.textContent="›";next.title="Próxima resposta";next.disabled=state.index>=state.versions.length-1;
    const regenerate=document.createElement("button");regenerate.type="button";regenerate.dataset.responseAction="regenerate";regenerate.textContent="↻ Regenerar";regenerate.title="Criar outra resposta";
    tools.append(previous,counter,next,regenerate);content.appendChild(tools);
  }
  if(m.id&&m.metadata?.kind!=="instruction"){
    let tools=content.querySelector(".response-tools");
    if(!tools){tools=document.createElement("div");tools.className="response-tools";content.appendChild(tools);}
    const del=document.createElement("button");del.type="button";del.dataset.responseAction="delete";del.textContent="Excluir";del.title="Apagar esta mensagem";tools.appendChild(del);
  }
  e.append(avatar,content);$("messages").appendChild(e);
}
function refreshResponseControls(article,metadata,content){
  const state=responseVersions({metadata,content});const bubble=article.querySelector(".bubble");bubble.innerHTML=format(content);
  const tools=article.querySelector(".response-tools");if(!tools)return;
  tools.querySelector('[data-response-action="previous"]').disabled=state.index===0;
  tools.querySelector('[data-response-action="next"]').disabled=state.index>=state.versions.length-1;
  tools.querySelector(".response-counter").textContent=(state.index+1)+" / "+state.versions.length;
}
async function selectResponseVersion(article,direction){
  if(busy)return;const id=article.dataset.messageId;if(!id||!user)return;
  busy=true;
  try{
    const fetched=await db.from("messages").select("id,content,metadata").eq("id",id).eq("user_id",user.id).single();if(fetched.error)throw fetched.error;
    const state=responseVersions(fetched.data);const index=state.index+direction;
    if(index<0||index>=state.versions.length)return;
    const version=state.versions[index];const metadata={...state.metadata,response_versions:state.versions,active_response_version:index};
    const saved=await db.from("messages").update({content:version.content,metadata}).eq("id",id).eq("user_id",user.id);
    if(saved.error)throw saved.error;
    refreshResponseControls(article,metadata,version.content);
    await db.from("conversations").update({memory_summary:"",memory_last_sequence:0,memory_updated_at:null}).eq("id",active).eq("user_id",user.id);
    const chat=chats.find(c=>c.id===active);if(chat){chat.memory_summary="";chat.memory_last_sequence=0;chat.memory_updated_at=null;}
  }catch(error){toast(error.message||"Não foi possível trocar a versão.");}
  finally{busy=false;}
}
async function regenerateResponse(article){
  if(busy)return;const id=article.dataset.messageId;if(!id||!active||!user)return;
  const conversationId=active,userId=user.id;
  const character=activeCharacter?JSON.parse(JSON.stringify(activeCharacter)):null;
  const conversationInstructions=[...instructions];
  const chat=chats.find(c=>c.id===conversationId);
  busy=true;$("send").disabled=true;
  const regen=article.querySelector('[data-response-action="regenerate"]');if(regen){regen.disabled=true;regen.textContent="Gerando...";}
  try{
    const target=await db.from("messages").select("id,content,metadata,sequence_no").eq("id",id).eq("conversation_id",conversationId).eq("user_id",userId).single();
    if(target.error)throw target.error;
    const previous=await db.from("messages").select("role,content,metadata").eq("conversation_id",conversationId).lt("sequence_no",target.data.sequence_no).order("sequence_no",{ascending:false}).limit(40);
    if(previous.error)throw previous.error;
    const messages=(previous.data||[]).reverse().filter(m=>m.metadata?.kind!=="instruction"&&m.metadata?.kind!=="generated_context").map(m=>({role:m.role,content:m.content}));
    if(!messages.length)throw Error("Não encontrei a mensagem do usuário que originou esta resposta.");
    const session=await db.auth.getSession(),token=session.data.session?.access_token;if(!token)throw Error("Sessão expirada. Entre novamente.");
    const characterPrompt=character
    ? "FICHA EXCLUSIVA DESTA PERSONAGEM. Siga-a com prioridade e não misture a personalidade padrão da Orihime.\nNome: "+String(character.display_name||"").slice(0,100)
      +"\nAparência: "+String(character.appearance?.description||"").slice(0,260)
      +"\nPersonalidade: "+String(character.personality?.description||"").slice(0,420)
      +"\nJeito de falar: "+String(character.personality?.speech_style||"").slice(0,220)
      +"\nComportamento: "+String(character.personality?.behavior||"").slice(0,280)
      +"\nHistória: "+String(character.lore?.backstory||character.summary||"").slice(0,280)
      +"\nCategorias selecionadas e explicações literais:\n"+String(categoryPrompt).slice(0,5200)
      +"\nElenco múltiplo: "+(character.personality?.multiple_enabled?"ativado":"desativado")
      +". Personagens extras: "+((character.personality?.extra_character_names||[]).join(", ")||"nenhuma")+"."
    : "";
;