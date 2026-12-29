"""Fetch only the six CC0 texture files. Optional --maps rebuilds the derived OSM layer."""
from argparse import ArgumentParser
from pathlib import Path
from hashlib import sha256
from urllib.request import Request, urlopen
from urllib.parse import urlencode
import json, math, re

PREVIEW=Path(__file__).resolve().parent
REPO=PREVIEW.parent
UA='MarinaBayTour-reference-preview/1.0 (https://github.com/swc927/singapore-marina-bay-tour)'
SHA={
 'wood_floor_deck_diff_1k.jpg':'1f2c623e87b0ee905f6f4ec8664dd19b4b135207c96e86198ff2919770b47166',
 'grey_tiles_diff_1k.jpg':'17369bca024842b44c25b57fa943ea7d676994245d1f029ef6b481c1d3bf8ae3',
 'grey_tiles_nor_gl_1k.jpg':'3937ee2e30904351572aed1ebb30c2dcd07c1d38c377c73860df39845f0c401e',
 'leafy_grass_diff_1k.jpg':'cfa40bc9d9417d1852db8753a8d5917f110c40101179f63543c382e39bc05e4a',
 'leafy_grass_nor_gl_1k.jpg':'832328216adc0a7e1f70a31d5ee48c9ab7f2152d83816122736cf42ac4b2ebd6',
 'asphalt_02_diff_1k.jpg':'1aa5ce99f58a625c71d48cfc3e68b65ca85ccb00f39e045c0a928608a0ea25ed'
}
QUERIES={
'landscape-overpass':'''[out:json][timeout:70];(node["natural"="tree"](1.273,103.848,1.3075,103.878);way["natural"~"^(tree_row|wood|scrub|shrubbery)$"](1.273,103.848,1.3075,103.878);way["landuse"~"^(grass|forest)$"](1.273,103.848,1.3075,103.878);way["leisure"="garden"](1.273,103.848,1.3075,103.878);way["landcover"~"^(trees|grass|scrub)$"](1.273,103.848,1.3075,103.878););out geom;''',
'landscape-roads':'''[out:json][timeout:90];(way["highway"~"^(motorway|trunk|primary|secondary|tertiary|residential|unclassified|service|motorway_link|trunk_link|primary_link|secondary_link|tertiary_link|living_street)$"](1.272,103.8446,1.313,103.8826););out geom;''',
'water':'''[out:json][timeout:60];way["highway"~"footway|pedestrian|cycleway|path|steps"](1.278,103.852,1.307,103.878);out geom;'''
}
def request(url):
    with urlopen(Request(url,headers={'User-Agent':UA}),timeout=110) as response:
        return response.read()
def fetch_textures():
    cache=REPO/'.cache'/'landscape'
    cache.mkdir(exist_ok=True,parents=True)
    for name,expected in SHA.items():
        asset=re.split('_(?:diff|nor_gl)_',name)[0]
        url=f'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/{asset}/{name}'
        dst=cache/name
        content=dst.read_bytes() if dst.is_file() else request(url)
        if sha256(content).hexdigest()!=expected:
            raise ValueError(f'Unexpected bytes for {name}. Inspect the source before changing the manifest.')
        if not dst.exists():dst.write_bytes(content)
        print('Verified',name,len(content))
def query(name,offline):
    if offline:
        data=json.loads((offline/(name+'.json')).read_text())
    else:
        url='https://overpass-api.de/api/interpreter?'+urlencode({'data':QUERIES[name]})
        data=json.loads(request(url))
    if 'remark' in data or not data.get('elements'):raise ValueError('Incomplete Overpass response')
    print(name,data['osm3s']['timestamp_osm_base'],len(data['elements']))
    return data['elements']
def metres(node):
    return round((node['lon']-103.86)*111292,2),round((node['lat']-1.284)*110575,2)
def numeric(s):
    match=re.fullmatch(r'([0-9]+(?:\.[0-9]+)?)\s*m?',str(s))
    return float(match[1]) if match else 0
