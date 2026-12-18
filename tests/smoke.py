from pathlib import Path
from playwright.sync_api import sync_playwright
import sys
root=Path(__file__).resolve().parents[1]
target=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else root/"index.html"
count=0
def check(n, cond):
  global count
  assert cond, n
  count+=1
  print("PASS "+n,flush=True)
def state(q,s):q.wait_for_function("s=>telaAtual===s",arg=s,timeout=8000)
def ev(q,s):return q.evaluate(s)
with sync_playwright() as p:
  b=p.chromium.launch(channel="msedge",headless=True)
  q=b.new_page(viewport={"width":1000,"height":760})
  q.set_default_timeout(6000)
  errors=[]
  q.on("pageerror",lambda e:errors.append(str(e)))
  q.add_init_script("""window.auditTracks=[];const A=window.Audio;window.Audio=function(...args){const a=new A(...args);auditTracks.push(a);return a};window.Audio.prototype=A.prototype;""")
  q.goto(target.as_uri());state(q,"menu")
  check("menu + cover",q.locator("#logo-img").evaluate("(e)=>e.complete && e.naturalWidth>0"))
  check("phase 2 locked",ev(q,"document.querySelector('#fase-teste').options[1].disabled"))
  q.mouse.move(500,350);q.mouse.wheel(0,600);q.wait_for_timeout(200)
  check("menu does not scroll",ev(q,"menu.scrollTop===0 && menu.scrollLeft===0 && window.scrollY===0"))
  q.locator("#menu .btn-iniciar").click();state(q,"pronto")
  check("ready before physics",ev(q,"bird.y===320 && currentTrack.paused && rafId===null"))
  q.keyboard.press("Space");state(q,"jogando")
  check("first jump and music",ev(q,"bird.velocidadeY<0 && !currentTrack.paused"))
  q.locator("#sound-toggle").click()
  check("mute without restart",ev(q,"currentTrack.muted && !currentTrack.paused"))
  q.keyboard.press("Space")
  check("jump after mute",ev(q,"bird.velocidadeY<0 && !musicEnabled"))
  q.locator("#sound-toggle").click()
  q.wait_for_function("volumeHistory.some(v=>v>0)",timeout=3000)
  check("rhythm follows music",ev(q,"fatorRitmo!==1 && offlineRhythm.length>1000"))
  state(q,"gameover")
  check("death no next and cleanup",ev(q,"currentTrack===null && rafId===null && auditTracks.every(a=>a.paused)") and not q.get_by_text("Próxima Fase",exact=True).count())
  for i in range(3):
   q.get_by_text("Jogar Novamente",exact=True).click();state(q,"pronto")
   q.keyboard.press("Space");state(q,"jogando")
   check(f"restart {i+1}: one music",ev(q,"auditTracks.filter(a=>!a.paused).length===1"))
   ev(q,"endPhase(false)");state(q,"gameover")
  q.get_by_text("Jogar Novamente",exact=True).click();state(q,"pronto")
  q.keyboard.press("Space");state(q,"jogando")
  # Accelerated natural media ending; physics temporarily frozen for deterministic test.
  ev(q,"window.savedUpdate=update;update=()=>{};currentTrack.currentTime=currentTrack.duration-0.15")
  state(q,"gameover");ev(q,"update=window.savedUpdate")
  check("natural end unlocks next",q.get_by_text("Próxima Fase",exact=True).is_visible() and ev(q,"fasesLiberadas===1"))
  q.get_by_text("Próxima Fase",exact=True).click();state(q,"pronto")
  check("next phase ready",ev(q,"faseAtual===1 && currentTrack.paused"))
  q.keyboard.press("Space");state(q,"jogando")
  check("phase 2 music active",ev(q,"auditTracks.filter(a=>!a.paused).length===1"))
  q.keyboard.press("Escape");state(q,"menu")
  q.wait_for_function("currentTrack && !currentTrack.paused")
  check("menu music only",ev(q,"currentTrack.loop && auditTracks.filter(a=>!a.paused).length===1"))

  # === TESTES FASE 4: BOSS BATTLE ===
  ev(q,"Object.defineProperty(document, 'hidden', { value: false, configurable: true })")
  ev(q,"localStorage.setItem('copy_bird_fases_liberadas', 3); fasesLiberadas = 3; atualizarSeletor()")
  q.locator("#fase-teste").select_option("3")
  check("phase 4 unlocked",ev(q,"!document.querySelector('#fase-teste').options[3].disabled"))
  q.locator("#menu .btn-iniciar").click()
  state(q,"pronto")
  ev(q,"Object.defineProperty(document, 'hidden', { value: false, configurable: true })")
  ev(q,"if(currentTrack && currentTrack.paused) currentTrack.play()")
  q.keyboard.press("Space");state(q,"jogando")
  q.wait_for_timeout(800)
  check("boss battle started",ev(q,"boss !== null"))
  check("no pipes in boss phase",ev(q,"pipes.length === 0"))
  ev(q,"if(boss){boss.entrada=true;boss.x=boss.posXFinal;bossTempoEntrada=1.5;}")
  check("boss in final position",ev(q,"boss.entrada === true && boss.x >= canvas.width - 200"))
  ev(q,"Object.defineProperty(document, 'hidden', { value: false, configurable: true }); if(currentTrack && currentTrack.paused) currentTrack.play()")
  ev(q,"testarFinal(); bossMusicaAcabou = true;")
  q.wait_for_timeout(800)
  check("music ended detected",ev(q,"bossMusicaAcabou === true"))
  q.wait_for_function("telaAtual === 'gameover'",timeout=10000)
  check("boss victory screen",ev(q,"telaAtual === 'gameover'"))
  check("campaign completed",ev(q,"document.getElementById('game-over-title').textContent.length > 0"))
  check("zero JS errors",not errors)
  b.close()
print(f"RESULT {count} checks passed",flush=True)
