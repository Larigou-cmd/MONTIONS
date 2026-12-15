import urllib.request, urllib.parse, json
L=[("carimbo","stamp thump",0.2),("rolos","atm machine",1),("rolos2","paper shredder",1)]
for nome,q,mn in L:
    u="https://api.openverse.org/v1/audio/?"+urllib.parse.urlencode({"q":q,"license":"cc0,pdm","page_size":12})
    try: r=json.load(urllib.request.urlopen(urllib.request.Request(u,headers={"User-Agent":"video-tool"}),timeout=40))["results"]
    except Exception as e: print(nome,"ERRO",e); continue
    ok=False
    for x in r:
        d=(x.get("duration") or 0)/1000
        if d>=mn and d<120:
            try:
                b=urllib.request.urlopen(urllib.request.Request(x["url"],headers={"User-Agent":"video-tool"}),timeout=60).read()
                ext=x["url"].rsplit(".",1)[-1][:4].lower(); open(f"{nome}.{ext}","wb").write(b)
                print(nome,"|",x["title"],"|",x["creator"],"|",x["license"],"|",round(d,1),"s |",x["foreign_landing_url"]); ok=True; break
            except Exception: pass
    if not ok: print(nome,"NADA")
