// The runtime alone (Bun): renders the generated component tests and sends each its event; every handler must get its value.
const out=(...a)=>process.stdout.write(a.join(" ")+"\n");
const fs=require("fs"); (0,eval)(fs.readFileSync(process.argv[2],"utf8"));
__cellui.frame(); const T=__tsxTests; let pass=0;
T.forEach((t,i)=>{ if(t.kind) __cellui.event(t.kind,t.key,t.index??-1,t.text??"",""); __cellui.frame(); const ok=__tsxCheck(i); if(ok)pass++; else out("FAIL",t.tag,t.handler,t.kind,JSON.stringify(t.got),JSON.stringify(t.expect)); });
out(pass+"/"+T.length, __cellui.logs().slice(0,500));
