#!/usr/bin/env python3
"""Cuts the two townspeople sheets (5 looks across, 3 people down, flat green background) into siege/crew/town.webp:
a plain grid of 200 px cells, 5 looks across and 6 people down, feet in the bottom middle. Better looks stand a little taller.
  python3 siege/tools/pack_town.py <a.png> <b.png>
"""
import sys
import numpy as np
from PIL import Image
from pack_crew import sheet,ROOT
CELL=200
TALL=[.76,.84,.91,.96,1];FAT=[1.3,1.18,1.04,1,1]   # low looks are shorter and fatter; even the tycoon stays smaller than any raider
COAT={0:(.95,1.35,2.5),1:(2.5,.85,1.2),2:(1.75,1.85,2.1)}   # three tycoons came out all in black, which vanishes at night: navy, burgundy, charcoal
def coat(im,c):
    a=np.asarray(im).astype(float).copy();rgb=a[...,:3];mx=rgb.max(-1);dark=np.clip((95-mx)/40,0,1)*np.clip((30-(mx-rgb.min(-1)))/12,0,1)
    dark*=np.clip((np.arange(a.shape[0])/a.shape[0]-.27)/.03,0,1)[:,None]*(np.arange(a.shape[0])/a.shape[0]<.94)[:,None]
    lum=rgb.mean(-1,keepdims=True)+8;a[...,:3]=np.clip(rgb*(1-dark[...,None])+lum*np.array(c)*dark[...,None],0,255);return Image.fromarray(a.astype('uint8'))
out=Image.new('RGBA',(CELL*5,CELL*6))
for n,path in enumerate(sys.argv[1:3]):
    for r,row in enumerate(sheet(path,'town')):
        for l,f in enumerate(row):
            ys=f['solid'].any(1).nonzero()[0];xs=f['solid'].any(0).nonzero()[0];im=Image.fromarray(f['im']).crop((xs[0],ys[0],xs[-1]+1,ys[-1]+1))
            if l==4 and n==0: im=coat(im,COAT[r])
            z=(CELL-8)*TALL[l]/im.height;zx=z*FAT[l]
            o=im.convert('RGBa').resize((round(im.width*zx),round(im.height*z)),Image.LANCZOS).convert('RGBA')
            assert o.width<=CELL,(path,r,l,o.width)
            x=min(max(0,round(CELL/2-(f['cx']-xs[0])*zx)),CELL-o.width);out.paste(o,(l*CELL+x,(n*3+r)*CELL+CELL-2-o.height))
p=ROOT/'crew'/'town.webp';out.save(p,quality=84,alpha_quality=90,method=6);print(p.name,p.stat().st_size//1024,'KB')
