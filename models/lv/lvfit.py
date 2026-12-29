"""Optional numerical fit of the measured image correspondences. Requires NumPy and SciPy. See LV.md."""
import numpy as np
from scipy.optimize import least_squares
from math import *
# Each vertex column base, glazing start, eave
s2=np.array([[[132,364],[134,307],[142,165]],[[422,379],[368,307],[251,156]],[[473,376],[486,307],[505,187]],[[477,376],[511,308],[621,97]],[[582,368],[604,309],[678,135]]],float)
a3=np.array([[[680,511],[681,473],[681,381]],[[859,528],[814,464],[736,360]],[[909,526],[920,460],[941,333]],[[913,526],[948,458],[1105,174]],[[1045,522],[1080,451],[1223,186]]],float)
t8=np.array([[[182,1143],[257,1028],[435,752]],[[947,1143],[879,1028],[723,760]],[[970,1128],[938,1022],[873,795]],[[995,1128],[1040,1020],[1181,676]],[[1048,1117],[1072,1017],[1184,715]]],float)
obs=np.array([s2,a3,t8])
prior=np.array([[1,-28],[20.85,7.87],[16.78,17],[-2.33,28.57],[-8.73,28.62]])
top=np.array([[1,-14,19],[10,-1,19],[19,21,18],[7,36,25],[-7,35,21]])
def camera(P,c):
 x,y,z,rho,pitch,roll,f,cy=c
 rx,ry,rz=(P-np.array([x,y,z])).T
 p=-rx*cos(rho)+ry*sin(rho)
 d=-rx*sin(rho)-ry*cos(rho)
 v=rz*cos(pitch)-sin(pitch)*d
 q=d*cos(pitch)+rz*sin(pitch)
 return np.stack((640+f*(p*cos(roll)+v*sin(roll))/q, cy+f*(p*sin(roll)-v*cos(roll))/q),axis=1)
c0=np.array([[50,72,5,.28,.015,0,830,308],[50,72,5,1.25,.12,0,417,368],[54,-23,7,1.99,.12,0,950,854]])
def unpack(x):
 B=x[:10].reshape(5,2);T=x[10:25].reshape(5,3);h=x[25]
 B=np.c_[B,np.zeros(5)]
 M=B+(T-B)*h/T[:,2:3]
 return np.stack((B,M,T),axis=1),x[26:].reshape(3,8)
def eval(x,pr=False):
 p,c=unpack(x);B=p[:,0,:2];T=p[:,2,:];err=[]
 err.extend(((B-prior)/2.2).ravel())
 err.extend(((T-top)/8).ravel())
 err.extend(((c-c0)/np.array([35,40,3,.48,.095,.036,340,60])).ravel())
 err.extend((c[0,:3]-c[1,:3])/[4,4,.85])
 err.append((x[25]-5.6)/1.2)
 for i,j in [(0,1),(1,2),(3,4)]:
  base=B[j]-B[i];normal=np.array([base[1],-base[0]])/np.linalg.norm(base)
  slope=(T[[i,j],:2]-B[[i,j]])@normal/T[[i,j],2]
  err.append((slope[0]-slope[1])/.004)
  err.append((abs(slope[0])-tan(radians(20)))/.034)
  if pr:print('slope',slope)
 for k in range(3):
  res=(camera(p.reshape(-1,3),c[k]).reshape(5,3,2)-obs[k])
  wt=np.ones_like(res)*1.75
  if k==2:wt[4]=18
  wt[2,0]=3
  if pr: print('RMS',np.sqrt(np.mean(res**2)),np.round(res,1))
  err.extend((res/wt).ravel())
 return err
x0=np.r_[prior.ravel(),top.ravel(),5.7,c0.ravel()]
def re(p):
 pts,c=unpack(p)
 error=eval(p)
 # near east wall, C, E physically distinct. Mask noisy F in daytime.
 B=pts[:,0,:2];U=pts[:,2,:]
 # fitted tilt constraints, including C-E
 for i,j,sg in [(0,1,+1),(1,2,-1),(3,4,1),(2,3,-1)]:
  b=B[j]-B[i]
  n=np.array([b[1],-b[0]])/np.linalg.norm(b)
  error.extend(((U[[i,j],:2]-B[[i,j]])@n/U[[i,j],2]-sg*tan(radians(20)))/.01)
 error.extend((B[1]-[20.85,7.87])/2)
 error.extend((B[0]-[1,-28])/2)
 error.extend((B[2]-[16.78,17.])/2)
 error.extend((B[3]-[11,18])/3)
 error.extend((B[4]-[-6,28])/3)
 error.extend((U[:,2]-[16,16,15,22,19])/3)
 error.extend((c[1,:3]-c[0,:3])/[2,2,.3])
 error.append((c[2,2]-6)/1.25)
 error.append((p[25]-4.8)/.76)
 return error
x=least_squares(eval,x0,max_nfev=300).x
for i in range(2):
 sol=least_squares(re,x,max_nfev=300)
 x=sol.x
print(sol.cost,sol.nfev);np.set_printoptions(precision=3,suppress=True)
print(*unpack(x),sep='\n')
eval(x,True)

pts,cam=unpack(x)
print("Per-coordinate RMS, S2 and A3", np.sqrt(np.mean(np.concatenate([camera(pts.reshape(-1,3),cam[i]).reshape(5,3,2)-obs[i] for i in range(2)])**2)))
print("P =",pts.round(7).tolist(),"\ncams =",cam[:2].round(9).tolist())