def build(offline):
    import shapely as shp
    from shapely.geometry import Polygon,LineString,Point,box
    site=json.loads((REPO/'models/site.json').read_text())
    land=shp.union_all([Polygon(g[0],g[1:]).buffer(0) for g in site['land']])
    extent=box(-1700,-1300,2500,3200)
    plants=query('landscape-overpass',offline)
    roads=query('landscape-roads',offline)
    source_paths=query('water',offline)
    path_lookup={tuple(metres(p) for p in el['geometry']):el['tags'] for el in source_paths if 'geometry'in el and 'highway'in el.get('tags',{})}
    # Project with the same origin and orientation as site.json. Retain only numeric map data.
    out={'roads':[],'walks':[],'green':[],'points':[],'rows':[],'stands':[]}
    obstacles=[]
    def directions(geom):
        if hasattr(geom,'geoms'):
            for g in geom.geoms:yield from directions(g)
        elif not geom.is_empty:yield geom
    def coords(g):
        return [[round(x,1),round(y,1)] for x,y in g.coords]
    for el in roads:
        t=el['tags'];k=t['highway']
        if t.get('tunnel') not in (None,'no') or t.get('layer','').startswith('-') or t.get('location')=='underground' or t.get('indoor')=='yes':continue
        if t.get('service') in ('parking_aisle','driveway','drive-through') or t.get('access')=='private':continue
        line=LineString([metres(o) for o in el['geometry']])
        if not extent.intersects(line):continue
        bridge=t.get('bridge') in ('yes','viaduct','movable')
        lane_count=min(6,int(numeric(t.get('lanes'))))
        width=numeric(t.get('width'))
        if not width:
            width=lane_count*3.2+.3 if lane_count else (4 if k=='service' or t.get('oneway')=='yes' else 6.2)
        width=round(max(2.4,min(width,26)),1)
        geom=line.intersection(extent)
        if not bridge:geom=geom.intersection(land)
        for g in directions(geom):
            if g.length<1:continue
            points=coords(g.simplify(.32))
            out['roads'].append([el['id'],width,lane_count if t.get('lane_markings')!='no' else 0,int(bridge),points])
            obstacles.append(g.buffer(width*.5+.4,quad_segs=2))
    for i,pts in enumerate(site['paths']):
        line=LineString(pts);t=path_lookup.get(tuple(map(tuple,pts)),{})
        width=numeric(t.get('width')) or {'footway':2.2,'path':1.7,'steps':2,'cycleway':2.5,'pedestrian':4.2}.get(t.get('highway'),2.2)
        width=round(min(width,8),1)
        typ=1 if t.get('surface')=='asphalt' else 2 if t.get('surface')=='wood' else 0
        for g in directions(line.intersection(land)):
            if g.length<.35:continue
            out['walks'].append([i,width,typ,coords(g.simplify(.12))])
            obstacles.append(g.buffer(width*.5+.52,quad_segs=2))
    for _,h,b,loop in site['buildings']:
        if b<3:obstacles.append(Polygon(loop).buffer(.4))
    for loop in site['outlines']:obstacles.append(Polygon(loop).buffer(.45))
    for _,x,y,h in json.loads((REPO/'models/grove.json').read_text())['trees']:
        obstacles.append(Point(x,y).buffer(8.5))
    obstacle_index=shp.STRtree(obstacles)
    placed={}
    def clear(p,r):
        x,y=p.x,p.y
        if not land.contains(p):return False
        ix,iy=math.floor(x/6),math.floor(y/6)
        if any(math.hypot(x-u,y-v)<r for i in range(ix-2,ix+3) for k in range(iy-2,iy+3) for u,v in placed.get((i,k),[])):return False
        if len(obstacle_index.query(p,predicate='intersects')):return False
        placed.setdefault((ix,iy),[]).append((x,y))
        return True
    shp.prepare(land)
    for el in plants:
        if el['type']!='node':continue
        t=el['tags'];q=metres(el);p=Point(q)
        if not land.contains(p):continue
        palm='palm' in (t.get('leaf_type','')+t.get('name','')).lower()
        # Preserve mapped positions without shifting trees to match estimated path widths.
        if any(obstacles[i].contains(p) and obstacles[i].boundary.distance(p)>1.7 for i in obstacle_index.query(p)):continue
        out['points'].append([el['id'],*q,int(palm)])
        placed.setdefault((math.floor(q[0]/6),math.floor(q[1]/6)),[]).append(q)
    for el in plants:
        if el['type']!='way':continue
        t=el['tags'];xy=[metres(o) for o in el['geometry']]
        if t.get('natural')=='tree_row':
            line=LineString(xy)
            palm='palm' in t.get('description','').lower()
            row=[]
            count=max(1,round(line.length/(6.4 if palm else 8)))
            for i in range(count+1):
                point=line.interpolate(i/count,normalized=True)
                if clear(point,2.4):row.append([round(point.x,2),round(point.y,2)])
            if row:out['rows'].append([el['id'],int(palm),row])
            continue
        if len(xy)<4 or xy[0]!=xy[-1]:continue
        if el['id'] in (724651784,980805888) or t.get('location')=='roof':continue
        area=Polygon(xy).buffer(0).intersection(land)
        if area.is_empty or area.area<12:continue
        for g in directions(area):
            if g.geom_type=='Polygon' and g.area>10:out['green'].append([el['id'],[coords(g.exterior)[:-1]]+[coords(r)[:-1] for r in g.interiors]])
        if t.get('landuse')=='grass' or t.get('landcover')=='grass':continue
        # Sample inside documented planting polygons, with explicit separation from true tree nodes.
        palm=el['id']==171979091
        shrub=t.get('natural') in ('scrub','shrubbery')
        step=5 if palm else 10 if area.area<16000 else 15 if area.area<80000 else 21
        west,south,east,north=area.bounds;stand=[]
        count=math.ceil((east-west)*(north-south)/step**2)
        for i in range(count):
            x=west+((i*.754877666+el['id']*.000017)%1)*(east-west)
            y=south+((i*.569840296+el['id']*.000007)%1)*(north-south)
            # Main Supertree plaza is visibly open. Keep the central sight lines clear.
            if el['id']==171979084 and math.hypot(x-445,y+214)<68:continue
            p=Point(x,y)
            if area.contains(p) and clear(p,min(7,step*.6)):stand.append([round(x,1),round(y,1)])
        if stand:out['stands'].append([el['id'],2 if shrub else int(palm),stand])
    print({k:len(v) for k,v in out.items()})
    for k in ('rows','stands'):print(k,sum(len(p[2]) for p in out[k]))
    print('palms',[p[:2]+[len(p[2])]for p in out['rows'] if p[1]])
    (PREVIEW/'landscape.json').write_text('{\n'+',\n'.join('"'+k+'":[\n'+',\n'.join(json.dumps(p,separators=(',',':'))for p in a)+'\n]' for k,a in out.items())+'\n}\n')
if __name__=='__main__':
    ap=ArgumentParser()
    ap.add_argument('--maps',action='store_true',help='Regenerate map data from current OSM with Shapely 2.x')
    ap.add_argument('--offline',type=Path,help='Directory containing the three archived Overpass JSON responses')
    args=ap.parse_args();fetch_textures()
    if args.maps:build(args.offline)
