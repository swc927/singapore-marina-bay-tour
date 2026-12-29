"""Fit a pinhole view of the two north-facing ridge lines against manually read contour samples.
Python 3, NumPy and SciPy. Recreates fit.json. No online dependencies at build time.
"""
import json, numpy as np
from scipy.optimize import least_squares
from pathlib import Path
import os
os.chdir(Path(__file__).resolve().parent)
data=json.load(open('footprints.json'))
# Photo 38, 1280 x 749. Approximate pixel positions of exposed arch crests from left to right.
# Terminal ribs at the far sides disappear behind plantings, adjacent ribs and the other dome.
trace=[np.array([[414,281],[458,261],[507,242],[551,235],[592,229],[649,231],[711,239],[788,257],[863,281],[951,315],[1059,354],[1140,395]]),
       np.array([[219,196],[245,207],[267,235],[294,278],[326,328],[351,387]])]
names=['Flower Dome','Cloud Forest']
def prepare(i):
    p=(np.array(data[names[i]]['points'])[:-1]-[103.8646877,1.2845255])*[111291.6,110574.84]
    a=np.radians([-21,-33][i]);M=np.array([[np.cos(a),np.sin(a)],[-np.sin(a),np.cos(a)]])
    mid=((p@M.T).max(axis=0)+(p@M.T).min(axis=0))*.5
    origin=mid@M
    W,D,H,N=[(170,86,38,16),(118,77,58,12)][i]
    return p,M,origin,W,D,H,N
def project(cam,p):
    x,y,z,az,el,f=cam
    v=p-[x,y,z]
    az,el=np.deg2rad([az,el])
    right=np.array([np.sin(az),-np.cos(az),0])
    up=np.array([-np.cos(az)*np.sin(el),-np.sin(az)*np.sin(el),np.cos(el)])
    fwd=np.array([np.cos(az)*np.cos(el),np.sin(az)*np.cos(el),np.sin(el)])
    return np.stack([640+f*(v@right)/(v@fwd),374.5-f*(v@up)/(v@fwd)],axis=-1)
def arch(i,s,u,shape):
    # s along the dome. u from the northern foot to the gardens-facing heel.
    p,M,o,W,D,H,N=prepare(i)
    gap,top,outer,fan,polar=shape
    a=np.arcsin(W/2/polar)*s
    shift=polar*(1-np.cos(a))
    width=D+gap
    # Straight ribs in plan converging towards the inland side.
    dx=np.sin(a)*polar*(1-u*fan)
    dy=D/2+gap-shift-u*(width-shift-outer*s*s)
    z=H*(1-.60*s**2-.15*s**4)*(np.sin(np.pi*u)**.68)*(1.-.92*(u-.5))
    z=z/top
    return np.stack([dx,dy],axis=-1)@M+o,z
def peaks(i,s):
    # Ridge at about one third of each span from the northern foot
    p,M,o,W,D,H,N=prepare(i)
    gap,outer,fan,polar=[(10,24,.68,138),(9,14,.72,84)][i]
    u=.29
    xy,_=arch(i,s,u,[gap,1,outer,fan,polar])
    z=H*(1-.60*s**2-.15*s**4)
    return np.column_stack([xy,z])
def solve(caminit):
    # In the source view Cloud Forest is behind Flower Dome.
    mid=[peaks(i,np.array([0.]))[0] for i in range(2)]
    def err(cam):
        r=[]
        for i in range(2):
            X,Y=project(cam,mid[i])
            r.extend([X-[599,219][i],Y-[229,196][i]])
            X,Y=project(cam,mid[i]*np.array([1.,1.,0.]))
            r.append(Y-[522,509][i])
        r.extend([(cam[5]-3627)*.04,cam[2]-4])
        return np.array(r)
    return least_squares(err,caminit,bounds=([-1000,50,-8,-100,-10,3100],[-30,1000,30,0,15,4750]),max_nfev=2000)
if __name__=='__main__':
    fit=solve([-305,318,5,-40,2,3627])
    print(fit.x,fit.fun)
    for i in [0,1]:
        N=prepare(i)[-1];print(project(fit.x,peaks(i,np.linspace(.95,-.95,N))).round(1))
# Fit a smooth height along each row of trusses. Camera set from the two known outer heights and their corresponding grade lines.
def model(i,par,s=None):
    p,M,o,W,D,H,N=prepare(i)
    fan=par[0]; ridge=par[1]; tilt=par[2]; drop=par[3]; skew=par[4]
    if s is None:s=np.linspace(.985,-.985,N)
    along=s*(W/2)
    signedH=H*np.maximum(.1,1.-(s-skew)**2*drop/(1+abs(skew))**2-.07*s**4)
    xy=np.stack([along*fan,ridge+tilt*s*s],axis=-1)@M+o
    return np.column_stack([xy,signedH])
def run():
    first=solve([-305,318,5,-40,2,3627]).x
    params=np.array([.94,32,-25,.60,.07,.94,25,-22,.6,.08])
    def err(vec):
        cam=vec[:6];param=vec[6:]
        r=list((cam-first)/[5,6,1,.4,.16,50])
        r.extend((param-params)/np.tile([.025,2.,3.,.033,.03],2))
        for i in [0,1]:
            nm=model(i,param[i*5:i*5+5])
            a=project(cam,nm)
            y=project(cam,nm*np.array([1,1,0]))[:,1].mean()
            r.append((y-[522,509][i])/4.)
            inds=[slice(4,16),slice(6,12)][i]
            r.extend(((a[inds]-trace[i])/[16.,7.]).ravel())
        return r
    v=least_squares(err,np.r_[first,params],bounds=(np.r_[first-[100,100,4,10,1,250],np.tile([.84,11,-34,.38,-.13],2)],np.r_[first+[100,100,6,10,1,290],np.tile([1.,39,-11,.8,.20],2)])).x
    print('solution',v)
    result={'camera':v[:6].tolist(),'trace_px':[x.tolist() for x in trace]}
    for i in [0,1]:
        nm=model(i,v[6+i*5:11+i*5])
        print('ridges',project(v[:6],nm).round(1))
        result[names[i]]=dict(params=v[6+i*5:11+i*5].tolist(),ridge=nm.tolist(),reprojected=project(v[:6],nm).tolist())
    Path('fit.json').write_text(json.dumps(result,indent=2))
if __name__=='__main__':run()
