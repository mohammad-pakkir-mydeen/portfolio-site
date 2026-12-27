const t={calls:0,triangles:0,frames:0};function r(a,s){t.calls+=a,t.triangles+=s,t.frames+=1}function l(){const a={...t};return t.calls=t.triangles=t.frames=0,a}export{r as c,l as t};
