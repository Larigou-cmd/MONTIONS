# Trilha ORIGINAL de suspense leve para "Elevador" (@historicodebusca).
# Pizzicato + celesta em ré menor, 104 bpm. Gera trilha.wav e efeitos.wav (efeitos sintetizados).
import sys, wave
import numpy as np
SR = 44100
DUR = (round((69.2 + 0.3) * 30) + 30) / 30
N = int(SR * DUR)
rng = np.random.default_rng(9)
mus = np.zeros(N); sfx = np.zeros(N)
def add(buf, t0, sig, g=1.0):
    i0 = int(t0 * SR)
    if i0 >= N or i0 < 0: return
    n = min(len(sig), N - i0); buf[i0:i0+n] += sig[:n] * g
nota = lambda m: 440 * 2 ** ((m - 69) / 12)
def pluck(m, dur=0.45, dec=0.12):
    n = int(dur*SR); t = np.arange(n)/SR; f = nota(m)
    s = np.sin(2*np.pi*f*t) + 0.35*np.sin(2*np.pi*2*f*t) + 0.1*np.sin(2*np.pi*3*f*t)
    return s*np.exp(-t/dec)*np.minimum(1, t/0.002)
def celesta(m, dur=0.9):
    n = int(dur*SR); t = np.arange(n)/SR; f = nota(m)
    return (np.sin(2*np.pi*f*t) + 0.3*np.sin(2*np.pi*4*f*t)*np.exp(-t/0.05))*np.exp(-t/0.35)*np.minimum(1,t/0.003)
B = 60/104
prog = [(38,[62,65,69]),(34,[62,65,70]),(36,[60,64,67]),(33,[61,64,69])]
mel = [74,None,77,76, 74,None,70,69, 74,77,81,79, 77,None,73,None]
k, c = 0.2, 0
while k < DUR - 1.5:
    raiz, tri = prog[c % 4]
    for i in range(8):
        add(mus, k + i*B/2, pluck(raiz if i % 4 == 0 else raiz+12 if i % 4 == 2 else raiz+7, dec=0.1), 0.45)
        add(mus, k + i*B/2 + B/4, pluck(tri[i % 3]+12, dec=0.06), 0.15)
    if c % 8 >= 2:
        for j in range(4):
            m = mel[(c % 4)*4 + j]
            if m: add(mus, k + j*B, celesta(m), 0.26)
    k += 4*B; c += 1
mus *= np.minimum(1, (N - np.arange(N))/(1.5*SR))
def ruido_lp(n, a):
    x = rng.uniform(-1,1,n); y = np.zeros(n); acc = 0.0
    for i in range(n): acc += a*(x[i]-acc); y[i] = acc
    return y
def vupt(t0):
    n = int(0.32*SR); p = np.arange(n)/n
    add(sfx, t0, ruido_lp(n,0.08)*np.sin(np.pi*p)*1.6, 0.45)
def pop(t0, g=0.3):
    n = int(0.12*SR); t = np.arange(n)/SR; f = 300+900*np.exp(-t/0.02)
    add(sfx, t0, np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t/0.04), g)
def clique(t0, g=0.4, f0=3200):
    n = int(0.05*SR); t = np.arange(n)/SR
    add(sfx, t0, (np.sin(2*np.pi*f0*t)*0.6 + ruido_lp(n,0.6)*2)*np.exp(-t/0.006), g)
def raspa(t0, t1, g=0.12):  # chave metálica deslizando
    n = int((t1-t0)*SR); t = np.arange(n)/SR
    s = (rng.uniform(-1,1,n) - ruido_lp(n,0.25)) * (0.6+0.4*np.sin(2*np.pi*13*t))
    add(sfx, t0, s*np.minimum(1,t/0.05)*np.minimum(1,(t1-t0-t)/0.05), g)
def destrava(t0, g=0.6):
    n = int(0.25*SR); t = np.arange(n)/SR; f = 120+300*np.exp(-t/0.02)
    add(sfx, t0, np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t/0.06) + ruido_lp(n,0.4)*np.exp(-t/0.015)*2, g)
    clique(t0+0.05, 0.5, 2400)
def rangido(t0, dur=0.9):
    n = int(dur*SR); t = np.arange(n)/SR; f = 180 + 120*np.sin(np.pi*t/dur)
    s = np.sign(np.sin(2*np.pi*np.cumsum(f)/SR))*0.3*(0.5+0.5*np.sin(2*np.pi*31*t))
    add(sfx, t0, s*np.sin(np.pi*t/dur), 0.12)
def chacoalha(t0, t1):
    t = t0
    while t < t1: clique(t, 0.3, 2000 + rng.uniform(0, 1500)); t += rng.uniform(0.07, 0.13)
def boing(t0):
    n = int(0.5*SR); t = np.arange(n)/SR; f = 300 + 80*np.sin(2*np.pi*12*t)*np.exp(-t/0.2)
    add(sfx, t0, np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t/0.15), 0.18)
def ding(t0):
    for d, m in ((0, 84), (0.1, 91)):
        add(sfx, t0+d, celesta(m, 1.2), 0.3)
def buzz(t0, dur=0.5):
    n = int(dur*SR); t = np.arange(n)/SR
    add(sfx, t0, np.sign(np.sin(2*np.pi*110*t))*0.4*np.minimum(1,(dur-t)/0.05), 0.12)
