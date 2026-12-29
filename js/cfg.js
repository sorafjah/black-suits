export const VERSION='2026-12-29c';
// 調整値はここ（長さは m、時間は 秒）
export const CFG={
  board:{n:8,tile:1.7},
  hero:{hp:5,run:5.0,acc:34,turn:18,r:.34,inv:1.3},
  // 傘の3段：d=長さ hit=当たる時 dmg=ヒビの量 reach=とどく距離 stop=当たった瞬間の止め
  atk:{lunge:3.0,near:1.28,step:[{d:.38,hit:.13,dmg:1,reach:2.1,arc:1.35,stop:.075},{d:.40,hit:.14,dmg:1,reach:2.1,arc:1.35,stop:.075},{d:.62,hit:.21,dmg:2,reach:2.7,arc:.8,stop:.15},
    {d:.56,hit:.17,dmg:3,reach:3.1,arc:9,stop:.15}]},
  // カサをひらく：min=軽く押したとき hold=押しつづけたとき push=ひらいた勢いで はじく距離 cnt=ふせいだ後 回転ぎりが出せる時間 cue=当たる何秒前に光るか
  guard:{min:.42,hold:1.0,cool:.20,push:1.25,cnt:1.1,cue:.44,slow:.16,slowT:.42},
  march:1.0,                                 // 駒が そろって 1マス進む 間かく
  kime:{snap:.62,d:1.12,cineSnap:1.02,cine:2.35,cineS:1.85,world:.05,cineN:1,ges:['cuff','dust','specs','tie','jacket']},
  pawn:{hp:5,parry:4,r:.52,step:.30,rest:[.45,1.0],wind:.74,hit:.17,rec:.45,cd:[.15,.8]},
  knight:{hp:9,parry:5,r:.66,step:.50,rest:[.8,1.5],wind:.80,hit:.42,rec:1.0,cd:[.5,1.3]},
  rage:{speed:1.5,wind:.80,cd:.5},          // ヒビが入りきった駒は 速く 荒くなる
  score:{hit:10,block:50,just:250,kime:150,order:800,hurt:250,cont:1500},
  level:[{wind:1.35,just:.30,tok:2,cd:1.6,hp:.75},{wind:1,just:.23,tok:4,cd:1,hp:1},{wind:.8,just:.17,tok:5,cd:.7,hp:1.25}],  // かんたん・ふつう・ほんき
  waves:[[4,0],[5,1],[7,1],[5,3],[9,3]],maxFresh:6,gap:.9,
  ranks:[['ポーン',0],['ナイト',12000],['ビショップ',22000],['ルーク',34000],['クイーン',50000],['キング',70000]],
  cam:{fov:34,back:8.6,up:5.0,look:1.0,ahead:1.0},
};
