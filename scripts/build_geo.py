"""Rebuild site/geo.js, the shoreline and road layer behind the map.

Run: pip install -r scripts/requirements.txt && python scripts/build_geo.py
Source files (about 100 MB) are downloaded once into .cache/geo.
"""
import json,os,urllib.request
from pathlib import Path
import shapefile
from shapely.geometry import shape,box,mapping,Point
from shapely.ops import unary_union,linemerge
ROOT=Path(__file__).resolve().parent.parent
os.chdir(ROOT)
CACHE=Path('.cache/geo'); CACHE.mkdir(parents=True,exist_ok=True)
NE='https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/'
SOURCES={
 # Natural Earth: public domain
 'ne_10m_land.geojson':NE+'geojson/ne_10m_land.geojson',
 'ne_10m_lakes_north_america.geojson':NE+'geojson/ne_10m_lakes_north_america.geojson',
 **{f'ne_10m_roads_north_america.{x}':NE+f'10m_cultural/ne_10m_roads_north_america.{x}' for x in('shp','shx','dbf')},
 # US Census ZIP code areas
 'z.json':'https://raw.githubusercontent.com/OpenDataDE/State-zip-code-GeoJSON/master/wa_washington_zip_codes_geo.min.json',
 # King County neighborhoods (from Zillow), used for detailed lake shorelines
 's_neighborhoods.json':'https://raw.githubusercontent.com/seattleio/seattle-boundaries-data/master/data/neighborhoods.geojson',
}
for name,url in SOURCES.items():
  if not (CACHE/name).exists():
    print('downloading',name)
    tmp=CACHE/(name+'.part'); urllib.request.urlretrieve(url,tmp); tmp.rename(CACHE/name)

B=box(-122.62,47.10,-121.95,47.95)
L=unary_union([shape(f['geometry']).buffer(0) for f in json.load(open('.cache/geo/z.json'))['features'] if shape(f['geometry']).intersects(B)]).intersection(B)
d=json.load(open('.cache/geo/s_neighborhoods.json'))
N=unary_union([shape(f['geometry']).buffer(0.00012) for f in d['features']]).intersection(B)
lk=[shape(f['geometry']) for f in json.load(open('.cache/geo/ne_10m_lakes_north_america.geojson'))['features'] if f['properties'].get('name')=='Lake Washington' and shape(f['geometry']).intersects(B)][0]
geoms=lambda g:list(getattr(g,'geoms',[g]))
sound=B.difference(L)
lakes=[p for p in geoms(box(-122.31,47.488,-122.185,47.765).difference(N)) if p.intersects(lk) and p.area>2e-6]
canal=[p for p in geoms(box(-122.425,47.622,-122.295,47.69).difference(N)) if p.area>1.5e-6 and p.centroid.y>47.626 and (p.distance(lk)<.004 or p.centroid.y>47.655)]
samm=[p for p in geoms(box(-122.125,47.5666,-122.04,47.665).difference(N)) if p.contains(Point(-122.09,47.6)) or (p.distance(Point(-122.09,47.6))<.012 and p.area>1e-4)]
strip=L.intersection(N.buffer(.0095)).intersection(box(-122.53,47.335,-122.29,47.777)).difference(N)
strip=[p for p in geoms(strip) if p.distance(sound)<1e-4]
qm=box(-122.50,47.35,-122.42,47.42).intersection(L).difference(N)
water=unary_union([sound,*lakes,*canal,*samm,*strip,qm]).difference(box(-122.336,47.488,-122.27,47.532).difference(lk.buffer(.01))).buffer(0)
water=water.buffer(.0001).buffer(-.0001).simplify(.00012)
water=unary_union([p for p in geoms(water) if p.area>2e-6])
# Wider region: Natural Earth land outside the detailed Seattle core
R=box(-123.35,46.85,-120.55,48.98); C=box(-122.53,47.335,-121.96,47.79)
land=unary_union([shape(f['geometry']).buffer(0).intersection(R) for f in json.load(open('.cache/geo/ne_10m_land.geojson'))['features'] if shape(f['geometry']).intersects(R)])
water=unary_union([R.difference(land).difference(C),water.intersection(C)]).buffer(.0004).buffer(-.0004)
water=unary_union([p for p in geoms(water) if p.area>3e-6]).simplify(.00012)
def rnd(o):
  return [rnd(i) for i in o] if isinstance(o[0],(list,tuple)) else [round(o[0],4),round(o[1],4)]
def G(g): m=mapping(g); return {'type':m['type'],'coordinates':rnd(m['coordinates'])}
r=shapefile.Reader('.cache/geo/ne_10m_roads_north_america'); M=box(-123.3,46.88,-120.6,48.95); K=box(-122.55,47.12,-121.97,47.93); a=[];b=[];c=[]
for x in r.iterShapeRecords(bbox=M.bounds):
  R=x.record; s=shape(x.shape.__geo_interface__).intersection(M)
  if s.is_empty or R['type']=='Ferry': continue
  t=a if R['type'] in('Freeway','Tollway') else b if R['number'] else c
  if t is c:
    s=s.intersection(K)
    if s.is_empty: continue
  t+= [l for l in geoms(s) if l.geom_type=='LineString']
def ml(ls,t): 
  m=linemerge(ls); return G(m.simplify(t))
out={'water':G(water),'fwy':ml(a,.0003),'hwy':ml(b,.0006),'rd':ml(c,.0004)}
s='const GEO='+json.dumps(out,separators=(',',':'))+';'
open('site/geo.js','w').write(s); print(len(s),{k:len(json.dumps(v)) for k,v in out.items()})
