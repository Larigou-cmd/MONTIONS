import urllib.request, urllib.parse, json
for nome,q,mn in [("ambiente","supermarket ambience",8000),("carrinho","shopping cart rolling",2000),("bip","barcode scanner beep",300),("caixa","cash register",500),("porta","automatic sliding door",1000),("nota","receipt printer",1000),("relogio","clock ticking",3000),("pao","bakery oven",2000),("whoosh","whoosh swoosh",300)]:
    u="https://api.openverse.org/v1/audio/?"+urllib.parse.urlencode({"q":q,"license":"cc0,pdm","page_size":10})
    try: r=json.load(urllib.request.urlopen(urllib.request.Request(u,headers={"User-Agent":"video-tool"}),timeout=40))["results"]
    except Exception as e: print(nome,"ERRO",e); continue
    ok=False
    for x in r:
        if (x.get("duration") or 0) >= mn:
            try:
                d=urllib.request.urlopen(urllib.request.Request(x["url"],headers={"User-Agent":"video-tool"}),timeout=60).read()
                ext=x["url"].rsplit(".",1)[-1][:4].lower(); open(f"{nome}.{ext}","wb").write(d)
                print(nome,"|",x["title"],"|",x["creator"],"|",x["license"],"|",x.get("duration"),"|",x["foreign_landing_url"]); ok=True; break
            except Exception as e: pass
    if not ok: print(nome,"NADA")
