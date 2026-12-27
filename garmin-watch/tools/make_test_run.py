"""Writes test-run.fit: 8 min easy, 5 x (3 min hard, 2 min easy), 8 min easy. Standard library only."""
import struct, sys, time
T=[0x0000,0xCC01,0xD801,0x1400,0xF001,0x3C00,0x2800,0xE401,0xA001,0x6C00,0x7800,0xB401,0x5000,0x9C01,0x8801,0x4400]
def crc(b):
    c=0
    for x in b:
        for n in (x&15,x>>4): t=T[c&15]; c=(c>>4)&0xFFF; c^=t^T[n]
    return c
# field: (number, size, base type)
def define(local,glob,fields):
    return struct.pack('<BBBHB',0x40|local,0,0,glob,len(fields))+b''.join(struct.pack('BBB',*f) for f in fields)
def text(s,n): return s.encode()[:n-1].ljust(n,b'\0')
ENUM,U16,U32,U32Z,STR=0x00,0x84,0x86,0x8C,0x07
EASY,HARD=4,5
steps=[('Easy warm up',0,480000,2,0,2),('Hard',0,180000,2,0,HARD),('Easy',0,120000,2,0,EASY),
       ('',6,1,0xFF,5,0xFF),('Easy cool down',0,480000,2,0,3)]   # step 3: go back to step 1 until done 5 times
d=define(0,0,[(0,1,ENUM),(1,2,U16),(2,2,U16),(3,4,U32Z),(4,4,U32)])
d+=struct.pack('<BBHHII',0,5,255,1,1,int(time.time())-631065600)
d+=define(1,26,[(8,24,STR),(5,4,U32Z),(6,2,U16),(4,1,ENUM)])
d+=b'\x01'+text('Stay Delusional 5x3',24)+struct.pack('<IHB',32,len(steps),1)
d+=define(2,27,[(254,2,U16),(0,16,STR),(2,4,U32),(4,4,U32),(1,1,ENUM),(3,1,ENUM),(7,1,ENUM)])
for i,(name,dt,dv,tt,tv,it) in enumerate(steps):
    d+=b'\x02'+struct.pack('<H',i)+text(name,16)+struct.pack('<IIBBB',dv,tv,dt,tt,it)
h=struct.pack('<BBHI4s',14,0x10,2195,len(d),b'.FIT'); h+=struct.pack('<H',crc(h))
out=h+d; out+=struct.pack('<H',crc(out))
open(sys.argv[1],'wb').write(out); print(len(out),'bytes; whole-file check', crc(out))
