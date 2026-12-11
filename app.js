const lessons = {
 soil:{title:"Introduction to Soil",body:`<p><strong>Soil</strong> is the upper layer of the Earth's surface in which plants grow. It is made up of mineral particles, organic matter, water, air and living organisms.</p><p><strong>Why is soil important?</strong></p><ul><li>It anchors plant roots and supports plants.</li><li>It stores and supplies water and nutrients.</li><li>It provides a habitat for many organisms.</li></ul><p><strong>Remember:</strong> Healthy soil supports healthy crop production.</p>`},
 crops:{title:"Crop Production Basics",body:`<p>Crop production is the growing of plants for food, animal feed, fibre and other useful products.</p><p>Common stages include:</p><ol><li>Land preparation</li><li>Seed selection and planting</li><li>Weed, pest and disease management</li><li>Water and nutrient management</li><li>Harvesting and storage</li></ol><p>The exact practices depend on the crop, climate and farming system.</p>`},
 livestock:{title:"Introduction to Livestock",body:`<p><strong>Livestock</strong> are domesticated farm animals kept for useful products or services. Examples include cattle, sheep, goats, pigs and poultry.</p><p>Good animal husbandry includes providing suitable feed, clean water, proper housing, hygiene and appropriate veterinary care.</p>`},
 tools:{title:"Farm Tools and Equipment",body:`<p>Farm tools and equipment help farmers carry out tasks efficiently.</p><ul><li><strong>Cutlass:</strong> used for cutting weeds and clearing light vegetation.</li><li><strong>Hoe:</strong> used for loosening soil and making ridges.</li><li><strong>Rake:</strong> used for gathering debris and levelling soil.</li><li><strong>Watering can:</strong> used for applying water to plants.</li></ul><p>Clean, store and use tools carefully to keep them in good condition.</p>`},
 records:{title:"Farm Records",body:`<p>Farm records are written information about the activities and transactions of a farm.</p><p>Examples include production records, sales records, expenses records, labour records and inventory records.</p><p>They help farmers monitor performance, plan activities and make informed decisions.</p>`},
 pests:{title:"Pests and Diseases",body:`<p>A <strong>pest</strong> is an organism that damages crops or competes with them. A <strong>plant disease</strong> is a condition that affects normal plant growth and function, often caused by pathogens or environmental factors.</p><p>Good crop protection starts with regular field observation, clean planting materials, good farm hygiene and appropriate control methods.</p>`}
};
const dialog=document.getElementById('lessonDialog');
document.querySelectorAll('[data-lesson]').forEach(btn=>btn.addEventListener('click',()=>{const lesson=lessons[btn.dataset.lesson];document.getElementById('lessonTitle').textContent=lesson.title;document.getElementById('lessonContent').innerHTML=lesson.body;dialog.showModal()}));
document.getElementById('dialogClose').addEventListener('click',()=>dialog.close());
document.getElementById('lessonDone').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
const search=document.getElementById('topicSearch');
search.addEventListener('input',()=>{const q=search.value.toLowerCase().trim();let visible=0;document.querySelectorAll('.topic-card').forEach(card=>{const show=card.dataset.topic.includes(q)||card.innerText.toLowerCase().includes(q);card.hidden=!show;if(show)visible++});document.getElementById('noResults').hidden=visible!==0});
document.getElementById('quizOptions').addEventListener('click',e=>{const btn=e.target.closest('button');if(!btn)return;const correct=btn.dataset.answer==='b';document.querySelectorAll('#quizOptions button').forEach(b=>{b.disabled=true;if(b.dataset.answer==='b')b.classList.add('correct')});if(!correct)btn.classList.add('incorrect');document.getElementById('quizFeedback').textContent=correct?'Correct! Organic matter and mineral particles contribute nutrients to the soil.':'Not quite. The correct answer is B: organic matter and minerals. They contribute nutrients to the soil.'});
function addMessage(text,who){const el=document.createElement('div');el.className='chat-message '+who;el.textContent=text;const body=document.getElementById('chatBody');body.appendChild(el);body.scrollTop=body.scrollHeight}
async function askTutor(question){
  addMessage(question,'user');
  const sendButton=document.querySelector('#chatForm button[type="submit"]');
  if(sendButton)sendButton.disabled=true;
  const waiting=document.createElement('div');
  waiting.className='chat-message bot';
  waiting.textContent='AGRIC AI is thinking...';
  waiting.setAttribute('aria-live','polite');
  const body=document.getElementById('chatBody');
  body.appendChild(waiting);
  body.scrollTop=body.scrollHeight;
  try{
    const response=await fetch('/api/ask',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question})});
    const data=await response.json();
    waiting.remove();
    if(!response.ok)throw new Error(data.error||'The tutor could not respond.');
    addMessage(data.answer,'bot');
  }catch(error){
    waiting.remove();
    addMessage(error.message||'Unable to reach AGRIC AI. Please try again.','bot');
  }finally{
    if(sendButton)sendButton.disabled=false;
  }
}
document.getElementById('chatForm').addEventListener('submit',e=>{e.preventDefault();const input=document.getElementById('chatInput');const q=input.value.trim();if(!q)return;askTutor(q);input.value=''});
document.querySelectorAll('.suggestion').forEach(btn=>btn.addEventListener('click',()=>askTutor(btn.textContent)));
document.getElementById('menuToggle').addEventListener('click',()=>{const nav=document.getElementById('mainNav');const open=nav.classList.toggle('open');document.getElementById('menuToggle').setAttribute('aria-expanded',String(open))});
document.querySelectorAll('#mainNav a').forEach(a=>a.addEventListener('click',()=>{document.getElementById('mainNav').classList.remove('open');document.getElementById('menuToggle').setAttribute('aria-expanded','false')}));
document.getElementById('year').textContent=new Date().getFullYear();
