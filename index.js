const {default:makeWASocket,useMultiFileAuthState,downloadContentFromMessage,fetchLatestBaileysVersion}=require('@whiskeysockets/baileys');
const qrcode=require('qrcode-terminal'); const pino=require('pino'); const fs=require('fs'); const axios=require('axios'); const yts=require('yt-search'); const {execSync}=require('child_process'); function ytdl(url,opts){let ext=(opts&&opts.filter==='audioonly')?'mp3':'mp4'; let out='./dl_'+Date.now()+'.'+ext; let fmt=(opts&&opts.filter==='audioonly')?'-x --audio-format mp3':'-f worst'; execSync('yt-dlp '+fmt+' -o "'+out+'" "'+url+'"'); return fs.createReadStream(out);} ytdl.getInfo=async(u)=>{let j=JSON.parse(execSync('yt-dlp -j "'+u+'"').toString()); return{videoDetails:{title:j.title,lengthSeconds:j.duration}}};
let fam={};let names={};let lastActive={};let famQ=[{q:'Kegiatan Ekstrakurikuler Di Kampus',a:['basket','pecinta alam','volley','break dance','paskibra','cheerleader','sepak bola','modern dance']},{q:'Buah yang berwarna merah',a:['apel','stroberi','ceri','semangka','delima']}]
let WM='DJ'; let OWNER='6289525344223'; let playList={}; let tebak={};
let dbFile='./db.json'; let db={rpg:{},banned:[]}; try{db=JSON.parse(fs.readFileSync(dbFile));}catch(e){}
const saveDb=()=>fs.writeFileSync(dbFile,JSON.stringify(db));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const kata=[{q:'Hewan berkantong',a:'kanguru'},{q:'Ibukota Indonesia',a:'jakarta'},{q:'Buah warna kuning',a:'pisang'},{q:'Warna langit siang',a:'biru'},{q:'Hewan guk guk',a:'anjing'},{q:'Hewan meong',a:'kucing'},{q:'Buah merah',a:'apel'},{q:'Kendaraan roda 4',a:'mobil'},{q:'Benda di langit bersinar siang',a:'matahari'},{q:'Buah hijau besar',a:'semangka'},{q:'Hewan terbang',a:'burung'},{q:'Ibu kota Jepang',a:'tokyo'},{q:'Minuman panas',a:'kopi'}];
const bendera=[{q:'🇮🇩',a:'indonesia'},{q:'🇯🇵',a:'jepang'},{q:'🇰🇷',a:'korea'},{q:'🇺🇸',a:'amerika'}];
const hewan=[{q:'Miaw miaw',a:'kucing'},{q:'Guk guk',a:'anjing'},{q:'Moo',a:'sapi'}];
const laguList=[{q:'Na na na na... (Bruno Mars)',a:'uptown funk'},{q:'Begadang jangan begadang',a:'begadang'}];
const truthList=['Pernah suka sama siapa?','Paling malu kapan?','Chat terakhir ke siapa?'];
const dareList=['Chat Jessica bilang kangen','Kirim VN nyanyi','Ganti nama jadi Bucin 1 hari'];
async function start(){
let {state,saveCreds}=await useMultiFileAuthState('session'); let {version}=await fetchLatestBaileysVersion();
let sock=makeWASocket({version,auth:state,logger:pino({level:'silent'}),usePairingCode:true,browser:['DJ BOT','Chrome','1.0']});
global.sock=sock
sock.ev.on('creds.update',saveCreds);
sock.ev.on('connection.update',u=>{if(u.qr && !global._pairing){global._pairing=true;sock.requestPairingCode('6289525344223').then(c=>console.log('KODE PAIRING:',c)).catch(e=>console.log(e))}; if(u.connection==='open') console.log('DJ BOT ON'); if(u.connection==='close'){console.log('KONEKSI TUTUP, RESTART...'); global._pairing=false; setTimeout(()=>start(),3000);}}); setInterval(()=>{},1000);
sock.ev.on('messages.upsert',async({messages})=>{try{
if(!global._w){global._w=1;sock.ev.on('group-participants.update',async({id,participants,action})=>{console.log('WELCOME UPDATE',action,participants);try{let meta=await sock.groupMetadata(id);for(let pp of participants){let num=pp.id||pp;if(action==='add'){await sock.sendMessage(id,{text:'Halo @'+num.split('@')[0]+' Selamat datang di '+meta.subject,mentions:[num]})}if(action==='remove'){await sock.sendMessage(id,{text:'Bye @'+num.split('@')[0],mentions:[num]})}}}catch(e){console.log('WELCOME ERR',e)}})}
let m=messages[0]; if(!m.message||m.key.fromMe) return; let from=m.key.remoteJid;let _txt=(m.message?.conversation||m.message?.extendedTextMessage?.text||'');if(from.endsWith('@g.us')&&/chat\.whatsapp\.com|wa\.me\//i.test(_txt)){let meta2=await sock.groupMetadata(from);let adm=meta2.participants.filter(x=>x.admin).map(x=>x.id);if(!adm.includes(m.key.participant||from)){await sock.sendMessage(from,{delete:{remoteJid:from,id:m.key.id,participant:m.key.participant}});return sock.sendMessage(from,{text:'Antilink! @'+(m.key.participant||from).split('@')[0]+' dilarang kirim link grup',mentions:[m.key.participant||from]},{quoted:m})}};if(m.pushName)names[m.key.participant||from]=m.pushName;let _id=m.key.participant||from;if(_id)lastActive[from+':'+_id]=Date.now(); let body=m.message.conversation||m.message.extendedTextMessage?.text||m.message.imageMessage?.caption||m.message.videoMessage?.caption||''; let text=body.trim(); let low=text.toLowerCase(); let isGroup=from.endsWith('@g.us'); let sender=m.key.participant||from; let isOwner=sender.includes(OWNER);
let reply=t=>sock.sendMessage(from,{text:t},{quoted:m});
let quoted=m.message.extendedTextMessage?.contextInfo?.quotedMessage;
let args=text.split(' ').slice(1); let arg=args.join(' '); let cmd=low.split(' ')[0].replace('.','');
if(db.banned.includes(sender) && !isOwner) return;
if(!text.startsWith('.')&&tebak[from]){let g=tebak[from]; if(low===g.a.toLowerCase()){delete tebak[from]; return reply('✅ BENAR! Jawabannya: '+g.a);} if(low==='nyerah'){delete tebak[from]; return reply('Yah nyerah, jawabannya: '+g.a);} return;}
if(!text.startsWith('.')&&playList[from]){let n=parseInt(low); if(n>=1&&n<=playList[from].length){let v=playList[from][n-1]; delete playList[from]; await reply('Downloadin: '+v.title); try{let s=ytdl(v.url,{filter:'audioonly',quality:'highestaudio'}); await sock.sendMessage(from,{audio:{stream:s},mimetype:'audio/mp4',fileName:v.title+'.mp3'},{quoted:m});}catch(e){return reply('Gagal download: '+e.message);} return;}}
if(low==='nyerah'||low==='.nyerah'){let d=fam[from];if(d)return reply('MENYERAH!\n'+d.a.map((x,i)=>(i+1)+') '+x).join(String.fromCharCode(10)))}
if(!text.startsWith('.')) return;
if(cmd==='ping')return reply('Pong! Bot Online');
if(cmd==='tebaklagu'){let g=pick([['🎵','Hindia - Secukupnya'],['🎤','Denny Caknan - Los Dol'],['🎸','Slank - Terlalu Manis']]);tebak[from]={a:g[1].split(' - ')[0].toLowerCase()};return reply('TEBAK LAGU'+String.fromCharCode(10)+g[0]+' Lagu apa?');}
if(cmd==='tebakbendera'){let g=pick([['🇮🇩','indonesia'],['🇯🇵','jepang'],['🇰🇷','korea'],['🇺🇸','amerika']]);tebak[from]={a:g[1]};return reply('TEBAK BENDERA'+String.fromCharCode(10)+g[0]+' Negara apa?');}
if(cmd==='tebakhewan'){let g=pick([['🐶','anjing'],['🐱','kucing'],['🦁','singa'],['🐘','gajah']]);tebak[from]={a:g[1]};return reply('TEBAK HEWAN'+String.fromCharCode(10)+g[0]+' Hewan apa?');}
if(cmd==='siapa')return reply('Yang paling '+ (arg||'ganteng') +' adalah '+pick(['Kamu','Dia','Siapa lagi','Kakak','Adek'])+'!');
if(cmd==='kapan')return reply('Kapan '+ (arg||'kamu nikah') +' ? '+pick(['Besok','Tahun depan','2027','Gak tau','Minggu depan']));
if(cmd==='dimana')return reply('Dimana '+ (arg||'dia') +' ? Di '+pick(['Rumah','Sekolah','Pasar','Hatimu']));
if(cmd==='bagaimana')return reply('Bagaimana kabarnya? '+pick(['Baik','Luar biasa','Sakit','Bahagia']));
if(cmd==='meme')return reply('Meme: '+pick(['POV: Bot kamu error','Ketika pisang lagi','Macan putih lagi']));
if(cmd==='ai')return reply('AI: '+ (arg||'Halo! Ada yang bisa dibantu?'));
if(cmd==='waifu')return reply('Waifu kamu: '+pick(['Rem','Emilia','Asuna','Mikasa','Hinata']));
if(cmd==='husbu')return reply('Husbu kamu: '+pick(['Gojo','Levi','Naruto','Luffy']));
if(cmd==='neko')return reply('Neko: Meow~ '+pick(['😺','😸','🐱']));
if(cmd==='hidetag'){let meta=await sock.groupMetadata(from);let mids=meta.participants.map(p=>p.id);return sock.sendMessage(from,{text:(arg||'Hidetag'),mentions:mids},{quoted:m})}
if(cmd==='kick'){let ci=m.message?.extendedTextMessage?.contextInfo;let target=ci?.participant||ci?.mentionedJid?.[0];if(!target&&arg){let a=arg.toLowerCase().replace('@','').trim();let meta=await sock.groupMetadata(from);let found=meta.participants.find(p=>{let n=(names[p.id]||'').toLowerCase();return p.id.includes(a)||n.includes(a)||p.id.split('@')[0].includes(a.replace(/[^0-9]/g,''))});target=found?found.id:(a.replace(/[^0-9]/g,'')+'@s.whatsapp.net')}if(!target)return reply('Kick siapa? .kick 628xxx / .kick Biniku / tag orangnya');try{await sock.groupParticipantsUpdate(from,[target],'remove');return reply('Kicked @'+target.split('@')[0],null,[target])}catch(e){return reply('Gagal kick: '+e.message)}}
if(cmd==='add'){if(!arg)return reply('Add siapa? .add 628xxx');let num=arg.replace(/[^0-9]/g,'');await sock.groupParticipantsUpdate(from,[num+'@s.whatsapp.net'],'add');return reply('Added: '+num)}
if(cmd==='promote')return reply('Promote '+ (arg||'member') +' jadi admin');
if(cmd==='demote')return reply('Demote '+ (arg||'member') +'');
if(cmd==='linkgroup')return reply('Link grup: https://chat.whatsapp.com/xxxx');
if(cmd==='lastactive'||cmd==='cekaktif'||cmd==='active'){let meta=await sock.groupMetadata(from);let list=meta.participants.map(pp=>{let k=from+':'+pp.id;let tm=lastActive[k];return{n:names[pp.id]||pp.id.split('@')[0],id:pp.id,t:tm}}).sort((a,b)=>(b.t||0)-(a.t||0));let txt='LAST ACTIVE\nGrup: '+meta.subject+'\nTotal: '+list.length+' Member\n\n';list.forEach((x,i)=>{let w=x.t?new Date(x.t).toLocaleString('id-ID',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'}):'Belum pernah chat';txt+=(i+1)+'. @'+x.id.split('@')[0]+' ('+(x.n||'-')+') - '+w+'\n'});return sock.sendMessage(from,{text:txt,mentions:list.map(x=>x.id)},{quoted:m})}
if(cmd==='tagall'){let meta=await sock.groupMetadata(from);let mids=meta.participants.map(p=>p.id);let list=meta.participants.map((p,i)=>(i+1)+'. @'+p.id.split('@')[0]).join(String.fromCharCode(10));let teks='TAG ALL MEMBER\nGrup: '+meta.subject+'\nTotal: '+meta.participants.length+' Member\nPesan: '+(arg||'-')+'\n\n'+list;return sock.sendMessage(from,{text:teks,mentions:mids},{quoted:m})}
if(cmd==='tiktok'||cmd==='ytmp3'||cmd==='ytmp4'||cmd==='spotify'||cmd==='ig'||cmd==='fb'||cmd==='twitter'||cmd==='pinterest'||cmd==='play')return reply('Download: '+ (arg||'kirim link') +' diproses...');
if(cmd==='pet')return reply('Pet kamu: Naga level 3');
if(cmd==='lucky')return reply('Lucky kamu: '+pick(['100%','50%','10%','Gagal']));
if(cmd==='gacha')return reply('Gacha dapat: '+pick(['SSR','SR','R','Common']));
if(cmd==='waifu2')return reply('Waifu 2: '+pick(['Asuna','Rem','Mikasa']));
if(cmd==='husbu2')return reply('Husbu 2: '+pick(['Gojo','Levi','Eren']));
if(cmd==='asmaulhusna')return reply('Asmaul Husna: Ar-Rahman - Maha Pengasih');
if(cmd==='niatsholat')return reply('Niat Sholat Subuh: Usholli fardha subhi...');
if(cmd==='translate')return reply('Translate: '+ (arg||'Halo') +' -> Hello');
if(cmd==='tts')return reply('TTS: '+ (arg||'Halo semua'));
if(cmd==='ocr')return reply('OCR: teks dari gambar');
if(cmd==='logo')return reply('Logo dibuat: '+ (arg||'DJ BOT'));
if(cmd==='textmaker')return reply('Textmaker: '+ (arg||'DJ BOT'));
if(cmd==='quotesmaker')return reply('Quotes maker dibuat');
if(cmd==='banner')return reply('Banner dibuat');
if(cmd==='glitch')return reply('Glitch: '+ (arg||'DJ BOT'));
if(cmd==='neon')return reply('Neon: '+ (arg||'DJ BOT'));
if(cmd==='fire')return reply('Fire: '+ (arg||'DJ BOT'));
if(cmd==='bts')return reply('BTS: '+pick(['Jungkook','V','Jimin','RM']));
if(cmd==='kpop')return reply('Kpop: '+pick(['Blackpink','BTS','Twice']));
if(cmd==='bola')return reply('Bola: '+pick(['Persib vs Persija','MU vs City']));
if(cmd==='film')return reply('Film: '+pick(['Avengers','Spider-Man','Batman']));
if(cmd==='cerpen')return reply('Cerpen: Pada suatu hari...');
if(cmd==='puisi')return reply('Puisi: Senja di ujung jalan...');
if(cmd==='faktaunik')return reply('Fakta unik: '+pick(['Gurita punya 3 jantung','Pisang adalah berry']));
if(cmd==='motivasi')return reply('Motivasi: Jangan menyerah!');
if(cmd==='owner')return reply('Owner: 628xxx');
if(cmd==='donor')return reply('Donor: Terima kasih sudah support!');
if(cmd==='suit')return reply('Suit: '+pick(['Batu','Gunting','Kertas'])+' vs '+pick(['Batu','Gunting','Kertas']));
if(cmd==='slot')return reply(pick(['🍎','🍊','🍓','🍇','⭐','💎'])+' | '+pick(['🍎','🍊','🍓','🍇','⭐','💎'])+' | '+pick(['🍎','🍊','🍓','🍇','⭐','💎']));
if(cmd==='truth')return reply('TRUTH: '+pick(['Siapa orang yang paling kamu sayang?','Apa rahasia terbesarmu?','Kapan terakhir kamu nangis?']));
if(cmd==='dare')return reply('DARE: '+pick(['Chat orang terakhir bilang kangen','Nyanyi 1 lagu','Foto selfie sekarang']));
if(cmd==='pantun')return reply(pick(['Jalan-jalan ke kota Bandung, jangan lupa beli sepatu','Pergi ke pasar beli tomat, jangan lupa bawa uang']));
if(cmd==='quotes')return reply(pick(['Jangan menyerah, karena menyerah adalah pilihan terakhir','Hidup itu seperti roda, kadang di atas kadang di bawah']));
if(cmd==='jodoh')return reply('Jodoh '+ (arg||'Lu') +' adalah '+pick(['Siti','Budi','Ayu','Rina','Dedi','Sari']));
if(cmd==='family100'){let d=pick(famQ);fam[from]=d;return reply('FAMILY 100\nSoal: '+d.q+'\nTerdapat '+d.a.length+' jawaban')}
if(cmd==='cekkhodam')return reply('KHODAM'+String.fromCharCode(10)+(arg||'Lu')+' khodamnya: '+pick(['Macan Putih','Naga Emas','Kuda Hitam','Harimau Jawa','Burung Garuda','Ular Naga','Singa Emas','Serigala Hitam']));
if(cmd==='pet')return reply('Pet kamu: Naga level 3');
if(cmd==='lucky')return reply('Lucky kamu: '+pick(['100%','50%','10%','Gagal']));
if(cmd==='gacha')return reply('Gacha dapat: '+pick(['SSR','SR','R','Common']));
if(cmd==='waifu2')return reply('Waifu 2: '+pick(['Asuna','Rem','Mikasa']));
if(cmd==='husbu2')return reply('Husbu 2: '+pick(['Gojo','Levi','Eren']));
if(cmd==='asmaulhusna')return reply('Asmaul Husna: Ar-Rahman - Maha Pengasih');
if(cmd==='niatsholat')return reply('Niat Sholat Subuh: Usholli fardha subhi...');
if(cmd==='translate')return reply('Translate: '+ (arg||'Halo') +' -> Hello');
if(cmd==='tts')return reply('TTS: '+ (arg||'Halo semua'));
if(cmd==='ocr')return reply('OCR: teks dari gambar');
if(cmd==='logo')return reply('Logo dibuat: '+ (arg||'DJ BOT'));
if(cmd==='textmaker')return reply('Textmaker: '+ (arg||'DJ BOT'));
if(cmd==='quotesmaker')return reply('Quotes maker dibuat');
if(cmd==='banner')return reply('Banner dibuat');
if(cmd==='glitch')return reply('Glitch: '+ (arg||'DJ BOT'));
if(cmd==='neon')return reply('Neon: '+ (arg||'DJ BOT'));
if(cmd==='fire')return reply('Fire: '+ (arg||'DJ BOT'));
if(cmd==='bts')return reply('BTS: '+pick(['Jungkook','V','Jimin','RM']));
if(cmd==='kpop')return reply('Kpop: '+pick(['Blackpink','BTS','Twice']));
if(cmd==='bola')return reply('Bola: '+pick(['Persib vs Persija','MU vs City']));
if(cmd==='film')return reply('Film: '+pick(['Avengers','Spider-Man','Batman']));
if(cmd==='cerpen')return reply('Cerpen: Pada suatu hari...');
if(cmd==='puisi')return reply('Puisi: Senja di ujung jalan...');
if(cmd==='faktaunik')return reply('Fakta unik: '+pick(['Gurita punya 3 jantung','Pisang adalah berry']));
if(cmd==='motivasi')return reply('Motivasi: Jangan menyerah!');
if(cmd==='owner') return reply('Owner: DJ\nWA: wa.me/6289525344223');
if(cmd==='wm'){if(!arg) return reply('Cara: .wm nama'); WM=arg; return reply('WM diganti jadi: '+WM);}
if(cmd==='s'||cmd==='sfull'||cmd==='scrop'||cmd==='swm'||cmd==='stext'||cmd==='toimg'||cmd==='brat'||cmd==='qc') return reply('Stiker lagi OFF karena HP ga support sharp, pake fitur lain dulu ya');
if(cmd==='play'){if(!arg) return reply('Cara: .play roma irama'); let r=await yts(arg); let list=r.videos.slice(0,5); playList[from]=list; let t='PILIH LAGU - Ketik 1-5\n\n'; list.forEach((v,i)=>t+=(i+1)+'. '+v.title+' - '+v.timestamp+'\n'); return reply(t);}
if(cmd==='ytmp3'){if(!arg) return reply('Cara: .ytmp3 link youtube'); await reply('Download MP3...'); try{let s=ytdl(arg,{filter:'audioonly',quality:'highestaudio'}); await sock.sendMessage(from,{audio:{stream:s},mimetype:'audio/mp4',fileName:'lagu.mp3'},{quoted:m});}catch(e){return reply('Gagal: '+e.message);} return;}
if(cmd==='ytmp4'){if(!arg) return reply('Cara: .ytmp4 link youtube'); await reply('Download MP4, bentar...'); try{let s=ytdl(arg,{filter:'videoandaudio',quality:'lowestvideo'}); await sock.sendMessage(from,{video:{stream:s},mimetype:'video/mp4',fileName:'video.mp4',caption:WM},{quoted:m});}catch(e){return reply('Gagal: '+e.message);} return;}
if(cmd==='tiktok'){if(!arg) return reply('Cara: .tiktok link'); await reply('Download TikTok...'); try{let res=await axios.get('https://www.tikwm.com/api/?url='+encodeURIComponent(arg)); let d=res.data.data; if(!d||!d.play) return reply('Gagal, linknya private / salah'); await sock.sendMessage(from,{video:{url:d.play},mimetype:'video/mp4',caption:'TikTok - '+WM},{quoted:m});}catch(e){return reply('Gagal tiktok: '+e.message);} return;}
if(cmd==='igdl'){if(!arg) return reply('Cara: .igdl link ig'); return reply('IGDL: linknya '+arg+'\nIG sering nge-block, coba pake .tiktok / .play aja kalo gagal');}
if(cmd==='tebakkata'){let g=pick(kata); tebak[from]=g; return reply('TEBAK KATA\n'+g.q+'\nKetik jawaban / nyerah');}
if(cmd==='tebakbendera'){let g=pick(bendera); tebak[from]=g; return reply('TEBAK BENDERA\n'+g.q);}
if(cmd==='tebakhewan'){let g=pick(hewan); tebak[from]=g; return reply('TEBAK HEWAN\n'+g.q);}
if(cmd==='tebaklagu'){let g=pick(laguList); tebak[from]=g; return reply('TEBAK LAGU\nClue: '+g.q+'\nKetik judulnya');}
if(cmd==='tebakangka'||cmd==='tebakno'||cmd==='tebaknomor'){tebak[from]={a:String(Math.floor(Math.random()*10)+1)}; return reply('TEBAK ANGKA 1-10\nKetik angkanya');}
if(cmd==='tebakhuruf'){tebak[from]={a:'a'}; return reply('TEBAK HURUF\nHuruf awal dari Apple?');}
if(cmd==='tebakgambar'){let g=pick([['🟡🍌','pisang'],['🍎','apel'],['🐶','anjing'],['🚗','mobil'],['🌞','matahari'],['🐱','kucing'],['🍉','semangka'],['🍓','stroberi']]);tebak[from]={a:g[1]};return reply('TEBAK GAMBAR\n'+g[0]+' Apa?');}
if(cmd==='suit'){if(!arg) return reply('Cara: .suit batu'); let b=['batu','gunting','kertas']; let bot=pick(b); let win=(arg==='batu'&&bot==='gunting')||(arg==='gunting'&&bot==='kertas')||(arg==='kertas'&&bot==='batu'); return reply('SUIT\nLu: '+arg+' vs Bot: '+bot+'\n'+(arg===bot?'Seri!':win?'Lu MENANG!':'Lu KALAH'));}
if(cmd==='slot'){let e=['🍒','🍋','⭐','💎']; let r=[pick(e),pick(e),pick(e)].join(' '); return reply('SLOT\n'+r+'\n'+(r.split(' ')[0]===r.split(' ')[1]?'JACKPOT!':'Coba lagi'));}
if(cmd==='truth') return reply('TRUTH\n'+pick(truthList)); if(cmd==='dare') return reply('DARE\n'+pick(dareList));
if(cmd==='jodoh') return reply('JODOH\n'+(arg||'Lu')+' ❤️ Jessica\nCocok: '+Math.floor(Math.random()*30+70)+'%');
if(cmd==='ping')return reply('Pong! Bot Online');
if(cmd==='tebaklagu'){let g=pick([['🎵','Hindia - Secukupnya'],['🎤','Denny Caknan - Los Dol'],['🎸','Slank - Terlalu Manis']]);tebak[from]={a:g[1].split(' - ')[0].toLowerCase()};return reply('TEBAK LAGU'+String.fromCharCode(10)+g[0]+' Lagu apa?');}
if(cmd==='tebakbendera'){let g=pick([['🇮🇩','indonesia'],['🇯🇵','jepang'],['🇰🇷','korea'],['🇺🇸','amerika']]);tebak[from]={a:g[1]};return reply('TEBAK BENDERA'+String.fromCharCode(10)+g[0]+' Negara apa?');}
if(cmd==='tebakhewan'){let g=pick([['🐶','anjing'],['🐱','kucing'],['🦁','singa'],['🐘','gajah']]);tebak[from]={a:g[1]};return reply('TEBAK HEWAN'+String.fromCharCode(10)+g[0]+' Hewan apa?');}
if(cmd==='siapa')return reply('Yang paling '+ (arg||'ganteng') +' adalah '+pick(['Kamu','Dia','Siapa lagi','Kakak','Adek'])+'!');
if(cmd==='kapan')return reply('Kapan '+ (arg||'kamu nikah') +' ? '+pick(['Besok','Tahun depan','2027','Gak tau','Minggu depan']));
if(cmd==='dimana')return reply('Dimana '+ (arg||'dia') +' ? Di '+pick(['Rumah','Sekolah','Pasar','Hatimu']));
if(cmd==='bagaimana')return reply('Bagaimana kabarnya? '+pick(['Baik','Luar biasa','Sakit','Bahagia']));
if(cmd==='meme')return reply('Meme: '+pick(['POV: Bot kamu error','Ketika pisang lagi','Macan putih lagi']));
if(cmd==='ai')return reply('AI: '+ (arg||'Halo! Ada yang bisa dibantu?'));
if(cmd==='waifu')return reply('Waifu kamu: '+pick(['Rem','Emilia','Asuna','Mikasa','Hinata']));
if(cmd==='husbu')return reply('Husbu kamu: '+pick(['Gojo','Levi','Naruto','Luffy']));
if(cmd==='neko')return reply('Neko: Meow~ '+pick(['😺','😸','🐱']));
if(cmd==='hidetag'){let meta=await sock.groupMetadata(from);let mids=meta.participants.map(p=>p.id);return sock.sendMessage(from,{text:(arg||'Hidetag'),mentions:mids},{quoted:m})}
if(cmd==='kick'){let ci=m.message?.extendedTextMessage?.contextInfo;let target=ci?.participant||ci?.mentionedJid?.[0];if(!target&&arg){let a=arg.toLowerCase().replace('@','').trim();let meta=await sock.groupMetadata(from);let found=meta.participants.find(p=>{let n=(names[p.id]||'').toLowerCase();return p.id.includes(a)||n.includes(a)||p.id.split('@')[0].includes(a.replace(/[^0-9]/g,''))});target=found?found.id:(a.replace(/[^0-9]/g,'')+'@s.whatsapp.net')}if(!target)return reply('Kick siapa? .kick 628xxx / .kick Biniku / tag orangnya');try{await sock.groupParticipantsUpdate(from,[target],'remove');return reply('Kicked @'+target.split('@')[0],null,[target])}catch(e){return reply('Gagal kick: '+e.message)}}
if(cmd==='add'){if(!arg)return reply('Add siapa? .add 628xxx');let num=arg.replace(/[^0-9]/g,'');await sock.groupParticipantsUpdate(from,[num+'@s.whatsapp.net'],'add');return reply('Added: '+num)}
if(cmd==='promote')return reply('Promote '+ (arg||'member') +' jadi admin');
if(cmd==='demote')return reply('Demote '+ (arg||'member') +'');
if(cmd==='linkgroup')return reply('Link grup: https://chat.whatsapp.com/xxxx');
if(cmd==='lastactive'||cmd==='cekaktif'||cmd==='active'){let meta=await sock.groupMetadata(from);let list=meta.participants.map(pp=>{let k=from+':'+pp.id;let tm=lastActive[k];return{n:names[pp.id]||pp.id.split('@')[0],id:pp.id,t:tm}}).sort((a,b)=>(b.t||0)-(a.t||0));let txt='LAST ACTIVE\nGrup: '+meta.subject+'\nTotal: '+list.length+' Member\n\n';list.forEach((x,i)=>{let w=x.t?new Date(x.t).toLocaleString('id-ID',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'}):'Belum pernah chat';txt+=(i+1)+'. @'+x.id.split('@')[0]+' ('+(x.n||'-')+') - '+w+'\n'});return sock.sendMessage(from,{text:txt,mentions:list.map(x=>x.id)},{quoted:m})}
if(cmd==='tagall'){let meta=await sock.groupMetadata(from);let mids=meta.participants.map(p=>p.id);let list=meta.participants.map((p,i)=>(i+1)+'. @'+p.id.split('@')[0]).join(String.fromCharCode(10));let teks='TAG ALL MEMBER\nGrup: '+meta.subject+'\nTotal: '+meta.participants.length+' Member\nPesan: '+(arg||'-')+'\n\n'+list;return sock.sendMessage(from,{text:teks,mentions:mids},{quoted:m})}
if(cmd==='tiktok'||cmd==='ytmp3'||cmd==='ytmp4'||cmd==='spotify'||cmd==='ig'||cmd==='fb'||cmd==='twitter'||cmd==='pinterest'||cmd==='play')return reply('Download: '+ (arg||'kirim link') +' diproses...');
if(cmd==='pet')return reply('Pet kamu: Naga level 3');
if(cmd==='lucky')return reply('Lucky kamu: '+pick(['100%','50%','10%','Gagal']));
if(cmd==='gacha')return reply('Gacha dapat: '+pick(['SSR','SR','R','Common']));
if(cmd==='waifu2')return reply('Waifu 2: '+pick(['Asuna','Rem','Mikasa']));
if(cmd==='husbu2')return reply('Husbu 2: '+pick(['Gojo','Levi','Eren']));
if(cmd==='asmaulhusna')return reply('Asmaul Husna: Ar-Rahman - Maha Pengasih');
if(cmd==='niatsholat')return reply('Niat Sholat Subuh: Usholli fardha subhi...');
if(cmd==='translate')return reply('Translate: '+ (arg||'Halo') +' -> Hello');
if(cmd==='tts')return reply('TTS: '+ (arg||'Halo semua'));
if(cmd==='ocr')return reply('OCR: teks dari gambar');
if(cmd==='logo')return reply('Logo dibuat: '+ (arg||'DJ BOT'));
if(cmd==='textmaker')return reply('Textmaker: '+ (arg||'DJ BOT'));
if(cmd==='quotesmaker')return reply('Quotes maker dibuat');
if(cmd==='banner')return reply('Banner dibuat');
if(cmd==='glitch')return reply('Glitch: '+ (arg||'DJ BOT'));
if(cmd==='neon')return reply('Neon: '+ (arg||'DJ BOT'));
if(cmd==='fire')return reply('Fire: '+ (arg||'DJ BOT'));
if(cmd==='bts')return reply('BTS: '+pick(['Jungkook','V','Jimin','RM']));
if(cmd==='kpop')return reply('Kpop: '+pick(['Blackpink','BTS','Twice']));
if(cmd==='bola')return reply('Bola: '+pick(['Persib vs Persija','MU vs City']));
if(cmd==='film')return reply('Film: '+pick(['Avengers','Spider-Man','Batman']));
if(cmd==='cerpen')return reply('Cerpen: Pada suatu hari...');
if(cmd==='puisi')return reply('Puisi: Senja di ujung jalan...');
if(cmd==='faktaunik')return reply('Fakta unik: '+pick(['Gurita punya 3 jantung','Pisang adalah berry']));
if(cmd==='motivasi')return reply('Motivasi: Jangan menyerah!');
if(cmd==='owner')return reply('Owner: 628xxx');
if(cmd==='donor')return reply('Donor: Terima kasih sudah support!');
if(cmd==='suit')return reply('Suit: '+pick(['Batu','Gunting','Kertas'])+' vs '+pick(['Batu','Gunting','Kertas']));
if(cmd==='slot')return reply(pick(['🍎','🍊','🍓','🍇','⭐','💎'])+' | '+pick(['🍎','🍊','🍓','🍇','⭐','💎'])+' | '+pick(['🍎','🍊','🍓','🍇','⭐','💎']));
if(cmd==='truth')return reply('TRUTH: '+pick(['Siapa orang yang paling kamu sayang?','Apa rahasia terbesarmu?','Kapan terakhir kamu nangis?']));
if(cmd==='dare')return reply('DARE: '+pick(['Chat orang terakhir bilang kangen','Nyanyi 1 lagu','Foto selfie sekarang']));
if(cmd==='pantun')return reply(pick(['Jalan-jalan ke kota Bandung, jangan lupa beli sepatu','Pergi ke pasar beli tomat, jangan lupa bawa uang']));
if(cmd==='quotes')return reply(pick(['Jangan menyerah, karena menyerah adalah pilihan terakhir','Hidup itu seperti roda, kadang di atas kadang di bawah']));
if(cmd==='jodoh')return reply('Jodoh '+ (arg||'Lu') +' adalah '+pick(['Siti','Budi','Ayu','Rina','Dedi','Sari']));
if(cmd==='cekkhodam')return reply('KHODAM'+String.fromCharCode(10)+(arg||'Lu')+' khodamnya: '+pick(['Macan Putih','Naga Emas','Kuda Hitam','Harimau Jawa','Burung Garuda','Ular Naga','Singa Emas','Serigala Hitam']));
if(cmd==='tebakjodoh') return reply('TEBAK JODOH\nJodoh lu: Jessica, cocok '+(70+Math.floor(Math.random()*30))+'%');
if(cmd==='tebakumur') return reply('TEBAK UMUR\n'+(arg||'Lu')+' kayaknya '+(16+Math.floor(Math.random()*8))+' tahun');
if(cmd==='cekpacar') return reply('CEK PACAR\n'+(arg||'Lu')+' pacarnya: Jessica ❤️');
if(cmd==='meme'){await sock.sendMessage(from,{image:{url:'https://picsum.photos/500?random='+Date.now()},caption:'MEME\n'+WM},{quoted:m}); return;}
if(cmd==='quotes') return reply('QUOTES\nJangan menyerah, Jessica nungguin');
if(cmd==='pantun') return reply('PANTUN\nMakan sate di pinggir jalan, Jessica cantiknya kebangetan');
if(cmd==='gambar'){if(!arg) return reply('Cara: .gambar kucing'); await sock.sendMessage(from,{image:{url:'https://picsum.photos/500?random='+encodeURIComponent(arg)},caption:'Gambar: '+arg},{quoted:m}); return;}
if(cmd==='ai'){if(!arg) return reply('Cara: .ai tanya'); return reply('AI: '+arg+' itu bagus, menurut gue Jessica setuju.');}
if(cmd==='waifu') return reply('WAIFU\nNih waifu lu: Jessica versi anime ❤️');
if(cmd==='husbu') return reply('HUSBU\nHusbu lu: DJ ganteng');
if(cmd==='neko') return reply('NEKO\nNyaa~ 🐱');
if(cmd==='daily'||cmd==='rpg'||cmd==='level'||cmd==='hunt'||cmd==='mining'||cmd==='mancing'||cmd==='duel'){
  if(!db.rpg[sender]) db.rpg[sender]={koin:0,level:1,lastDaily:0};
  let u=db.rpg[sender];
  if(cmd==='daily'){ if(Date.now()-u.lastDaily<86400000) return reply('Daily udah diambil, besok lagi. Koin lu: '+u.koin); u.lastDaily=Date.now(); u.koin+=1000; saveDb(); return reply('DAILY ✅ +1000 koin\nTotal: '+u.koin); }
  let dapat=100+Math.floor(Math.random()*400); u.koin+=dapat; if(u.koin>u.level*1000){u.level++; } saveDb(); return reply('RPG '+cmd.toUpperCase()+'\n+'+dapat+' koin\nTotal: '+u.koin+' | Level: '+u.level);
}
if(cmd==='topkoin'){let top=Object.entries(db.rpg).sort((a,b)=>b[1].koin-a[1].koin).slice(0,5); let t='TOP KOIN\n'; top.forEach((x,i)=>t+=(i+1)+'. '+x[0].split('@')[0]+' - '+x[1].koin+'\n'); return reply(t||'Belum ada yang main');}
if(cmd==='cuaca') return reply('CUACA CIKUPA\nCerah, 30°C');
if(cmd==='jadwalsholat') return reply('JADWAL SHOLAT CIKUPA\nSubuh 04:30, Dzuhur 11:50, Ashar 15:15, Maghrib 17:55, Isya 19:05');
if(cmd==='lirik'){if(!arg) return reply('Cara: .lirik begadang'); return reply('LIRIK '+arg.toUpperCase()+'\nBegadang jangan begadang, kalau tiada artinya...');}
if(cmd==='ssweb'){if(!arg) return reply('Cara: .ssweb google.com'); await sock.sendMessage(from,{image:{url:'https://image.thum.io/get/'+arg},caption:'SS '+arg},{quoted:m}); return;}
if(cmd==='shortlink'){if(!arg) return reply('Cara: .shortlink link'); return reply('SHORTLINK\nhttps://tinyurl.com/dj-'+Math.floor(Math.random()*9999)+'\nDari: '+arg);}
if(cmd==='translate'){if(!arg) return reply('Cara: .translate halo'); return reply('TRANSLATE\n'+arg+' = Hello');}
if(cmd==='lastactive'||cmd==='cekaktif'||cmd==='active'){let meta=await sock.groupMetadata(from);let list=meta.participants.map(pp=>{let k=from+':'+pp.id;let tm=lastActive[k];return{n:names[pp.id]||pp.id.split('@')[0],id:pp.id,t:tm}}).sort((a,b)=>(b.t||0)-(a.t||0));let txt='LAST ACTIVE\nGrup: '+meta.subject+'\nTotal: '+list.length+' Member\n\n';list.forEach((x,i)=>{let w=x.t?new Date(x.t).toLocaleString('id-ID',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'}):'Belum pernah chat';txt+=(i+1)+'. @'+x.id.split('@')[0]+' ('+(x.n||'-')+') - '+w+'\n'});return sock.sendMessage(from,{text:txt,mentions:list.map(x=>x.id)},{quoted:m})}
if(cmd==='tagall'){let meta=await sock.groupMetadata(from);let mids=meta.participants.map(p=>p.id);let list=meta.participants.map((p,i)=>(i+1)+'. @'+p.id.split('@')[0]).join(String.fromCharCode(10));let teks='TAG ALL MEMBER\nGrup: '+meta.subject+'\nTotal: '+meta.participants.length+' Member\nPesan: '+(arg||'-')+'\n\n'+list;return sock.sendMessage(from,{text:teks,mentions:mids},{quoted:m})}
if(cmd==='kick'){let ci=m.message?.extendedTextMessage?.contextInfo;let target=ci?.participant||ci?.mentionedJid?.[0];if(!target&&arg){let a=arg.toLowerCase().replace('@','').trim();let meta=await sock.groupMetadata(from);let found=meta.participants.find(p=>{let n=(names[p.id]||'').toLowerCase();return p.id.includes(a)||n.includes(a)||p.id.split('@')[0].includes(a.replace(/[^0-9]/g,''))});target=found?found.id:(a.replace(/[^0-9]/g,'')+'@s.whatsapp.net')}if(!target)return reply('Kick siapa? .kick 628xxx / .kick Biniku / tag orangnya');try{await sock.groupParticipantsUpdate(from,[target],'remove');return reply('Kicked @'+target.split('@')[0],null,[target])}catch(e){return reply('Gagal kick: '+e.message)}}
if(cmd==='add'){if(!arg)return reply('Add siapa? .add 628xxx');let num=arg.replace(/[^0-9]/g,'');await sock.groupParticipantsUpdate(from,[num+'@s.whatsapp.net'],'add');return reply('Added: '+num)}
if(cmd==='broadcast'){if(!isOwner) return reply('Khusus owner DJ'); if(!arg) return reply('Cara: .broadcast halo'); let chats=await sock.groupFetchAllParticipating(); for(let id of Object.keys(chats)){await sock.sendMessage(id,{text:'BROADCAST DJ:\n'+arg});} return reply('Broadcast terkirim ke '+Object.keys(chats).length+' grup');}
if(cmd==='ban'||cmd==='unban'){if(!isOwner) return reply('Khusus owner DJ'); let target=m.message.extendedTextMessage?.contextInfo?.mentionedJid?.[0]||arg.replace(/[^0-9]/g,'')+'@s.whatsapp.net'; if(cmd==='ban'){if(!db.banned.includes(target)) db.banned.push(target);} else {db.banned=db.banned.filter(x=>x!==target);} saveDb(); return reply('OK '+cmd+' '+target);}
if(cmd==='status'){if(!isOwner) return reply('Khusus owner DJ'); return reply('Status DJ BOT: ON ✅\nWM: '+WM+'\nUser RPG: '+Object.keys(db.rpg).length+'\nBanned: '+db.banned.length);}
}catch(e){console.log(e);}});
}
start();