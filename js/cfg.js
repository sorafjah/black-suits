export const VERSION='2026-12-29a';
// 調整値はここ（長さは m、時間は 秒）
export const CFG={
  board:{n:8,tile:1.7},
  hero:{hp:5,run:5.0,acc:34,turn:18,r:.34,inv:1.3},
  // 傘の3段：d=長さ hit=当たる時 dmg=ヒビの量 reach=とどく距離 stop=当たった瞬間の止め
  atk:{lunge:3.0,near:1.28,step:[{d:.38,hit:.13,dmg:1,reach:2.0,arc:1.3,stop:.05,kb:1.2},{d:.40,hit:.14,dmg:1,reach:2.0,arc:1.3,stop:.05,kb:1.2},{d:.62,hit:.21,dmg:2,reach:2.5,arc:.8,stop:.11,kb:5}]},
  parry:{d:.46,cool:.05,slow:.16,slowT:.42,after:.42,just:.11},
  kime:{snap:.62,d:1.12,cineSnap:1.02,cine:2.35,world:.05,cineN:3},
  pawn:{hp:4,parry:4,r:.52,step:.30,rest:[.45,1.0],wind:.80,hit:.13,rec:.75,cd:[.9,2.2]},
  knight:{hp:9,parry:5,r:.66,step:.50,rest:[.8,1.5],wind:.85,hit:.42,rec:1.25,cd:[1.4,2.6]},
  rage:{speed:1.5,wind:.80,cd:.5},          // ヒビが入りきった駒は 速く 荒くなる
  score:{hit:10,parry:100,just:200,kime:150,order:800,hurt:250,cont:1500},
  level:[{wind:1.35,win:.40,tok:1,cd:1.5,hp:.75},{wind:1,win:.30,tok:2,cd:1,hp:1},{wind:.78,win:.21,tok:3,cd:.7,hp:1.25}],  // かんたん・ふつう・ほんき
  waves:[[3,0],[3,1],[5,1],[3,3],[7,2]],maxFresh:4,gap:1.7,
  ranks:[['ポーン',0],['ナイト',6000],['ビショップ',12000],['ルーク',20000],['クイーン',30000],['キング',45000]],
  cam:{fov:34,back:8.6,up:5.0,look:1.0,ahead:1.0},
};
