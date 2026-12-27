"""Local development server; Python standard library only. Not for public multi-tenant deployment."""
import argparse, collections, json, pathlib, sqlite3, threading, time, uuid, webbrowser
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit, parse_qs, unquote
ROOT=pathlib.Path(__file__).resolve().parent
DB=ROOT/'workspace.sqlite3'; LOCK=threading.RLock(); EVENTS=collections.deque(maxlen=120); REV={'issues':0,'metrics':0}
SEED=[('r1','Design event schema','Document the state transition contract.','High','todo'),('r2','Add keyboard navigation','Ensure every action works without a mouse.','Medium','doing'),('r3','Initialize workspace','Establish a reproducible development environment.','Low','done')]
def connect():
    c=sqlite3.connect(DB,timeout=10);c.row_factory=sqlite3.Row;return c
def init():
    with connect() as c:
        c.execute('CREATE TABLE IF NOT EXISTS issues(id TEXT PRIMARY KEY,title TEXT NOT NULL,description TEXT NOT NULL,priority TEXT NOT NULL,status TEXT NOT NULL)');c.execute('CREATE TABLE IF NOT EXISTS settings(key TEXT PRIMARY KEY)')
        if not c.execute("SELECT 1 FROM settings WHERE key='seeded'").fetchone():
            c.executemany('INSERT INTO issues VALUES(?,?,?,?,?)',SEED);c.execute("INSERT INTO settings VALUES('seeded')")
def issues():
    with connect() as c:return [dict(x) for x in c.execute('SELECT * FROM issues ORDER BY rowid')]
def validate(d,partial=False):
    keys={'title','description','priority','status'}
    if not isinstance(d,dict) or not set(d)<=keys or (not partial and set(d)!=keys) or not d:raise ValueError('Invalid fields')
    for k,v in d.items():
        if not isinstance(v,str):raise ValueError('Expected text')
        if k=='title' and not 1<=len(v.strip())<=100:raise ValueError('Invalid title')
        if k=='description' and len(v)>1000:raise ValueError('Description too long')
        if k=='priority' and v not in ('Low','Medium','High'):raise ValueError('Invalid priority')
        if k=='status' and v not in ('todo','doing','done'):raise ValueError('Invalid status')
    if 'title' in d:d['title']=d['title'].strip()
    return d
