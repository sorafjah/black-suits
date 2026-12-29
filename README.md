# 黒服の紳士（試作）
黒スーツのおじさんが、傘1本で巨大なチェスの駒と戦う3Dアクションです。

https://sorafjah.github.io/black-suits/

- 横向き。左スティックで移動、右のボタンは「攻撃」「カサをひらく」「キメ」
- PC：矢印キー＝移動、Z＝攻撃、X＝カサをひらく、スペース＝キメ
- 「斬る」「たおれる」の動き（`model/moves.json`）は threejs の ojisan-game.glb から（元は Quaternius の Universal Animation Library、CC0）
- 調整値は `js/cfg.js`、遊びの中身は `js/sim.js`（node だけで動きます。`js/package.json` に type:module が必要）
- `model/man.glb` は `tools/man.py`、`model/knight.bin` は `tools/knight.py` で作ります
- 更新するときは `?v=日付` を index.html と js/*.js でそろえ、cfg.js の VERSION、`#ver`、build コメントも上げます
