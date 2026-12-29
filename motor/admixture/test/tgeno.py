# PACKEDANCESTRYMAP -> TGENO; kullanim: tgeno.py girdi_onek cikti_onek
import numpy as np,sys,shutil
s,d=sys.argv[1:3];b=open(s+".geno","rb").read();h=b[:48].split(b"\0")[0].split();n,m=int(h[1]),int(h[2]);rl=max(48,(2*n+7)//8);a=np.frombuffer(b,np.uint8)[rl:].reshape(m,rl);rt=(m+3)//4
with open(d+".geno","wb") as f:
    q=b"T"+b" ".join(h);f.write(q+b"\0"*(48-len(q)))
    for i in range(n):
        g=np.zeros(rt*4,np.uint8);g[:m]=(a[:,i//4]>>(6-2*(i%4)))&3;g=g.reshape(-1,4);f.write(((g[:,0]<<6)|(g[:,1]<<4)|(g[:,2]<<2)|g[:,3]).tobytes())
for e in (".snp",".ind"):shutil.copy(s+e,d+e)