class Handler(SimpleHTTPRequestHandler):
    protocol_version='HTTP/1.1'
    def __init__(self,*a,**kw):super().__init__(*a,directory=str(ROOT),**kw)
    def log_message(self,*a):pass
    def end_headers(self):
        self.send_header('X-Content-Type-Options','nosniff');self.send_header('Referrer-Policy','no-referrer');super().end_headers()
    def respond(self,status,data):
        b=json.dumps(data,ensure_ascii=False).encode();self.send_response(status);self.send_header('Content-Type','application/json; charset=utf-8');self.send_header('Cache-Control','no-store');self.send_header('Content-Length',str(len(b)));self.end_headers();self.wfile.write(b)
    def record(self,path,status,start):
        with LOCK:EVENTS.append({'time':int(time.time()*1000),'path':path,'status':status,'ms':round((time.perf_counter()-start)*1000,3)});REV['metrics']+=1
    def do_GET(self):
        p=urlsplit(self.path);path=p.path
        if path=='/api/events':return self.events()
        if path=='/api/metrics':
            with LOCK:return self.respond(200,{'events':list(EVENTS)})
        if path=='/api/issues':
            t=time.perf_counter();data=issues();self.record('GET /issues',200,t);return self.respond(200,{'issues':data})
        if path=='/api/probe':
            t=time.perf_counter();sum(i*i for i in range(12000));fail=parse_qs(p.query).get('fail')==['1'];status=503 if fail else 200;self.record('GET /probe',status,t);return self.respond(status,{'ok':not fail})
        if path.startswith('/api/'):return self.respond(404,{'error':'Unknown endpoint'})
        if path=='/':self.path='/index.html'
        elif path!='/index.html' and not path.startswith(('/assets/','/projects/')):return self.send_error(404)
        target=pathlib.Path(self.translate_path(self.path)).resolve()
        if not target.is_file() or not (target==ROOT/'index.html' or any(base in target.parents for base in (ROOT/'assets',ROOT/'projects'))):return self.send_error(404)
        return super().do_GET()
    def do_HEAD(self):return self.send_error(405)
    def body(self):
        if self.headers.get('Content-Type','').split(';')[0]!='application/json':raise ValueError('JSON required')
        n=int(self.headers.get('Content-Length','0'))
        if not 0<n<=16384:raise ValueError('Invalid body size')
        return json.loads(self.rfile.read(n))
    def change(self):
        path=urlsplit(self.path).path;method=self.command;t=time.perf_counter();status=200
        origin=self.headers.get('Origin');host=self.headers.get('Host','')
        if origin and origin not in ('http://'+host,'https://'+host):
            self.close_connection=True;return self.respond(403,{'error':'Cross-origin write denied'})
        try:
            parts=path.strip('/').split('/')
            if parts[:2]!=['api','issues'] or len(parts)!=(2 if method=='POST' else 3):raise ValueError('Unknown endpoint')
            id=unquote(parts[2]) if len(parts)==3 else uuid.uuid4().hex
            d=validate(self.body(),method=='PATCH') if method!='DELETE' else None
            with LOCK:
                with connect() as c:
                    if method=='POST':c.execute('INSERT INTO issues VALUES(?,?,?,?,?)',(id,d['title'],d['description'],d['priority'],d['status']));status=201
                    elif not c.execute('SELECT 1 FROM issues WHERE id=?',(id,)).fetchone():raise LookupError('Issue not found')
                    elif method=='DELETE':c.execute('DELETE FROM issues WHERE id=?',(id,))
                    else:c.execute('UPDATE issues SET '+','.join(k+'=?' for k in d)+' WHERE id=?',(*d.values(),id))
                REV['issues']+=1;data={'issues':issues()}
        except (ValueError,TypeError,UnicodeError) as e:status=400;data={'error':str(e)};self.close_connection=True
        except LookupError as e:status=404;data={'error':str(e)}
        self.record(method+' /issues',status,t);self.respond(status,data)
    do_POST=do_PATCH=do_DELETE=change
    def events(self):
        self.send_response(200);self.send_header('Content-Type','text/event-stream');self.send_header('Cache-Control','no-cache');self.send_header('Connection','close');self.end_headers();self.close_connection=True
        previous={};last=0
        try:
            while True:
                with LOCK:
                    current=REV.copy();pack=[]
                    if previous.get('issues')!=current['issues']:pack.append(('issues',{'issues':issues()}))
                    if previous.get('metrics')!=current['metrics']:pack.append(('metrics',{'events':list(EVENTS)}))
                for name,data in pack:self.wfile.write(('event: '+name+'\ndata: '+json.dumps(data)+'\n\n').encode())
                if pack or time.monotonic()-last>12:self.wfile.write(b': heartbeat\n\n');self.wfile.flush();last=time.monotonic()
                previous=current;time.sleep(.35)
        except (BrokenPipeError,ConnectionResetError,OSError):pass
if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--port',type=int,default=8000)
    parser.add_argument('--open',action='store_true',help='Open the default browser')
    args=parser.parse_args();init()
    try:server=ThreadingHTTPServer(('127.0.0.1',args.port),Handler)
    except OSError:
        if not args.open:raise
        server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
    url=f'http://127.0.0.1:{server.server_port}/'
    print(f'Portfolio running at {url}\nKeep this window open. Press Ctrl+C to stop.',flush=True)
    if args.open:threading.Timer(.5,lambda:webbrowser.open(url)).start()
    try:server.serve_forever()
    except KeyboardInterrupt:pass
    finally:server.server_close()
