function baralhar(cartas, aleatorio = Math.random) {
  const copia = cartas.slice()
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(aleatorio() * (i + 1))
    ;[copia[i], copia[j]] = [copia[j], copia[i]]
  }
  return copia
}
const $ = id => document.getElementById(id)
const pecas = [
 ['Resistência','Limita a corrente eléctrica.','M5 36H29V24H71V48H29V36M71 36H95','rectângulo vazio'],
 ['Lâmpada','Transforma energia eléctrica em luz e calor.','M5 36H26A24 24 0 1 0 74 36A24 24 0 1 0 26 36M74 36H95M33 19L67 53M33 53L67 19','círculo com cruz'],
 ['Condensador','Armazena energia num campo eléctrico.','M5 36H42M42 12V60M58 12V60M58 36H95','duas placas paralelas'],
 ['Interruptor','Abre ou fecha o circuito por acção manual.','M5 45H30L66 23M70 45H95M48 34V13M39 13H57','contacto aberto com comando manual'],
 ['Bobina','Armazena energia num campo magnético.','M4 42H14a9 12 0 0 1 18 0a9 12 0 0 1 18 0a9 12 0 0 1 18 0a9 12 0 0 1 18 0H96','quatro arcos seguidos'],
 ['Díodo','Conduz corrente sobretudo num sentido.','M5 36H32V14L68 36L32 58V36M68 14V58M68 36H95','triângulo junto a uma barra'],
 ['Motor','Transforma energia eléctrica em movimento.','M5 36H25A25 25 0 1 0 75 36A25 25 0 1 0 25 36M75 36H95M40 47V25L50 39L60 25V47','círculo com a letra M'],
 ['Transformador','Transfere energia entre enrolamentos por indução.','M6 9H26a11 9 0 0 1 0 18a11 9 0 0 1 0 18a11 9 0 0 1 0 18H6M94 9H74a11 9 0 0 0 0 18a11 9 0 0 0 0 18a11 9 0 0 0 0 18H94M46 8V64M54 8V64','dois enrolamentos separados por duas linhas'],
 ['Contacto de relé','Muda de estado quando o relé actua. K1 identifica o relé.','M5 52H30L66 32M70 52H95M36 8V27M50 8L36 19L50 27M59 13L65 8V27','contacto aberto marcado K1'],
 ['Fusível','O elemento funde-se quando a sobrecorrente é suficiente e interrompe o circuito.','M5 36H95M25 24H75V48H25Z','rectângulo atravessado por uma linha']
]
const nomes = pecas.map(p=>p[0])
function desenho(id){
 return '<svg aria-hidden="true" viewBox="0 0 100 72" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="'+pecas[id][2]+'"/></svg>'
}

const board = $('board'), dialog = document.querySelector('dialog')
let nivel, primeira, atraso, relogio, inicio, pares, movimentos, pontos, recorde
const chave = () => 'liga-os-pares-v2-'+nivel
function actualizar(){
  $('pairs').textContent = pares+'/'+nivel
  $('moves').textContent = movimentos
  $('points').textContent = pontos
  $('best').textContent = '★ Recorde · '+(recorde || '—')+' pontos'
  const s = inicio == null ? 0 : Math.floor((performance.now()-inicio)/1000)
  $('time').textContent = [Math.floor(s/60),s%60].map(n=>String(n).padStart(2,'0')).join(':')
}
function jogar(n){
  clearTimeout(atraso)
  clearInterval(relogio)
  atraso = inicio = primeira = null
  nivel = n
  pares = movimentos = pontos = recorde = 0
  try { recorde = Number(localStorage.getItem(chave())) || 0 } catch {}
  dialog.close()
  document.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-pressed',+b.value===n))
  board.replaceChildren()
  board.classList.toggle('large',n===10)
  const ids = Array.from({length:n},(_,i)=>i)
  baralhar([...ids,...ids.map(id=>id+n)]).forEach((id,i)=>{
    const b = document.createElement('button')
    b.setAttribute('aria-label','Carta '+(i+1))
    b.onclick = ()=>virar(b,id%n,i,id<n)
    board.append(b)
  })
  $('info').textContent = 'Escolhe uma carta para começar.'
  actualizar()
}
function virar(b,id,i,simbolo){
  if(atraso || b.classList.contains('open')) return
  if(inicio == null){
    inicio = performance.now()
    relogio = setInterval(actualizar,300)
  }
  b.classList.add('open')
  b.innerHTML = simbolo ? desenho(id) : '<span>'+['Resis&shy;tência','Lâm&shy;pada','Conden&shy;sador','Inter&shy;ruptor','Bobina','Díodo','Motor','Trans&shy;forma&shy;dor','Contacto de relé','Fusível'][id]+'</span>'
  b.setAttribute('aria-label','Carta '+(i+1)+', '+(simbolo?'Símbolo, '+pecas[id][3]:nomes[id]))
  if(!primeira){
    primeira = {b,id,i}
    $('info').textContent = 'Vira outra carta.'
    return
  }
  movimentos++
  const anterior = primeira
  primeira = null
  if(anterior.id===id){
    pares++
    pontos+=100
    for(const carta of [anterior.b,b]){
      carta.classList.add('done')
      carta.setAttribute('aria-disabled','true')
    }
    $('info').textContent = nomes[id]+' · '+pecas[id][1]+' +100 pontos'
  } else {
    pontos = Math.max(0,pontos-10)
    $('info').textContent = anterior.b.querySelector('svg')===null && !b.querySelector('svg') ? 'Dois nomes. Procura um símbolo.' : anterior.b.querySelector('svg') && b.querySelector('svg') ? 'Dois símbolos. Procura um nome.' : 'Este símbolo representa '+nomes[simbolo?id:anterior.id].toLowerCase()+'.'
    atraso = setTimeout(()=>{
      for(const item of [anterior,{b,i}]){
        item.b.classList.remove('open')
        item.b.innerHTML = ''
        item.b.setAttribute('aria-label','Carta '+(item.i+1))
      }
      atraso = null
    },1450)
  }
  if(pares===nivel){
    clearInterval(relogio)
    const legenda = $('info').textContent
    let mensagem = 'Partida concluída.'
    if(pontos>recorde){
      recorde = pontos
      try{localStorage.setItem(chave(),recorde); mensagem='Novo recorde!'}
      catch{mensagem='Recorde indisponível neste navegador.'}
    }
    actualizar()
    $('info').textContent = mensagem
    $('result').textContent = legenda+' '+mensagem+' '+pontos+' pontos em '+movimentos+' movimentos · '+$('time').textContent
    dialog.showModal()
  } else actualizar()
}
board.onkeydown = e=>{
  const col = getComputedStyle(board).gridTemplateColumns.split(' ').length
  const passo = {ArrowLeft:-1,ArrowRight:1,ArrowUp:-col,ArrowDown:col}[e.key]
  if(!passo)return
  e.preventDefault()
  board.children[[...board.children].indexOf(e.target)+passo]?.focus()
}
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>jogar(+b.value))
$('reset').onclick = $('again').onclick = ()=>{jogar(nivel);board.firstChild.focus()}
$('study').onclick=()=> $('guide').showModal()
$('list').innerHTML=pecas.map(([nome,nota],i)=>'<div>'+desenho(i)+'<div><strong>'+nome+'</strong><br>'+nota+'</div></div>').join('')
jogar(4)
if('serviceWorker' in navigator && location.protocol!=='file:'){
  navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready)
    .then(()=>$('offline').textContent='✓ Disponível offline')
    .catch(()=>$('offline').textContent='Modo offline indisponível')
}