def madeira(t0, g=0.45):
    n = int(0.15*SR); t = np.arange(n)/SR
    add(sfx, t0, (np.sin(2*np.pi*420*t)+0.5*np.sin(2*np.pi*930*t))*np.exp(-t/0.03), g)
def arrasta(t0, dur):
    n = int(dur*SR); t = np.arange(n)/SR
    add(sfx, t0, ruido_lp(n,0.05)*np.sin(np.pi*t/dur)*3, 0.25)

def zumbido(t0, t1, g=0.16):  # motor
    n = int((t1-t0)*SR); t = np.arange(n)/SR
    s = np.sin(2*np.pi*55*t) + 0.5*np.sin(2*np.pi*110*t) + 0.25*np.sin(2*np.pi*165*t) + 0.3*ruido_lp(n, 0.02)
    add(sfx, t0, s*np.minimum(1,t/0.3)*np.minimum(1,(t1-t0-t)/0.3), g)
def estalo(t0, g=0.7):  # cabo de aço arrebentando
    n = int(0.6*SR); t = np.arange(n)/SR
    f = 1400*np.exp(-t/0.12) + 220
    s = np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t/0.18)*0.7 + rng.uniform(-1,1,n)*np.exp(-t/0.02)*1.2
    add(sfx, t0, s, g)
def baque(t0, g=0.6):
    n = int(0.4*SR); t = np.arange(n)/SR; f = 60+120*np.exp(-t/0.03)
    add(sfx, t0, np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t/0.1) + ruido_lp(n,0.2)*np.exp(-t/0.02), g)
def vento(t0, t1, g=0.3):
    n = int((t1-t0)*SR); t = np.arange(n)/SR; d = t1-t0
    add(sfx, t0, ruido_lp(n,0.03)*3*np.minimum(1,t/1.0)*np.minimum(1,(d-t)/0.2)*(0.5+0.5*t/d), g)
def zunido(t0, t1, g=0.12):  # vigia girando cada vez mais rápido
    n = int((t1-t0)*SR); t = np.arange(n)/SR; f = 300 + 500*t/(t1-t0)
    add(sfx, t0, np.sign(np.sin(2*np.pi*np.cumsum(f)/SR))*0.3*np.minimum(1,t/0.2)*np.minimum(1,(t1-t0-t)/0.1), g)
def guincho(t0, t1, g=0.16):  # aço raspando no trilho
    n = int((t1-t0)*SR); t = np.arange(n)/SR; d = t1-t0
    f = 2600 + 300*np.sin(2*np.pi*7*t)
    s = np.sin(2*np.pi*np.cumsum(f)/SR)*0.6 + (rng.uniform(-1,1,n)-ruido_lp(n,0.3))*0.8
    add(sfx, t0, s*np.minimum(1,t/0.05)*np.clip((d-t)/0.6,0,1), g)
def multidao(t0, t1, g=0.12):
    n = int((t1-t0)*SR); t = np.arange(n)/SR; d = t1-t0
    s = ruido_lp(n,0.04)*2*(0.7+0.3*np.sin(2*np.pi*0.7*t))
    add(sfx, t0, s*np.minimum(1,t/0.8)*np.minimum(1,(d-t)/0.5), g)
def palmas(t0, t1):
    t = t0
    while t < t1: clique(t, 0.22, 1200 + rng.uniform(0, 1800)); t += rng.uniform(0.015, 0.05)
T = lambda t: t + 0.3
for t in (4.4, 7.4, 9.5, 13.1, 17.1, 23.0, 28.7, 35.8, 38.4, 42.6, 45.3, 48.2, 49.65, 58.3, 60.1, 63.4): vupt(T(t) - 0.2); clique(T(t), 0.2)
zumbido(T(0), T(1.2), 0.12); estalo(T(1.2)); baque(T(1.28), 0.5); chacoalha(T(1.3), T(1.7))
for i in range(9): vupt(T(7.6 + 0.13*i))
zumbido(T(9.5), T(28.7), 0.08)
for t in (11.74, 14.04, 18.92, 21.68, 24.28, 25.38, 26.74, 30.82, 32.14, 39.6, 42.08, 43.36, 45.84, 46.68, 52.98, 60.86): pop(T(t))
for i in range(4): clique(T(30.85 + 0.25*i), 0.35, 2600)
for i in range(4): estalo(T(37.3 + 0.08*i), 0.55)
vento(T(37.4), T(45.6), 0.3)
zunido(T(38.4), T(42.6)); clique(T(41.9), 0.5, 1800); clique(T(43.35), 0.6, 1500); baque(T(43.4), 0.3)
guincho(T(45.6), T(48.0)); baque(T(48.0), 0.5); ding(T(48.76))
multidao(T(49.65), T(58.6)); madeira(T(53.0)); arrasta(T(53.1), 4.6)
estalo(T(59.3), 0.45); madeira(T(59.4), 0.5); baque(T(60.55), 0.7); madeira(T(60.6), 0.6)
palmas(T(62.5), T(63.4)); ding(T(63.4))
def salvar(buf, nome):
    k = 0.89/max(1e-9, np.abs(buf).max())
    pcm = (np.clip(buf*k,-1,1)*32767).astype("<i2")
    with wave.open(nome,"wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
salvar(mus, sys.argv[1]+"/trilha.wav"); salvar(sfx, sys.argv[1]+"/efeitos.wav"); print("ok")
