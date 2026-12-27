"""Tests run against a temporary SQLite database, never the user's workspace."""
import sys, pathlib, tempfile, threading, urllib.request, urllib.error, json
sys.path.insert(0,str(pathlib.Path(__file__).resolve().parents[1]))
import server
with tempfile.TemporaryDirectory() as folder:
    server.DB=pathlib.Path(folder)/'test.db';server.init();s=server.ThreadingHTTPServer(('127.0.0.1',0),server.Handler);threading.Thread(target=s.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{s.server_port}'
    def req(path,method='GET',data=None):
        r=urllib.request.Request(base+path,data=json.dumps(data).encode() if data is not None else None,method=method,headers={'Content-Type':'application/json'})
        with urllib.request.urlopen(r,timeout=3) as res:return json.load(res)
    try:
        for p in ['/','/projects/relay.html','/projects/pulse.html','/projects/atlas.html','/projects/prism.html']:
            with urllib.request.urlopen(base+p) as r:assert r.status==200
        assert len(req('/api/issues')['issues'])==3
        x=req('/api/issues','POST',{'title':'test','description':'','priority':'High','status':'todo'})['issues'][-1];id=x['id'];assert req('/api/issues/'+id,'PATCH',{'status':'done'})['issues'][-1]['status']=='done'
        assert len(req('/api/issues/'+id,'DELETE')['issues'])==3
        for path,method,data,code in [('/api/issues','POST',{'title':'invalid'},400),('/api/probe?fail=1','GET',None,503)]:
            try:req(path,method,data);raise AssertionError('Expected failure')
            except urllib.error.HTTPError as e:assert e.code==code
        with urllib.request.urlopen(base+'/api/events',timeout=2) as r:assert r.readline().decode().strip()=='event: issues';assert 'issues' in r.readline().decode()
        assert len(req('/api/metrics')['events'])>=6
        print('PASS: pages, API CRUD, validation, failure probe, telemetry, SSE snapshot')
    finally:s.shutdown();s.server_close()
