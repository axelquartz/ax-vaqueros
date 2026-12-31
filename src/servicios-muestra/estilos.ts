/** CSS de la página de servicios (portado del ejemplo «Gravitas Firma Legal» y de su motion.css), con cada regla limitada a .sv para no tocar el resto del sitio. */
export const CSS = String.raw`.sv{
--bg:#0d0e0f;--s1:#131517;--s2:#191c1f;--line:rgba(220,226,232,.10);--line2:rgba(220,226,232,.22);
--ink:#eceeef;--soft:#a2a7ac;--mute:#6c7177;
--brass:#8e99a4;--brasslt:#c3cad1;--gold:#a8916c;
--serif:var(--sv-serif),Georgia,serif;
--sans:var(--font-manrope),"Helvetica Neue",system-ui,sans-serif;
--bg-rgb:13,14,15;--ink-rgb:236,238,239;--demo-bg:#08090a;--ph-a:#24201c;--ph-b:#0d0c0b;
--ease:cubic-bezier(.22,.61,.36,1)}
.sv *{box-sizing:border-box;min-width:0}
.sv{margin:0;background:var(--bg);color:var(--ink);font:300 17px/1.75 var(--sans);font-variant-numeric:lining-nums;overflow-x:clip;color-scheme:dark;-webkit-font-smoothing:antialiased}
.sv h1,.sv h2,.sv h3{font-family:var(--serif);font-weight:600;margin:0;line-height:1.06;letter-spacing:-.018em}
.sv h1 em,.sv h2 em,.sv h3 em{font-style:normal;font-weight:500;color:var(--soft)}
.sv p{margin:0}
.sv a{color:inherit}
.sv img{max-width:100%;display:block}
.sv .cap{font:600 10.5px/1.4 var(--sans);letter-spacing:.22em;text-transform:uppercase}
.sv .eyebrow{display:flex;align-items:center;gap:18px;color:var(--brass)}
.sv .eyebrow::before{content:"";width:40px;height:1px;background:currentColor;flex:none}
.sv .band{padding-block:clamp(84px,11vw,170px);padding-inline:max(5vw,20px)}
.sv .wrap{max-width:1240px;margin:0 auto}
.sv .alt{background:var(--s1)}
.sv :focus-visible{outline:1px solid var(--brass);outline-offset:4px}
.sv .btn{display:inline-flex;align-items:center;justify-content:center;gap:12px;min-height:56px;padding:0 36px;font:600 11px var(--sans);letter-spacing:.22em;text-transform:uppercase;text-decoration:none;border:1px solid var(--brass);background:transparent;color:var(--ink);cursor:pointer;transition:background .5s var(--ease),color .5s var(--ease),border-color .5s var(--ease)}
.sv .btn{--gm-fill:var(--brass)}
.sv .btn:hover{color:var(--bg)}
.sv .btn.solid{background:var(--ink);color:var(--bg);border-color:var(--ink);--gm-fill:var(--bg)}
.sv .btn.solid:hover{color:var(--ink)}
.sv .link{display:inline-flex;align-items:center;gap:14px;min-height:44px;font:600 11px var(--sans);letter-spacing:.22em;text-transform:uppercase;text-decoration:none;background:none;border:0;color:var(--ink);cursor:pointer;padding:0}
.sv .link span:first-child{border-bottom:1px solid var(--brass);padding-bottom:5px}
.sv .link b{font-weight:300;color:var(--brass);transition:transform .5s var(--ease)}
.sv .link:hover b{transform:translateX(6px)}
.sv .demo{background:var(--demo-bg);color:var(--mute);text-align:center;padding:10px 20px;font:400 10.5px/1.5 var(--sans);letter-spacing:.24em;text-transform:uppercase;border-bottom:1px solid var(--line)}
.sv .demo a{color:var(--soft);text-underline-offset:4px;text-decoration-color:var(--brass)}
@media(max-width:700px){.sv .demo .mid{display:none}}
.sv header{position:sticky;top:0;z-index:30;background:rgba(var(--bg-rgb),.86);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);border-bottom:1px solid transparent;transition:border-color .4s}
.sv header.sc{border-bottom-color:var(--line)}
.sv .top{max-width:1400px;margin:0 auto;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:20px;padding:22px max(4vw,20px);transition:padding .6s var(--ease)}
.sv header.sc .top{padding-block:14px}
.sv .top nav{display:flex;gap:34px}
.sv .top .r{display:flex;justify-content:flex-end;align-items:center;gap:34px}
.sv .top nav a,.sv .top .r>a.cap{text-decoration:none;color:var(--soft);transition:color .3s}
.sv .top nav a:hover,.sv .top .r>a.cap:hover{color:var(--ink)}
.sv .mark{text-decoration:none;display:flex;align-items:center;gap:16px;white-space:nowrap}
.sv .mark b{font:600 24px/1 var(--serif);letter-spacing:.2em}
.sv .mark i{width:1px;height:30px;background:var(--line2);flex:none}
.sv .mark small{font:600 9.5px/1.3 var(--sans);color:var(--soft);letter-spacing:.3em;text-transform:uppercase;max-width:7em;white-space:normal}
.sv .top .btn{min-height:44px;padding:0 22px;font-size:10.5px}
@media(max-width:980px){.sv .top nav,.sv .top .r>a.cap{display:none}
.sv .top{grid-template-columns:1fr auto}
.sv .mark{align-items:flex-start}}
@media(max-width:480px){.sv .mark b{font-size:20px}
.sv .mark{gap:12px}
.sv .mark small{font-size:8.5px}
.sv .mark i{height:24px}
.sv .top .btn{padding:0 16px}
.sv .top .btn .lg{display:none}}
.sv .ph{position:relative;overflow:hidden;margin:0;background:
 radial-gradient(110% 80% at var(--lx,75%) var(--ly,15%),rgba(225,200,160,var(--li,.12)),transparent 60%),
 linear-gradient(var(--ang,165deg),var(--a,var(--ph-a)),var(--b,var(--ph-b)))}
.sv .ph::before{content:"";position:absolute;inset:0;z-index:1;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .5 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");opacity:.1;mix-blend-mode:overlay;pointer-events:none}
.sv .ph img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:var(--op,center)}
.sv .ph:has(img) .slot,.sv .ph:has(img) .beam,.sv .ph:has(img)::before{display:none}
.sv .ph .tag{position:absolute;z-index:3;right:14px;bottom:12px;padding:5px 10px;background:rgba(var(--bg-rgb),.55);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);color:rgba(var(--ink-rgb),.75);font:400 9.5px/1.4 var(--sans);letter-spacing:.24em;text-transform:uppercase}
.sv .ph .slot{position:absolute;z-index:2;inset:clamp(14px,2vw,22px);border:1px solid rgba(200,208,216,.16);display:grid;place-content:center;justify-items:center;gap:12px;text-align:center;padding:20px}
.sv .ph .slot .cap{font-size:9.5px;color:var(--brass)}
.sv .ph .slot i{font:500 clamp(18px,1.8vw,23px)/1.3 var(--serif);color:rgba(var(--ink-rgb),.62);max-width:24ch}
.sv .ph .beam{position:absolute;inset:-10%;background:linear-gradient(115deg,transparent 32%,rgba(255,232,200,.045) 42%,transparent 50%,rgba(255,232,200,.03) 58%,transparent 64%);pointer-events:none}
.sv .hero{position:relative;min-height:max(600px,calc(100svh - 120px));display:flex;align-items:flex-end;overflow:hidden;border-bottom:1px solid var(--line)}
.sv .hero .ph{position:absolute;inset:0;--a:#2b241e;--b:#0a0908;--lx:72%;--ly:20%;--li:.16}
.sv .hero .ph::after{content:"";position:absolute;inset:0;z-index:1;background:linear-gradient(90deg,rgba(var(--bg-rgb),.94) 0%,rgba(var(--bg-rgb),.72) 34%,rgba(var(--bg-rgb),.15) 70%),linear-gradient(0deg,rgba(var(--bg-rgb),.9) 0%,rgba(var(--bg-rgb),0) 45%)}
.sv .hero .ph .tag{top:20px;bottom:auto}
.sv .hgrid{position:relative;z-index:2;width:100%;max-width:1400px;margin:0 auto;padding:clamp(60px,8vw,120px) max(4vw,20px) clamp(48px,6vw,84px);display:grid;grid-template-columns:minmax(0,1fr) auto;gap:40px;align-items:end}
.sv .hero h1{font-size:clamp(42px,5.4vw,82px);margin:28px 0 30px;max-width:17ch}
.sv .hero p.lead{font-size:18px;color:var(--soft);max-width:44ch}
.sv .hero .cta{display:flex;flex-wrap:wrap;align-items:center;gap:22px 38px;margin-top:46px}
.sv .hside{width:340px;display:grid;gap:18px}
.sv .hnav{display:flex;align-items:center;justify-content:space-between;gap:12px}
.sv .hnav .cap{color:var(--soft);font-variant-numeric:tabular-nums;min-width:62px}
.sv .hnav .arrows{display:flex;gap:6px}
.sv .hnav .arrows button{width:44px;height:44px;border:1px solid var(--line2);background:rgba(var(--bg-rgb),.4);color:var(--ink);font:300 16px var(--sans);cursor:pointer;transition:border-color .4s,background .4s}
.sv .hnav .arrows button:hover{border-color:var(--brasslt);background:rgba(var(--bg-rgb),.7)}
.sv .hero .slot{inset:auto 6% auto auto;top:22%;width:min(380px,34%);padding:34px 26px;background:rgba(var(--bg-rgb),.35)}
@media(max-width:900px){.sv .hside{width:auto}
.sv .hero .slot{display:none}}
@media(max-width:520px){.sv .hnav .arrows{display:none}}
.sv .hcard{width:auto;padding:24px 26px 26px;background:rgba(var(--bg-rgb),.62);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border-top:2px solid var(--gold)}
.sv .hcard .cap{color:var(--brass);font-size:10px}
.sv .hcard b{display:block;font:500 30px/1.1 var(--serif);margin:12px 0 6px}
.sv .hcard span{color:var(--soft);font-size:14px}
@media(max-width:900px){.sv .hgrid{grid-template-columns:minmax(0,1fr)}
.sv .hero .ph::after{background:linear-gradient(0deg,rgba(var(--bg-rgb),.97) 0%,rgba(var(--bg-rgb),.8) 50%,rgba(var(--bg-rgb),.35) 100%)}}
.sv .ribbon{background:var(--bg);color:var(--soft);overflow:hidden;border-bottom:1px solid var(--line)}
.sv .track{display:flex;width:max-content;animation:mq 56s linear infinite}
.sv .track ul{display:flex;margin:0;padding:0;list-style:none}
.sv .track li{display:flex;align-items:center;gap:40px;padding:22px 0 22px 40px;font:400 10.5px var(--sans);letter-spacing:.3em;text-transform:uppercase;white-space:nowrap}
.sv .track li::after{content:"";width:4px;height:4px;background:var(--brass);transform:rotate(45deg)}
@keyframes mq{to{transform:translateX(-50%)}}
@media(prefers-reduced-motion:reduce){.sv .track{animation:none}}
.sv .shead{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:28px 60px;align-items:end;margin-bottom:clamp(52px,6vw,90px)}
.sv .shead h2{font-size:clamp(40px,4.8vw,68px);margin-top:24px}
.sv .shead>p{color:var(--soft);max-width:46ch;justify-self:end}
@media(max-width:820px){.sv .shead{grid-template-columns:minmax(0,1fr)}
.sv .shead>p{justify-self:start}}
.sv .areas{border-top:1px solid var(--line2)}
.sv .area{display:grid;grid-template-columns:90px minmax(0,1.1fr) minmax(0,1.3fr) 40px;gap:20px 40px;align-items:baseline;padding:38px 0 40px;border-bottom:1px solid var(--line);position:relative}
.sv .area::before{content:"";position:absolute;left:0;bottom:-1px;height:1px;width:100%;background:var(--brass);transform:scaleX(0);transform-origin:left;transition:transform .8s var(--ease)}
.sv .area:hover::before{transform:scaleX(1)}
.sv .area .n{font:500 20px var(--serif);color:var(--brass)}
.sv .area h3{font-size:clamp(28px,2.8vw,40px)}
.sv .area p{color:var(--soft)}
.sv .area .tags{display:block;margin-top:14px;color:var(--mute);font-size:10px}
.sv .area .ar{font:300 22px var(--sans);color:var(--brass);justify-self:end;transition:transform .5s var(--ease)}
.sv .area:hover .ar{transform:translateX(6px)}
@media(max-width:820px){.sv .area{grid-template-columns:48px minmax(0,1fr);gap:10px 14px;padding:30px 0}
.sv .area p{grid-column:2}
.sv .area .ar{display:none}}
.sv .split{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:clamp(40px,7vw,120px);align-items:center}
.sv .split .ph{aspect-ratio:4/5;--a:#2a231d;--b:#0c0a09;--lx:20%;--ly:10%;--li:.18}
.sv .split h2{font-size:clamp(40px,4.8vw,68px);margin:24px 0 34px}
.sv .split .body p{color:var(--soft);max-width:48ch}
.sv .split .body p+p{margin-top:18px}
.sv .sign{margin-top:42px;padding-top:26px;border-top:1px solid var(--line);display:flex;gap:18px;align-items:baseline;flex-wrap:wrap}
.sv .sign b{font:500 26px var(--serif)}
.sv .sign span{color:var(--mute)}
.sv .stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px;margin-top:46px}
.sv .stats div{border-top:1px solid var(--line2);padding-top:18px}
.sv .stats b{display:block;font:400 clamp(36px,3.6vw,50px)/1 var(--serif)}
.sv .stats span{display:block;color:var(--soft);font-size:14px;margin-top:10px;line-height:1.45}
@media(max-width:860px){.sv .split{grid-template-columns:minmax(0,1fr)}
.sv .split .ph{aspect-ratio:5/4}}
@media(max-width:560px){.sv .stats{grid-template-columns:minmax(0,1fr);gap:0}
.sv .stats div{display:grid;grid-template-columns:110px minmax(0,1fr);align-items:baseline;gap:16px;padding:16px 0;border-top:1px solid var(--line)}
.sv .stats b{font-size:34px}
.sv .stats span{margin-top:0}}
.sv .dark .shead>p{color:var(--soft)}
.sv .steps{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));border-top:1px solid var(--line2)}
.sv .step{padding:34px 30px 10px 0}
.sv .step+.step{padding-left:30px;border-left:1px solid var(--line)}
.sv .step .n{font:500 46px/1 var(--serif);color:var(--brass)}
.sv .step h3{font-size:26px;margin:28px 0 12px}
.sv .step p{color:var(--soft);font-size:15.5px}
@media(max-width:900px){.sv .steps{grid-template-columns:repeat(2,minmax(0,1fr))}
.sv .step:nth-child(3){padding-left:0;border-left:0}
.sv .step{padding-bottom:32px}}
@media(max-width:520px){.sv .steps{grid-template-columns:minmax(0,1fr)}
.sv .step+.step{padding-left:0;border-left:0;border-top:1px solid var(--line)}}
.sv .fees{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));margin-top:clamp(64px,8vw,110px);border:1px solid var(--line)}
.sv .fee{padding:44px 38px 46px}
.sv .fee+.fee{border-left:1px solid var(--line)}
.sv .fee .cap{color:var(--soft);font-size:10px}
.sv .fee .v{font:400 clamp(46px,4.6vw,64px)/1 var(--serif);margin:24px 0 6px}
.sv .fee .v small{font:500 19px var(--serif);color:var(--brass);margin-left:8px}
.sv .fee p{color:var(--soft);font-size:15px;margin-top:14px;max-width:30ch}
.sv .fee.hl{background:var(--s2);box-shadow:inset 0 2px 0 var(--gold)}
.sv .note{margin-top:22px;color:var(--mute);font-size:13px}
@media(max-width:860px){.sv .fees{grid-template-columns:minmax(0,1fr)}
.sv .fee+.fee{border-left:0;border-top:1px solid var(--line)}}
.sv .team{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(20px,2.6vw,40px)}
.sv .person .ph{aspect-ratio:4/5}
.sv .person .ph .slot b{font:500 84px/1 var(--serif);color:rgba(var(--ink-rgb),.1)}
.sv .person h3{font-size:30px;margin-top:28px}
.sv .person .role{color:var(--brass);margin-top:10px;font-size:10px}
.sv .person p{color:var(--soft);margin-top:14px;font-size:15.5px}
.sv .person .tags{margin-top:18px;padding-top:14px;border-top:1px solid var(--line);color:var(--mute);font-size:10px}
.sv .team-note{margin-top:32px;color:var(--mute);font-size:13px}
@media(max-width:860px){.sv .team{grid-template-columns:minmax(0,1fr)}
.sv .person{display:grid;grid-template-columns:minmax(0,.8fr) minmax(0,1fr);gap:24px;align-items:end}
.sv .person h3{margin-top:0}}
@media(max-width:520px){.sv .person{grid-template-columns:minmax(0,1fr)}
.sv .person h3{margin-top:22px}}
.sv .pgrid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:40px clamp(30px,5vw,80px)}
.sv .pgrid div{border-top:1px solid var(--line2);padding-top:28px}
.sv .pgrid h3{font-size:clamp(26px,2.4vw,34px);margin-bottom:16px}
.sv .pgrid p{color:var(--soft)}
@media(max-width:820px){.sv .pgrid{grid-template-columns:minmax(0,1fr)}}
.sv .faqg{display:grid;grid-template-columns:minmax(0,.85fr) minmax(0,1.15fr);gap:clamp(40px,6vw,110px)}
.sv .faqg h2{font-size:clamp(40px,4.8vw,68px);margin-top:24px}
.sv .faqg aside p{color:var(--soft);margin-top:26px;max-width:36ch}
.sv .faqg aside .link{margin-top:26px}
.sv details{border-bottom:1px solid var(--line)}
.sv details:first-of-type{border-top:1px solid var(--line2)}
.sv summary{list-style:none;cursor:pointer;display:flex;justify-content:space-between;align-items:center;gap:24px;padding:30px 0;font:400 clamp(20px,1.9vw,25px)/1.3 var(--serif);min-height:44px}
.sv summary::-webkit-details-marker{display:none}
.sv summary i{position:relative;flex:none;width:15px;height:15px}
.sv summary i::before,.sv summary i::after{content:"";position:absolute;left:0;top:50%;width:15px;height:1px;background:var(--brass);transition:transform .5s var(--ease)}
.sv summary i::after{transform:rotate(90deg)}
.sv details[open] summary i::after{transform:rotate(0)}
.sv details p{padding:0 48px 32px 0;color:var(--soft)}
@media(max-width:820px){.sv .faqg{grid-template-columns:minmax(0,1fr)}}
.sv .cgrid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:clamp(40px,7vw,120px)}
.sv .cgrid h2{font-size:clamp(40px,4.8vw,68px);margin:24px 0 26px}
.sv .cgrid .lead{color:var(--soft);max-width:42ch}
.sv .cgrid .ph{aspect-ratio:3/2;margin-top:46px;--a:#2e261f;--b:#0e0c0b;--lx:25%;--ly:0%;--li:.2;--ang:175deg}
.sv .info{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:30px;margin-top:42px}
.sv .info div{border-top:1px solid var(--line);padding-top:16px}
.sv .info .cap{color:var(--brass);font-size:10px}
.sv .info p{margin-top:8px;font-size:15.5px;line-height:1.55}
.sv .info p small{display:block;color:var(--mute);font-size:13px}
.sv form{background:var(--s2);padding:clamp(30px,4vw,56px);border:1px solid var(--line);align-self:start;position:sticky;top:110px}
.sv form h3{font-size:34px}
.sv form .fs{color:var(--soft);margin:12px 0 36px;font-size:15px}
.sv .fgrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:30px 26px}
.sv label{display:flex;flex-direction:column;gap:6px}
.sv label .cap{font-size:9.5px;color:var(--soft)}
.sv label.full{grid-column:1/-1}
.sv input,.sv select,.sv textarea{font:300 17px var(--sans);color:var(--ink);background:transparent;border:0;border-bottom:1px solid var(--line2);border-radius:0;padding:10px 0 12px;min-height:48px;width:100%;transition:border-color .35s;-webkit-appearance:none;appearance:none;color-scheme:dark}
.sv input::placeholder,.sv textarea::placeholder{color:var(--mute)}
.sv select{background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' fill='none' stroke='%238e99a4'%3E%3Cpath d='M1 1l5 5 5-5'/%3E%3C/svg%3E") right 4px center no-repeat}
.sv select option{background:var(--s2);color:var(--ink)}
.sv textarea{min-height:96px;resize:vertical}
.sv input:focus,.sv select:focus,.sv textarea:focus{outline:none;border-bottom-color:var(--brass)}
.sv form .btn{width:100%;margin-top:40px}
.sv form .small{margin-top:16px;color:var(--mute);font-size:12.5px;text-align:center}
@media(max-width:900px){.sv .cgrid{grid-template-columns:minmax(0,1fr)}
.sv form{position:static}}
@media(max-width:520px){.sv .fgrid,.sv .info{grid-template-columns:minmax(0,1fr)}}
.sv footer{background:#08090a;color:var(--soft);font-size:15px;border-top:1px solid var(--line)}
.sv .fcols{display:grid;grid-template-columns:minmax(0,1.4fr) repeat(3,minmax(0,1fr));gap:40px}
.sv footer .mark{align-items:flex-start}
.sv footer h4{margin:0 0 18px;color:var(--brass);font:400 10px var(--sans);letter-spacing:.3em;text-transform:uppercase}
.sv footer ul{list-style:none;margin:0;padding:0;display:grid;gap:9px}
.sv footer a{text-decoration:none;transition:color .3s}
.sv footer a:hover{color:var(--ink)}
.sv footer .about{margin-top:26px;max-width:34ch}
.sv .legal{margin-top:64px;padding-top:24px;border-top:1px solid var(--line);display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px 30px;font-size:12.5px;color:var(--mute)}
.sv .legal a{color:var(--soft);text-decoration:underline;text-decoration-color:var(--brass);text-underline-offset:4px}
@media(max-width:820px){.sv .fcols{grid-template-columns:repeat(2,minmax(0,1fr))}
.sv .fcols>div:first-child{grid-column:1/-1}}
.sv .float{position:fixed;right:max(20px,env(safe-area-inset-right,0px));bottom:max(20px,env(safe-area-inset-bottom,0px));z-index:40;height:52px;padding:0 22px 0 18px;border-radius:999px;background:rgba(18,17,16,.92);backdrop-filter:blur(10px);color:var(--ink);border:1px solid var(--line2);display:flex;align-items:center;gap:10px;cursor:pointer;font:400 10.5px var(--sans);letter-spacing:.24em;text-transform:uppercase;box-shadow:0 18px 40px -18px #000}
.sv .float svg{width:19px;height:19px;color:var(--brass)}
@media(max-width:520px){.sv .float span{display:none}
.sv .float{width:52px;padding:0;justify-content:center}}
.sv dialog{border:1px solid var(--line2);padding:0;max-width:min(460px,calc(100vw - 32px));background:var(--s2);color:var(--ink)}
.sv dialog::backdrop{background:rgba(0,0,0,.7);backdrop-filter:blur(4px)}
.sv .dlg{padding:46px 40px 38px}
.sv .dlg h3{font-size:32px;margin:18px 0 14px}
.sv .dlg p{color:var(--soft)}
.sv .dlg .btn{margin-top:30px}
.sv{
--gm-ease:cubic-bezier(.16,1,.3,1);      
--gm-ease-io:cubic-bezier(.65,0,.35,1);  
--gm-dur:1.15s;
--gm-fill:var(--brass,#8e99a4)}
.sv.gm [data-gm="up"]{transition:opacity var(--gm-dur) var(--gm-ease),transform var(--gm-dur) var(--gm-ease);transition-delay:var(--gm-d,0s)}
.sv.gm [data-gm="up"]:not(.gm-in){opacity:0;transform:translate3d(0,30px,0)}
.sv.gm [data-gm="fade"]{transition:opacity 1.4s var(--gm-ease);transition-delay:var(--gm-d,0s)}
.sv.gm [data-gm="fade"]:not(.gm-in){opacity:0}
.sv .gm-w{display:inline-block;overflow:hidden;vertical-align:top;padding-bottom:.08em;margin-bottom:-.08em}
.sv .gm-w>span{display:inline-block}
.sv.gm [data-gm="words"] .gm-w>span{transition:transform 1.25s var(--gm-ease),opacity 1.25s var(--gm-ease);transition-delay:calc(var(--gm-d,0s) + var(--gm-i,0) * 55ms)}
.sv.gm [data-gm="words"]:not(.gm-in) .gm-w>span{transform:translate3d(0,108%,0);opacity:0}
.sv.gm [data-gm="curtain"]{transition:clip-path 1.6s var(--gm-ease);transition-delay:var(--gm-d,0s)}
.sv.gm [data-gm="curtain"]:not(.gm-in){clip-path:inset(100% 0 0 0)}
.sv.gm [data-gm="curtain"] img{transition:transform 2.2s var(--gm-ease);transition-delay:var(--gm-d,0s)}
.sv.gm [data-gm="curtain"]:not(.gm-in) img{transform:scale(1.14)}
.sv.gm [data-gm="draw"]{position:relative;border-top-color:transparent!important}
.sv.gm [data-gm="draw"]::before{content:"";position:absolute;left:0;right:0;top:-1px;height:1px;background:var(--gm-line,var(--line2,rgba(220,226,232,.22)));transform-origin:left;transition:transform 1.6s var(--gm-ease);transition-delay:var(--gm-d,0s)}
.sv.gm [data-gm="draw"]:not(.gm-in)::before{transform:scaleX(0)}
.sv .btn{position:relative;overflow:hidden;isolation:isolate}
.sv .btn::before{content:"";position:absolute;inset:0;z-index:-1;background:var(--gm-fill);transform:scaleX(0);transform-origin:right;transition:transform .7s var(--gm-ease)}
.sv .btn:hover::before,.sv .btn:focus-visible::before{transform:scaleX(1);transform-origin:left}
.sv [data-gm-parallax] img{will-change:transform}
.sv .gm-slide:not(:first-of-type){opacity:0}
.sv.gm .gm-slide{opacity:0;visibility:hidden;transition:opacity 1.8s var(--gm-ease-io),visibility 0s linear 1.8s}
.sv.gm .gm-slide.is-on{opacity:1;visibility:visible;transition:opacity 1.8s var(--gm-ease-io),visibility 0s}
.sv .gm-slide img{transform:scale(1.09);transition:transform 9s cubic-bezier(.25,.1,.25,1)}
.sv .gm-slide.is-on img{transform:scale(1)}
.sv .gm-dots{display:flex;gap:10px;align-items:center}
.sv .gm-dot{position:relative;width:44px;height:44px;padding:0;border:0;background:none;cursor:pointer}
.sv .gm-dot::before{content:"";position:absolute;left:4px;right:4px;top:50%;height:1px;background:rgba(var(--ink-rgb),.28)}
.sv .gm-dot i{position:absolute;left:4px;right:4px;top:50%;height:1px;background:var(--ink,#eceeef);transform:scaleX(0);transform-origin:left}
.sv .gm-dot.is-on i{animation:gm-progress var(--gm-interval,7s) linear forwards}
.sv .gm-dot.was i{transform:scaleX(1)}
.sv .gm-paused .gm-dot.is-on i{animation-play-state:paused}
@keyframes gm-progress{to{transform:scaleX(1)}}
@media (prefers-reduced-motion:reduce){.sv.gm [data-gm]:not(.gm-in),.sv.gm [data-gm] .gm-w>span{opacity:1!important;transform:none!important;clip-path:none!important}
.sv.gm [data-gm],.sv.gm [data-gm] *,.sv .gm-slide,.sv .gm-slide img,.sv .btn::before{transition:none!important}
.sv.gm [data-gm="draw"]::before{transform:none!important}
.sv .gm-slide img{transform:none!important}
.sv .gm-dot.is-on i{animation:none;transform:scaleX(1)}}
.sv.marca figure.ph{background:radial-gradient(110% 80% at 72% 20%,color-mix(in srgb,var(--gold) 34%,transparent),transparent 64%),linear-gradient(150deg,color-mix(in srgb,var(--gold) 13%,#0b0b0b),#0a0a0a)}
.sv.marca .ph .slot{border-color:color-mix(in srgb,var(--gold) 30%,transparent)}
.sv.marca .hcard,.sv.marca .fee.hl{border-color:var(--gold)}
.sv .gm-slide.gm-on-single{opacity:1;visibility:visible}
/* Temas de la página (el carbón es el de arriba): solo cambian variables, así cada regla de arriba sigue valiendo. */
.sv[data-tema=marfil]{--bg:#f6f2ea;--s1:#efe9dd;--s2:#e8e1d2;--line:rgba(38,32,26,.12);--line2:rgba(38,32,26,.26);--ink:#26201a;--soft:#5a5046;--mute:#7a6f63;--bg-rgb:246,242,234;--ink-rgb:38,32,26;--brasslt:#6b7480;--demo-bg:#e8e1d2;--ph-a:#e3dccd;--ph-b:#d3c9b5;color-scheme:light}
.sv[data-tema=medianoche]{--bg:#0a1220;--s1:#0f1a2d;--s2:#15233a;--line:rgba(200,215,240,.11);--line2:rgba(200,215,240,.24);--ink:#e9eef7;--soft:#a3afc2;--mute:#6f7d93;--bg-rgb:10,18,32;--ink-rgb:233,238,247;--demo-bg:#060c17;--ph-a:#16233a;--ph-b:#080e1a}
.sv[data-tema=marfil] .ph,.sv[data-tema=marfil] .hero .ph,.sv[data-tema=marfil] .cgrid .ph{--a:#e3dccd!important;--b:#d3c9b5!important}
.sv[data-tema=medianoche] .ph,.sv[data-tema=medianoche] .hero .ph,.sv[data-tema=medianoche] .cgrid .ph{--a:#16233a!important;--b:#080e1a!important}
.sv[data-tema=marfil] .ph .slot{border-color:rgba(38,32,26,.2)}
.sv[data-tema=marfil] .ph .beam{display:none}
.sv[data-tema=marfil] .float{color:#eceeef;border-color:rgba(236,238,239,.22)}
.sv[data-tema=marfil] .btn.solid{color:#f6f2ea}
.sv[data-tema=marfil].marca figure.ph{background:radial-gradient(110% 80% at 72% 20%,color-mix(in srgb,var(--gold) 30%,transparent),transparent 64%),linear-gradient(150deg,color-mix(in srgb,var(--gold) 14%,#f6f2ea),#e8e1d2)}
.sv[data-tema=medianoche].marca figure.ph{background:radial-gradient(110% 80% at 72% 20%,color-mix(in srgb,var(--gold) 34%,transparent),transparent 64%),linear-gradient(150deg,color-mix(in srgb,var(--gold) 13%,#070d19),#060b15)}
`
