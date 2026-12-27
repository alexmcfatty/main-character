#!/bin/zsh
cd ${0:A:h}; 
{ cat p1.js p2.js p3.js p4.js p5.js; print "})(typeof window!=='undefined'?window:this);" } > ../char.js; wc -c ../char.js
